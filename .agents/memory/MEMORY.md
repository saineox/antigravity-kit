# Memory Index

## User
- [user] Remote-from-India (IST) strong-currency roles (USD/EUR/CHF/GBP/CAD/SGD) via B2B or India EOR → user-preferences.md
- [user] Prefer modular skills chained into directional workflows w/ Next Step guides & --skip flags → user-preferences.md

## Project
- [project] Always create a new dedicated branch for major code changes → project-conventions.md
- [project] AG Kit only supports Gemini CLI and Google Antigravity (not other AI coding tools) → project-conventions.md
- [project] Keep main synced to upstream; use personal for End Kit and cherry-pick to feat/* for PRs → project-conventions.md
- [project] Always update README.md on any kit upgrade (what changed + how to use it) → project-conventions.md
- [project] Prefer Lightweight-First native OS/stdlib tools and existing deps over duplicate downloads → project-conventions.md
- [project] Component metadata uses SemVer while toolkit releases use CalVer → tech-decisions.md
- [project] Sync all repo skills (core+sre+domain) & w-* workflows via sync-global-plugins.mjs --apply --clean-legacy → tech-decisions.md
- [project] Always pack 100% of repo skills into local_machine_all_in_one.zip via 00-main-machine-pack-bundle.ps1 → tech-decisions.md
- [project] Use Slim Core + Tier-2 refs and 4-tier native orchestration (flash, share, run_workflow) to cut latency → tech-decisions.md
- [project] Use /investigate for read-only root cause & Effectiveness % scoring before /debug → tech-decisions.md
- [project] Keep portable machine-transfer bundle in hidden, git-ignored .local_machine_bundle/ → tech-decisions.md
- [project] Incremental bundle delta in .local_machine_bundle/new_skills/ + SKILL_INDEX.md (03-install-new-skills) → tech-decisions.md
- [project] 3-layer plan critic: check_plan.py + plan-review 1.6.0 + read-only plan-critic (max_rounds: 2) → tech-decisions.md
- [project] Two-Tier /investigate (Normal -> gate -> Deep devdocs.io/GH) + zero-CDN HTML report + SOP hook → tech-decisions.md
- [project] openshift-virt-portworx: 3-tier RBAC (ro-diag PX exec), dual jump/local, backup-first RW → tech-decisions.md
- [project] Keep immutable SOP v2 snapshot in 03-master-sop-v2/ alongside v3.0.0 SOPs & v1.1.0 URL router → tech-decisions.md
- [project] Store workspace local skill backups in .local_plans/skills/ & auto-sync to personal-local-skills → tech-decisions.md
- [project] Private career-ops plugin & SOPs stay outside tracked repo in personal-career-ops & .local_plans/ → tech-decisions.md
- [project] Browser ATS automation rejects Easy Apply and always pauses on Login, CAPTCHA, and before Submit → tech-decisions.md

## Feedback
- [feedback] Always show updated plan in chat & await explicit Approve before executing; never guess → feedback-history.md
- [feedback] On A/Y/S (or yes/go/approve/proceed) after any gate, auto-start the recommended next workflow → feedback-history.md

## Reference
- [reference] Resolved bugs, platform quirks, and root-cause solutions → issues-resolved.md
- [reference] Escape % in argparse help=, use @file for Boolean CLI args in PS 5.1, avoid goog* names → issues-resolved.md
- [reference] Git Windows Schannel CERT_TRUST_REVOCATION_STATUS_UNKNOWN fixed via -c http.sslBackend=openssl → issues-resolved.md
- [reference] PS 5.1 UTF-8 BOM (use utf-8-sig), -File comma array split, rg Windows D: split regex → issues-resolved.md
- [reference] PS 5.1 BOM-less .ps1 em-dash parse crash (use ASCII --) & Select-String $? trap → issues-resolved.md
