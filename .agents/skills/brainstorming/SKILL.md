---
name: brainstorming
description: Socratic questioning protocol + user communication. MANDATORY for complex requests, new features, or unclear requirements. Includes Preserve-First brownfield baseline, Vigilant Prompt Refiner (Non-Goals), side-by-side comparison, startup production safety, and zero-hallucination citation rules.
when_to_use: "When exploring options before implementation, clarifying requirements, modifying existing code/scripts, or when the user needs creative problem-solving. Use with /brainstorm workflow."
allowed-tools: Read, Glob, Grep
version: 1.5.0
---

# Brainstorming & Communication Protocol

> **MANDATORY:** Use for complex/vague requests, new features, and brownfield updates.

---

## 0. Startup Alignment & Brownfield Gate (BEFORE Refiner or Options)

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

### 0.5 Vigilant Prompt Refiner (Anti-Bloat & First-Attempt Gate)

Run *after* Step 0 inspection (never before reading files, so zero unasked specs are invented). Output a crisp **3–4 line Intent & Boundary Lock** (even on strong prompts, tighten exclusions so AI never generates unwanted extras on Attempt #1):

- **Refined Objective:** `[1 concrete sentence anchored to observed file:line]`
- **Explicit Non-Goals (`NOT Building`):** `[no unrequested files/UI/wrappers/deps, no touching Must-Preserve working code, defer v2 extras]`
- **Prod Safety & Done Check:** `[isolated verify target + failure/timeout handling + acceptance proof]`

### Non-Impact & Shift-Left Production-Safety Rules

- **Non-Impact Restriction:** Existing working functionality MUST NOT be refactored, overwritten, or altered without an explicit, approved Preservation & Impact Plan.
- **Shift-Left Production Safety:** Define backward compatibility, `--dry-run` / `--check` / safe defaults, bounded timeouts (no hang), explicit fail-fast exceptions (`stderr` + non-zero exit), rollback path, and isolated test targets *now*—never defer safety to `/verify` rework.
- **Evidence-or-Unknown:** Never guess existing function behavior, CLI flags, or test results from memory; inspect or tag `[UNVERIFIED — inspect before edit]`.

---

## 🛑 SOCRATIC GATE (ENFORCEMENT)

| Pattern | Action |
|---|---|
| "Build/Create/Make [thing]" without details | 🛑 Refine intent + ASK 3 strategic questions |
| Existing app/script ("Broken old + working new" / "Add without breaking") | 🛑 Confirm Working Baseline + Non-Goals + isolation strategy first |
| Complex / vague requirements | 🛑 Clarify purpose, users, exclusions, safety constraints |

### 🚫 MANDATORY Protocol Before Implementation

1. **STOP** — Do NOT start coding or editing existing working files.
2. **CHECK & REFINE** — Run Step 0 (Baseline) + Step 0.5 (Intent & `Explicit Non-Goals` Lock).
3. **ASK** — Minimum 3 blocking/high-leverage questions (skip items already answered in memory/code):
   - 🎯 **Purpose & Exclusions:** Exact behavior wanted AND what is explicitly out of scope?
   - 🛡️ **Preservation & Prod Safety:** Which working functions/flags stay untouched, and what safe sandbox (`--dry-run`/temp dir) verifies it?
   - 📦 **Scope & Isolation:** Additive wrapper/adapter vs. shared-core edit?
4. **WAIT** — Ask 1 crisp handoff question (e.g., `"Proceed with /plan for Option [X]?"`). On any clear affirmative (`yes`, `go`, `proceed`, `approve`, `start`), **immediately execute `/plan`** carrying forward the `Must-Preserve` & `Explicit Non-Goals` lock without asking the user to retype `/plan`.
5. **SAVE / CENTRALIZE** — After session, route workspace facts to `/remember` and reusable skill lessons to central AG Kit via `SKILL_INDEX.md`.

---

## 🧠 Dynamic Question Generation & Side-by-Side Comparison

**⛔ NEVER use static templates.** Read `dynamic-questioning.md` for domain & brownfield question banks.

| Principle | Meaning |
|---|---|
| **Questions Reveal Consequences** | Connect every question to architecture, regression risk, or prod safety |
| **Preserve-First Context** | Separate working older/newer functions from broken/new target before designing |
| **Minimum Viable Questions** | Every question eliminates an implementation, bloat, or regression fork |
| **Evidence Over Assumptions** | Cite observed `file:line` coupling; never guess uninspected behavior |

### Mandatory Transposed Comparison Format (`Criteria Rows × Option Columns`)

Always render competing options **side-by-side in ONE transposed comparison table** (criteria as rows, `Option A / B / C` as columns—never stack vertically or squish 7+ columns):

```markdown
| Criterion | Option A: [Name] | Option B: [Name] (⭐ Recommended) | Option C: [Name] |
|---|---|---|---|
| **Approach** | [1-line summary] | [1-line summary] | [1-line summary] |
| **Weight & Deps** | `Lightweight` · Native | `Lightweight` · Existing | `Moderate` · New |
| **Existing Impact** | `Zero-Touch Additive` | `Isolated Adapter` | `Shared-Core Edit` |
| **Prod & Error Safety** | Dry-run + timeout + clear `stderr` | Dual-side check + rollback | Requires migration guard |
| **✅ Pros** | [key benefit] | [key benefit] | [key benefit] |
| **❌ Cons** | [main trade-off] | [main trade-off] | [main trade-off] |
| **📊 Effort** | Low | Low–Med | High |

**If Not Specified:** Option [X] + rationale.
```

---

## Progress, Errors & Communication

- **Status Icons:** `✅` Completed | `🔄` Running | `⏳` Waiting | `❌` Error | `⚠️` Warning
- **Error Pattern:** Acknowledge → Explain root cause with raw evidence → Offer isolated fix options side-by-side with rollback → Ask before mutating.

### Anti-Patterns (AVOID)

| Anti-Pattern | Why |
|---|---|
| Rewriting prompts before reading code | Invents unasked specs/hallucinations instead of grounding in `file:line` |
| Omitting `Explicit Non-Goals (NOT Building)` | Causes AI to over-generate unwanted files, abstractions, or deps |
| Stacking Option A/B/C vertically | Forces scrolling; hides side-by-side pros/cons and weight trade-offs |
| Proposing rewrites without mapping working functions | Breaks older/newer working code ("fix-old / break-new" ping-pong) |
