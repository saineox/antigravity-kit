---
name: orchestrate
description: Right-sized multi-agent SDLC orchestration with planning approval, parallel baseline/isolation, production-safe dual-side verification, and self-improvement capture.
version: 1.5.0
requires_agents: orchestrator
requires_skills: parallel-agents, coordinator-mode, verify-changes
artifact_outputs: task-graph, coordination-status, final-synthesis
---

# Multi-Agent Orchestration

Task: $ARGUMENTS

## 1. Right-Sized Engine & Specialist Gate

Choose the **minimum effective specialist set** (for `1–3` coupled files, execute directly with 0 spawn overhead):

| Domain Scope | Core Specialists (Minimum Effective) |
|---|---|
| Web App / API | `backend-specialist`, `frontend-specialist` or `security-auditor`, `test-engineer` |
| Database + API | `database-architect`, `backend-specialist`, `test-engineer` |
| Infra / SRE | `linux-infra-sre` or `openshift-sre`, `devops-engineer` |
| Complex Incident | `debugger`, domain SRE or `test-engineer` |
| Security Hardening | `security-auditor`, domain specialist, `test-engineer` |

See [ARCHITECTURE.md](../ARCHITECTURE.md) and [request-routing.md](../rules/request-routing.md) for routing rules.

## 2. Native Execution Optimization (`coordinator-mode` Tiering)

- **Parallel Baseline + Discovery (`Model: "flash"`):** Run Pre-Edit Baseline checks and caller/coupling discovery concurrently (`inherit` workspace) before any edit.
- **Disjoint Parallel Writes (`Workspace: "share"`):** Concurrent writers allowed across strictly disjoint files only; sequentialize shared files/manifests (`Foundation -> Core -> Polish`).
- **Bulk / Multi-Repo Fan-Out (`run_workflow`):** Use Python `parallel()` / `pipeline()` for `5+` independent items or `WORKSPACES`; reserve `/swarm` strictly for explicit swarm requests.

## 3. Strict 2-Phase Preserve-First Flow

### Phase 1: Planning & Baseline (Sequential)
1. Invoke `project-planner` (recall memory + `~/.gemini/config/SKILL_INDEX.md` + capture Pre-Edit Baseline + `Must-Preserve` invariants).
2. Save reviewed plan to `.local_plans/plans/{YYYY-MM-DD}/{NNN}-{slug}.md` (fallback `{task-slug}.md`).
3. **Pre-Execution Plan Gate (`0` LLM tokens):** Run `python .agents/scripts/check_plan.py <plan-path>` before modifying any file. If it fails (missing invariants, fake `10/10` with `0` probes, or open `BLOCKER`), route back to `/plan` (`plan-critic`).
4. **Checkpoint:** Report plan path and wait for `[A]` Approve / `[Y/S]` Yes. Never mutate files before approval.

### Phase 2: Execution & Domain Tie-Breaker
1. **Baseline & Map (`flash`)** → **Write-Isolated (`Workspace: "share"` with `Off-Limits` & `Prod-Safe Sandbox`)** → **Parallel Dual-Side Verify (`flash`)**.
2. **Tie-Breaker Authority:** User safety/security (`security-auditor` veto) > Non-regression of working baseline > Layer syntax (`SRE` network, `Backend/Frontend` code).
3. **Mandatory Context in Briefs:** Goal, Socratic decisions, `Must-Preserve` off-limits, safe verify sandbox, touched files, and plan path.

## 4. Production-Safe Verification & Exit Gate

```bash
python .agents/skills/vulnerability-scanner/scripts/security_scan.py .
python .agents/skills/lint-and-validate/scripts/lint_runner.py .
```

Before completing, verify with literal outputs: *(1)* plan approved, *(2)* Side A (target) + Side B (existing older/newer working behavior) verified in a non-destructive sandbox, *(3)* `security_scan.py` & `lint_runner.py` passed, and *(4)* concise Orchestration Report covers agents, literal evidence, and any `[Local Memory]` / `[Central AG Kit]` self-improvement candidate.

---

## Next Step (Auto-Advance on A / Y / S)

Next: `/verify` — **`[A]` Approve · `[Y/S]` Yes**
