---
name: brainstorming
description: Socratic questioning protocol + user communication. MANDATORY for complex requests, new features, or unclear requirements. Includes Preserve-First brownfield baseline, startup production safety, and zero-hallucination citation rules.
when_to_use: "When exploring options before implementation, clarifying requirements, modifying existing code/scripts, or when the user needs creative problem-solving. Use with /brainstorm workflow."
allowed-tools: Read, Glob, Grep
version: 1.2.0
---

# Brainstorming & Communication Protocol

> **MANDATORY:** Use for complex/vague requests, new features, and brownfield updates.

---

## 0. Startup Alignment & Brownfield Gate (BEFORE Questions or Options)

```text
1. RECALL   → If .agents/memory/ exists, read MEMORY.md, issues-resolved.md, and feedback-history.md.
              If ~/.gemini/config/SKILL_INDEX.md exists, note active central skills/workflows.
2. CLASSIFY → Greenfield (empty/new) vs. Brownfield (existing app, script, or program).
3. MAP      → On Brownfield, inspect real files FIRST and build a Working Baseline Map:
              - Working Functions to Preserve (older + newer working behaviors)
              - Target Broken / New Scope (exact behavior changing)
              - Coupling & Prod-Safety Surface (callers, shared state/configs, CLI flags, test target)
4. VERIFY   → Cite ONLY observed file:line paths & symbols. Tag unknowns `[UNVERIFIED]`.
```

### Non-Impact & Shift-Left Production-Safety Rules

- **Non-Impact Restriction:** Existing working functionality MUST NOT be refactored, overwritten, or altered without an explicit, approved Preservation & Impact Plan.
- **Shift-Left Production Safety:** Define backward compatibility, `--dry-run` / `--check` / safe-default behavior, rollback path, and isolated test targets *now* during brainstorm—never leave safety to `/verify` rework.
- **Evidence-or-Unknown:** Never guess existing function behavior, CLI flags, or test results from memory; inspect or tag `[UNVERIFIED — inspect before edit]`.

---

## 🛑 SOCRATIC GATE (ENFORCEMENT)

| Pattern | Action |
|---|---|
| "Build/Create/Make [thing]" without details | 🛑 ASK 3 strategic questions |
| Existing app/script ("Broken old + working new" / "Add without breaking") | 🛑 Confirm Working Baseline + isolation strategy first |
| Complex feature or architecture | 🛑 Clarify before implementing |
| Vague requirements | 🛑 Ask purpose, users, scope, safety constraints |

### 🚫 MANDATORY Protocol Before Implementation

1. **STOP** — Do NOT start coding or editing existing working files.
2. **CHECK** — Run Step 0 (Memory + Skill Index + Brownfield Baseline Map).
3. **ASK** — Minimum 3 blocking/high-leverage questions (skip items already answered in memory/code):
   - 🎯 **Purpose & Target:** Exact behavior to add or fix?
   - 🛡️ **Preservation & Prod Safety:** Which working functions/flags must remain untouched, and how will we test safely (dry-run/temp sandbox)?
   - 📦 **Scope & Isolation:** Additive wrapper/adapter vs. shared-core edit?
4. **WAIT** — Get user decision before handing off to `/plan`.
5. **SAVE / CENTRALIZE** — After session, route workspace facts to `/remember` and reusable skill lessons to central AG Kit via `SKILL_INDEX.md`.

---

## 🧠 Dynamic Question Generation

**⛔ NEVER use static templates.** Read `dynamic-questioning.md` for domain & brownfield question banks.

| Principle | Meaning |
|---|---|
| **Questions Reveal Consequences** | Connect every question to architecture, regression risk, or prod safety |
| **Preserve-First Context** | Separate working older/newer functions from broken/new target before designing |
| **Minimum Viable Questions** | Every question eliminates an implementation or regression fork |
| **Evidence Over Assumptions** | Cite observed `file:line` coupling; never guess uninspected behavior |

### Mandatory Option Comparison Format

```markdown
### [PRIORITY] **[DECISION POINT]**
**Question:** [Clear question grounded in observed files]
**Why This Matters:** [Architectural, regression, or prod-safety consequence]

| Option | Weight | Deps | Existing Impact | Prod Safety | Pros | Cons |
|---|---|---|---|---|---|---|
| A | Lightweight | Native / Existing | Zero-Touch Additive | Isolated / Dry-Run | [+] | [-] |

**If Not Specified:** [Safe default + rationale]
```

---

## Progress, Errors & Communication

- **Status Icons:** `✅` Completed | `🔄` Running | `⏳` Waiting | `❌` Error | `⚠️` Warning
- **Error Pattern:** 1. Acknowledge → 2. Explain root cause with raw evidence → 3. Offer isolated fix options with trade-offs & rollback → 4. Ask before mutating.
- **Completion Structure:** 1. Confirm outcome → 2. List changed files & dual-side verification proof → 3. Emit any `[Local Memory]` / `[Central Skill]` self-improvement candidate → 4. Suggest next step.

### Anti-Patterns (AVOID)

| Anti-Pattern | Why |
|---|---|
| Proposing rewrites without mapping working functions | Breaks older/newer working code ("fix-old / break-new" ping-pong) |
| Assuming uninspected code behavior or CLI flags | Hallucination risk → read `file:line` or tag `[UNVERIFIED]` |
| Deferring prod safety & dry-run design until `/verify` | Causes end-of-cycle rework loops |
| Mixing workspace secrets/facts into central skills | Pollutes shared kits; classify scope first |
