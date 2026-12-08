# Shell, CLI & Infrastructure Automation Testing

> Load on demand when testing Bash scripts, SSH/fleet CLI tools, host-inventory parsers, cloud/hardware detectors, or VCS automation.

---

## 1. Static Syntax & Lint Gate (Mandatory First Step)

Never execute runtime tests on shell scripts before passing static validation:

```bash
# Mandatory syntax parse check across all shell scripts:
find scripts/ -type f -name '*.sh' -exec bash -n {} +

# Run shellcheck when available (fail on warnings or errors):
command -v shellcheck >/dev/null 2>&1 && shellcheck -S warning scripts/*.sh
```

---

## 2. Realistic Production-Format Fixtures (Eliminating Clean-Input Blindspots)

Unit tests that only feed clean, single-column IP lists (`192.0.2.10`) miss real operational failures. Always test parsers against messy, production-grade fixtures:

- **Mixed delimiters:** CSV (`192.0.2.10,web01,us-east`), TSV, multi-space, and bare IP lines in the same file.
- **Windows CRLF (`\r\n`) & whitespace:** Leading/trailing spaces, blank lines, trailing newline absent, and `#` comment headers.
- **Malformed OS outputs:** Missing interface addresses, secondary IPs, or wrapped lines in `ip -br a` / `df -Th` outputs.

```bash
# Example messy fixture asserting parser strips CR, comments, blanks, and extracts IPv4 cleanly:
FIXTURE="$(mktemp)"
trap 'rm -f "$FIXTURE"' EXIT
printf '# Fleet export\r\n\r\n  192.0.2.10,web01,us-east  \r\n192.0.2.11\tdb01\teu-west\r\nINVALID_IP,bad01\r\n' > "$FIXTURE"
```

---

## 3. 3-Case Offline IMDS / Hardware Detection Mock Matrix

Validate cloud metadata (IMDS) and hypervisor detection completely offline by testing all three operational branches:

| Case | Simulated Condition | Expected Script Behavior |
|---|---|---|
| **1. Reachable & Valid** | Metadata endpoint returns HTTP 200 + valid JSON/instance-id | Classifies cloud provider & region accurately |
| **2. Unreachable / Timeout** | `curl` returns non-zero (e.g., exit `28` timeout / `7` connect refused) | Fails fast within timeout without hanging or crashing under `set -e` |
| **3. Empty / Bare-Metal Fallback** | HTTP 200 empty body or non-cloud DMI/sysfs values | Falls back cleanly to `ON_PREM` / `VM` / `UNKNOWN` classification |

---

## 4. Local Mock-Server Shell Harness (`PATH` Stubbing)

Test SSH retry logic, credential cycling, exit-code handling, and API failure paths deterministically without touching live hosts by prepending a temporary stub directory to `PATH`:

```bash
MOCK_BIN="$(mktemp -d /tmp/mockbin.XXXXXX)"
trap 'rm -rf "$MOCK_BIN"' EXIT INT TERM

# Stub ssh to simulate exit codes (0, 1, 2, 5, 254, 255) via env var MOCK_SSH_RC
cat > "$MOCK_BIN/ssh" <<'EOF'
#!/usr/bin/env bash
printf '%s\n' "$*" >> "${MOCK_SSH_LOG:-/dev/null}"
rc="${MOCK_SSH_RC:-0}"
[ -n "${MOCK_SSH_STDERR:-}" ] && printf '%s\n' "$MOCK_SSH_STDERR" >&2
[ -n "${MOCK_SSH_STDOUT:-}" ] && printf '%s\n' "$MOCK_SSH_STDOUT"
exit "$rc"
EOF
chmod +x "$MOCK_BIN/ssh"

# Execute target script against deterministic mock responses:
PATH="$MOCK_BIN:$PATH" MOCK_SSH_RC=254 MOCK_SSH_STDERR="Connection timed out" \
    ./scripts/fleet-probe.sh --target 192.0.2.10
```

---

## 5. Concrete Timing & Stderr SLAs

Assert operational polish quantitatively — not just exit code `0`:

- **Menu boot / time-to-prompt SLA:** Interactive CLI startup must render its initial prompt in `< 0.2s` (catches accidental subprocess fork loops during initialization).
- **Zero stray stderr warnings:** Capture `2>"$ERR_LOG"` and assert zero noise such as `stty: 'standard input': Inappropriate ioctl for device` or `tcgetattr` warnings when running non-interactively.
- **Bounded timeout enforcement:** Verify failure paths terminate within expected upper bounds rather than hanging indefinitely.

```bash
err_file="$(mktemp)"
start_ns="$(date +%s%N)"
./scripts/tool.sh --help >/dev/null 2>"$err_file"
elapsed_ms=$(( ($(date +%s%N) - start_ns) / 1000000 ))

(( elapsed_ms < 200 )) || { echo "FAIL: startup ${elapsed_ms}ms >= 200ms"; exit 1; }
[ ! -s "$err_file" ]   || { echo "FAIL: unexpected stderr:"; cat "$err_file"; exit 1; }
```

---

## 6. Ephemeral VCS Smoke Test

When verifying Git/API automation end-to-end against a remote repository:

1. **Pre-check network + API token first** with `curl -fsS --max-time 5` before invoking `git` (prevents interactive credential prompts from hanging automation).
2. **Isolate in a temporary clone** (`mktemp -d`) and generate a unique ephemeral branch (`validation-tmp-<rand>`).
3. **Verify round-trip:** Commit test payload → push branch → fresh fetch/verify payload matches.
4. **Guaranteed teardown in `trap`:** Always delete the remote ephemeral branch (`git push origin --delete "$BRANCH"`) and remove the local temp directory even if an assertion fails mid-test.
