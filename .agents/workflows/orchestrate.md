---
name: orchestrate
description: Right-sized multi-agent SDLC orchestration with planning approval, native parallel isolation, and verification gates.
version: 1.2.0
requires_agents: orchestrator
requires_skills: parallel-agents, coordinator-mode
artifact_outputs: task-graph, coordination-status, final-synthesis
---

# Multi-Agent Orchestration

Task: $ARGUMENTS

## 1. Right-Sized Engine & Specialist Gate

Choose the **minimum effective specialist set** (never spawn idle agents to hit an arbitrary quota; coupled 1–2 file fixes route to a single specialist directly):

| Domain Scope | Core Specialists (Minimum Effective) |
|---|---|
| Web App / API | `backend-specialist`, `frontend-specialist` or `security-auditor`, `test-engineer` |
| Database + API | `database-architect`, `backend-specialist`, `test-engineer` |
| Infra / SRE | `linux-infra-sre` or `openshift-sre`, `devops-engineer` |
| Complex Incident | `debugger`, domain SRE or `test-engineer` |
| Security Hardening | `security-auditor`, domain specialist, `test-engineer` |

See [ARCHITECTURE.md](../ARCHITECTURE.md) for the live agent inventory and [request-routing.md](../rules/request-routing.md) for domain routing rules.

## 2. Native Execution Optimization (`coordinator-mode` Tiering)

- **Read-Parallel (`Model: "flash"`):** Run discovery/audit subagents concurrently (`inherit` workspace, fast `flash` model) instead of slow heavy models.
- **Disjoint Parallel Writes (`Workspace: "share"`):** Concurrent authors are allowed across strictly disjoint files using `Workspace: "share"` (isolated working copies sharing `.git`); sequentialize edits that share a file or manifest (`Foundation -> Core -> Polish`).
- **Bulk / Multi-Repo Fan-Out (`run_workflow`):** For `5+` independent items or multi-folder `WORKSPACES`, use Python `parallel()` / `pipeline()` with typed schemas instead of chatty multi-agent loops.
- **Explicit `/swarm` Only:** Reserve shared-board `/swarm` strictly for massive independent builds when requested.

## 3. Strict 2-Phase SDLC Flow

### Phase 1: Planning (Sequential)
1. Invoke `project-planner` (optional `flash` `explorer-agent` lookup).
2. Save plan to `.local_plans/plans/{YYYY-MM-DD}/{NNN}-{slug}.md` (fallback `{task-slug}.md` in project root).
3. **Checkpoint:** Report plan path and ask `Approve plan? (Y/N)`. Never mutate files before approval.

### Phase 2: Execution & Domain Tie-Breaker
1. **Read-Parallel** (`flash`) → **Write-Isolated** (`Workspace: "share"` on disjoint paths, or sequential on shared state) → **Verify-Parallel** (`flash` lint + security + tests).
2. **Tie-Breaker Authority:** SRE/Infra governs network/boundaries; Backend/Frontend governs layer syntax; `security-auditor` holds veto on auth/secrets.
3. **Mandatory Context in Briefs:** Goal, Socratic decisions, touched files from prior steps, and active plan path.

## 4. Verification Scripts & Exit Gate

```bash
python .agents/skills/vulnerability-scanner/scripts/security_scan.py .
python .agents/skills/lint-and-validate/scripts/lint_runner.py .
```

Before completing, verify: *(1)* plan was approved, *(2)* minimum effective specialists completed cleanly, *(3)* `security_scan.py` & `lint_runner.py` passed, and *(4)* concise Orchestration Report covers agents, domain rulings, and deliverables.

## Next Step

Run `/verify` for empirical integration checks, then `/deploy` for release.
