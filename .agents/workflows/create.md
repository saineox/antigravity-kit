---
name: create
description: Create new application command with non-empty workspace guard, production-safe defaults, and structured scaffolding gates.
version: 1.2.0
requires_agents: orchestrator, project-planner
requires_skills: app-builder, design-spec, verify-changes
artifact_outputs: implementation-plan, changed-files, verification-report
---

# /create - Production-Safe Application Creation

$ARGUMENTS

---

## Task

1. **Non-Empty Workspace Guard (STOP Before Scaffolding)**
   - Inspect workspace FIRST. If existing app, scripts, or project files already exist:
     - **STOP** — do NOT overwrite or clobber working files.
     - Ask user whether to route to `/enhance` (additive integration) or scaffold into a dedicated new subdirectory.

2. **Discovery & Shift-Left Planning (`/brainstorm` + `/plan`)**
   - Clarify missing requirements, tech stack, and **Production Safety Defaults** (`--help`/`--dry-run` for CLIs/scripts, input validation, zero hardcoded secrets, safe verify sandbox) via `brainstorming` and `project-planner`.
   - Generate reviewed plan (`.local_plans/plans/...` or `{task-slug}.md`) and **await approval** before writing code.

3. **Design Source-of-Truth (UI projects only)**
   - Create `DESIGN.md` at project root before building UI (`design-spec` skill); skip for headless/CLI/API projects.

4. **Application Building (After Approval)**
   - Orchestrate with `app-builder` and minimum effective specialists (`database-architect`, `backend-specialist`, `frontend-specialist`).

5. **Production-Safe Preview & Verify**
   - Verify in isolated temp/sandbox inputs (`--help`, error paths, happy path) and start preview (`auto_preview.py` for web apps).

---

## Usage Examples

```text
/create cli tool with --dry-run backup validation
/create e-commerce app with product listing and cart
/create fastapi service with health check and pytest suite
```

## 🔗 Next Step

→ Run `/verify` (or `/test`) to prove runtime behavior and safety before `/deploy`.

## Next Step (Auto-Advance on Yes / Go / s)

Ask 1 clear handoff prompt for `/verify`. On **`yes`**, **`go`**, **`s`**, **`approve`**, or **`proceed`**, immediately announce and execute `/verify` without asking the user to retype it.
