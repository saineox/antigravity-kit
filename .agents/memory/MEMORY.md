# Memory Index

## Project
- [project] Always create a new dedicated branch for major code changes → project-conventions.md
- [project] AG Kit only supports Gemini CLI and Google Antigravity (not other AI coding tools) → project-conventions.md
- [project] Keep main synced to upstream; use personal for End Kit and cherry-pick to feat/* for PRs → project-conventions.md
- [project] Prefer Lightweight-First native OS/stdlib tools and existing deps over duplicate downloads → project-conventions.md
- [project] Component metadata uses SemVer while toolkit releases use CalVer → tech-decisions.md
- [project] Sync all repo skills (core+sre+domain) & w-* workflows via sync-global-plugins.mjs --apply --clean-legacy → tech-decisions.md
- [project] Always pack 100% of repo skills into local_machine_all_in_one.zip via 00-main-machine-pack-bundle.ps1 → tech-decisions.md
- [project] Use Slim Core + Tier-2 refs and 4-tier native orchestration (flash, share, run_workflow) to cut latency → tech-decisions.md
- [project] Use /investigate for read-only root cause & Effectiveness % scoring before /debug → tech-decisions.md
- [project] Keep portable machine-transfer bundle in hidden, git-ignored .local_machine_bundle/ → tech-decisions.md

## Reference
- [reference] Resolved bugs, platform quirks, and root-cause solutions → issues-resolved.md
