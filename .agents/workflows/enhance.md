---
name: enhance
description: Safely add or update features in existing applications and scripts using Target + Approved Caller Alignment, git-diff scope audit, and 3-part non-impact verification.
version: 1.2.0
requires_agents: code-archaeologist, test-engineer
requires_skills: simplify-code, clean-code, verify-changes
artifact_outputs: change-plan, changed-files, verification-report
---

# /enhance - Scoped & Aligned Application Enhancement

$ARGUMENTS

---

## 5-Step Preserve-First & Aligned Enhancement Protocol

1. **Polyglot Baseline & Scope Boundary Map (`code-archaeologist`)**
   - Run `python .agents/scripts/session_manager.py info` AND inspect real files/callers/tests (`file:line`).
   - Classify three explicit buckets:
     - **Target / New Function:** Exact feature/function being added or enhanced.
     - **Required Aligned Callers:** Minimal existing callers/routers/dispatchers that *must* align to wire the new feature (keeping original args, defaults & outputs compatible).
     - **Off-Limits Other Functions:** All unrelated working functions (must remain untouched).

2. **Pre-Edit Baseline & Characterization Check**
   - Run existing tests or safe smoke checks *before* editing and record literal exit codes/outputs.
   - If shared code lacks tests protecting an existing caller, add/run a lightweight Golden Master check first.

3. **Confirm Scope & Alignment (Before Editing)**
   - Present `Target Scope`, `Required Aligned Callers (Backward-Compatible)`, `Off-Limits Functions`, `Prod-Safety Guard` (timeouts, fail-fast `stderr`, `--dry-run`, rollback), and `Safe Verify Target`.
   - **Wait for approval** before editing shared helpers, main entrypoints, or multi-file logic.

4. **Surgical & Aligned Implementation + `git diff` Scope Check**
   - Edit ONLY the target enhancement and approved aligned callers (`simplify-code` Scope Lock: **never** refactor or "clean up" unrelated working functions).
   - **Pre-Verify `git diff` Audit:** Before testing, inspect `git diff` to confirm zero unintended changes outside target + approved aligned symbols.

5. **3-Part Empirical Verification (`verify-changes`)**
   - Run inside an isolated sandbox (`--dry-run`, `--check`, `-WhatIf`, temp dir, mock) and report literal results:
     - **Side A (New / Enhanced Function):** Works end-to-end (plus forced-error / no-hang check).
     - **Aligned Callers:** Updated wiring works for **both** the new path and original inputs.
     - **Other Functions (Side B):** Verified unaffected and passing (`0` regressions).

---

## Caution

- If improvement opportunities appear in unrelated functions, **report them read-only**—do not disturb working code without approval.
- Keep atomic git checkpoints so rollback via `git revert` is instant.

## 🔗 Next Step

→ Run `/verify` (or `/test`) for full integration proof before `/deploy`.

## Next Step (Auto-Advance on Yes / Go / s)

Ask 1 clear handoff prompt for `/verify`. On **`yes`**, **`go`**, **`s`**, **`approve`**, or **`proceed`**, immediately announce and execute `/verify` without asking the user to retype it.
