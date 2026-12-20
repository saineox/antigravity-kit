---
name: plan
description: Create shift-left, live-aligned project plan using project-planner agent. No code writing - only plan file generation.
version: 1.3.0
requires_agents: project-planner
requires_skills: plan-writing, plan-review, architecture
artifact_outputs: implementation-plan
---

# /plan - Project Planning Mode

$ARGUMENTS

## Critical Rules

1. **NO CODE WRITING** — Plan file only.
2. **Shift-Left Startup Alignment (`project-planner`)** — Recall `.agents/memory/` + `~/.gemini/config/SKILL_INDEX.md`, capture live Pre-Edit Baseline, and cite ONLY verified `file:line` / outputs (tag gaps `[UNVERIFIED]`).
3. **Plan Path** — Configured storage path first (`.local_plans/plans/{YYYY-MM-DD}/{NNN}-{slug}.md`), fallback `{task-slug}.md` in project root.
4. **Critic Gate (`plan-review`)** — Run 10-point checklist, Adversarial Reality Check, `Preservation & Prod-Safety Gate`, and `Resource Profile` before presenting.

## Task

Invoke `project-planner` with:

```text
CONTEXT:
- Request: $ARGUMENTS
- Mode: PLANNING ONLY (no code)
- Path: Configured plan-storage path first (fallback: {task-slug}.md)

STEPS:
1. Phase -1 & Phase 0: Memory/SKILL_INDEX recall, Pre-Edit Baseline & Socratic Gate
2. Author plan via `plan-writing` (`Must-Preserve`, Prod Safety & Dual-Side Verify)
3. Audit via `plan-review` (10-point + Reality Check + Preservation/Grounding Gate)
4. Resolve Critic gaps, save plan, report exact path & Critic Score
```

## Expected Output

| Deliverable | Location |
|---|---|
| Plan File | Configured path or `{task-slug}.md` |
| Baseline & Invariants | Inside plan (`Must-Preserve`, `Prod Safety`, `Rollback`) |
| Tasks & Agents | Inside plan (`Dual-Side Verify` per task) |
| Critic & Profile | Inside plan (`X/10`, `Lightweight/Moderate/Heavy`) |

## After Planning

Report path and wait for approval:

```text
[OK] Plan reviewed & saved: <plan-path>
Resource Profile: <Lightweight | Moderate | Heavy> | Critic: <X/10>

Next steps:
- Reply **"Approve"**, **"yes"**, or **"go", "s"** to immediately start `<recommended next workflow: /create | /enhance | /orchestrate>`
- Or request revisions
```

## Next Step (Auto-Advance on `Yes` / `Go` / `Approve`)

On an explicit affirmative (`Approve`, `yes`, `go`, `s`, `go ahead`, `proceed`, `start`), **immediately announce and execute `/orchestrate` (or `/create` / `/enhance`)** using this approved plan without making the user retype the command.
