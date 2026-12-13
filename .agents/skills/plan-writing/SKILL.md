---
name: plan-writing
description: Structured task planning with Shift-Left startup alignment, Brownfield Preservation, Production Safety, zero-hallucination citations, and dual-side verification. Use when implementing features, refactoring, or any multi-step work.
when_to_use: "When creating structured task plans, breaking down features into tasks, or defining verification criteria. Use with /plan workflow."
allowed-tools: Read, Glob, Grep
version: 1.3.0
---

# Plan Writing

> Concise, live-aligned, verifiable task plans. **Start production-safe from Task 1 — zero late rework.**

---

## 1. Shift-Left Startup Alignment (Before Writing Any Task)

1. **Recall First:** Read `.agents/memory/{MEMORY,issues-resolved,feedback-history}.md` (if present) and `~/.gemini/config/SKILL_INDEX.md` (if present) so past lessons constrain the plan upfront.
2. **Capture Pre-Edit Baseline:** Inspect live files/tests and record exact baseline status (commands + pass/fail counts) before planning edits.
3. **Evidence-or-Unknown Rule:** Cite ONLY observed `file:line` paths, symbols, and flags verified in-session. Tag anything uninspected `[UNVERIFIED — inspect before edit]` — never guess.

---

## 2. Task Breakdown & Preservation Rules

- **Small & Ordered:** 5–10 actionable tasks max (`2–5` min each); explicit blockers first; **Verification is always LAST**.
- **Plan Path:** Honor workspace/global storage rules first (`.local_plans/plans/{YYYY-MM-DD}/{NNN}-{slug}.md`), fallback `{task-slug}.md` in project root. **NEVER** store plans inside `.agents/` or `/tmp`.
- **Native-First & Zero Duplicate Deps:** Reuse OS/runtime built-ins (PowerShell, Python stdlib, Node `node:*`) and existing repo packages; declare **Resource Profile:** `Lightweight | Moderate | Heavy`.
- **Brownfield & Production-Safety Contract (Mandatory for existing apps/scripts):**
  - **Must-Preserve & Off-Limits:** Explicitly list working older & newer functions/flags/contracts that MUST remain unbroken.
  - **Prod-Safe Isolation:** Prefer additive wrappers/adapters/safe defaults; design `--dry-run`/`--check`/`-WhatIf`, atomic writes, and rollback paths upfront.
  - **Safe Verify Target & Dual-Side Proof:** Every task specifies exact proof in an isolated sandbox (temp dir/dry-run/mock, never live prod) covering **(a)** target change AND **(b)** adjacent working functions.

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
- Goal: [One sentence]
- Baseline: `[exact command]` -> `[observed output]` (Observed `file:line` couplings)

## Must-Preserve Invariants & Prod-Safety Guard
- Off-Limits / Keep Working: [existing older + newer functions/CLI flags]
- Prod Safety: [isolated test sandbox, `--dry-run` / safe defaults, rollback command]

## Tasks
- [ ] Task 1: [Specific `file:symbol` action] -> Verify (Dual-Side + Safe): [Exact check]
- [ ] Task 2: [Verification & Regression Gate] -> Verify: [Target + adjacent functions pass]

## Done When & Self-Improvement
- [ ] [Primary acceptance criteria + regression lock test added]
```

---

## 5. Quick Checklist

- [ ] Startup memory/skill-index recall + Pre-Edit Baseline captured
- [ ] All cited files/symbols observed (any gaps tagged `[UNVERIFIED]`)
- [ ] `Must-Preserve`, Prod-Safe Sandbox, Rollback & Dual-Side Verify defined
- [ ] `<= 10` tasks, `Resource Profile` declared, hygiene verified
