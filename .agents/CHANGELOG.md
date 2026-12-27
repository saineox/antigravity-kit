# AG Kit Toolkit Changelog

## Unreleased

### Added

- Lean `flawless-ui-ux` skill (`v3.0.0`, MIT, `71 → 72` skills): `SKILL.md` hub + `27` single-topic L3 `references/*.md` (`copy`, `forms`, `states`, `tables`, `charts`, `typography`, `layout`, `color`, `motion`, `performance`, `interaction`, `calibration`, `direction`, `structure`, `anti-slop`, `init`, `project-context`, `review`, `inspection`, `ios`, `android`, `desktop`, study refs) + `assets/context/{product,design}.md` (`0` binaries/deps; omitted assets linked to upstream GitHub). Wired into `frontend-specialist` and `web-starter` (`ui`/`ux`/`flawless` aliases); all existing UI skills preserved.
- Universal 15-Vendor Official Case, KB & Advisory Portal matrix (`.agents/skills/systematic-debugging/references/vendor-case-portals.md`, loaded on demand in Tier-2 Deep only) paired with `universal-rules.md` (`1.2.0`), `investigate.md` (`2.2.0`), `systematic-debugging` (`1.2.0`), and slim pointers across `13` domain skills (Red Hat KCS/Jira `SAT`, Foreman Redmine, Pure Storage, NVIDIA, Ubuntu Launchpad/USN, Oracle MOS/Errata, HashiCorp Discuss, Azure KB, Jenkins Jira, Helm, PostgreSQL, PowerShell, CVEs) enforcing link-only paywalls and untrusted-data guardrails.
- Gated Agentic Doc-RAG rule in `universal-rules.md` (`1.1.0`) and official docs / issue tracker anchors across `14` SRE/Cloud/Infra skills (`with_url`: `10 → 24`, zero auto-fetch waste on routine turns).
- `openshift-virt-portworx` skill (`v1.1.0`, `70 → 71` skills): Slim Core + `5` Tier-2 runbooks (incl. `access-and-rbac.md` with least-privilege `ro-diag` ServiceAccount YAML template) + strictly read-only `scripts/px-virt-triage.sh` (`copy-paste`/`local`/`jump`, `MSYS_NO_PATHCONV=1`, ConfigMap backups, approval-gated rollbacks), wired into `@openshift-sre`, `/investigate`, `sre-pack`, and `personal-sre-devops`.
- Automatic `.local_plans/skills/<name>/` workspace backup discovery & `personal-local-skills` global sync support in `sync-global-plugins.mjs` and `skillify` (`v1.2.0`), preserving `~/.gitignore_global` public-repo exclusion while integrating local skills globally.
- Affirmative Next-Workflow Auto-Advance (`Yes / Go / Approve / Proceed`) across `request-routing`, `brainstorming`, `plan-writing`, `/brainstorm`, `/plan`, `/orchestrate`, and feedback memory so positive replies immediately trigger the next chained workflow without retyping commands.
- Target-Only Scope Lock, `git diff` scope audit, read-only similar-code reporting, and 3-part Aligned Enhancement verification (`New Feature + Aligned Callers + Other Functions Unaffected`) across `/enhance`, `simplify-code`, `/debug`, `systematic-debugging`, and `debugger`.
- Transposed option comparison matrix (`Criteria Rows × Option Columns`) and mandatory Exception, Anti-Hang Timeout & Actionable-Error Contract across `brainstorming`, `/brainstorm`, `plan-writing`, `plan-review`, `verify-changes`, `clean-code`, `project-planner`, plus CLI/script resilience fixes in `powershell-windows`, `python-patterns`, `bash-linux`, and `nodejs-best-practices`.
- Vigilant Prompt Refiner (`Objective` + `Explicit Non-Goals (NOT Building)`) and Side-by-Side Comparative Matrix across `brainstorming`, `/brainstorm`, `plan-writing`, `plan-review`, and `project-planner` to stop first-attempt AI over-generation.
- Preserve-First Brownfield Gate, Shift-Left Startup Alignment, and Evidence-or-Unknown zero-hallucination rules across `brainstorming`, `plan-writing`, `plan-review`, `verify-changes`, `clean-code`, `project-planner`, `orchestrator`, and `/brainstorm`, `/plan`, `/create`, `/enhance`, `/verify`, `/orchestrate` workflows.
- Production-safe isolated verification gate (`--dry-run` / `--check` / `-WhatIf` / temp sandbox) and mandatory Dual-Side Regression Verification (target change + existing older & newer working functions).
- Closed-loop Self-Improvement & 3-Way Knowledge Router across `/remember`, `memory-system`, and `skillify`, backed by auto-generated cross-workspace `SKILL_INDEX.md` in `sync-global-plugins.mjs`.
- Polyglot project, entrypoint, and test-runner detection in `.agents/scripts/session_manager.py`.

## 2026.8.31

### Added

- Embedded mandatory `DESIGN.md` (Design Source-of-Truth) gate into `app-builder` orchestration pipeline, scaffolding structure, and Next.js templates.
- Added 2026 AI Application Pattern (Vercel AI SDK streaming, PostgreSQL pgvector, vector search, LLM API rate limiting) and SQL-first Drizzle ORM options in `tech-stack.md`.
- Added project type detection for AI/Chatbot applications and Game applications (`game-development` skill routing).
- Integrated automatic preview verification (`auto_preview.py`) into iterative enhancement and DevOps handoff.

### Changed

- Advanced toolkit version to `2026.8.31`.
- Bumped `app-builder` skill version to `1.1.0`.
- Standardized `globals.css` path to `src/app/globals.css` across Next.js templates.
- Fixed Express API template dependencies to include `@prisma/client` in dependencies and `prisma` as devDependency.
- Updated the `mcp-builder` skill for the stable MCP `2026-07-28` specification: stateless per-request metadata, `server/discover`, explicit state handles, extension negotiation, JSON Schema 2020-12, compatibility behavior, and migration guidance for deprecated features.
- Reworked the orchestrator and `parallel-agents` guidance around Antigravity-native agents and tasks while retaining best-effort portability for other runtimes.

### Security

- Added required safeguards for external `$ref` resolution, schema-validation resource limits, untrusted tool annotations, explicit consent, least privilege, secret handling, and execution isolation.
- Added explicit trust boundaries for repository content, MCP responses, tool annotations, web content, logs, and subagent outputs.
- Added finite agent, delegation-depth, turn/retry, timeout, cancellation, and no-progress controls to prevent recursive delegation and indefinite ReAct loops.


## 2026.7.26

### Added

- Antigravity runtime contract with six production integration phases.
- Native `PreToolUse` hook and destructive-command policy.
- Antigravity Doctor, MCP synchronization helper, plugin builder, schemas, and regression tests.
- Complete migration, production checklist, security, and operator documentation.

### Changed

- Toolkit version advanced from `2026.7.18` to `2026.7.26`.
- Google Antigravity is the primary production runtime; other Markdown-compatible tools are best-effort consumers.
- Component manifest now records Antigravity runtime metadata.
- Integrity lock now covers `antigravity.json`, `hooks.json`, and the complete `hooks/` runtime-tooling tree.
- Self-validation and Antigravity Doctor enforce synchronized root, CLI, web, and toolkit versions.

### Security

- High-confidence root/disk destructive commands are blocked before tool execution.
- Invalid or unknown hook payloads fail open with a warning to avoid runtime-wide lockout.
- MCP writes remain explicit, placeholder-blocked, conflict-aware, and backup-protected.
- Plugin artifacts are reviewable and contain no home-directory configuration or environment secrets.

### Compatibility

- Existing agent, skill, workflow, rule, and memory names remain compatible.
- The native safety hook is enabled by default and can be temporarily disabled for compatibility diagnosis.
- Plugin installation is optional; repository `.agents/` remains the project source of truth.

## 2026.7.18

### Added

- Strict SemVer metadata for all 20 agents, 47 skills, 13 workflows, and 6 rules.
- Machine-readable `manifest.json` with agent-to-skill and workflow dependencies.
- Deterministic `manifest.lock.json` with SHA-256 integrity hashes.
- Generated `DEPENDENCY_GRAPH.md` for workflow → agent → skill orchestration.
- JSON schemas for component metadata, manifest, lock, and memory topics.
- Standard memory topic files for user preferences, technical decisions, and feedback history.
- Registry and graph generation scripts with non-mutating `--check` modes.

### Changed

- Toolkit version advanced from `2026.7.12` to `2026.7.18`.
- Self-validation now checks component versions, workflow references, dependency compatibility, registry drift, lock integrity, graph drift, and memory contracts.
- CI now treats generated registry files as release artifacts that must remain synchronized.

### Compatibility

- Official runtime support remained Gemini CLI and Google Antigravity for that release.
- The component metadata and dependency format remain portable and avoid unnecessary platform coupling.

## 2026.7.12

- Release-safety upgrade, non-destructive CLI updates, rollback support, CI, dependency review, and hardened publishing.
