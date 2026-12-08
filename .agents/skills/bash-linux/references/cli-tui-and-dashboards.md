# Interactive CLI/TUI, Safety Gates & Offline Log Dashboards

> Load on demand when building interactive Bash operator consoles, Windows multi-tab terminal launchers, safety confirmation queues, or offline log dashboards.

---

## 1. Win32 `CreateProcess` Quote-Mangling Bypass (Ephemeral Runner)

Passing nested double-quoted arguments (such as `ssh -o ProxyCommand="ssh -q -T bastion.example.internal 'nc %h %p'" ...`) through Windows terminal launchers (`wt.exe`, `cmd /c`, multi-tab CLIs) strips or mangles quotes.

Bypass quote mangling by writing a single-use `chmod 700` `.sh` runner script and passing only its file path:

```bash
launch_terminal_tab() {
    local title="$1" target="$2" bastion="$3"
    local run_dir="${TMPDIR:-/tmp}/runners"
    mkdir -p "$run_dir" && chmod 700 "$run_dir"

    local runner
    runner="$(mktemp "$run_dir/tab.XXXXXX.sh")"
    chmod 700 "$runner"

    cat > "$runner" <<EOF
#!/usr/bin/env bash
trap 'rm -f "$runner"; stty sane 2>/dev/null || true' EXIT INT TERM
ssh -o ServerAliveInterval=3 -o ServerAliveCountMax=2 \
    -o ProxyCommand="ssh -q -T ${bastion} 'nc -w 5 %h %p'" \
    "ops@${target}"
EOF

    # Launch tab referencing only "$runner" (no nested quotes!)
    wt.exe -w 0 new-tab --title "$title" -- bash "$runner"
    sleep 0.3   # Stagger multi-tab launches to avoid terminal race conditions
}
```

---

## 2. Multi-Line Clipboard Paste Drain (Spreadsheet Ingestion)

When an operator pastes a column of IPs or hostnames from Excel into `read -rp`, only the first line is consumed; remaining lines stay buffered in stdin and trigger unintended selections in subsequent menus.

Drain buffered paste lines immediately with an 80ms non-blocking timeout loop:

```bash
read_pasted_targets() {
    local first_line extra_line
    PASTED_TARGETS=()

    IFS= read -r -p "Target IP(s) or paste list: " first_line || return 1
    first_line="${first_line//$'\r'/}"
    [ -n "$first_line" ] && PASTED_TARGETS+=("$first_line")

    while IFS= read -r -t 0.08 extra_line; do
        extra_line="${extra_line//$'\r'/}"
        [ -n "$extra_line" ] && PASTED_TARGETS+=("$extra_line")
    done
}
```

---

## 3. Semantic Exit Code `2` (Intentional Operator Skip)

Separate intentional operator skips from real failures so batch loops do not trigger error retry prompts when a user legitimately declines an action:

| Exit Code | Meaning | Batch Caller Behavior |
|---|---|---|
| `0` | Success | Log `[OK]`, continue |
| `1` | Operational error | Append to failed queue, offer `[R]etry / [S]kip / [A]bort` |
| `2` | Intentional operator skip | Log `[SKIPPED]`, bypass error handler, continue cleanly |

```bash
rc=0
deploy_host "$host" || rc=$?
case "$rc" in
    0) printf '[OK]      %s\n' "$host" ;;
    2) printf '[SKIPPED] %s (operator declined)\n' "$host" ;;
    *) printf '[FAILED]  %s (rc=%d)\n' "$host" "$rc"; FAILED_HOSTS+=("$host") ;;
esac
```

---

## 4. Interactive Safety Gates & Queue Controls

- **Destructive Per-Host Confirmation Gate:** Before mutating a host (`DEPLOY`, `REPAIR`, `UNINSTALL`), display target IP, hostname, and exact action, and require explicit `yes`/`no`. Returning `2` on `no` skips only that host without aborting the batch.
- **Safe Cherry-Pick Deletion:** Filter matching records → print a numbered preview table → let the operator exclude specific indices → require a final explicit confirmation before mutating config/state.
- **Selective Retry Queue:** Accumulate failed targets into `FAILED_HOSTS=()` and after the pass prompt `[R]etry failed only / [S]kip / [V]iew logs / [A]bort` so already-succeeded hosts are never re-run blindly.
- **Boundary-Hardened Range Parser:** Support `1`, `1,3`, `1-4`, and `all` with strict numeric validation, bounds checking (`1 <= n <= max`), and deduplication:
  ```bash
  parse_selection() {
      local spec="${1//[[:space:]]/}" max="$2"
      SELECTED_INDICES=()
      declare -A seen=()

      if [[ -z "$spec" ]]; then
          printf '[ERROR] Empty selection\n' >&2; return 1
      fi
      if [[ "${spec,,}" == "all" ]]; then
          (( max >= 1 )) || return 1
          local i; for (( i = 1; i <= max; i++ )); do SELECTED_INDICES+=("$i"); done
          return 0
      fi

      local token start end n
      IFS=',' read -ra tokens <<< "$spec"
      for token in "${tokens[@]}"; do
          if [[ "$token" =~ ^[0-9]+$ ]]; then
              start=$((10#$token)); end=$((10#$token))
          elif [[ "$token" =~ ^([0-9]+)-([0-9]+)$ ]]; then
              start=$((10#${BASH_REMATCH[1]})); end=$((10#${BASH_REMATCH[2]}))
          else
              printf '[ERROR] Invalid selection token: %s\n' "$token" >&2; return 1
          fi
          (( start >= 1 && end <= max && start <= end )) || {
              printf '[ERROR] Selection out of range (1-%d): %s\n' "$max" "$token" >&2; return 1
          }
          for (( n = start; n <= end; n++ )); do
              if [[ -z "${seen[$n]+x}" ]]; then
                  seen[$n]=1
                  SELECTED_INDICES+=("$n")
              fi
          done
      done
      (( ${#SELECTED_INDICES[@]} > 0 ))
  }
  ```

---

## 5. Pure-Bash / `awk` Offline Log Dashboards & Diagnostic Cards

Avoid re-SSHing into hosts just to view audit summaries. Embed structured markers in saved logs so dashboards parse instantaneously offline:

```text
=== SECTION: SYSTEM_INFO ===
HOST=web01.example.internal
STATUS=PASS
=== SECTION: AGENTS ===
TELEMETRY=PASS
MONITORING=WARN
```

- **Fleet KPI Pass-Rate Bar:** Compute `pass / total` in pure `awk` or Bash arithmetic and render a compact ASCII bar (`[########--] 80% PASS (8/10)`).
- **Aligned Host × Component Matrix:** Use ANSI-aware padding (`pad_colored_string` from `remote-automation.md`) so colored `PASS` / `WARN` / `FAIL` cells stay vertically aligned.
- **State-Accumulating Drill-Down Cards:** Compute worst-case host severity (`FAIL > WARN > PASS`) while scanning sections, render the per-host card, and always pause before redrawing the parent menu:
  ```bash
  read -rp "Press Enter to return to menu..." _
  ```
