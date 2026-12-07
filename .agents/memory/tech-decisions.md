---
type: project
created: 2026-07-18
updated: 2026-12-07
---

# Technical Decisions

- Component metadata uses SemVer while the toolkit release keeps CalVer.
- `manifest.json` and `manifest.lock.json` must remain synchronized with component frontmatter.
- Modular global plugins (`personal-core`, `personal-sre-devops`) sync via `node .agents/hooks/sync-global-plugins.mjs --apply` without `rules/` or `.agents/memory/` to avoid cross-repo token bloat.
- Use `/investigate` for strictly read-only root-cause triage and Effectiveness % solution scoring before handing off to `/debug` Layers 2–3 on approval.
- Store machine-transfer global plugin/config bundles in hidden `.local_machine_bundle/` (globally ignored via `~/.gitignore_global` and never committed).
