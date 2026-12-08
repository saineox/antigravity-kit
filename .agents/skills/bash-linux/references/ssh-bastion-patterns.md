# SSH Bastion, Multiplexing & Resilient Connection Patterns

> Load on demand when automating SSH over hardened bastions, jump hosts, VPN gateways, or high-concurrency Linux fleets.

---

## 1. Hardened Bastion `AllowTcpForwarding no` Bypass

When a bastion disables TCP forwarding (`AllowTcpForwarding no` in `sshd_config`), `ssh -J bastion target` and `-W %h:%p` fail with `channel 0: open failed: administratively prohibited`.

Bypass TCP forwarding by piping stdio through `nc` (or `socat`) on the jump host via `ProxyCommand`:

```bash
# Primary: netcat stdio tunnel through hardened bastion
ssh -o ProxyCommand="ssh -q -T bastion.example.internal 'nc -w 5 %h %p'" \
    ops@192.0.2.10

# Fallback when nc is absent on bastion (requires socat on bastion):
ssh -o ProxyCommand="ssh -q -T bastion.example.internal 'socat - TCP:%h:%p,connect-timeout=5'" \
    ops@192.0.2.10
```

---

## 2. `ControlMaster` Traps & Dual-Mode Proxy Engine

### Trap A: POSIX 104/108-Byte `sun_path` Socket Limit
Unix domain sockets (`sockaddr_un.sun_path`) fail silently or with `unix_listener: path "..." too long` when `%r@%h:%p` under long home directories (especially Windows Git Bash / MSYS2) exceeds 104–108 bytes. Always compress socket paths under `/tmp`:

```bash
SOCK="/tmp/s_${REGION_SHORT}"   # e.g., /tmp/s_us1 (well under 104 bytes)
```

### Trap B: Bastion `MaxSessions` (3–10) Peer Resets
Overloading one multiplexed bastion socket with 20+ workers hits OpenSSH `MaxSessions` and causes random `Connection reset by peer` failures. Implement a **Dual-Mode Proxy Engine**:

| Mode | Flag | Concurrency | Best For |
|---|---|---|---|
| **Stateless Parallel (Default)** | `MULTIPLEX=0` | 20–50+ workers | High-concurrency fleet sweeps (independent connections, zero `MaxSessions` resets) |
| **Multiplexed Speed** | `MULTIPLEX=1` | Auto-capped `<= 8` | Repeated fast commands against a single region via pre-authenticated sockets |

**Multiplexed Mode Safety Rules (`MULTIPLEX=1`):**
1. **Lazy selective-region init:** Only open master sockets for regions present in the active target list.
2. **Stale-socket guard:** Probe before reuse with `ssh -O check -S "$SOCK" bastion.example.internal >/dev/null 2>&1 || rm -f "$SOCK"`.
3. **Guaranteed teardown trap:** Close masters and purge socket files on exit or interrupt:
   ```bash
   cleanup_sockets() {
       local sock
       for sock in /tmp/s_*; do
           [ -S "$sock" ] || continue
           ssh -O exit -S "$sock" dummy >/dev/null 2>&1 || true
           rm -f "$sock"
       done
   }
   trap cleanup_sockets EXIT INT TERM
   ```

---

## 3. Auth, Handshake Resilience & Timeout Realism

- **Prevent `MaxAuthTries` exhaustion / blind key sweeps:** If `~/.ssh/` holds many keys, OpenSSH offers them sequentially until `sshd` drops the connection (`Too many authentication failures`). Always scope keys explicitly:
  - Key-based auth: `-o IdentitiesOnly=yes -i "$KEY_PATH"`
  - Explicit password auth: `-o PubkeyAuthentication=no -o PreferredAuthentications=password,keyboard-interactive`
  - Non-interactive key probe (never prompt): `-o BatchMode=yes -o NumberOfPasswordPrompts=0`
- **Never expose secrets in process `argv`:** Avoid `sshpass -p "$PASS"` (visible in `ps aux`). Export `SSHPASS` with `sshpass -e` (unset immediately after use) or use `SSH_ASKPASS` with `chmod 700`.
- **`TIME_WAIT` exit-`254` cooldown:** After a probe connection confirms reachability, insert `sleep 0.8` before opening an interactive SSH login to the same host so remote `sshd` clears `TIME_WAIT` and avoids `Connection timed out during banner exchange`.
- **VPN / gateway timeout realism:** Over high-latency VPNs or multi-hop bastions, aggressive 2–3s timeouts cause false negatives. Make `ConnectTimeout` operator-configurable (e.g., `15`–`85`s depending on hop latency).
- **Failure classification & AD-lockout-safe credential cycling:**
  - **Network short-circuit (abort immediately, do not retry creds):** `Connection timed out`, `Connection refused`, `No route to host`, DNS resolution errors.
  - **Auth / hardened-`sshd` reset (eligible for bounded fallback):** exit `5`, `6`, or `255` with `Permission denied` or `kex_exchange_identification: Connection closed`. Cap total credential attempts strictly (e.g., `<= 2` per account) to prevent Active Directory / LDAP account lockouts.
- **Keepalive & terminal recovery:** Always attach keepalives and restore TTY state after abrupt disconnects:
  ```bash
  trap 'stty sane 2>/dev/null || true' EXIT INT TERM

  rc=0
  ssh -o ServerAliveInterval=3 -o ServerAliveCountMax=2 ops@192.0.2.10 || rc=$?
  if (( rc == 255 )); then
      read -rp "Session dropped (exit 255). Reconnect? [y/N]: " ans
      [[ "$ans" =~ ^[Yy]$ ]] && exec ssh -o ServerAliveInterval=3 -o ServerAliveCountMax=2 ops@192.0.2.10
  fi
  ```

---

## 4. Zero-Footprint Stdin Streaming (`-T` vs `-T -n`) & Caches

Stream local scripts over stdin so zero temporary scripts are left on remote disks (`unset HISTFILE` avoids shell history leakage):

```bash
# Streaming a local script over stdin: use -T (disable PTY, suppress stty tcgetattr warnings).
# Do NOT pass -n here, because -n redirects stdin from /dev/null and blocks script streaming!
ssh -q -T ops@192.0.2.10 'unset HISTFILE; bash -s' < ./remote-audit.sh

# Inside a while-read loop where SSH must NOT consume loop stdin: pass BOTH -T and -n!
while IFS= read -r host; do
    ssh -q -T -n "ops@$host" 'hostname -f'
done < hosts.txt
```

- **Two-tier route & credential caches:** If caching resolved jump routes or credential-profile indices for large fleets, store them strictly outside Git with `chmod 600` (directory `chmod 700`) and expire stale entries automatically on auth or route failure.
