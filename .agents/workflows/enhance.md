---
name: enhance
description: Safely add or update features in existing applications and scripts using Preserve-First discovery, characterization checks, and dual-side production-safe verification.
version: 1.1.0
requires_agents: code-archaeologist, test-engineer
requires_skills: simplify-code, clean-code, verify-changes
artifact_outputs: change-plan, changed-files, verification-report
---

# /enhance - Preserve-First Application Enhancement

$ARGUMENTS

---

## 5-Step Preserve-First & Prod-Safe Protocol

1. **Polyglot Baseline & Coupling Discovery (`code-archaeologist`)**
   - Run `python .agents/scripts/session_manager.py info` AND inspect real source files/callers/tests (never rely on `package.json` alone for Python/PowerShell/Bash/custom scripts).
   - Build a **Working-vs-Broken Map** citing observed `file:line`: working older & newer functions (`Must-Preserve`), target change, and shared helpers/state.

2. **Pre-Edit Baseline & Characterization Check**
   - Run existing tests or safe smoke checks *before* editing and record literal exit codes/outputs.
   - If shared code lacks tests protecting an adjacent working function, add/run a lightweight Golden Master characterization check first.

3. **Impact & Preservation Confirmation (Before Shared/Main-Program Edits)**
   - Present exact `Files/Symbols to Touch`, `Must-Preserve Working Functions (Off-Limits)`, `Prod-Safety Guard` (backward-compatible flags/defaults, `--dry-run`, rollback), and `Isolated Verify Target`.
   - **Wait for approval** before modifying shared helpers, main-program entrypoints, schemas, or multi-file logic.

4. **Isolated / Additive Implementation (`clean-code` Scope Lock)**
   - Prefer additive subcommands, adapters, or safe-default flags over rewriting shared working logic.
   - **Never** perform unrequested "Boy Scout" refactors on unrelated working functions.

5. **Dual-Side & Prod-Safe Verification (`verify-changes`)**
   - Test in an isolated sandbox (`--dry-run`, `--check`, `-WhatIf`, temp dir, mock — never live prod state).
   - Prove BOTH **(a)** target new/fixed behavior passes AND **(b)** existing older & newer functions still pass unchanged.
   - Emit any reusable lesson as a `[Local Memory]` or `[Central AG Kit]` self-improvement candidate.

---

## Caution

- Warn immediately on conflicting stack/design requests or missing test coverage on shared paths.
- Keep atomic git checkpoints so rollback via `git revert` / `git checkout` is instant.

## 🔗 Next Step

→ Run `/verify` (or `/test`) to confirm dual-side empirical proof before `/deploy`.
