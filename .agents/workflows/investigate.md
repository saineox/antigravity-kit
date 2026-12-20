---
name: investigate
description: Read-only root-cause investigation workflow for production, DevOps, pipeline, and code incidents with effectiveness % solution scoring and conditional handoff to /debug.
version: 1.1.0
requires_agents: debugger
requires_skills: systematic-debugging
artifact_outputs: investigation-report
---

# /investigate - Read-Only Root-Cause & Effectiveness Analysis

$ARGUMENTS

---

## Purpose

Activates **INVESTIGATE mode** for strictly **read-only** triage and root-cause identification across production services, DevOps infrastructure, CI/CD pipelines, and application code. Unlike `/debug`, `/investigate` **never modifies files or mutates live environments** — it isolates the core problem, ranks candidate solutions by **Effectiveness %**, and pauses for your approval before handing off to `/debug` to fix.

---

## Strict Read-Only Guardrail (MANDATORY)

- **Workspace:** No file edits, no writes, no patches, no package installs.
- **Infrastructure & Pipelines:** Only non-mutating, read-only diagnostic commands are permitted:
  - ✅ Allowed: `git status/diff/log`, `oc get/describe/logs`, `kubectl get/describe/logs`, `virsh list/dominfo`, `systemctl status`, `journalctl -n`, CI/CD build/stage log inspection, `curl -I` / `GET` health checks.
  - 🛑 Blocked: `oc apply/delete/patch`, `kubectl apply/delete/patch`, `virsh destroy/undefine`, `hammer content-view publish`, `ansible-playbook` (without `--check`), `git reset/commit`, or any state-changing script.

---

## 3-Stage Read-Only Investigation Flow

### Stage 1: Signal Triage & Read-Only Evidence Collection
Classify the failure signal before loading deep references:

| Observed Signal Keywords | Domain Category | Specialist Agent Dispatch |
|---|---|---|
| UI, React, Vue, CSS, DOM, syntax error, TypeError, null pointer, client crash | Application Code | `@debugger` + `systematic-debugging` |
| REST, GraphQL, 500/502, schema mismatch, SQL, ORM, connection pool | Backend & Database | `@backend-specialist` + `api-patterns` / `database-design` |
| Pod, CrashLoopBackOff, OOMKilled, SCC, RBAC, PVC, Route, ClusterOperator, GPU | OpenShift & Kubernetes | `@openshift-sre` + `openshift-platform` |
| KVM, libvirt, virsh, QEMU, domain XML, hugepages, Satellite, Capsule, Content View | Linux Virtualization & Satellite | `@linux-infra-sre` + `kvm-linux-virtualization` |
| PipelineRun, TaskRun, Jenkinsfile, Shared Library, webhook, ArgoCD drift, registry | CI/CD & GitOps | `@devops-engineer` + `cicd-architecture` |
| SSH, bastion, ProxyCommand, ControlMaster, MaxSessions, sshpass, CRLF, xargs, shell fleet script | SSH / Bastion / Shell Fleet Automation | `@linux-infra-sre` / `@devops-engineer` + `bash-linux` Tier-2 refs |

**DevOps / Production / Pipeline Evidence Checklist:**
1. Exact failing stage, pod/container, exit code, or HTTP status.
2. Recent changes (`git log -n 5`, rollout revision, pipeline commit, config diff).
3. Resource & scheduling state (OOM/CPU throttling, PVC bind, runner/agent availability, timeout).
4. Upstream/downstream dependency health (registry pull, DB pool, webhook/DNS/TLS).

---

### Stage 2: Core Root-Cause Isolation (Confidence %)
Formulate **1–3 ranked hypotheses** strictly from observed evidence. Distinguish the **Core Root Cause** from **downstream symptoms** and assign a **Confidence %** (`0–100%`) based on how directly the evidence proves it.

---

### Stage 3: Effectiveness % Solution Matrix & Handoff Gate
Score every viable remediation option before touching anything:

- **Effectiveness % (`0–100%`):** Weighted assessment of *(a) Root-Cause Elimination* (fixes the origin vs. symptom/workaround) + *(b) Regression Safety* + *(c) Durability under load/re-runs*. Always include a 1-line rationale.
- **Weight:** `Lightweight` (config/native fix, 0 new deps) | `Moderate` | `Heavy` (infra resize, new dependency, architectural change).
- **Blast Radius & Rollback:** Zero-downtime vs. service restart vs. pipeline re-trigger, and exact rollback path.

---

## Output Format

```markdown
## 🔎 Investigation: [Incident / Pipeline / Issue Title]

### 1. Triage & Scope (Read-Only)
- **Domain:** [Application | Backend/DB | OpenShift/K8s | Virtualization | CI/CD & GitOps | SSH/Shell Automation]
- **Specialist Applied:** `@[agent-name]`
- **Mode:** 🔒 Read-Only (Zero files modified, zero live mutations executed)

### 2. Evidence Gathered
- **Failure Signal:** `[exact error, exit code, or failing stage]`
- **Location:** `[file:line | namespace/pod | pipeline/stage]`
- **Recent Change / Trigger:** `[commit, rollout, or config drift]`

### 3. Core Root Cause Analysis
1. 🎯 **Primary Root Cause ([Confidence %]):** [Exact technical explanation]
   - **Why it happens:** [Mechanism linking trigger to failure]
   - **Proving Evidence:** [Log line, metric, or diff]
2. ❓ **Contributing / Secondary Factor ([Confidence %]):** [If applicable]

### 4. Possible Solutions & Effectiveness %

| # | Candidate Solution | Effectiveness % | Why (1-Line Rationale) | Weight | Blast Radius / Rollback |
|---|---|---:|---|---|---|
| 1 | [Recommended structural fix] | **92%** | Eliminates root cause permanently with minimal regression risk | Lightweight | Low / Instant `git revert` or rollout undo |
| 2 | [Targeted mitigation / workaround] | **65%** | Unblocks pipeline/service immediately but leaves underlying trigger | Lightweight | Minimal / Toggle config back |
| 3 | [Broader refactor / scaling change] | **85%** | Prevents class of failures, higher implementation cost | Moderate | Medium / Requires staged rollout |

---

### 🚦 Next Step (Conditional Handoff)
No changes have been applied.
- **To apply a fix now:** Reply **"go for debug and fix"** (or specify **"apply Solution #1"**) to hand off directly to `/debug` **Layers 2–3 (Remediation & Empirical Verification)** without re-investigating.
- **To explore further:** Run `/brainstorm` if architectural redesign is needed.
```

---

## Examples

```
/investigate CrashLoopBackOff on payment-api pod in production
/investigate Jenkins pipeline failing at container build stage
/investigate ArgoCD Application OutOfSync after chart bump
/investigate intermittent 502 errors on checkout API
```

---

## 🔗 Next Step

- Approved to fix? → Hand off to `/debug` (Layers 2–3: Remediation + 2-pass Empirical Verification)
- Needs architectural redesign? → `/brainstorm`

## Next Step (Auto-Advance on Yes / Go / s)

Ask 1 clear handoff prompt for `/debug`. On **`yes`**, **`go`**, **`s`**, **`approve`**, or **`proceed`**, immediately announce and execute `/debug` without asking the user to retype it.
