---
type: project
created: 2026-07-18
updated: 2026-12-13
---

# Technical Decisions

- Component metadata uses SemVer while the toolkit release keeps CalVer.
- `manifest.json` and `manifest.lock.json` must remain synchronized with component frontmatter.
- Modular global plugins (`personal-core`, `personal-sre-devops`, `personal-domain-skills`, `personal-workflows`) sync via `node .agents/hooks/sync-global-plugins.mjs --apply --clean-legacy` (exporting all repo skills with zero duplicates and prefixing workflows as `w-*` like `/w-plan`, `/w-investigate`, `/w-orchestrate`) without `rules/` or `.agents/memory/`.
- Use Slim Core `SKILL.md` files + on-demand `references/` Tier-2 files, `.antigravityignore`, and the 4-tier engine selector (`Direct` → `invoke_subagent` `flash`+`share` → `run_workflow` → explicit `/swarm`) to cut latency and token waste.
- Use `/investigate` for strictly read-only root-cause triage and Effectiveness % solution scoring before handing off to `/debug` Layers 2–3 on approval.
- Store machine-transfer global plugin/config bundles in hidden `.local_machine_bundle/` (globally ignored via `~/.gitignore_global` and never committed), packed via `00-main-machine-pack-bundle.ps1` into `local_machine_all_in_one.zip` (**must include 100% of repo skills + `w-*` workflows + private overlay**) and `local_machine_personal.zip` (private overlay only), cleaned/installed via `01-target-machine-cleanup-old-skills.ps1` → `02-target-machine-install.ps1`.
- Distribute Gemini CLI extensions via dedicated orphan branch `gemini-extension` (`gemini-extension.json`, Memport-safe `GEMINI.md`, Gemini-schema `hooks/hooks.json` + `agents/*.md`, TOML commands, and all skills) for `git clone --depth 1 -b gemini-extension ... && gemini extensions link`.
- Isolate personal career operations (7 domain skills, 4 `w-job-*` chained workflows, 3 stdlib scripts) inside `~/.gemini/config/plugins/personal-career-ops/` backed by git-ignored `.local_plans/plans/job-skill/`, keeping tracked `antigravity-kit` files untouched.
- Every modular workflow (`w-*`) and standalone domain skill includes explicit `Usage Examples` and a `Next Step` directional chaining guide plus a companion plugin `README.md`.
- Note on `Workspace: "share"` subagent isolation: it snapshots only the workspace git repository, not external `~/.gemini/config/plugins/` directories; parallel plugin writes must target disjoint folders directly.
