---
name: verify
description: Verify code changes safely in an isolated sandbox using dual-side regression checks, literal command proof, and self-improvement capture.
version: 1.1.0
requires_agents: test-engineer
requires_skills: verify-changes, lint-and-validate
artifact_outputs: verification-report
---

# /verify — Production-Safe Dual-Side Verification

$ARGUMENTS

---

## 🔴 CRITICAL RULES

1. **Load `verify-changes` skill** — Apply its Production-Safe Execution Gate + Dual-Side Matrix.
2. **Sandbox-First (Never Harm Main Program / Prod):** Run checks using `--dry-run`, `--check`, `-WhatIf`, temp dirs, or mocks. Never execute unverified mutations against live prod configs, DBs, or active entrypoints.
3. **Dual-Side Regression Proof:** Prove BOTH **(Side A)** the new/fixed command/feature passes AND **(Side B)** existing older & newer working features still pass unchanged.
4. **Evidence-or-Unknown:** Quote exact commands, exit codes, and pass/fail counts observed — never paraphrase or assume.

---

## Task

1. **Identify Surface:** Map changed files/symbols and neighboring older/newer functions sharing code or state.
2. **Select Safe Sandbox:** Pick `--dry-run` / temp directory / test fixture / staging URL.
3. **Execute Side A + Side B + Lint:** Run target happy/error/`--help` checks AND existing regression suite (`lint_runner.py` / `test_runner.py`).
4. **Report Literal Evidence & Self-Improvement:** Output exact results; if any failure/quirk was caught, emit a `[Local Memory]` or `[Central AG Kit]` self-improvement candidate + regression-test lock.

## Expected Output

```markdown
## Verification Report
- **Sandbox / Safety Target:** `[--dry-run | temp dir | test env]`
- **Side A (Target Change):** `[command]` → `exit 0` (`[exact counts/output]`)
- **Side B (Existing Working Behavior):** `[regression command]` → `exit 0` (`[exact counts/output]`)
- **Not Verified:** `[untested items or None]`
- **Self-Improvement Candidate:** `[None | [Local Memory / Central Skill]: 1-line lesson + test lock]`
```

## 🔗 Next Step

- If verified cleanly: → Run `/deploy` for production pre-flight checks.
- If regressions or failures occur: → Run `/investigate` (read-only) or `/debug` (`max_iterations: 2`).

## Next Step (Auto-Advance on Yes / Go / s)

Ask 1 clear handoff prompt for `/deploy`. On **`yes`**, **`go`**, **`s`**, **`approve`**, or **`proceed`**, immediately announce and execute `/deploy` without asking the user to retype it.
