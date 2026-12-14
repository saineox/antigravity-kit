---
name: verify-changes
description: Prove code works through production-safe execution, dual-side regression checks, literal evidence reporting, and closed-loop self-improvement.
when_to_use: "After writing code, completing a feature, or fixing a bug. When the user says 'does this work?', 'test this', 'verify', or when /verify workflow is invoked. NOT for writing new code — for proving existing code works."
allowed-tools: Read, Bash, Grep, Glob
version: 1.2.0
effort: medium
---

# Verify Changes — Production-Safe Dual-Side Verification

> "Code that exists" ≠ "Code that works." Never verify on live prod state, and never verify only one side of a shared codebase.

## 0. Production-Safe Execution Gate (BEFORE Running Any Command)

1. **Isolate First:** Run verification against `--dry-run`, `--check`, `-WhatIf`, temp directories, test fixtures, or mock/staging endpoints.
2. **Protect Main Program & Live Data:** NEVER run unverified writes, migrations, or new CLI commands directly against live prod configs, real user data, or active production paths without backup + rollback.
3. **CLI, Exception & Anti-Hang Check:** For scripts/CLIs, verify `--help`, dry-run/safe flags, and **forced failure / invalid inputs** via live subprocess execution—confirm it exits **non-zero**, emits a clear `[Step | Cause | Fix]` message on `stderr`, cleans up temp state, and **does not hang/stick**.

---

## Verification Protocol

### Step 1: Map Target + Adjacent Surface
- Which files/symbols changed, and what shared helpers/state/configs do they touch?
- Which **existing older and newer working functions** share those files or callers?

### Step 2: Dual-Side Verification Matrix (Mandatory)

| Change Type | Target Proof (Side A) | Non-Regression Proof (Side B — Older & Newer Working Code) |
|---|---|---|
| **Bug fix** | Reproduce bug scenario in sandbox → passes | Re-run full suite + adjacent newer/older working flows |
| **New feature / Command** | Run new feature/command in safe sandbox (`--dry-run` + happy + forced-error paths: non-zero exit, clear `stderr`, no hang) | Verify existing main-program commands, default flags, and older tests still pass |
| **Refactor** | Verify refactored unit output matches Golden Master | Confirm all existing callers & integration tests pass unchanged |
| **API / UI / Config** | Exercise changed endpoint/component/config in isolated env | Verify untouched routes/pages/configs still load & return expected shape |

### Step 3: Execute & Capture Literal Evidence

```bash
# Node.js: npm run build && npm run lint && npm test
# Python / Scripts: python script.py --help && python script.py --dry-run && pytest
# CLI safe temp-dir test: verify exit codes + outputs without touching live files
```

### Step 4: Report Literal Proof + Self-Improvement Candidate

- **Zero-Hallucination Proof Rule:** State exact commands run, target sandbox used, exit codes, and exact `passed/failed` counts observed. Never paraphrase or claim `"should work"`.
- **Self-Improvement Trigger:** Whenever verification catches a regression, platform quirk, or missing guard:
  1. Lock it with a permanent regression/characterization check so it cannot break twice.
  2. Emit a 1–3 line candidate classified as `[Local Memory]`, `[Private Plugin]`, or `[Central AG Kit]` (via `~/.gemini/config/SKILL_INDEX.md`).

```markdown
## Verification Report
- **Sandbox / Safety Mode:** `[--dry-run | temp dir | test env]`
- **Side A (Target Change):** `[exact command]` → `exit 0` (`[exact counts/output]`)
- **Side B (Existing Working Functions):** `[exact regression command]` → `exit 0` (`[exact counts/output]`)
- **Not Verified:** `[only genuinely untested items, or None]`
- **Self-Improvement Candidate:** `[None | [Local Memory / Central Skill]: 1-line lesson + test lock]`
```

---

## Anti-Patterns

| Anti-Pattern | Why It Fails | Fix |
|---|---|---|
| **Fix-Old-Break-New Ping-Pong** | Testing only the fixed or newly added function hides breakage in neighbors | Always execute Side A + Side B |
| **Live-State Verification Hazard** | Testing new main-program commands against live files/prod corrupts state | Use temp dirs, `--dry-run`, or mocks |
| **Paraphrased / Assumed Proof** | Guessing counts or writing "tests look good" causes hallucinated passes | Quote literal command + exit code + counts |
| **Silent / Hanging Failure** | Script swallows exceptions, sticks without timeout, or exits `0` on failure | Force error input; verify timeout, non-zero exit & clear `stderr` message |
| **Skipping `--help` / Error Paths** | CLI arg quoting, unescaped `%`, or parser bugs slip into production | Test `--help`, happy path, and forced error paths via live subprocess |
