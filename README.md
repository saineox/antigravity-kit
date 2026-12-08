# AG Kit — Gemini CLI Extension (`gemini-extension` branch)

Pre-built, Gemini-CLI-schema-validated extension generated from [`saineox/antigravity-kit`](https://github.com/saineox/antigravity-kit/tree/personal) (`61` skills, `22` specialist agents, `14` TOML slash commands under `ag-kit:`, Gemini CLI `BeforeTool` safety hook, and Memport-safe `GEMINI.md`).

> **Note:** Private/internal company skills are strictly excluded from this public branch and stay local-only.

---

## Copy-Paste Setup (Google Cloud Shell & All Machines)

> **Why clone + `link`?** Google Cloud Shell sets `GIT_CONFIG_SYSTEM`, which blocks `gemini extensions install <url>` (`Use of "GIT_CONFIG_SYSTEM" is not permitted`), and branch refs without a GitHub Release tag return `404` on release lookup. Cloning + `gemini extensions link` works cleanly everywhere and lets `git pull` update everything live.

```bash
mkdir -p ~/extensions && git clone --depth 1 -b gemini-extension https://github.com/saineox/antigravity-kit.git ~/extensions/ag-kit
gemini extensions link ~/extensions/ag-kit
gemini extensions list
```

### How to Use After Linking
- Start `gemini` in any project folder.
- Type `/ag-kit:` for the `14` slash commands (`/ag-kit:investigate`, `/ag-kit:plan`, `/ag-kit:coordinate`, `/ag-kit:orchestrate`, `/ag-kit:debug`, `/ag-kit:verify`, `/ag-kit:test`).
- Ask naturally to trigger any of the `61` skills or `22` specialist agents.

### Update or Uninstall Anytime
```bash
# Live update (already linked)
git -C ~/extensions/ag-kit pull

# Uninstall
gemini extensions uninstall ag-kit
```

---

## Where It Runs (UI vs. CLI Surfaces)

| Surface | Supported? | How to Use AG Kit There |
|---|---|---|
| **Antigravity IDE / Antigravity 2.0 UI** | ✅ **Yes** (via `~/.gemini/config/plugins/`) | Run `node .agents/hooks/sync-global-plugins.mjs --apply --clean-legacy` on `personal` to enable all `61` skills + `14` `/w-*` slash commands across every workspace. |
| **Google Cloud Shell / Gemini CLI (`gemini`)** | ✅ **Yes** (via `gemini-extension` branch) | Clone `-b gemini-extension` and run `gemini extensions link ~/extensions/ag-kit`, then use `/ag-kit:*` commands and skills. |
| **Cloud Shell Editor (Web IDE)** | ✅ **Yes** (integrated terminal) | Open Cloud Shell Editor and run `gemini` in the bottom terminal so editor and CLI share the same workspace. |
| **Consumer Gemini Web App (`gemini.google.com`)** | ❌ **No** | Cannot load GitHub extensions, hooks, or local `SKILL.md` directories. *(Workaround: paste individual `SKILL.md` text into a custom Gem.)* |

---

## Repository URLs
- **Branch:** https://github.com/saineox/antigravity-kit/tree/gemini-extension
- **SOP README:** https://github.com/saineox/antigravity-kit/blob/gemini-extension/README.md