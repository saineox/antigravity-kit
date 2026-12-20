---
name: skillify
description: Auto-create or improve centralized reusable skills from repetitive workflows while checking SKILL_INDEX.md to avoid duplicates and protect private/workspace boundaries.
when_to_use: "When the user says 'make this a skill', 'create a skill for this', 'update the skill', or when a reusable multi-step pattern or lesson is observed. NOT for one-off tasks."
allowed-tools: Read, Write, Glob, Grep
version: 1.2.0
effort: low
---

# Skillify — Centralized Skill Creation & Evolution

> Turn repeatable patterns into Slim Core skills without duplicating existing ones or scattering unindexed copies across workspaces.

## When to Skillify

- ✅ **Good candidates:** Pattern repeated `3+` times, `5+` deterministic steps, or a non-obvious regression/prod-safety lesson valuable across workspaces.
- ❌ **Bad candidates:** One-off tasks, workspace-only facts (use `.agents/memory/`), or patterns already handled by an existing skill.

## Step 1: Index & Duplicate Check (MANDATORY)

1. Read `~/.gemini/config/SKILL_INDEX.md` (if present) and/or search `.agents/skills/*/SKILL.md` to check if an existing skill should be **upgraded** instead of creating a duplicate.
2. Check if pattern contains private/corporate endpoints → route to a **Private Plugin**, NEVER tracked OSS `.agents/skills/`.

## Step 2: Author Slim Core Skill (`< 200` lines)

Required frontmatter (`validate_kit.py` schema):

```yaml
---
name: kebab-case-name
description: One-sentence capability summary.
when_to_use: "Exact triggers AND explicit exclusions (NOT for ...)."
allowed-tools: Read, Write, Edit, Grep, Glob
version: 1.0.0
---
```

Include: **Overview**, **When to Use / Not Use**, **Actionable Protocol** (with Production-Safety & Dual-Side Verify if code-modifying), and **Verification** (`validate_kit.py`). Keep bulky examples in a Tier-2 sibling file.

## Step 3: Centralized Placement & Sync

| Scope | Target Location | Next Step |
|---|---|---|
| **Reusable Generic Skill** (Central AG Kit found via `SKILL_INDEX.md`) | `<AG_KIT_ROOT>/.agents/skills/<name>/SKILL.md` | On approval: bump SemVer, log `.agents/CHANGELOG.md`, run `npm run generate:agents`, sync via `sync-global-plugins.mjs --apply --clean-legacy`, pack bundle |
| **Workspace-Local / Custom Skill** *(persist across sessions, never lost)* | `<workspace>/.local_plans/skills/<name>/SKILL.md` (excluded from public Git via `~/.gitignore_global`) | Automatically install into `~/.gemini/config/plugins/personal-local-skills/` via `sync-global-plugins.mjs --apply --clean-legacy` (or matching domain plugin like `personal-career-ops` / `cgi-unify360`), refresh `SKILL_INDEX.md`, and pack `.local_machine_bundle/` |
| **Central Repo Unavailable** (Secondary Machine) | `.local_plans/skill-proposals/<name>.md` | Stage cleanly until back on primary AG Kit repo |
| **Proprietary / Internal Skill** | `.local_plans/skills/<name>/SKILL.md` (workspace backup) + `~/.gemini/config/plugins/<private>/skills/<name>/SKILL.md` | Keep out of OSS repo; refresh `SKILL_INDEX.md` & private bundle |

## Quality Checklist

- [ ] Checked `SKILL_INDEX.md` — zero duplicates (`<= 3`-word kebab-case name)
- [ ] Valid SemVer + all required frontmatter (`name`, `description`, `when_to_use`, `allowed-tools`, `version`)
- [ ] Zero corporate IP / secrets in OSS path; Slim Core `< 200` lines
- [ ] Central index & global plugins refreshed after approval
