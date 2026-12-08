# Remote & Non-Interactive Shell Automation

> Load on demand when writing Bash scripts executed over SSH, CI runners, MSYS2/Git Bash, or remote fleet controllers.

---

## 1. Windows CRLF (`\r\n`) Guard & Config Parsing

Scripts or target lists authored on Windows break Linux parsers with `syntax error near unexpected token $'\r'` or `/bin/bash^M: bad interpreter`.

- Always store scripts with Unix LF (`\n`) and set `export LC_ALL=C` for deterministic regex and sorting.
- Sanitize files without truncating the source in place:
  ```bash
  tr -d '\r' < input.sh > clean.sh
  # Comment- and blank-line-safe config parsing:
  grep -v '^[[:space:]]*#' targets.list | grep -v '^[[:space:]]*$' | tr -d '\r'
  ```
- Support multi-delimited target inputs (`IP`, CSV `IP,HOST,REGION`, or whitespace) and validate IPv4 strictly before dialing:
  ```bash
  is_valid_ipv4() {
      local ip="$1"
      [[ "$ip" =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}$ ]] || return 1
      local IFS='.' o1 o2 o3 o4
      read -r o1 o2 o3 o4 <<< "$ip"
      (( 10#$o1 <= 255 && 10#$o2 <= 255 && 10#$o3 <= 255 && 10#$o4 <= 255 ))
  }

  # Example: normalize CSV or whitespace target line (e.g. "192.0.2.10,web01,us-east")
  parse_target_line() {
      local raw="${1//$'\r'/}"
      raw="${raw//,/ }"
      read -r TARGET_IP TARGET_HOST TARGET_REGION _ <<< "$raw"
  }
  ```

---

## 2. Windows/MSYS2 `fork()` Latency Avoidance

On Windows Git Bash / MSYS2, each subprocess spawn (`tr`, `sed`, `awk`, `cut`) pays ~250–300ms of Win32 `CreateProcess` overhead. Inside loops over 100+ hosts, replace subprocesses with pure-Bash builtins:

```bash
# Bad: forks 2 subprocesses per line
clean="$(printf '%s' "$line" | tr -d '\r' | cut -d':' -f1)"

# Good: zero forks via parameter expansion + read
line="${line//$'\r'/}"
IFS=':' read -r key val <<< "$line"
```

---

## 3. Dynamic Privilege Escalation (`SUDO_CMD`)

Non-interactive SSH and automation runners frequently connect as unprivileged service accounts. Detect UID 0 instead of hardcoding `sudo`:

```bash
SUDO_CMD=""
if [ "$(id -u)" -ne 0 ]; then
    if command -v sudo >/dev/null 2>&1; then
        SUDO_CMD="sudo"
    else
        printf '[ERROR] Root privileges or sudo required.\n' >&2
        exit 1
    fi
fi

$SUDO_CMD systemctl restart my-service
```

---

## 4. Safe Atomic `/etc/sudoers.d/` Drop-In

Never write directly to `/etc/sudoers` or unvalidated drop-ins — a syntax typo locks out `sudo` across the host. Validate with `visudo -c -f` before moving atomically:

```bash
install_sudoers_rule() {
    local name="$1" rule="$2"
    local tmp
    tmp="$(mktemp /tmp/sudoers.XXXXXX)"
    printf '%s\n' "$rule" > "$tmp"
    chmod 0440 "$tmp"

    if $SUDO_CMD visudo -c -f "$tmp" >/dev/null 2>&1 \
        && $SUDO_CMD chown root:root "$tmp" \
        && $SUDO_CMD mv -f "$tmp" "/etc/sudoers.d/$name"; then
        return 0
    fi

    $SUDO_CMD rm -f "$tmp"
    printf '[ERROR] Invalid or failed sudoers install for %s\n' "$name" >&2
    return 1
}
```

---

## 5. Preventing `systemctl` Pager Hangs

In non-interactive shells or partial PTYs, `systemctl status` may spawn `less` and hang a job until timeout:

```bash
export SYSTEMD_PAGER=cat
systemctl status nginx.service --no-pager -l
```

---

## 6. Isolated Temp Staging & Guaranteed Cleanup

Always isolate temp artifacts with `mktemp -d` and trap `EXIT INT TERM` so partial files and terminal cursor states are restored on failure or Ctrl-C:

```bash
WORK_DIR="$(mktemp -d /tmp/job.XXXXXX)"

cleanup() {
    tput cnorm 2>/dev/null || true
    rm -rf "$WORK_DIR"
}
trap cleanup EXIT INT TERM
```

---

## 7. Bounded Concurrency, Worker Hygiene & Output Formatting

Unbounded `&` backgrounding exhausts file descriptors and triggers bastion rate limits. Bound parallelism and keep output atomic:

- **Subshell `export` audit:** When using `xargs -P "$LIMIT" -I {} bash -c 'worker "$@"' _ {}`, explicitly `export -f worker` and `export` every config variable referenced inside `worker`.
- **Native `wait -n` (Bash 4.3+) & serial debug mode:** Support `PARALLEL_LIMIT=1` for deterministic single-threaded troubleshooting:
  ```bash
  PARALLEL_LIMIT="${PARALLEL_LIMIT:-8}"
  RESULTS_DIR="$(mktemp -d /tmp/probes.XXXXXX)"
  trap 'rm -rf "$RESULTS_DIR"' EXIT INT TERM

  run_worker() {
      local idx="$1" host="$2" status="FAIL"
      if curl -fsS --max-time 3 "https://$host/healthz" >/dev/null 2>&1; then
          status="OK"
      fi
      # Atomic single-line write per worker prevents interleaved stdout
      printf '%-6s %s\n' "$status" "$host" > "$RESULTS_DIR/$(printf '%05d' "$idx")"
  }

  active=0
  for i in "${!TARGETS[@]}"; do
      if (( PARALLEL_LIMIT <= 1 )); then
          run_worker "$i" "${TARGETS[$i]}"
      else
          run_worker "$i" "${TARGETS[$i]}" &
          (( active += 1 ))
          if (( active >= PARALLEL_LIMIT )); then
              wait -n || true
              (( active -= 1 ))
          fi
      fi
  done
  wait
  cat "$RESULTS_DIR"/*
  ```
- **ANSI-aware column padding & clean log files:** ANSI escape codes skew `printf '%-20s'` width calculations. Strip CSI sequences to measure visible length, and strip ANSI codes when writing unified log files:
  ```bash
  pad_colored_string() {
      local text="$1" width="$2"
      local plain
      plain="$(printf '%s' "$text" | sed -E 's/\x1b\[[0-9;]*m//g')"
      local pad=$(( width - ${#plain} ))
      (( pad < 0 )) && pad=0
      printf '%s%*s' "$text" "$pad" ""
  }

  # Strip ANSI escape sequences before persisting audit logs:
  strip_ansi() { sed -E 's/\x1b\[[0-9;]*m//g'; }
  ```

---

## 8. Kernel `boot_id` Reboot Verification (Eliminating "False Online")

TCP port 22 often responds during shutdown *before* the kernel actually halts, producing a "false online" pass if you only poll SSH reachability. Compare `/proc/sys/kernel/random/boot_id` before and after reboot:

```bash
verify_reboot() {
    local target="$1" timeout="${2:-180}" force_after="${3:-60}"
    local orig_boot_id new_boot_id elapsed=0

    orig_boot_id="$(ssh -q -T -n "$target" 'cat /proc/sys/kernel/random/boot_id')"
    [ -n "$orig_boot_id" ] || { printf '[ERROR] Failed to read pre-reboot boot_id\n' >&2; return 1; }

    ssh -q -T -n "$target" 'sudo systemctl reboot' || true

    while (( elapsed < timeout )); do
        sleep 5
        (( elapsed += 5 ))
        new_boot_id="$(ssh -q -T -n -o ConnectTimeout=5 "$target" 'cat /proc/sys/kernel/random/boot_id' 2>/dev/null || true)"
        if [ -n "$new_boot_id" ] && [ "$new_boot_id" != "$orig_boot_id" ]; then
            printf '[OK] %s rebooted (boot_id changed)\n' "$target"
            return 0
        fi
        if [ "$new_boot_id" = "$orig_boot_id" ] && (( elapsed >= force_after )); then
            printf '[WARN] %s still on original boot_id after %ss; forcing immediate reboot\n' "$target" "$elapsed"
            ssh -q -T -n "$target" 'sudo systemctl reboot -i' || true
        fi
    done

    printf '[ERROR] %s did not confirm new boot_id within %ss\n' "$target" "$timeout" >&2
    return 1
}
```
