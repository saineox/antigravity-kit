---
name: plan-review
description: Critique and review implementation plans using a 10-point checklist (including anti-bloat Non-Goals, behavioral preservation, production safety, anti-hallucination, and resource weight) before presenting them to the user.
when_to_use: "Use immediately after generating a plan to review and improve it before presenting. NOT for reviewing code or PRs."
allowed-tools: Read, Glob, Grep
version: 1.5.0
---

# Plan Review (Critic Skill)

Automatically critique and harden every plan before presenting it to the user.

## Review Protocol (10-Point Checklist)

Score 1 point per passing criterion (`10/10` max):

1. **Scope Realism & Anti-Bloat:** `< 15` tasks per phase AND explicit `Non-Goals (NOT Building)` exclude unrequested files, UIs, wrappers, or v2 features ("no kitchen sink").
2. **Agent Coverage:** All affected domains have right-sized owners (no idle agent spam).
3. **Dual-Side & Prod-Safe Verification:** Concrete commands prove BOTH target changes AND non-regression of older/newer working behavior inside a safe isolated sandbox (`--dry-run`/temp/mock).
4. **Security & Hygiene:** Auth/validation covered; zero secrets, PII, internal FQDNs, or NTFS-illegal `:` in filenames.
5. **Edge Cases, Exceptions, Timeouts & Rollback:** Explicitly specifies exception handling (no silent catch/`Continue`), bounded timeouts (`no hang`), non-zero exit codes, resource cleanup, actionable error messages, and rollback.
6. **Dependency & Behavioral Preservation:** File/caller dependencies mapped; Pre-Edit Baseline captured; `Must-Preserve & Off-Limits` invariants protect working behavior.
7. **Tech Stack Consistency:** No conflicting libraries or breaking CLI/API defaults introduced.
8. **Completeness & Startup Alignment:** Live memory/rules/skill-index aligned from Step 1; transposed comparative rationale (when choosing strategies) and done criteria.
9. **Resource & Runtime Efficiency:** Slim Core (<200 lines where applicable), reuses OS/runtime built-ins, avoids heavyweight overhead.
10. **Zero Duplicate Dependencies:** Zero redundant downloads or duplicate files/skills.

## Scoring Rubric

- **0–4 (🔴 CRITICAL GAPS):** Do NOT present — rewrite first.
- **5–7 (🟡 IMPROVEMENT NEEDED):** Fix gaps and note remaining risks before presenting.
- **8–9 (🟢 GOOD):** Minor notes; present cleanly.
- **10 (⭐ EXCELLENT):** Present ready for approval.

## Anti-Pattern & Anti-Hallucination Reject Rules

Block `10/10` and force revision if ANY of these appear:

- **"Silent / Hanging Error"** — Plans scripts/CLIs/services without explicit exception catches, native exit-code checks, bounded I/O timeouts, cleanup, or clear `[Step | Cause | Fix]` error messages.
- **"Speculative / Unwanted Generation"** — Adds unrequested files, wrappers, dependencies, or features missing `Explicit Non-Goals (NOT Building)` justification.
- **"Blind Brownfield Mutation"** — Edits existing code/scripts without Pre-Edit Baseline, caller map, or `Must-Preserve` invariants.
- **"Ping-Pong / Tunnel-Vision Verify"** — Checks only the new/fixed function without re-verifying adjacent working functions.
- **"Unsafe Production Verification"** — Plans to test new commands against live prod configs/DBs/state instead of `--dry-run`/temp sandbox.
- **"Hallucinated / Unverified Claim"** — Cites uninspected paths, guessed CLI flags, or claims "baseline passes" without live session output (`[UNVERIFIED]` must be flagged).
- **"Self-Grading Bias" (Adversarial Reality Check)** — Rubber-stamping without verifying live environment scripts, binaries, or SemVer/test contracts.
- **"Kitchen Sink" / "Agent Spam" / "Dependency Bloat"** — Over-scoped PRs, unnecessary agents, or redundant external packages.

## Output Verdict Format

Always output alongside the reviewed plan:
- **Critic Score:** `X/10`
- **Optimization Verdict:** `Lightweight ✅` | `Moderate ⚠️` | `Heavy ❌`
- **Preservation, Prod-Safety & Grounding Gate:** `Confirmed ✅` | `Missing Baseline / Non-Goals / Prod Guard / Unverified Claims ❌`
