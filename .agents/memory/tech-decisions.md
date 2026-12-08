---
type: project
created: 2026-07-18
updated: 2026-12-08
---

# Technical Decisions

- Component metadata uses SemVer while the toolkit release keeps CalVer.
- `manifest.json` and `manifest.lock.json` must remain synchronized with component frontmatter.
- Modular global plugins (`personal-core`, `personal-sre-devops`, `personal-workflows`) sync via `node .agents/hooks/sync-global-plugins.mjs --apply` without `rules/` or `.agents/memory/`, enabling global `/` commands without cross-repo token bloat.
- Use Slim Core `SKILL.md` files + on-demand `references/` Tier-2 files (and Adversarial Reality Check in `plan-review`) to minimize baseline tokens.
- Use `/investigate` for strictly read-only root-cause triage and Effectiveness % solution scoring before handing off to `/debug` Layers 2–3 on approval.
- Store machine-transfer global plugin/config bundles in hidden `.local_machine_bundle/` (globally ignored via `~/.gitignore_global` and never committed), packed via `pack-bundle.ps1` into two archives: `local_machine_all_in_one.zip` (all global packs + private overlay) and `local_machine_personal.zip` (private-only overlay for machines already running `git clone -b personal`), installed via auto-detecting `install-on-new-machine.ps1`.
