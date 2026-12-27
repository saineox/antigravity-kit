---
name: plan-writing
description: Structured task planning with Shift-Left startup alignment, Vigilant Non-Goals (anti-bloat), Side-by-Side Comparative Matrix, Brownfield Preservation, Production Safety, zero-hallucination citations, and dual-side verification.
when_to_use: "When creating structured task plans, breaking down features into tasks, or defining verification criteria. Use with /plan workflow."
allowed-tools: Read, Glob, Grep
version: 1.8.0
---

# Plan Writing

> Concise, live-aligned, first-attempt-accurate task plans. **Lock Non-Goals upfront — zero bloat, zero late rework.**

---

## 1. Shift-Left Startup Alignment & Vigilant Intent Lock

1. **Recall First:** Read `.agents/memory/{MEMORY,issues-resolved,feedback-history}.md` (if present) and `~/.gemini/config/SKILL_INDEX.md` (if present) so past lessons constrain the plan upfront.
2. **Capture Pre-Edit Baseline:** Inspect live files/tests and record exact baseline status (commands + pass/fail counts) before planning edits.
3. **Vigilant Intent & Non-Goals Lock:** Distill 1 sharp objective AND explicitly list **`Explicit Non-Goals (NOT Building)`** (unrequested files, UIs, wrappers, deps, or refactors) so AI hits Attempt #1 without generating extras.
4. **Evidence-or-Unknown Rule:** Cite ONLY observed `file:line` paths, symbols, and flags verified in-session. Tag anything uninspected `[UNVERIFIED — inspect before edit]` — never guess.
5. **UI / Website Planning Auto-Route:** When planning any website, landing page, dashboard, or web/mobile/desktop UI, automatically apply `flawless-ui-ux` (`direction`, `structure`, `craft`, `anti-slop`) and `design-spec` directly from the brief/repo — **never** pause for manual `flawless-ui-ux init` first.

---

## 2. Task Breakdown, Comparative & Preservation Rules

- **Small & Ordered:** 5–10 actionable tasks max (`2–5` min each); explicit blockers first; **Verification is always LAST**.
- **Comparative Format (`Criteria Rows × Option Columns`):** Whenever comparing `2+` strategies or Before-vs-After impact, use **ONE transposed comparison table** (`Criterion | Option A | Option B`) rather than stacking vertically. Use a compact **Task Matrix** for execution steps.
- **Plan Path:** Honor workspace/global storage rules first (`.local_plans/plans/{YYYY-MM-DD}/{NNN}-{slug}.md`), fallback `{task-slug}.md` in project root. **NEVER** store plans inside `.agents/` or `/tmp`.
- **Native-First & Zero Duplicate Deps:** Reuse OS/runtime built-ins (PowerShell, Python stdlib, Node `node:*`) and existing repo packages; declare **Resource Profile:** `Lightweight | Moderate | Heavy`.
- **Brownfield & Production-Safety Contract (Mandatory for existing apps/scripts):**
  - **Must-Preserve & Off-Limits:** Explicitly list working older & newer functions/flags/contracts that MUST remain unbroken.
  - **Prod-Safe Isolation:** Prefer additive wrappers/adapters/safe defaults; design `--dry-run`/`--check`/`-WhatIf`, atomic writes, and rollback paths upfront.
  - **Exception, Timeout & Error-Message Contract (Mandatory for scripts/CLIs/services):** Define fail-fast exception catches + native exit-code checks (`$LASTEXITCODE`, `returncode`, `status`), bounded `timeout=` on all I/O/subprocesses (so scripts never hang/stick), `finally`/`trap` cleanup, and clear `[ERROR] [Step] Cause -> Fix` messages on `stderr`.
  - **Safe Verify Target & Dual-Side Proof:** Every task specifies exact proof in an isolated sandbox (temp dir/dry-run/mock, never live prod) covering **(a)** target change, **(b)** forced error/bad input (`non-zero` exit + clear message + no hang), and **(c)** adjacent working functions.

---

## 3. Plan Hygiene & Portability

- **No Secrets / Internal Topology:** Never embed real tokens, secrets, internal FQDNs, or corporate IPs (`<PLACEHOLDER>` or RFC 5737 only).
- **NTFS-Safe Filenames:** Avoid `:`, `*`, `?`, `"`, `<`, `>`, `|` in filenames (`2026-12-13_14-05`).

---

## 4. Minimal Plan Structure

```markdown
# [Task Name]

**Resource Profile:** Lightweight | Moderate | Heavy (Native / Existing / New)

## Goal & Pre-Edit Baseline
- Objective: [One sharp sentence anchored to observed `file:line`]
- Baseline: `[exact command]` -> `[observed output]`

## Strategy Comparison (Transposed: Criteria Rows × Option Columns)
| Criterion | Option A: [Name] | Option B: [Name] (⭐ Recommended) |
|---|---|---|
| **Approach & Weight** | [1-line] · `Lightweight` | [1-line] · `Lightweight` |
| **Prod & Error Safety** | [Dry-run / timeout / rollback] | [Dual-side + clear `stderr`] |
| **✅ Pros / ❌ Cons** | **+** [...] · **-** [...] | **+** [...] · **-** [...] |

## Must-Preserve, Explicit Non-Goals & Resilience Guard
- Off-Limits / Keep Working: [existing older + newer functions/CLI flags]
- Explicit Non-Goals (`NOT Building`): [unasked files, deps, wrappers, UIs, refactors]
- Exceptions & Prod Safety: [fail-fast catches + exit codes, timeouts (`no hang`), `finally`/`trap` cleanup, `[Step | Cause | Fix]` `stderr` messages, isolated sandbox, rollback]

## Tasks
| # | Task & Target (`file:symbol`) | Agent | Dual-Side Verify (Safe Sandbox) |
|---|---|---|---|
| 1 | [Specific action] | `[agent]` | [Target + adjacent working checks] |

## Done When & Self-Improvement
- [ ] [Primary acceptance criteria + regression lock test added]

## Probes & Risks Caught (`check_plan.py` Required)
| Severity | Finding / Pre-Mortem Failure Mode | Evidence (`file:line` / stdout) | Concrete Fix | Status |
|---|---|---|---|---|
| **HIGH \| MED** | [Realistic failure mode caught before coding] | [Observed `file:line` / probe] | [Fix baked into tasks] | `Fixed ✅` |

- **Critic Score:** `X/10` (`check_plan.py`: `PASS`)
```

---

## 5. Quick Checklist & Auto-Advance Handoff

- [ ] Startup memory/skill-index recall + Pre-Edit Baseline captured
- [ ] `Explicit Non-Goals (NOT Building)` blocks unrequested bloat on Attempt #1
- [ ] All cited files/symbols observed (any gaps tagged `[UNVERIFIED]`)
- [ ] Side-by-Side Comparison (`<= 6` cols if comparing options) + `Must-Preserve` + Prod-Safe Verify defined
- [ ] `<= 10` tasks, `Resource Profile` declared, hygiene verified
- [ ] End with 1 clear prompt (`"Reply Approve / yes / go to run /orchestrate [/create | /enhance]"`); on affirmative, launch the next workflow immediately without requiring the user to retype it
