---
type: project
created: 2026-07-18
updated: 2026-12-20
---

# Technical Decisions

- Component metadata uses SemVer while the toolkit release keeps CalVer.
- `manifest.json` and `manifest.lock.json` must remain synchronized with component frontmatter.
- Modular global plugins (`personal-core`, `personal-sre-devops`, `personal-domain-skills`, `personal-workflows`) sync via `node .agents/hooks/sync-global-plugins.mjs --apply --clean-legacy` (exporting all repo skills with zero duplicates and prefixing workflows as `w-*` like `/w-plan`, `/w-investigate`, `/w-orchestrate`) without `rules/` or `.agents/memory/`.
- Use Slim Core `SKILL.md` files + on-demand `references/` Tier-2 files, `.antigravityignore`, and the 4-tier engine selector (`Direct` → `invoke_subagent` `flash`+`share` → `run_workflow` → explicit `/swarm`) to cut latency and token waste.
- Use `/investigate` for strictly read-only root-cause triage and Effectiveness % solution scoring before handing off to `/debug` Layers 2–3 on approval.
- Store machine-transfer global plugin/config bundles in hidden `.local_machine_bundle/` (globally ignored via `~/.gitignore_global` and never committed), packed via `00-main-machine-pack-bundle.ps1` into `local_machine_all_in_one.zip` (**must include 100% of repo skills + `w-*` workflows + private overlay**) and `local_machine_personal.zip` (private overlay only), cleaned/installed via `01-target-machine-cleanup-old-skills.ps1` → `02-target-machine-install.ps1`.
- Distribute Gemini CLI extensions via dedicated orphan branch `gemini-extension` (`gemini-extension.json`, Memport-safe `GEMINI.md`, Gemini-schema `hooks/hooks.json` + `agents/*.md`, TOML commands, and all skills) for `git clone --depth 1 -b gemini-extension ... && gemini extensions link`.
- Isolate personal career operations (`v1.1.0`: 7 domain skills, 4 `w-job-*` chained workflows, 4 stdlib scripts including `job_url_router.py`) inside `~/.gemini/config/plugins/personal-career-ops/` backed by git-ignored `.local_plans/plans/job-skill/` (`03-master-sop/` `v3.0.0`, `03-master-sop-v2/` immutable snapshot, and `.txt`-aware `B6` bundle pipeline), keeping tracked `antigravity-kit` files untouched.
- Persist workspace-local custom skills inside `.local_plans/skills/<name>/` (excluded from public Git via `~/.gitignore_global`) and auto-sync them into `~/.gemini/config/plugins/personal-local-skills/` via `sync-global-plugins.mjs --apply --clean-legacy` (`SKILL_INDEX.md` + `.local_machine_bundle/`).
- Every modular workflow (`w-*`) and standalone domain skill includes explicit `Usage Examples` and a `Next Step` directional chaining guide plus a companion plugin `README.md`.
- Note on `Workspace: "share"` subagent isolation: it snapshots only the workspace git repository, not external `~/.gemini/config/plugins/` directories; parallel plugin writes must target disjoint folders directly.
- Option B+ v2 (`personal` @ `23` agents / `70` skills / `14` workflows / `6` rules): slimmed `10` oversized `SKILL.md` files verbatim into `references/deep-guide.md` (`-66.9%` L2 tokens, `0` budget warnings), selectively imported `8` role-matched AAS gems via hardened `import_skill.py --with-deps` (`itil-expert`, `incident-runbook-templates`, `terraform-infrastructure`, `azure-networking`, `helm-chart-scaffolding`, `secrets-management`, `sql-optimization-patterns`, `agent-evaluation`), added `validate_readme_counts` (canonical `End-Kit Live Inventory` line), and wired read-only `--list-bundles` / isolated `--bundle <name>` into `sync-global-plugins.mjs`.
- 3-Layer Plan Critic (`plan-critic` read-only agent + `plan-review 1.6.0` + `plan-writing 1.7.0` + zero-token `check_plan.py` with `utf-8-sig`): `/plan` auto-spawns `plan-critic` (`Model: "flash"`, `max_rounds: 2`) on `Moderate`/`Heavy` plans; `/orchestrate` runs `check_plan.py` before any mutation.
- Two-Tier `/investigate`: Tier 1 `Normal` (local read-only, stops at `>= 80%` confidence) -> Token Gate (asks before web search) -> Tier 2 `Deep` (`https://devdocs.io/` / official vendor docs / GitHub issues) + zero-CDN `render_investigation_report.py` HTML (`.local_plans/reports/`) + graceful placeholder hook for DevOps SRE SOP skill.
- Incremental portable bundle delta: `00-main-machine-pack-bundle.ps1` Step 4/4 maintains `.local_machine_bundle/new_skills/` + `local_machine_new_skills.zip` + `SKILL_INDEX.md` (SHA-256 tracked in `.last_bundle_manifest.json`, `-OnlySkills` override) paired with additive `03-target-machine-install-new-skills.ps1`, keeping `all-in-one` and `personal-only` zips intact.
- Standardize workflow handoffs to crisp **`Next: <cmd> — [A] Approve · [Y/S] Yes`** across all `14/14` workflows and `request-routing.md`.
