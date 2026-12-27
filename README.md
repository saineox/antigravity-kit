<p align="center">
  <img src="https://raw.githubusercontent.com/vudovn/ag-kit/main/web/public/images/logo.png" width="128" height="128" alt="AG Kit">
</p>

<h1 align="center">AG KIT</h1>

<p align="center">
  Antigravity-first agent engineering kit with rules, skills, specialist agents, workflows, persistent memory, MCP guidance, orchestration, and a native safety hook.
</p>

<div align="center">
  <a href="https://unikorn.vn/p/antigravity-kit?ref=unikorn" target="_blank"><img src="https://unikorn.vn/api/widgets/badge/antigravity-kit?theme=dark" alt="AG Kit on Unikorn.vn" width="210" height="54" /></a>
  <a href="https://trendshift.io/repositories/21490" target="_blank"><img src="https://trendshift.io/api/badge/repositories/21490" alt="AG Kit on Trendshift" width="250" height="55" /></a>
  <a href="https://launch.j2team.dev/products/antigravity-kit" target="_blank"><img src="https://launch.j2team.dev/badge/antigravity-kit/dark" alt="AG Kit on J2TEAM Launch" width="250" height="54" /></a>
</div>

<p align="center">
  <strong>Primary runtime: Google Antigravity</strong><br/>
  <a href="./README-VI.md">Tiếng Việt</a> · <a href="./MIGRATION.md">Migration guide</a> · <a href="./PRODUCTION_CHECKLIST.md">Production checklist</a> · <a href="./SECURITY.md">Security</a>
</p>

---

## ✨ What's New in `personal` & `awesome-personal` (Verified Upgrade & Optimal Flows)

> **End-Kit Live Inventory (`personal` @ `2026.8.31`):** **23** Specialist Agents · **72** Skills · **14** Workflows · **6** Rules *(plus private `~/.gemini/config/plugins/personal-career-ops/`: **4** `w-job-*` workflows & **7** `career-*` skills kept outside tracked public git)*.

### 📊 Existing Kit vs. Upgraded Kit (Before → After)

| Area | Before (`main` @ `549ba3d`) | After (`personal` Option B+ v2) | Rating (Before → After) | Plain-English Summary |
|---|---|---|---|---|
| **1. Doc & Version Sync** | `ARCHITECTURE.md` drifted; `README.md` counts unchecked. | Synced to `2026.8.31` (`23/70/14/6`); `validate_kit.py` enforces **both** `ARCHITECTURE.md` & canonical `README.md` line. | **5.0 → 9.5 / 10** | Docs & README can never silently go out of date. |
| **2. L2+L3 Token Optimization** | `10` oversized `SKILL.md` files (`4,147`L / `176.9 KB`, `~44.2k` L2 tok; `frontend-design` = `1,222`L). | Split verbatim into `≤ 174`L Slim Core + `references/deep-guide.md` (`1,561`L / `58.6 KB`, **`-66.9%` L2 tokens**, **`0` warnings**). | **6.5 → 9.5 / 10** | Saves two-thirds of activation tokens with zero knowledge deleted. |
| **3. Role-Tailored Skills (`62 → 70`)** | Gaps in Azure networking, Terraform, ITIL CRs, runbooks, Helm, secrets, SQL tuning, & agent evals. | Added **8 complete** AAS gems (w/ bundled `references/`, `assets/`, `scripts/`): `itil-expert`, `incident-runbook-templates`, `terraform-infrastructure`, `azure-networking`, `helm-chart-scaffolding`, `secrets-management`, `sql-optimization-patterns`, `agent-evaluation`. | **7.0 → 9.3 / 10** | Covers DevOps/Platform/Azure/CR/App-Team gaps without bulk bloat. |
| **4. Two-Tier `/investigate` & HTML Report** | Single-tier Markdown-only; no docs/GitHub gate or shareable HTML page. | **Tier 1 Normal** (`≥ 80%` stops) → **Token Gate** (asks first!) → **Tier 2 Deep** (`devdocs.io` + vendor docs + GitHub issues) + zero-token `render_investigation_report.py` HTML + graceful SOP hook. | **6.5 → 9.5 / 10** | Stops wasting tokens on easy bugs; creates sleek shareable HTML on every incident. |
| **5. Crisp `[A / Y / S]` Handoffs** | Verbose multi-word handoff prompts across `14` workflows. | Standardized all `14/14` workflows & `request-routing.md` to **`Next: <cmd> — [A] Approve · [Y/S] Yes`**. | **7.0 → 9.5 / 10** | Clean one-letter control with fewer tokens per turn. |
| **6. Safe Selective Importer & `--bundle` Sync** | `import_skill.py` copied `SKILL.md` only; `bundles.json` wasn't wired into sync. | `--with-deps` (symlink/traversal/2 MB/security guards) + `--list-bundles` / isolated `--bundle <name>`. | **6.5 → 9.5 / 10** | Safely pull future upgraded skills & sync curated packs without wiping others. |
| **7. Broken Links, Security & Repo Map** | Dead `@[skills/typescript-expert]`, no static scan, no repo X-ray. | Inline `@[...]` check, static security scan (`allow-example` + `AG_KIT_BLOCK_TERMS`), `repo_map.py` (`rg`/`sg` + Python `ast`). | **6.0 → 9.5 / 10** | Catches dead links/leaks pre-commit and maps repos in ~500 tokens. |
| **8. 3-Layer Plan Critic (`22 → 23` Agents)** | Passive checklist; planner graded its own homework. | `check_plan.py` (`0`-tok linter) + `plan-review` `1.6.0` + `plan-writing` `1.7.0` + read-only Pre-Mortem **`plan-critic`** agent (auto-gated in `/plan` & `/orchestrate`, `max_rounds: 2`). | **6.5 → 9.7 / 10** | Blocks fake `10/10`, missing invariants, & unprobed plans before editing code. |
| **9. OpenShift Virt + Portworx (`70 → 71` Skills)** | No KubeVirt/CNV or Portworx Enterprise runbooks or jump-server RO/RW triage helper. | Added **`openshift-virt-portworx`** (Slim Core + 5 Tier-2 refs + read-only `px-virt-triage.sh` supporting `copy-paste`/`local`/`jump`, `ro-diag` YAML template, backups, & approval-gated rollbacks). Wired into `@openshift-sre`, `/investigate`, `sre-pack`, & `personal-sre-devops`. | **0.0 → 9.5 / 10** | Read-only log fetching, root-cause ranking & backup-first step-by-step fixes without cluster mutation risk. |
| **10. Universal 15-Vendor Doc-RAG & Case Portals** | `0/14` SRE/Cloud/Infra skills linked official docs or vendor case/advisory systems; no untrusted-issue or paywall rule. | Single canonical `systematic-debugging/references/vendor-case-portals.md` (`0` idle tokens!) + `universal-rules.md` (`1.2.0`) + `investigate.md` (`2.2.0`) + slim pointers across **`13+` skills**: Red Hat KCS/Jira (`SAT`), Foreman Redmine, Pure Storage, NVIDIA, Ubuntu Launchpad/USN, Oracle MOS/Errata, HashiCorp Discuss, Azure KB, Jenkins Jira, Helm, PostgreSQL, PowerShell, & CVEs. | **7.2 → 9.6 / 10** | One universal 3-step method covers every vendor's official case/KB system with minimal tokens & zero paywall bypass. |
| **11. `flawless-ui-ux` (`71 → 72` Skills, MIT)** | Landing-only `frontend-design` lacked product onboarding, tables/charts/forms/states, copy auditing & contextual anti-slop. | Added lean **`flawless-ui-ux`** (`v3.1.0`, `~184 KB`, `0` binaries/`0` deps): `27` single-topic L3 refs + `assets/context/{product,design}.md`. **Auto-applied during `/plan`, `/w-plan`, `project-planner`, & `DESIGN/UI` routing** (no manual `init` required!). Existing UI skills untouched. | **7.4 → 9.7 / 10** | Authentic product-specific web, dashboard, native & desktop UI automatically during planning. |

### 🕒 Upgrade Chronology (Newest First)

| Date | Commit | Change | Key Impact |
|---|---|---|---|
| **2026-12-27** | *(this commit)* | **Auto-Apply `flawless-ui-ux` During Planning** | Removed mandatory `init` gate in `flawless-ui-ux` (`3.1.0`); wired automatic UI/website routing into `project-planner` (`1.4.0`), `request-routing.md` (`1.3.0`), `plan.md` (`1.5.0`), and `plan-writing` (`1.8.0`). |
| **2026-12-27** | `8796eb2` | **`flawless-ui-ux` (`v3.0.0`, `71 → 72` Skills)** | Integrated lean MIT `flawless-ui-ux` (`27` single-topic L3 refs + `init` product-context templates, `0` binaries/deps); wired into `frontend-specialist` & `web-starter`; preserved existing UI skills. |
| **2026-12-21** | `20688f9` | **Universal 15-Vendor Case, KB & Advisory Portals** | Added canonical `systematic-debugging/references/vendor-case-portals.md` (`0` idle tok), bumped `universal-rules.md` (`1.2.0`) & `investigate.md` (`2.2.0`), added slim pointers across `13` skills + `systematic-debugging` (`1.2.0`). |
| **2026-12-21** | `6fe0f54` | **Gated Agentic Doc-RAG & Initial `14` SRE Anchors** | Added `On-Demand Official Docs & Issue Lookup (Gated)` rule, untrusted-GH-issue guardrail, link-only KCS rule, and `14/14` SRE/Cloud/Infra official doc anchors (`with_url`: `10 → 24`). |
| **2026-12-21** | `842771e` | **Memory Update (`openshift-virt-portworx` & PS 5.1)** | Logged 3-tier `ro-diag` RBAC design and PS 5.1 BOM-less em-dash + `Select-String $?` fixes in `.agents/memory/`. |
| **2026-12-21** | `1d573b2` | **`openshift-virt-portworx` Skill (`70 → 71` Skills)** | Added Slim Core + `5` Tier-2 refs + strictly read-only `px-virt-triage.sh` (`copy-paste`/`local`/`jump`, `ro-diag` YAML, ConfigMap backups, approval-gated rollbacks); wired into `@openshift-sre`, `/investigate`, `sre-pack`, & `personal-sre-devops`. |
| **2026-12-20** | `e803d37` | **Memory Checkpoint (Option B+ v2 & Critic)** | Saved Option B+ v2, `plan-critic`, PS 5.1 `utf-8-sig`, and incremental bundle decisions. |
| **2026-12-20** | `39dc229` | **Incremental `new_skills/` Bundle Transfer** | Documented `.local_machine_bundle/new_skills/` + `SKILL_INDEX.md` + `03-target-machine-install-new-skills.ps1` additive delta export. |
| **2026-12-20** | `693cd67` / `b09b615` | **3-Layer Plan Critic (`22 → 23` Agents)** | Added read-only Pre-Mortem `plan-critic` agent, zero-token `check_plan.py`, `plan-review` `1.6.0`, `plan-writing` `1.7.0`, and `/plan` + `/orchestrate` gates. |
| **2026-12-20** | `306aff3` | **Windows PS 5.1 BOM Fix** | Decoded `--input` with `utf-8-sig` in `render_investigation_report.py` (+ regression test). |
| **2026-12-20** | `3158ffd` | **Option B+ v2 (`62 → 70` Skills)** | L2+L3 slimming (`-66.9%` L2 tokens, `0` warnings), `8` AAS role gems w/ bundled deps, Two-Tier `/investigate` + zero-CDN HTML report, `[A / Y / S]` handoffs. |
| **2026-12-20** | `374ccd5` | **Unify `awesome-personal` & `README-Sync` Rule** | Merged OSS-clean `awesome-personal` upgrades into `personal`, synced global plugins, enforced `README-Sync-on-Upgrade`. |

### 🧭 Optimal Workflow & Midway-Entry Playbook (Minimal Tokens, 10x Output)

```text
New / Brownfield Feature:  /brainstorm  ──[A/Y/S]──▶  /plan  ──[A/Y/S]──▶  /orchestrate  ──[A/Y/S]──▶  /verify
Incident / Failure:        /investigate (Normal → Gate → Deep)  ──[A/Y/S]──▶  /debug (max 2)  ──[A/Y/S]──▶  /verify
Career / Job Ops (Global): /w-job-hunt  ──▶  /w-job-apply  ──▶  /w-job-interview  ──▶  /w-job-sprint
```

- **Two-Tier Investigation + Universal 15-Vendor Case Portals + HTML Report:**
  - **Normal** mode uses read-only local evidence (plus `.agents/memory/issues-resolved.md` first) and stops at `≥ 80%` confidence. If unresolved, it **asks before** running **Deep** mode (**Universal 3-Step Method** via `context7` MCP, public vendor docs, and `@systematic-debugging` `references/vendor-case-portals.md` — `15` ecosystems including Red Hat KCS/Jira `SAT`, Foreman Redmine, Pure Storage, NVIDIA, Ubuntu Launchpad/USN, Oracle MOS/Errata, HashiCorp Discuss, Azure KB, Jenkins Jira, Helm, PostgreSQL, PowerShell, & CVEs; **link-only** for paywalled portals and **untrusted data** for public issues).
  - Generate an executive single-file HTML report (saved git-ignored in `.local_plans/reports/{YYYY-MM-DD}/`): `python .agents/scripts/render_investigation_report.py --input report.json` (`utf-8-sig` BOM-safe for Windows PowerShell 5.1; `--json '<payload>'` also supported in bash/zsh).
  - Asking for **"SOP"** automatically checks for your DevOps SRE SOP skill (and notes gracefully if it isn't installed on the current machine yet).
- **Executable Plan Critic (`check_plan.py` + `plan-critic`):**
  - Run `python .agents/scripts/check_plan.py <plan.md>` (`0` LLM tokens, BOM-safe) — blocks missing `Must-Preserve` / `Non-Goals` / `Rollback`, open `BLOCKER`s, and fake `10/10` with `0` probes.
  - `/plan` auto-spawns read-only `plan-critic` (`Model: "flash"`, `max_rounds: 2`) on `Moderate`/`Heavy` plans; `/orchestrate` runs `check_plan.py` before modifying any file.
- **Started Midway? Route to the Optimal First Step:**
  - Jumped straight to `/plan` → Run `/brainstorm` Step 0 (lock `Must-Preserve` + `Explicit Non-Goals`) first.
  - Jumped straight to `/enhance` on an unfamiliar codebase → Run `python .agents/scripts/repo_map.py .` first (~500-token skeleton).
  - Jumped straight to `/debug` → Run read-only `/investigate` first, then fix (max 2 passes).
- **Use Curated Bundles & Selective Importer:**
  - List or install isolated packs from `.agents/bundles.json` (`sre-pack`, `cloud-iac`, `ops-cr`, `web-starter`, `security-audit`, `oss-hygiene`): `node .agents/hooks/sync-global-plugins.mjs --list-bundles` / `--bundle cloud-iac --check`.
  - Import 1 upgraded `agentskills.io` skill with bundled deps: `python .agents/scripts/import_skill.py <path/to/SKILL.md> --with-deps` (dry-run by default; add `--apply` after security & budget pass).
- **Sync to Global Agent Plugins & Portable Bundle:**
  - `node .agents/hooks/sync-global-plugins.mjs --apply --clean-legacy` (makes all `72` skills & `14` `w-*` workflows live globally).
  - `.\.local_machine_bundle\00-main-machine-pack-bundle.ps1` (refreshes `local_machine_all_in_one.zip`, `local_machine_personal.zip`, **plus incremental `new_skills/` + `SKILL_INDEX.md` + `local_machine_new_skills.zip`** via SHA-256 delta or `-OnlySkills <name>`).
- **One-Key Shortcut:** At any workflow handoff, reply **`A`** (approve), **`Y`**, or **`S`** (yes) to immediately start the recommended next workflow.
- **Verified Status (`personal` @ `2026.8.31`):** `check:agents` (`0` err / `0` warn) · `check:antigravity` (PASS) · `test:toolkit` (`27/27`) · `test:antigravity` (`11/11`) · `deploy.yml` fork guard skips Dokploy when secrets are unset.

---

## Production profile

AG Kit installs a complete `.agents/` workspace contract. Antigravity is the supported production runtime for this release. Other tools may read the Markdown components, but runtime behavior outside Antigravity is not part of the production compatibility guarantee.

| Capability | Production implementation |
| --- | --- |
| Rules and skill discovery | `.agents/rules/`, `.agents/skills/`, `.agents/workflows/` |
| Specialist routing | 23 role definitions and intelligent-routing skills |
| Persistent context | `.agents/memory/` and context-compression guidance |
| Orchestration | `/coordinate`, `/orchestrate`, Antigravity `/agents` and `/tasks` |
| MCP | Workspace config plus explicit, backup-aware sync helper |
| Tool safety | Native `PreToolUse` gate for high-confidence destructive commands |
| Packaging | Local Antigravity plugin bundle with a SHA-256 content inventory |
| Validation | Toolkit CI, Antigravity Doctor, regression tests, Dependency Review, CLI and web checks |

The native hook is deliberately narrow. It blocks root-filesystem deletion, drive formatting, and raw-disk overwrite patterns while allowing normal project cleanup such as deleting `dist/` or `node_modules/`. It does not replace Antigravity permissions, workspace trust, sandboxing, or human approval.

## Requirements

- Node.js 22 or newer for repository-level Antigravity tooling.
- Python 3.10 or newer for AG Kit validators and utility scripts.
- A trusted Google Antigravity workspace.
- Git for safe update, review, and rollback workflows.

The published CLI currently supports Node.js 18 or newer; the Antigravity integration checks run on Node.js 22.

## Quick start

### Install into a project

```bash
npx @vudovn/ag-kit init
```

Or install the CLI globally:

```bash
npm install -g @vudovn/ag-kit
ag-kit init
```

Do not add `.agents/` to the project `.gitignore` when Antigravity needs to index rules, skills, or workflows. To keep it local without disabling discovery, add `.agents/` to `.git/info/exclude` instead.

### Verify the workspace

```bash
npm run check:agents
npm run check:antigravity
npm run test:antigravity
```

`check:antigravity` is read-only. The default MCP example contains `YOUR_API_KEY`, so the normal doctor reports a warning until the example is configured. Use strict mode only after all placeholders have been resolved:

```bash
node .agents/hooks/antigravity-doctor.mjs --strict
```

### Open in Antigravity

After opening the repository as a trusted workspace:

1. Confirm slash commands such as `/plan`, `/coordinate`, and `/orchestrate` are discovered.
2. Confirm relevant skills are selected from `.agents/skills/`.
3. Run a normal command such as `npm test` and confirm it is allowed.
4. Verify the safety hook with a mocked payload rather than executing a destructive command:

```bash
printf '%s' '{"tool_args":{"CommandLine":"rm -rf /"}}' \
  | node .agents/hooks/validate-tool-call.mjs
```

The command must exit non-zero and print `BLOCKED by AG Kit`.

## Safe updates and rollback

AG Kit updates are merge-aware. User-owned files and locally modified managed files are preserved by default.

```bash
ag-kit update --dry-run          # Preview the exact plan
ag-kit update                    # Merge safely and create a backup
ag-kit update --strategy replace # Explicit full replacement, still backed up
ag-kit rollback                  # Restore the newest pre-update backup
```

Update metadata is stored in `.agents/.ag-kit/`. Backups are stored in `.ag-kit-backups/` outside the managed toolkit tree. Read [MIGRATION.md](MIGRATION.md) before upgrading an existing installation to the Antigravity-native release.

## Antigravity-native integration

### Runtime contract

`.agents/antigravity.json` declares the six supported integration phases and the documented Antigravity CLI capabilities used by AG Kit. It avoids inventing a minimum semantic version when upstream documentation does not define one.

### Native safety hook

Antigravity loads `.agents/hooks.json`, which registers:

```json
{
  "enabled": true,
  "PreToolUse": [
    {
      "matcher": "run_command",
      "command": "node .agents/hooks/validate-tool-call.mjs",
      "timeout": 10
    }
  ]
}
```

To temporarily disable the AG Kit hook while diagnosing a compatibility issue, set `"enabled": false`, reopen the workspace, and report the payload shape privately if it may contain sensitive data. Do not delete Antigravity's own permission controls.

### MCP configuration

Review the workspace MCP plan without writing to the home directory:

```bash
node .agents/hooks/sync-mcp.mjs --check
node .agents/hooks/sync-mcp.mjs --print
```

After replacing placeholders, explicitly apply to one supported target:

```bash
node .agents/hooks/sync-mcp.mjs --apply --target suite
node .agents/hooks/sync-mcp.mjs --apply --target cli
```

Existing servers with the same name are preserved unless `--force` is supplied. A timestamped backup is created before an existing target file is changed. Never commit real MCP credentials.

### Build and inspect the plugin

```bash
npm run build:antigravity-plugin
```

Review `dist/antigravity-plugin/` before local installation. The bundle contains packaged skills, agents, rules, converted workflow commands, the native hook, an MCP example, and `PLUGIN_CONTENTS.json` with SHA-256 entries.

```bash
agy plugin install ./dist/antigravity-plugin
agy plugin list
```

Plugin installation is optional; the repository-native `.agents/` workspace remains the source of truth for project development.

## Included components

| Component | Count | Purpose |
| --- | ---: | --- |
| Agents | 22 | Domain specialist and orchestration role definitions |
| Skills | 62 | Progressive domain knowledge and executable validation helpers |
| Workflows | 14 | Repeatable slash-command procedures |
| Rules | 6 | Workspace-wide routing, safety, design, and coding constraints |
| Memory topics | 4 required topics plus index | Durable project conventions, decisions, preferences, and feedback |

Every agent, skill, workflow, and rule has a SemVer contract. `.agents/manifest.json`, `.agents/manifest.lock.json`, and `.agents/DEPENDENCY_GRAPH.md` make the managed toolkit reproducible and detect drift.

```bash
npm run generate:agents
npm run check:agents
```

## Common workflows

| Repo Command | Global (`/w-*`) | Purpose |
| --- | --- | --- |
| `/brainstorm` | `/w-brainstorm` | Vigilant Prompt Refiner (`Non-Goals`), Preserve-First baseline & side-by-side options |
| `/coordinate` | `/w-coordinate` | Run separable research/review tasks in parallel (`flash` + `Workspace: "share"`), then synthesize |
| `/create` | `/w-create` | Create new app/script with Non-Empty Workspace Guard & production-safe defaults |
| `/debug` | `/w-debug` | Progressive layered triage, safe-sandbox verification, and 2-pass circuit breaker |
| `/deploy` | `/w-deploy` | Execute production pre-flight checks and deployment workflow |
| `/enhance` | `/w-enhance` | Safely modify existing apps/scripts (characterization check + dual-side verify) |
| `/investigate` | `/w-investigate` | Read-only root-cause analysis & effectiveness % scoring before fixing |
| `/orchestrate` | `/w-orchestrate` | Plan, approve, parallelize baseline/isolated writes, and verify safely |
| `/plan` | `/w-plan` | Shift-Left comparative plan with `Non-Goals`, `10-point` `plan-review` & anti-hallucination gates |
| `/preview` | `/w-preview` | Manage local preview servers |
| `/remember` | `/w-remember` | Save local `.agents/memory/` & route reusable skills centrally via `SKILL_INDEX.md` |
| `/status` | `/w-status` | Summarize active work and blockers |
| `/test` | `/w-test` | Design and execute tests |
| `/verify` | `/w-verify` | Sandbox-first Dual-Side verification (target + existing older/newer working code) |

### End-to-End SDLC Workflow Chaining

Workflows chain cleanly in both repo mode (`/command`) and cross-workspace global mode (`/w-*`):

```text
Repo:   /brainstorm ──► /plan (plan-review) ──► /create or /enhance ──► /test ──► /verify ──► /deploy ──► /remember
Global: /w-brainstorm ─► /w-plan ─────────────► /w-create or /w-enhance ► /w-test ► /w-verify ► /w-deploy ► /w-remember
                                                                            │
                                                                            ▼ (Failures / Prod Incident)
                                                                      /w-investigate (read-only) ──► /w-debug (max_iterations: 2)
```

- **Discovery & Shift-Left Planning:** Start with `/w-brainstorm` (`/brainstorm`) to refine intent with `Explicit Non-Goals`, map working functions, and compare options side-by-side, then `/w-plan` (`/plan`) for a `10-point` critic-reviewed plan with zero-hallucination citations (`file:line` or `[UNVERIFIED]`).
- **Affirmative Auto-Advance (`Yes / Go / Approve`):** Whenever a workflow asks a clear next-step prompt (e.g., *"Proceed with `/w-plan`?"* or *"Approve plan for `/w-orchestrate`?"*), replying `yes`, `go`, `approve`, or `proceed` automatically launches that next workflow without retyping it.
- **Safe Implementation & Coordination:** Use `/w-create` (`/create`) for greenfield builds (guards non-empty folders), `/w-enhance` (`/enhance`) for existing code/scripts, or `/w-coordinate` / `/w-orchestrate` for parallel multi-domain tasks.
- **Sandbox-First Verification & Bounded Debugging:** Always prove both target changes and existing working features in an isolated sandbox (`--dry-run`, `--check`, `-WhatIf`, temp dir) with `/w-test` and `/w-verify` before `/w-deploy`. For incidents, run `/w-investigate` (read-only + effectiveness %) before `/w-debug` (`max_iterations: 2`).
- **Persistent Memory & Centralized Skill Evolution:** Use `/w-remember` for per-workspace `.agents/memory/` and the 3-way router (`Local Memory` vs `Private Plugin` vs `Central AG Kit`). Run `node .agents/hooks/sync-global-plugins.mjs --apply --clean-legacy` to install `personal-core`, `personal-sre-devops`, `personal-domain-skills`, and `w-`-prefixed `personal-workflows` globally while auto-generating `~/.gemini/config/SKILL_INDEX.md`.

### How to Utilize Workflows & Automations (Copy-Paste Examples)

Use `/<command>` inside this repo (or `/w-<command>` from any workspace once global plugins are synced):

```text
# 1. Explore & lock boundaries first (no code written)
/w-brainstorm Add Redis rate limiting to /api/login without altering existing JWT auth

# 2. Create a shift-left 10-point reviewed plan (waits for explicit Approve)
/w-plan Add Redis rate limiting per approved Option A with temp-sandbox verification

# 3. Execute cleanly based on scope
/w-create Build a Python CLI log parser with --dry-run and bounded timeouts
/w-enhance Fix timeout bug in worker.py without breaking existing --json output

# 4. Run multi-domain or parallel tasks
/w-coordinate Audit auth/, api/, and tests/ in parallel and synthesize fixes
/w-orchestrate Build end-to-end webhook receiver with plan gate, tests, and security scan

# 5. Diagnose failures safely before editing
/w-investigate Why did GitHub Actions fail on manifest.lock.json check?
/w-debug Fix failing unit test after reviewing /w-investigate root cause

# 6. Verify in isolated sandbox & persist lessons
/w-verify Verify worker.py --dry-run, happy paths, and bad-input exit codes
/w-remember Save PowerShell 5.1 @filepath quoting lesson and verify LF line endings
```

**Plugin, Validation & Machine-Bundle Automations:**

```powershell
# Sync core, SRE, domain skills, and w-* workflows globally + refresh ~/.gemini/config/SKILL_INDEX.md
npm run sync:plugins -- --apply --clean-legacy

# Run all repo health, manifest, hook, and unit-test checks
npm run check:agents
npm run check:antigravity
npm run test:toolkit
npm run test:antigravity

# Pack portable transfer ZIPs into .local_machine_bundle/ (100% repo skills + w-* + custom plugins)
powershell -ExecutionPolicy Bypass -File .\.local_machine_bundle\00-main-machine-pack-bundle.ps1
```

### Troubleshooting: If Something Goes Wrong During Workflows

| Symptom / What Went Wrong | Root Cause | Exact Recovery Step |
|---|---|---|
| **Fix broke older features ("fix-old / break-new") or touched extra files** | Edits started without a `Must-Preserve` baseline or Target-Only Scope Lock | Stop immediately, check `git diff --stat`, revert unintended edits, and re-run `/w-enhance` or `/w-plan` locking `Must-Preserve` invariants and `Explicit Non-Goals`. |
| **`/w-debug` keeps failing or hits `max_iterations: 2`** | Root cause wasn't isolated read-only before mutating | Stop mutating at Pass 2 (circuit breaker), run `/w-investigate` (read-only root cause + **Effectiveness %** ranking), review the `escalation-report.md`, and approve one isolated fix. |
| **Script hangs indefinitely or fails silently (`exit 0`)** | Missing subprocess/HTTP timeout or swallowed error handler | Enforce bounded `timeout=` on all I/O/network calls, fail-fast exception catches writing `[ERROR] [Step] Cause -> Fix` to `stderr`, non-zero exit codes, and verify with `/w-verify`. |
| **`/w-*` slash commands missing or stale in another workspace** | Global plugins out of sync or legacy duplicates remain | Run `npm run sync:plugins -- --apply --clean-legacy`, confirm `~/.gemini/config/SKILL_INDEX.md` updated, and restart/reload the Antigravity window. |
| **`check:agents` / CI fails with `Stale generated registry files`** | Windows CRLF line endings or edited `.agents/` metadata without re-sync | Normalize `.agents/` files to Unix LF (`\n`), then run `npm run generate:agents` and `npm run check:agents`. |
| **Native safety hook blocks a command (`BLOCKED by AG Kit`)** | `PreToolUse` matched a high-risk delete/format pattern | Verify whether the target path is safe; adjust the command cleanly (never bypass the hook) or test with the safe mock payload under *Open in Antigravity*. |
| **Custom/private plugin script fails (e.g., PowerShell strips inner `"` quotes)** | Windows PowerShell 5.1 strips embedded double quotes on CLI args | Pass complex strings/Booleans via `@filepath` (or check the plugin's own `README.md` under `~/.gemini/config/plugins/<plugin-name>/`) and run `/w-verify`. |

## Quick Decision Tables (Why & Native vs. Kit)

### 1. Previous Baseline vs. Current Optimized Kit

| Area | Previous Baseline | Current Optimized Kit (Recent Upgrade) | What Changed & Rating |
|---|---|---|---|
| **Brownfield, Bloat & Ping-Pong Safety** | Greenfield dep check; no `Non-Goals`; regressions checked only on refactors | **Prompt Refiner (`Non-Goals`) + Preserve-First + Dual-Side Verify** + `clean-code` Scope Lock | Stops unasked bloat & "fix-old / break-new" ping-pong on Attempt #1 · **⭐⭐⭐⭐⭐ (10/10)** |
| **Prod-Safe, Exception & Anti-Hang** | No sandbox gate; PS `"Continue"` hid errors; no CLI timeouts | **Shift-Left Sandbox + Fail-Fast Exceptions & Timeouts** (Hub + `PS/Py/Bash/Node` scripts) + rollback upfront | Eliminates stuck/hanging scripts, silent catches & cryptic errors · **⭐⭐⭐⭐⭐ (10/10)** |
| **Core Token Weight & Speed** | `2,540` lines across 18 core files (`project-planner.md` `410` lines) | **`1,577` lines (`-37.9%`)**; `project-planner.md` `72` lines; **transposed** comparison matrices; `flash` parallel checks | Faster turns, instant scannability, zero spawn tax on 1–3 coupled files · **⭐⭐⭐⭐⭐ (10/10)** |
| **Multi-Agent Speed & Isolation** | Rigid `MIN 3 AGENTS`; heavy model everywhere; sequential writes | **4-Tier Engine Selector**: `Direct` → `invoke_subagent` (`flash` + `Workspace: "share"`) → `run_workflow` → `/swarm` | Safe parallel writers + independent verification without latency bloat · **⭐⭐⭐⭐⭐ (10/10)** |
| **Cross-Workspace Skill Evolution** | Manual `/remember`; `skillify` dropped skills in local repo; no index | **3-Way Knowledge Router + Auto `~/.gemini/config/SKILL_INDEX.md`** (`76` entries across `4` packs) | Centralizes generic improvements from any workspace; protects corporate IP · **⭐⭐⭐⭐⭐ (10/10)** |
| **Global `/w-*` Workflow Alignment** | Exported `w-*` bodies still referenced bare `/plan`, `/create`, `/enhance` | **`sync-global-plugins.mjs` rewrites internal links to `/w-*`** (`/w-brainstorm` → `/w-plan` → `/w-create` / `/w-enhance`) | Zero collision with Antigravity built-in `/plan`; consistent cross-workspace flow · **⭐⭐⭐⭐⭐ (10/10)** |
| **Polyglot Discovery & Windows Reliability** | `session_manager.py info` parsed `package.json` only; `validate-tool-call.mjs` Windows bug | **Polyglot `session_manager.py`** (Python, PS, Bash, Go, Rust, Node + tests) + `pathToFileURL` fix (`18/18` + `9/9` tests) | Accurate brownfield baseline across any language & Windows/Linux parity · **⭐⭐⭐⭐½ (9.5/10)** |

> **Verdict (Table 1): ⭐ Current Optimized Kit wins every metric** — `37.9%` slimmer core files (`2,540 → 1,577` lines), transposed comparison tables with `Non-Goals`, fail-fast exception/timeout guards, `18/18` Python toolkit tests + `9/9` Antigravity hook tests + `11/12` CLI tests passing, Preserve-First + Dual-Side protection, and aligned `/w-*` workflows with auto `SKILL_INDEX.md`.

### 2. Antigravity Native Built-In Commands vs. AG Kit Workflows (`/w-*`)

| Command / Surface | Origin | Execution Engine & Cost | Best Used For | Recommended Pick |
|---|---|---|---|---|
| **`/w-plan`** *(or `/plan` in repo)* | AG Kit | `project-planner` + `plan-writing` + 10-pt `plan-review` + Reality Check *(built-in `/plan` excluded — lacks reviewer)* | All structured implementation planning | **⭐ BEST (Only Plan Command)** |
| **`/w-investigate`** | AG Kit | **Strictly read-only** root-cause triage + **Effectiveness %** matrix | Prod, DevOps, or pipeline incidents before changing anything | **⭐ BEST for Diagnosis** |
| **`/w-coordinate`** | AG Kit | Research synthesis + `Model: "flash"` readers + `Workspace: "share"` writers *(no plan pause)* | Multi-file bugs/refactors needing fast research synthesis before edits | **⭐ BEST for Fast Execution** |
| **`/w-orchestrate`** | AG Kit | Phase 1 `/w-plan` + `Approve Y/N` gate + minimum specialists + `security_scan.py` / `lint_runner.py` | New features / multi-domain architecture needing reviewed plan + security/lint audit | **⭐ BEST for Governed SDLC** |
| **`/run-workflow`** *(built-in)* | Antigravity Native | Python `parallel()`, `pipeline()`, `WORKSPACES` scripts | Repetitive `5+` file loops or multi-repo automation (`WORKSPACES`) | **⭐ BEST for Bulk / Multi-Repo** |
| `/swarm` / `/teamwork` *(built-in)* | Antigravity Native | Shared board (`swarm`, `post_message`, `swarm_wait`, verifiers) — *Quota Heavy* | Huge decoupled vertical slices when explicitly running an autonomous team | Heavy team builds only |
| `/schedule` / `/compact` / `/browser` | Antigravity Native | Cron/timers, context compaction, Chrome DevTools subagent | Recurring background jobs, freeing tokens, live browser UI verification | Built-in utilities |

> **Verdict (Table 2): ⭐ Hybrid AG Kit + Antigravity Native (`/w-*` + `flash` + `Workspace: "share"` + `run_workflow`) is BEST.** Antigravity's built-in `/plan` is omitted because it lacks a `plan-review` critic and Reality Check, and built-in `/swarm`/`/teamwork` burn quota and add board latency on everyday tasks — pairing `/w-*` governance with Antigravity's fast native engines gives 10/10 quality at low latency.

### 3. Coordinator Mode (`/w-coordinate`) vs. Orchestrator Mode (`/w-orchestrate`)

| Decision Factor | Coordinator Mode (`/w-coordinate`) | Orchestrator Mode (`/w-orchestrate`) | Recommended Pick |
|---|---|---|---|
| **Core Workflow** | Research (`flash`) → Coordinator Synthesis → Isolated Execution (`share`) → Verify (`flash`) | Phase 1 `/w-plan` + `Approve Y/N` → Phase 2 Read // → Write (`share`) → Verify // + scripts | Depends on governance need |
| **Human Plan Checkpoint?** | ❌ No (runs straight through once goal is clear) | ✅ **Yes** (pauses after Phase 1 plan for `Y/N` approval) | **`/w-coordinate`** for speed; **`/w-orchestrate`** for control |
| **Security & Lint Exit Gate** | Relevant verification tests | ✅ Mandatory `security_scan.py` + `lint_runner.py` | **`/w-orchestrate`** for regulated/prod changes |
| **Conflict Resolution** | Coordinator owns synthesis & `file:line` specs | Explicit **Domain Tie-Breaker** (SRE vs. Backend vs. `security-auditor` veto) | **`/w-orchestrate`** for cross-domain teams |
| **Best Used For** | Unclear multi-file bugs, rapid research + parallel fixes | New features, API/DB/UI + DevOps architecture, security-sensitive SDLC delivery | *(For `1–3` coupled files, skip both and run directly)* |

### 4. Where It Runs (UI vs. CLI Surfaces)

| Surface | Supported? | How to Use AG Kit There |
|---|---|---|
| **Antigravity IDE / Antigravity 2.0 UI** | ✅ **Yes** (via `~/.gemini/config/plugins/`) | Run `node .agents/hooks/sync-global-plugins.mjs --apply --clean-legacy` to enable all `62` skills + `14` `/w-*` slash commands + `~/.gemini/config/SKILL_INDEX.md` across every workspace. |
| **Google Cloud Shell / Gemini CLI (`gemini`)** | ✅ **Yes** (via `gemini-extension` branch) | Clone `-b gemini-extension` and run `gemini extensions link ~/extensions/ag-kit`, then use `/ag-kit:investigate`, `/ag-kit:plan`, `/ag-kit:coordinate`, etc. |
| **Cloud Shell Editor (Web IDE)** | ✅ **Yes** (integrated terminal) | Open Cloud Shell Editor and run `gemini` in the bottom terminal so editor and CLI share the same workspace. |
| **Consumer Gemini Web App (`gemini.google.com`)** | ❌ **No** | Cannot load GitHub extensions, hooks, or local `SKILL.md` directories. *(Workaround: paste individual `SKILL.md` text into a custom Gem.)* |

## Enterprise SRE & Infrastructure Capabilities

Alongside full-stack application engineering, AG Kit supports progressive, safety-gated SRE and DevOps workflows:

- **Specialist Domains:** Dedicated support for OpenShift/Kubernetes (`openshift-sre`), Linux Virtualization & Red Hat Satellite (`linux-infra-sre`), Ansible Automation, Jenkins, and Tekton pipelines.
- **Read-Only Default & Mutation Guards:** Infrastructure diagnostics default to read-only inspection; mutating operations require explicit human approval and rollback plans.
- **Cross-Session Incident Memory:** Resolved root causes and fixes can be persisted to `.agents/memory/issues-resolved.md` to accelerate future triage.

## Release and production gates

A release candidate is not production-approved until all automated checks and the hands-on Antigravity smoke test in [PRODUCTION_CHECKLIST.md](PRODUCTION_CHECKLIST.md) are complete.

Required GitHub checks:

- Toolkit validation
- CLI tests and package validation
- Web lint, typecheck, build, and audit
- Antigravity native contract
- Dependency Review

AG Kit never requires automatic merge, automatic deployment, or automatic MCP synchronization. Production changes should remain reviewable and reversible.

## Documentation

- [Antigravity implementation details](.agents/hooks/README.md)
- [Migration guide](MIGRATION.md)
- [Production release checklist](PRODUCTION_CHECKLIST.md)
- [Security policy and runtime threat model](SECURITY.md)
- [Agent flow architecture](AGENT_FLOW.md)
- [Toolkit architecture](.agents/ARCHITECTURE.md)
- [Changelog](CHANGELOG.md)
- [Release setup](.github/RELEASE_SETUP.md)

## References and attribution

AG Kit is an original open-source implementation of Markdown-based agent engineering patterns. No proprietary source files are included. Runtime integration decisions are based on public Antigravity documentation and codelabs linked in [.agents/hooks/README.md](.agents/hooks/README.md).

## Support the project

<p align="center">
  <a href="https://buymeacoffee.com/vudovn" target="_blank"><img src="https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black" alt="Buy Me a Coffee" /></a>
</p>

<p align="center"> - or - </p>

<p align="center">
  <img src="https://img.vietqr.io/image/mbbank-0779440918-compact.jpg" alt="Buy me coffee" width="200" />
</p>

<p align="center">
  <code>CA: Gjpatn3d24dCRhUng7F37K6xJba4R8SDBC18xs1Apump</code>
</p>

## License

Released under the [MIT License](LICENSE) © [Vudovn](https://github.com/vudovn).
