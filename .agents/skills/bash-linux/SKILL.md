---
name: bash-linux
description: Bash/Linux patterns, strict error handling, idioms, and on-demand SSH/remote/TUI refs.
when_to_use: "When writing Bash scripts, Linux/macOS terminal tasks, or SSH/remote automation. NOT for Windows PowerShell."
allowed-tools: Read, Write, Edit, Glob, Grep, Bash
version: 1.2.0
---

# Bash Linux Patterns

> Production Bash core. Load Tier-2 references on demand.

---

## 1. Safety Header & Error Handling

```bash
#!/usr/bin/env bash
set -euo pipefail
export LC_ALL=C

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TMP_DIR="$(mktemp -d /tmp/job.XXXXXX)"

cleanup() {
    rm -rf "$TMP_DIR"
}
trap cleanup EXIT INT TERM

log_info()  { printf '[INFO] %s\n' "$1"; }
log_error() { printf '[ERROR] %s\n' "$1" >&2; }
```

- `-e` exit on error, `-u` error on unset vars, `-o pipefail` pipe failure.
- Always double-quote `"$var"` and `"${arr[@]}"`.
- Set `LC_ALL=C` for deterministic sort and regex.

---

## 2. Essential Idioms

### Chaining
- `cmd1 && cmd2` — run on success
- `cmd1 || fallback` — run on failure
- `cmd1; cmd2` — run sequentially

### Core Patterns

```bash
# Check binary exists
command -v jq >/dev/null 2>&1

# Safe default under set -u
NAME="${1:-default}"

# Read file line by line
while IFS= read -r line; do
    printf '%s\n' "$line"
done < file.txt

# Zero-fork expansion (prefer over tr/sed/awk in loops)
clean="${line//$'\r'/}"
base="${path##*/}"
stem="${file%.sh}"
```

---

## 3. Tier-2 References (Load At Most 1)

| Task Domain | Reference |
|---|---|
| Remote automation, MSYS2 CRLF, concurrency, `sudoers`, `boot_id` | [references/remote-automation.md](references/remote-automation.md) |
| SSH bastions, `ProxyCommand`, `ControlMaster`, auth, stdin stream | [references/ssh-bastion-patterns.md](references/ssh-bastion-patterns.md) |
| CLI/TUI menus, Win32 runners, paste drain, safety gates, dashboards | [references/cli-tui-and-dashboards.md](references/cli-tui-and-dashboards.md) |

---

> **Remember:** Quote variables, trap `EXIT INT TERM`, avoid loop forks, and load 1 Tier-2 ref on demand.
