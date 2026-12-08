---
name: plan-writing
description: Structured task planning with clear breakdowns, dependencies, and verification criteria. Use when implementing features, refactoring, or any multi-step work.
when_to_use: "When creating structured task plans, breaking down features into tasks, or defining verification criteria. Use with /plan workflow."
allowed-tools: Read, Glob, Grep
version: 1.2.0
---

# Plan Writing

> Concise, actionable, verifiable task plans. **NO fixed templates — tailor each plan.**

---

## 1. Task Breakdown Rules

### Small, Focused Tasks

- 5–10 actionable tasks max (2–5 min each)
- One clear outcome per task
- Split any plan longer than 1 page

### Clear Verification

- Define exact proof (command, status code, UI check)
- Never write vague checks ("verify it works")

### Logical Ordering

- Identify dependencies and parallel tracks
- Highlight the critical path
- **Verification is always LAST**

### Plan File Path & Dynamic Naming

- Honor workspace/global plan-storage rules **first** (e.g., `.local_plans/plans/{YYYY-MM-DD}/{NNN}-{slug}.md`)
- Fall back to `{task-slug}.md` in the **project root** when no dedicated rule is configured
- **NEVER** store plans inside `.agents/` or `/tmp`

---

## 2. Six Planning Principles

1. **Keep It Short:** One concise line per task; skip micro-steps.
2. **Be Specific:** Name exact files, symbols, and commands.
3. **Adapt by Work Type:**
   - **New Project:** Tech stack → MVP → file layout
   - **Feature:** Affected files → dependencies → verification
   - **Bug Fix:** Root cause → file/line change → regression test
4. **Project-Specific Scripts Only:**
   - Frontend: `ux_audit.py`, `accessibility_checker.py`
   - Backend: `api_validator.py`, `security_scan.py`
   - Mobile: `mobile_audit.py`
   - Database: `schema_validator.py`
   - Only include scripts matching touched layers
5. **Simple Empirical Verification:**
   - Direct checks (`curl localhost:3000/health` → `200`, `npm test` passes)
6. **Native-First & Zero Duplicate Dependencies:**
   - Reuse OS/runtime built-ins (PowerShell, Python stdlib, Node `node:*`) first
   - Reuse existing repo packages; never add duplicate libraries
   - Declare **Resource Profile:** `Lightweight` | `Moderate` | `Heavy`

---

## 3. Plan Hygiene & Portability

- **No Secrets / Internal Topology:** Never embed real tokens, secrets, internal FQDNs, or corporate IPs. Use `<PLACEHOLDER>` or RFC 5737 examples (`192.0.2.10`, `bastion.example.internal`).
- **NTFS-Safe Filenames:** Avoid `:`, `*`, `?`, `"`, `<`, `>`, `|` in filenames and timestamps (use `2026-10-12_14-05`).

---

## 4. Minimal Plan Structure

```markdown
# [Task Name]

**Resource Profile:** Lightweight | Moderate | Heavy (Native / Existing / New)

## Goal
One sentence: What are we building or fixing?

## Tasks
- [ ] Task 1: [Specific action] → Verify: [Exact check]
- [ ] Task 2: [Specific action] → Verify: [Exact check]
- [ ] Task 3: [Verification] → Verify: [Expected output]

## Done When
- [ ] [Primary acceptance criteria]

## Notes
[Risks, edge cases, or rollback notes]
```

---

## 5. Quick Checklist

- [ ] 1-sentence Goal
- [ ] ≤10 specific, verifiable tasks
- [ ] Native-First Resource Profile declared
- [ ] Secret/FQDN/NTFS filename hygiene verified
- [ ] Mark `[x]` as tasks complete

---

## 6. When to Use

- New project from scratch
- Multi-file feature or refactor
- Complex bug investigation & fix
