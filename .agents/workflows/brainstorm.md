---
name: brainstorm
description: Structured brainstorming with Vigilant Prompt Refiner (Non-Goals), Preserve-First brownfield baseline, side-by-side options matrix, startup production safety, and zero-hallucination citations.
version: 1.5.0
requires_agents: project-planner, code-archaeologist
requires_skills: brainstorming
artifact_outputs: discovery-notes, decision-summary
---

# /brainstorm - Vigilant, Comparative & Preserve-First Exploration

$ARGUMENTS

---

## Behavior (No Code — Ideas, Non-Goals & Comparison Only)

1. **Startup Alignment & Baseline Gate (`brainstorming` Step 0)**
   - Read `.agents/memory/{MEMORY,issues-resolved,feedback-history}.md` (if present) and `~/.gemini/config/SKILL_INDEX.md` (if present).
   - Classify **Greenfield** vs. **Brownfield (existing app/script/program)**.
   - On Brownfield, inspect real files FIRST and document:
     - **Working Baseline (`Must-Preserve`):** Older AND newer working functions/CLI flags (`file:line` observed) that MUST NOT break.
     - **Target Scope & Coupling:** Broken/new target, callers, shared state, test coverage (tag gaps `[UNVERIFIED]`).
     - **Shift-Left Prod Safety:** Backward compatibility, `--dry-run`/safe defaults, timeouts (`no hang`), fail-fast exception handling (`stderr`), isolated verify target, and rollback path.

2. **Vigilant Prompt Refiner (Step 0.5 — Anti-Bloat Lock)**
   - Grounded strictly in Step 0 observations (never invent specs before reading files), present a compact `3–4` line **Refined Intent & Boundary Lock**:
     - `Objective` | `Explicit Non-Goals (NOT Building)` | `Prod Safety & Done Check`.

3. **Compare 3+ Options in Transposed Matrix (`Criteria Rows × Option Columns`)**
   - Render all options in **ONE transposed comparison table** (`Criterion | Option A | Option B | Option C`)—never stack Option A/B/C vertically—covering `Approach`, `Weight & Deps`, `Existing Impact`, `Prod & Error Safety`, `✅ Pros`, `❌ Cons`, and `📊 Effort`.

4. **Recommend & Hand Off Invariant Lock**
   - State recommendation, confirm `Must-Preserve` + `Non-Goals` lock, and wait for user choice before planning.

---

## Output Format

```markdown
## 🧠 Brainstorm: [Topic]

### Context & Vigilant Intent Lock
- **Mode & Baseline:** [Greenfield | Brownfield] · Preserve `[symbol @ file:line]` (older + newer)
- **Refined Objective:** [1 concrete sentence grounded in observed files; `[UNVERIFIED]` for unread parts]
- **Explicit Non-Goals (`NOT Building`):** [unrequested files/UIs/wrappers/deps/refactors excluded]
- **Prod Safety & Done Check:** [isolated sandbox + acceptance check]

---

### ⚖️ Options Compared (Criteria Rows × Option Columns)

| Criterion | Option A: [Name] | Option B: [Name] (⭐ Recommended) | Option C: [Name] |
|---|---|---|---|
| **Approach** | [1-line summary] | [1-line summary] | [1-line summary] |
| **Weight & Deps** | `Lightweight` · Native | `Lightweight` · Existing | `Moderate` · New |
| **Existing Impact** | `Zero-Touch Additive` | `Isolated Adapter` | `Shared-Core Edit` |
| **Prod & Error Safety** | Dry-run + timeout + clear `stderr` | Dual-side verify + rollback | Migration guard required |
| **✅ Pros** | [benefits] | [benefits] | [benefits] |
| **❌ Cons** | [drawbacks] | [drawbacks] | [drawbacks] |
| **📊 Effort** | Low | Low–Med | High |

---

## 💡 Recommendation & Invariant Lock
**Option [X]** because [reasoning].
- **Must-Preserve & Non-Goals Lock for `/plan`:** [list]

What direction would you like to explore?
```

## 🔗 Next Step (Auto-Advance on `Yes` / `Go`)

After presenting options, ask 1 clear handoff prompt (e.g., `"Proceed with /plan for Option A?"`).
- **If the user replies affirmatively (`yes`, `go`, `s`, `go ahead`, `proceed`, `start`, `next`, or selects an option confirming the handoff):** Immediately launch and execute `/plan <chosen option>` (carrying forward `Must-Preserve` + `Explicit Non-Goals` — never ask them to retype `/plan`).
- **Manual overrides:** Run `/plan <chosen option>`, `/create <target>` (tiny specified greenfield only), `/enhance`, or `/orchestrate`.
