# AG Kit — Gemini CLI Extension (`gemini-extension` branch)

Pre-built, ready-to-install Gemini CLI extension generated from [`saineox/antigravity-kit`](https://github.com/saineox/antigravity-kit/tree/personal) (`61` skills, `22` specialist agents, `14` TOML slash commands under `ag-kit:`, safety hooks, and Memport-safe `GEMINI.md`).

> **Note:** Private/internal company skills are strictly excluded from this public branch and stay local-only.

---

## Copy-Paste Setup (Google Cloud Shell & All Machines)

> **Why clone first?** Google Cloud Shell sets `GIT_CONFIG_SYSTEM`, which causes `gemini extensions install <url>` to fail with `Use of "GIT_CONFIG_SYSTEM" is not permitted`, and branch refs without a GitHub Release tag return `404` on release lookup. Cloning first + installing from local path works everywhere cleanly.

### 1. Clone & Install (Recommended — Works in Cloud Shell, Linux, macOS, Windows)
```bash
mkdir -p ~/extensions && git clone --depth 1 -b gemini-extension https://github.com/saineox/antigravity-kit.git ~/extensions/ag-kit
gemini extensions install ~/extensions/ag-kit
```
*(Or use `gemini extensions link ~/extensions/ag-kit` so `git -C ~/extensions/ag-kit pull` updates the extension live without re-installing.)*

### 2. Verify Installation
```bash
gemini extensions list
```
You should see **`ag-kit`** listed.

### 3. Update or Uninstall Anytime
```bash
# Update (when installed via local clone)
git -C ~/extensions/ag-kit pull && gemini extensions install ~/extensions/ag-kit

# Uninstall
gemini extensions uninstall ag-kit
```

---

## What Is Included

| Folder / File | Contents |
|---|---|
| `gemini-extension.json` | Extension manifest (`name: ag-kit`, `contextFileName: GEMINI.md`) |
| `GEMINI.md` | Memport-safe context entrypoint (zero `@` agent import crashes) |
| `skills/` | All `61` AG Kit skills (SRE, DevOps, planning, review, investigation, debugging, testing, web/API) |
| `agents/` | `22` specialist agent definitions |
| `commands/ag-kit/` | `14` TOML workflows (`/ag-kit:investigate`, `/ag-kit:debug`, `/ag-kit:plan`, `/ag-kit:orchestrate`, etc.) |
| `hooks/` | `PreToolUse` destructive-command safety hook (`validate-tool-call.mjs`) |
| `rules/` & `mcp_config.example.json` | Workspace rules and example MCP config (never contains secrets) |

---

## Maintaining / Refreshing This Branch (Main Machine)

Built from the `personal` branch using:
```bash
npm run build:antigravity-plugin
```
Then push `dist/antigravity-plugin/*` to `origin/gemini-extension`.