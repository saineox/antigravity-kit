---
type: project
created: 2026-05-25
updated: 2026-12-07
---

# Project Conventions

## Git Workflow
- Always create a new dedicated branch for major code changes.
- Branch name format should follow: `feature/[task-slug]` or `fix/[bug-slug]`.
- Keep `main` synced to `upstream/main`; maintain unified personal work on `personal`, and cherry-pick atomic commits onto clean `feat/*` branches from `main` for upstream PRs.
- Prefer Lightweight-First solutions using OS/runtime built-ins (PowerShell, Python stdlib, Node `node:*`) and existing dependencies before adding external downloads.
- **README-Sync-on-Upgrade:** Whenever updating or upgrading AG Kit, always update `README.md` with what changed (Before → After) and how to use it effectively.

## Supported AI platforms (AG Kit)
- AG Kit **only supports Gemini CLI and Google Antigravity**.
- Do not claim compatibility with Claude Code, Cursor, Copilot, Windsurf, or other assistants unless the user explicitly expands scope.
- Copy on the website, docs, FAQ, README, and marketing should describe AG Kit as a toolkit for Gemini CLI / Antigravity-style agent setups.
