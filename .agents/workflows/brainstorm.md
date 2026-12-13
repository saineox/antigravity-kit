---
name: brainstorm
description: Structured brainstorming for projects and features with Preserve-First brownfield baseline, startup production safety, and zero-hallucination citations.
version: 1.2.0
requires_agents: project-planner, code-archaeologist
requires_skills: brainstorming
artifact_outputs: discovery-notes, decision-summary
---

# /brainstorm - Preserve-First Idea Exploration

$ARGUMENTS

---

## Behavior (No Code — Ideas & Impact Only)

1. **Startup Alignment & Baseline Gate (`brainstorming` Step 0)**
   - Read `.agents/memory/{MEMORY,issues-resolved,feedback-history}.md` (if present) and `~/.gemini/config/SKILL_INDEX.md` (if present).
   - Classify **Greenfield** vs. **Brownfield (existing app/script/program)**.
   - On Brownfield, inspect real files FIRST and document:
     - **Working Baseline (`Must-Preserve`):** Older AND newer working functions/CLI flags (`file:line` observed) that MUST NOT break.
     - **Target Scope & Shared Coupling:** Exact broken/new target, callers, shared state, and test coverage (tag unknowns `[UNVERIFIED]`).
     - **Shift-Left Prod Safety:** Backward compatibility, `--dry-run`/safe defaults, isolated verify target, and rollback path.

2. **Generate 3+ Options (`Existing Impact` & `Prod Safety` Required)**
   - Compare at least 3 approaches (prefer additive wrappers / Strangler Fig over risky shared rewrites).
   - Never propose changing working functionality without an explicit Preservation & Impact Plan.

3. **Recommend & Hand Off Invariant Lock**
   - Summarize trade-offs, declare the **Preserve-First Invariant Lock**, and wait for user choice before planning.

---

## Output Format

```markdown
## 🧠 Brainstorm: [Topic]

### Context & Observed Baseline
- **Mode:** [Greenfield | Brownfield]
- **Working Functions to Preserve:** `[symbol @ file:line]` (older + newer)
- **Target Scope & Coupling:** [observed details; `[UNVERIFIED]` for any unread parts]

---

### Option A: [Name]
[Description]
- **Weight & Deps:** `Lightweight | Moderate | Heavy` · [Native / Existing / New]
- **Existing Impact:** `Zero-Touch Additive | Isolated Adapter | Shared-Core Edit`
- **Prod Safety:** [Dry-run / isolated verify / rollback path]
- ✅ **Pros:** [benefits] | ❌ **Cons:** [drawbacks] | 📊 **Effort:** Low | Medium | High

*(Repeat for Option B & Option C)*

---

## 💡 Recommendation & Invariant Lock
**Option [X]** because [reasoning].
- **Must-Preserve Invariants for `/plan`:** [list]

What direction would you like to explore?
```

## 🔗 Next Step

After choosing a direction:
- Run `/plan <chosen option>` to lock the Preservation & Prod-Safety Plan before editing (then `/create` for greenfield builds, `/enhance` for existing apps/scripts, or `/orchestrate` for multi-domain work).
- For an already-specified greenfield app/script with zero ambiguity: run `/create <target>` (which includes Non-Empty Workspace Guard + `/plan` gate).
