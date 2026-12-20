---
name: coordinate
description: Lightweight multi-agent coordination using fast-tier parallel research, coordinator synthesis, and isolated parallel execution.
version: 1.1.0
requires_agents: orchestrator
requires_skills: coordinator-mode, parallel-agents
artifact_outputs: coordination-plan, phase-status
---

# /coordinate — Right-Sized Parallel Coordination

$ARGUMENTS

## Critical Rules

1. **Load `coordinator-mode` first** — Read `.agents/skills/coordinator-mode/SKILL.md` and apply its 4-Tier Engine Selector.
2. **Complexity Gate** — If a task touches `1–3` coupled files, handle directly instead of spawning multiple slow workers.
3. **Never delegate understanding** — Synthesize research findings yourself before dispatching any edit worker (*never* write *"based on your findings, fix it"*).
4. **Speed & Isolation** — Use `Model: "flash"` for read-only/verification subagents, `Workspace: "share"` for disjoint parallel writers, and `run_workflow` for `5+` independent items or multi-project `WORKSPACES`.

## Coordination Flow

```text
1. GATE       -> Confirm parallel value (0 subagents if coupled 1-3 files)
2. RESEARCH   -> Parallel read-only workers (Model: "flash", < 200-word briefs)
3. SYNTHESIZE -> Coordinator reconciles root decisions & exact file:line specs
4. EXECUTE    -> Isolated parallel writers (Workspace: "share") or single lane
5. VERIFY     -> Independent verification worker (Model: "flash")
```

## Output Summary

```markdown
[OK] Coordination complete
- **Engine Tier:** [Direct | invoke_subagent | run_workflow | /swarm]
- **Workers Dispatched:** [count + roles/models]
- **Key Findings & Changes:** [consolidated synthesis + exact file paths]
- **Verification:** [commands run & PASS/FAIL]
```

## Next Step

Run `/verify` to validate implementation changes across domains before release.

## Next Step (Auto-Advance on Yes / Go / s)

Ask 1 clear handoff prompt for `/verify`. On **`yes`**, **`go`**, **`s`**, **`approve`**, or **`proceed`**, immediately announce and execute `/verify` without asking the user to retype it.
