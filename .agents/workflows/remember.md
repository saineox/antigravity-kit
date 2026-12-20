---
name: remember
description: Save durable project memory locally AND route reusable cross-workspace skill/workflow/rule improvements to central AG Kit via SKILL_INDEX.md.
version: 1.1.0
requires_agents: orchestrator
requires_skills: memory-system
artifact_outputs: memory-entry
---

# /remember — Memory & Centralized Skill Evolution

$ARGUMENTS

---

## 🔴 3-Way Scope & Centralization Router (Check First)

1. **Workspace-Only Fact (`[Local Memory]`):** Project configs, repo conventions, local root causes → save ONLY to local `.agents/memory/`.
2. **Proprietary / Internal Pattern (`[Private Plugin]`):** Corporate/client-specific tools or endpoints → route to local private plugin (NEVER tracked OSS repo).
3. **Reusable Cross-Workspace Skill/Workflow/Rule (`[Central AG Kit]`):**
   - Read `~/.gemini/config/SKILL_INDEX.md` (if present) to locate `Central AG Kit Root`, existing skill name, and current SemVer.
   - **Never** silently edit disposable copies under `~/.gemini/config/plugins/personal-*` (sync overwrites them) or duplicate skills into unrelated repos.
   - Propose the exact skill file + minor SemVer bump + `.agents/CHANGELOG.md` entry to the user; on approval, update Central AG Kit and run `sync-global-plugins.mjs --apply --clean-legacy` (or stage in `.local_plans/skill-proposals/` if central repo is absent on this machine).

---

## Memory Rules (`memory-system`)

1. **Load `memory-system` skill** — Check `.agents/memory/MEMORY.md` before creating/updating entries.
2. **Keep index `< 200` lines** and entries `<= 150` chars (`- [type] summary → topic-file.md`).
3. **Topic Frontmatter:** `type` (`user | feedback | project | reference`), `created`, `updated`.
4. **Never auto-delete memories** and **never store secrets/tokens/keys** or raw code dumps.

## Expected Output

```text
[OK] Classified & Saved: <[Local Memory] | [Private Plugin] | [Central AG Kit Proposal]>
Target: <exact path>
Summary: <1-line insight or skill improvement>
Sync Status: <Local only | Staged proposal | Pending / Synced via SKILL_INDEX.md>
```

## Next Step (Auto-Advance on Yes / Go / s)

Ask 1 clear handoff prompt for `/status`. On **`yes`**, **`go`**, **`s`**, **`approve`**, or **`proceed`**, immediately announce and execute `/status` without asking the user to retype it.
