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

### Update or Uninstall Anytime
```bash
# Live update (already linked)
git -C ~/extensions/ag-kit pull

# Uninstall
gemini extensions uninstall ag-kit
```

---

## Repository URLs
- **Branch:** https://github.com/saineox/antigravity-kit/tree/gemini-extension
- **SOP README:** https://github.com/saineox/antigravity-kit/blob/gemini-extension/README.md