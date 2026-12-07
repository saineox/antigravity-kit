# Remote & Non-Interactive Shell Automation

> Load on demand when writing Bash scripts executed over SSH, CI runners, or orchestration controllers.

---

## 1. Windows CRLF (`\r\n`) Guard

Scripts authored on Windows often fail on Linux with `syntax error near unexpected token $'\r'` or `/bin/bash^M: bad interpreter`.

- Always save shell scripts with Unix LF (`\n`).
- Sanitize untrusted input files before execution:
  ```bash
  tr -d '\r' < input.sh > clean.sh
  # or in-place:
  sed -i 's/\r$//' script.sh
  ```

---

## 2. Dynamic Privilege Escalation (`SUDO_CMD`)

Non-interactive SSH and automation runners frequently connect as an unprivileged service account. Avoid hardcoding `sudo` (breaks root execution or missing-sudo containers) or assuming UID 0:

```bash
SUDO_CMD=""
if [ "$(id -u)" -ne 0 ]; then
    if command -v sudo &>/dev/null; then
        SUDO_CMD="sudo"
    else
        echo "[ERROR] Root privileges or sudo required." >&2
        exit 1
    fi
fi

$SUDO_CMD systemctl restart my-service
```

---

## 3. Preventing `systemctl` Pager Hangs

In non-interactive shells or partial PTYs, `systemctl status` may invoke `less` and hang a CI/automation job until timeout.

```bash
# Disable systemd pagination globally at the top of automation scripts:
export SYSTEMD_PAGER=cat

# Or pass --no-pager explicitly per invocation:
systemctl status nginx.service --no-pager -l
```

---

## 4. Isolated Temp Staging & Guaranteed Cleanup

Always create private, collision-free staging directories under `/tmp` with `mktemp -d` and remove them via `trap` regardless of exit status or interrupts:

```bash
WORK_DIR="$(mktemp -d /tmp/job.XXXXXX)"

cleanup() {
    tput cnorm 2>/dev/null || true   # restore cursor if altered
    rm -rf "$WORK_DIR"
}
trap cleanup EXIT SIGINT SIGTERM
```

---

## 5. Concurrent Diagnostics (`&` + `wait`)

Run independent network checks (DNS, TCP probes, curl healthchecks) in parallel background subshells to eliminate sequential timeout bottlenecks:

```bash
pids=()
results_dir="$(mktemp -d /tmp/probes.XXXXXX)"
trap 'rm -rf "$results_dir"' EXIT

check_endpoint() {
    local idx="$1" host="$2"
    if curl -fsS --max-time 3 "https://$host/healthz" >/dev/null 2>&1; then
        echo "OK $host" > "$results_dir/$idx"
    else
        echo "FAIL $host" > "$results_dir/$idx"
    fi
}

for i in "${!TARGETS[@]}"; do
    check_endpoint "$i" "${TARGETS[$i]}" &
    pids+=("$!")
done

wait "${pids[@]}"
cat "$results_dir"/*
```
