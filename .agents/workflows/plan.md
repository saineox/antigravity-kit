---
name: plan
description: Create project plan using project-planner agent. No code writing - only plan file generation.
version: 1.1.0
requires_agents: project-planner
requires_skills: plan-writing, plan-review, architecture
artifact_outputs: implementation-plan
---

# /plan - Project Planning Mode

$ARGUMENTS

## Critical Rules

1. **NO CODE WRITING** — Plan file only.
2. **Use `project-planner`** — Run Phase -1 (Context Check) and Phase 0 (Socratic Gate).
3. **Plan Path** — Configured plan-storage path first (`.local_plans/plans/{YYYY-MM-DD}/{NNN}-{slug}.md`), fallback `{task-slug}.md` in project root.
4. **Critic Gate (`plan-review`)** — Run 10-point checklist, Adversarial Reality Check, and Resource Profile (`Lightweight | Moderate | Heavy`) before presenting.

## Task

Invoke `project-planner` with:

```text
CONTEXT:
- Request: $ARGUMENTS
- Mode: PLANNING ONLY (no code)
- Path: Configured plan-storage path first (fallback: {task-slug}.md)

STEPS:
1. Phase -1 (Context Check) & Phase 0 (Socratic Gate)
2. Author plan via `plan-writing` (tasks, agents, Phase X checks)
3. Audit via `plan-review` (10-point + Reality Check + Resource Profile)
4. Resolve Critic gaps, save plan, report exact path
```

## Expected Output

| Deliverable | Location |
|-------------|----------|
| Plan File | Configured path or `{task-slug}.md` |
| Tasks & Agents | Inside plan |
| Critic & Profile | Inside plan |
| Verification | Phase X in plan |

## After Planning

Report path and wait for approval:

```text
[OK] Plan reviewed & saved: <plan-path>
Resource Profile: <Lightweight | Moderate | Heavy>

Next steps:
- Approve to implement
- Or request revisions
```

## Next Step

After approval, run `/create` or `/orchestrate`.
