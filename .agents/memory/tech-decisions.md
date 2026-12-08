---
type: project
created: 2026-07-18
updated: 2026-12-08
---

# Technical Decisions

- Component metadata uses SemVer while the toolkit release keeps CalVer.
- `manifest.json` and `manifest.lock.json` must remain synchronized with component frontmatter.
- Modular global plugins (`personal-core`, `personal-sre-devops`, `personal-workflows`) sync via `node .agents/hooks/sync-global-plugins.mjs --apply --clean-legacy` (prefixing workflows as `w-*` like `/w-plan`, `/w-investigate`, `/w-orchestrate`) without `rules/` or `.agents/memory/` to avoid built-in `/` collisions and cross-repo token bloat.
- Use Slim Core `SKILL.md` files + on-demand `references/` Tier-2 files, `.antigravityignore`, and the 4-tier engine selector (`Direct` → `invoke_subagent` `flash`+`share` → `run_workflow` → explicit `/swarm`) to cut latency and token waste.
- Use `/investigate` for strictly read-only root-cause triage and Effectiveness % solution scoring before handing off to `/debug` Layers 2–3 on approval.
- Store machine-transfer global plugin/config bundles in hidden `.local_machine_bundle/` (globally ignored via `~/.gitignore_global` and never committed), packed via `pack-bundle.ps1` into two archives: `local_machine_all_in_one.zip` (all global packs + private overlay) and `local_machine_personal.zip` (private-only overlay for machines already running `git clone -b personal`), installed via auto-detecting `install-on-new-machine.ps1`.
