---
name: memory-system
description: Persistent cross-session memory management with startup feedback recall, lazy per-workspace isolation, and centralized skill evolution routing.
when_to_use: "When the user says 'remember this', 'save this for later', 'don't forget', when starting a session needing past context, or when /remember is invoked."
allowed-tools: Read, Write, Grep, Glob
version: 1.2.0
effort: low
---

# Memory System — Cross-Session Recall & Evolution Router

> Never re-discover what was already learned, and never confuse local project memory with reusable global skills.

## Architecture (Strictly Per-Workspace)

```text
.agents/memory/
├── MEMORY.md              ← Lightweight index (< 200 lines)
├── user-preferences.md    ← Role, preferences, tools
├── project-conventions.md ← Coding standards, git conventions
├── tech-decisions.md      ← Past architectural decisions
├── feedback-history.md    ← Corrective feedback (fed into startup checks)
└── issues-resolved.md     ← Resolved bugs, root causes, prevention rules
```

### Strict `MEMORY.md` & Topic Schema
- Index max **200 lines**; entries **~150 chars max**: `- [type] summary → topic-file.md` (`user | feedback | project | reference`).
- Topic files require YAML frontmatter: `type`, `created`, `updated`.
- **Never store:** Secrets, tokens, passwords, private keys, raw transcripts, or code-derivable deps.

---

## 3-Way Scope Router (Memory vs. Private Plugin vs. Central Skill)

| Signal | Destination | Action |
|---|---|---|
| Repo-specific convention, fix, or user note | **Local `.agents/memory/`** | Append to topic file + 1-line `MEMORY.md` pointer |
| Proprietary / internal / client workflow | **Private Plugin** (`~/.gemini/config/plugins/<private>/`) | Keep strictly outside tracked OSS repo |
| Reusable cross-workspace pattern or fix | **Central AG Kit** (`SKILL_INDEX.md` → `Central AG Kit Root`) | Propose edit + minor SemVer + `.agents/CHANGELOG.md` → confirm → sync (`sync-global-plugins.mjs --apply --clean-legacy`) |

Never edit disposable global plugin copies in `~/.gemini/config/plugins/personal-*` directly—updates are overwritten on next sync.

---

## Operations

### 1. Startup Recall (`Session Start` + `/brainstorm` + `/plan`)
1. Check if `.agents/memory/MEMORY.md` exists: if **NO**, skip silently (do NOT create `.agents/memory/` until `/remember` is explicitly invoked).
2. If **YES**, read `MEMORY.md`, `feedback-history.md`, and `issues-resolved.md` so past corrections & root causes actively constrain plans silently.

### 2. Save & Prune
1. Classify scope via the 3-Way Router above.
2. For `[Local Memory]`: update or create topic file (`type`, `created`, `updated`), add 1-line `MEMORY.md` pointer, and confirm path + summary.
3. For third-party repos: ignore `.agents/memory/` via `.git/info/exclude` (never modify upstream `.gitignore`).
4. Never bundle `.agents/memory/` into global plugins; warn before pruning `> 200` lines and never auto-delete.
