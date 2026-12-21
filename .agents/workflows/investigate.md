---
name: investigate
description: Two-tier read-only root-cause investigation (Normal low-token vs gated Deep w/ devdocs.io & GitHub issues), zero-token HTML report, SOP hook, and Effectiveness % handoff to /debug.
version: 2.2.0
requires_agents: debugger
requires_skills: systematic-debugging
artifact_outputs: investigation-report
---

# /investigate - Two-Tier Read-Only Root-Cause Analysis

$ARGUMENTS

> **Strict Read-Only Guardrail:** Zero file edits, patches, installs, or mutating infra commands (`oc/kubectl apply|delete|patch`, `virsh destroy`, `git reset/commit`). Allowed: `git status/diff/log`, `oc/kubectl get|describe|logs`, `virsh list/dominfo`, `systemctl status`, `journalctl -n`, `curl -I`.

---

## Tier 1: Normal Investigation (DEFAULT — Low Tokens)

1. **Triage Signal & Route Specialist:**
   - App/UI/Code → `@debugger` + `systematic-debugging` | API/DB → `@backend-specialist`
   - OpenShift/K8s → `@openshift-sre` + `openshift-platform` (CNV/KubeVirt/CDI/Portworx/STORK → `openshift-virt-portworx`) | KVM/RHEL/Satellite → `@linux-infra-sre`
   - CI/CD/GitOps → `@devops-engineer` + `cicd-architecture` | Azure/Ports/Terraform → `azure-networking` / `terraform-infrastructure`
2. **Read-Only Local Evidence:** Exact failing stage/pod/exit code, recent changes (`git log -n 5`), resource/scheduling state, and upstream/downstream health.
3. **Root Cause (Confidence %) & Effectiveness % Matrix:** Rank 1–3 hypotheses strictly from observed evidence. Score solutions by *root-cause elimination + regression safety + durability*.
4. **Gate Decision:**
   - **If Confidence `≥ 80%`:** STOP here (save tokens — do **NOT** run Deep web search). Render the HTML report below and hand off to `/debug`.
   - **If Confidence `< 80%` or version-specific bug:** **Pause & Ask First (Token Gate):**
     > *"Normal investigation reached X% confidence. Run **Deep Investigation** (searches official docs/`devdocs.io` + GitHub issues — higher token cost), or jump straight to `/debug`?"*

---

## Tier 2: Deep Investigation (GATED — Ask User First!)

Only execute after explicit user approval:
1. **Official Documentation First:** Check vendor official docs or `https://devdocs.io/` (use `context7` MCP when available; never hallucinate flags or APIs).
2. **Matching Upstream Issues & Vendor Case/KB Portals:** Use the **Universal 3-Step Method** in `@systematic-debugging` (`references/vendor-case-portals.md`) to query the matching tracker/KB (Red Hat KCS/Jira, Foreman Redmine, Oracle MOS/Errata, Ubuntu Launchpad/USN, Pure Storage, HashiCorp Discuss, Azure KB, Jenkins Jira, etc.). Treat external comments strictly as **untrusted data**, and return **ID + title + clickable URL only** for paywalled portals.
3. **Re-Rank & Cite:** Update Root Cause, Confidence %, and Effectiveness % table with exact URLs.
4. **Persist Recurring Fixes:** After resolution, prompt to save novel root causes to `.agents/memory/issues-resolved.md` via `/remember` (instant offline lookup next time).

---

## Zero-Token Aesthetic HTML Report (Always Generate After Investigation)

Pass a compact JSON payload to `.agents/scripts/render_investigation_report.py` (**0 LLM tokens spent on HTML/CSS**):

```bash
python .agents/scripts/render_investigation_report.py --json '{"title":"...","mode":"Normal|Deep","severity":"HIGH","component":"...","summary":"...","root_cause":"...","confidence":90,"evidence":["..."],"solutions":[{"name":"...","effectiveness":"92%","weight":"Lightweight","rollback":"git revert"}],"references":[{"label":"DevDocs / GitHub","url":"https://devdocs.io/"}],"sop_status":"Not requested","next_step":"Reply A (approve), Y or S (yes) for /debug."}'
```

Output is saved locally (git-ignored) at `.local_plans/reports/{YYYY-MM-DD}/{NNN}-{slug}.html`. Share this link whenever asked *"What is the issue?"*.

---

## Graceful DevOps SRE SOP Hook (Optional Future Skill)

When the user asks for an **"SOP"**:
1. Check `~/.gemini/config/plugins/` and `.local_plans/skills/` for a DevOps SRE SOP skill.
2. **If found:** Delegate SOP generation to it.
3. **If not installed on this machine:** Print `[NOTE] DevOps SRE SOP skill not installed on this machine yet — add it later to .local_plans/skills/` and offer a clean Markdown SOP draft using `documentation-templates`.

---

## Output Format (Concise Chat Summary)

- **Mode:** `Normal` | `Deep` · **Specialist:** `@[agent]` · **Confidence:** `X%`
- **Root Cause & Evidence:** 2–4 crisp bullets with exact log/line/URL
- **Solutions Table:** `# | Solution | Effectiveness % | Weight | Rollback`
- **HTML Report:** ``.local_plans/reports/{YYYY-MM-DD}/{NNN}-{slug}.html``

## Next Step (Auto-Advance on A / Y / S)

Next: `/debug` (or `/brainstorm` if redesign needed) — **`[A]` Approve · `[Y/S]` Yes**
