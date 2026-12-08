---
name: orchestrate
description: Coordinate multiple agents for complex tasks requiring multi-domain expertise.
version: 1.1.0
requires_agents: orchestrator
requires_skills: parallel-agents, coordinator-mode
artifact_outputs: task-graph, coordination-status, final-synthesis
---

# Multi-Agent Orchestration

Task: $ARGUMENTS

## Minimum Agent Requirement

**MINIMUM 3 DIFFERENT AGENTS.** Fewer than 3 is delegation, not orchestration. Verify `invoked_agents >= 3` before completing.

### Agent Selection Matrix

| Task | Minimum Agents |
|------|----------------|
| Web App | `frontend-specialist`, `backend-specialist`, `test-engineer` |
| API | `backend-specialist`, `security-auditor`, `test-engineer` |
| UI/Design | `frontend-specialist`, `seo-specialist`, `performance-optimizer` |
| Database | `database-architect`, `backend-specialist`, `security-auditor` |
| Full Stack | `project-planner`, `frontend-specialist`, `backend-specialist`, `devops-engineer` |
| Infra/SRE | `linux-infra-sre`, `openshift-sre`, `devops-engineer` |
| Debug | `debugger`, `explorer-agent`, `test-engineer` |
| Security | `security-auditor`, `penetration-tester`, `devops-engineer` |

See [ARCHITECTURE.md](../ARCHITECTURE.md) for the live agent inventory and [request-routing.md](../rules/request-routing.md) for domain routing rules.

## Pre-Flight Mode Check

| Mode | Task | Action |
|------|------|--------|
| `plan` | Any | Proceed planning-first |
| `edit` | Simple | Proceed directly |
| `edit` | Complex | Ask to switch to plan mode |
| `ask` | Any | Ask to switch to edit/plan mode |

## Strict 2-Phase Orchestration

### Phase 1: Planning (Sequential — No Parallel Agents)

1. Invoke `project-planner` (optional `explorer-agent`). No other agents run here.
2. Save plan to configured workspace/global plan-storage path first (e.g., `.local_plans/plans/{YYYY-MM-DD}/{NNN}-{slug}.md`); fallback `{task-slug}.md` in project root.
3. **Checkpoint:** Stop, report plan path, ask `Approve plan? (Y/N)`. Never enter Phase 2 without explicit approval.

### Phase 2: Implementation

Execute in three ordered stages:

1. **Read-Parallel:** Audit/discovery agents run concurrently without mutating files.
2. **Write-Sequential (File Mutation Exclusivity):** Only ONE agent edits any file per turn. Parallel writes are allowed ONLY across strictly disjoint file sets (Foundation -> Core -> Polish).
3. **Verify-Parallel:** Lint, security scan, and test agents run concurrently after writes finish.

### Domain Tie-Breaker Protocol

When specialists conflict on a shared interface, the domain authority governs its layer:

- **SRE/Infra:** network routing and security boundaries
- **Backend/Frontend:** implementation syntax in its layer
- **`security-auditor`:** veto on unsafe auth or secrets
- Record every ruling in the Orchestration Report

## Mandatory Context Passing

Every subagent call MUST include:

1. **Original User Request:** Verbatim prompt
2. **Decisions Made:** Socratic Q&A answers
3. **Previous Agent Work:** Completed work and touched files
4. **Current Plan State:** Active plan path and phase

## Mandatory Verification Scripts

```bash
python .agents/skills/vulnerability-scanner/scripts/security_scan.py .
python .agents/skills/lint-and-validate/scripts/lint_runner.py .
```

## Output Format

```markdown
## Orchestration Report
- **Task:** [summary] | **Mode:** [mode] | **Plan:** [path]

### Agents Invoked (MIN 3)
| # | Agent | Focus | Status |
|---|-------|-------|--------|
| 1 | project-planner | Plan | PASS |
| 2 | backend-specialist | Core | PASS |
| 3 | test-engineer | Tests | PASS |

### Verification & Rulings
- **Scripts:** security_scan.py, lint_runner.py
- **Domain Rulings:** [rulings or None]
- **Findings:** [1-line per agent]

### Deliverables & Summary
- [ ] Plan approved | [ ] Implemented | [ ] Verified
[One-paragraph synthesis]
```

## Exit Gate

Before marking orchestration complete, verify:

1. `invoked_agents >= 3`
2. `security_scan.py` and `lint_runner.py` executed
3. Orchestration Report generated with agents and rulings

If any check fails, invoke missing agents or run scripts first.

---

## Next Step

Run `/verify` for empirical integration checks, then `/deploy` for release.
