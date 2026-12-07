---
type: project
created: 2026-07-18
updated: 2026-12-07
---

# Technical Decisions

- Component metadata uses SemVer while the toolkit release keeps CalVer.
- `manifest.json` and `manifest.lock.json` must remain synchronized with component frontmatter.
- Modular global plugins (`personal-core`, `personal-sre-devops`) sync via `node .agents/hooks/sync-global-plugins.mjs --apply` without `rules/` or `.agents/memory/` to avoid cross-repo token bloat.
