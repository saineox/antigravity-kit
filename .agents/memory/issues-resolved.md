---
type: reference
created: 2026-08-31
updated: 2026-12-21
---

# Issues Resolved

> Cross-session tracking of resolved technical issues and root causes. Consult this log first to avoid repeating past debugging cycles or re-introducing solved bugs.

## Format
Each resolved issue follows this standard structure:
- **Symptom:** Observed error message, failing test, or broken behavior.
- **Root Cause:** Underlying technical cause.
- **Fix:** Changes applied to solve the problem.
- **Prevention Rule:** Rule or check to prevent recurrence.

---

## Issue 1: Windows CRLF Line Endings in Manifest SHA-256 Lockfile
- **Symptom:** GitHub Actions Linux runner fails with `Stale generated registry files: manifest.lock.json` when checked with `python .agents/scripts/generate_manifest.py .agents --check`.
- **Root Cause:** `component_registry.py` reads component files in raw binary mode (`open("rb")`). On Windows, default git configurations checkout text files with CRLF (`\r\n`), causing Windows-computed SHA-256 hashes to mismatch Linux runners that clone with LF (`\n`).
- **Fix:** Enforce `core.autocrlf false` and `core.eol lf` in git configuration and save all `.agents/` assets with pure Unix LF line endings.
- **Prevention Rule:** Never commit CRLF line endings in `.agents/`; always verify with `python .agents/scripts/generate_manifest.py .agents --check`.

## Issue 2: Next.js and Sharp Production Dependency Audit Vulnerabilities
- **Symptom:** CI fails on the `web` job during `npm audit --omit=dev --audit-level=high` with critical/high security advisories.
- **Root Cause:** Upstream dependencies in `web/package.json` had outdated versions of `next` and `sharp` subject to published CVE advisories.
- **Fix:** Upgraded `next` to `^16.4.6` and defined package overrides for `"sharp": "0.35.5"` and `"source-map-js": "^1.2.4"`.
- **Prevention Rule:** Run `npm audit --omit=dev --audit-level=high` before pushing any PR branch.

## Issue 3: Strict `npm ci` Lockfile Mismatch for Next.js Transitive Packages
- **Symptom:** `npm ci` fails with `lock file's @next/mdx does not satisfy @next/mdx@16.2.10`.
- **Root Cause:** Pinned dependencies (`@next/mdx: 16.2.10`) conflicted with updated `next` package version (`16.4.6`) in `package-lock.json`.
- **Fix:** Aligned `@next/mdx` and `eslint-config-next` to `^16.4.6` in `web/package.json` and synchronized `package-lock.json`.
- **Prevention Rule:** Always verify `npm ci` locally in `web/` after updating any npm package.

## Issue 4: Windows ESM Entrypoint Mismatch in `validate-tool-call.mjs`
- **Symptom:** `node --test .agents/hooks/tests/antigravity.test.mjs` fails on Windows (`hook process returns non-zero for blocked command`).
- **Root Cause:** Checking `import.meta.url === \`file://${process.argv[1]}\`` breaks on Windows drive-letter backslash paths (`D:\...` vs `file:///D:/...`).
- **Fix:** Normalize with `import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href`.
- **Prevention Rule:** Never build raw `file://${process.argv[1]}` URLs in Node ESM scripts; always use `pathToFileURL(path.resolve(...)).href`.

## Issue 5: Slash Commands Missing in Unrelated Workspaces
- **Symptom:** Typing `/` commands like `/investigate` or `/debug` does not autocomplete in other repositories even when `personal-core` and `personal-sre-devops` global plugins are installed.
- **Root Cause:** `.agents/workflows/*.md` files only load per-workspace, whereas Antigravity provides cross-workspace `/<name>` autocomplete for Skills installed inside global plugins (`~/.gemini/config/plugins/*/skills/*/SKILL.md`).
- **Fix:** Added a `personal-workflows` pack in `.agents/hooks/sync-global-plugins.mjs` exporting `.agents/workflows/*.md` as global `SKILL.md` commands while keeping `.agents/workflows/` untouched as the single source of truth.
- **Prevention Rule:** Re-run `node .agents/hooks/sync-global-plugins.mjs --apply` whenever workflows or global core/SRE skills change.

## Issue 6: Gemini CLI Extension Install & Schema Rejections in Google Cloud Shell
- **Symptom:** `gemini extensions install <url> --ref gemini-extension` fails with `404` and `GIT_CONFIG_SYSTEM is not permitted`; linking fails on `hooks/hooks.json` (`"hooks" property must be an object`) and `agents/*.md` (`tools: Expected array, received string` / `Unrecognized key(s): 'version', 'skills'`).
- **Root Cause:** Cloud Shell blocks remote `git clone` inside `gemini extensions install`; Gemini CLI also enforces `{ "hooks": { "BeforeTool": [...] } }` and `tools:` YAML arrays of `snake_case` tool names without `version:` or `skills:` frontmatter keys.
- **Fix:** Publish built bundle on dedicated orphan branch `gemini-extension`, convert `hooks.json` and `agents/*.md` to Gemini CLI schema (moving `skills` to Markdown body), and install via `git clone --depth 1 -b gemini-extension ... ~/extensions/ag-kit && gemini extensions link ~/extensions/ag-kit`.
- **Prevention Rule:** Always run `git grep` on `origin/gemini-extension` and validate Gemini CLI `hooks.json` + agent YAML schemas before pushing extension updates.

## Issue 7: Python `argparse` Unescaped `%` Crash & Windows PowerShell 5.1 Argument Quote Stripping
- **Symptom:** Running `--help` or CLI flags on a Python script crashes with `ValueError: badly formed help string` when `help=` contains `%`; passing quoted Boolean strings like `--boolean '("A" OR "B")'` in Windows PowerShell 5.1 breaks arguments.
- **Root Cause:** Python `argparse` runs `%` printf-style formatting on help strings unless escaped as `%%`. Separately, PowerShell 5.1 strips inner double quotes when forwarding string variables to native executables, and `security_scan.py` flags `goog*` identifiers in Python/JSON as potential GCP credentials.
- **Fix:** Spell out `percent` (or escape `%%`) in `argparse` `help=` text, support `@filepath` inputs in CLI tools for complex Boolean/text payloads on Windows, and avoid `goog*` naming prefixes in Python/JSON helpers.
- **Prevention Rule:** Always test CLI `--help`, happy paths, and error paths via live subprocess invocation (not only unit-tested Python imports) and verify with `security_scan.py`.

## Issue 8: Windows Schannel `CERT_TRUST_REVOCATION_STATUS_UNKNOWN` Blocking `git push`
- **Symptom:** `git push origin personal` fails with `schannel: CertGetCertificateChain trust error CERT_TRUST_REVOCATION_STATUS_UNKNOWN` even when `Test-NetConnection github.com -Port 443` succeeds.
- **Root Cause:** Restricted Windows networks block outbound OCSP/CRL revocation checks (`crl.*`/`ocsp.*`), causing PortableGit's default Windows `schannel` TLS backend to fail certificate-chain verification strictly.
- **Fix:** Run `git -c http.sslBackend=openssl push origin personal` so Git uses PortableGit's bundled OpenSSL CA verification while keeping `http.sslVerify=true` intact (never disable `sslVerify`).
- **Prevention Rule:** Use `git -c http.sslBackend=openssl ls-remote` / `push` on CRL-blocked Windows networks rather than bypassing TLS validation.

## Issue 9: Windows PS 5.1 UTF-8 BOM, `-File` Comma-Array Join & `rg` Drive-Letter Split
- **Symptom:** (a) Python CLI `--input` crashed with `Unexpected UTF-8 BOM`; (b) `powershell -File script.ps1 -OnlySkills "a","b"` passed `"a,b"` as one string; (c) `repo_map.py` split `D:\path:12:def f` on the drive-letter colon `D:`.
- **Root Cause:** PS 5.1 `Set-Content -Encoding UTF8` prepends `\xef\xbb\xbf`; `-File` flattens arrays; `str.split(":", 2)` splits Windows drive letters.
- **Fix:** Decode `--input` files with `utf-8-sig` (`render_investigation_report.py`, `check_plan.py`), split `$OnlySkills` on `,` in `00-main-machine-pack-bundle.ps1`, and match `rg` output with `re.compile(r"^(.+?):(\d+):(.*)$")` in `repo_map.py`.
- **Prevention Rule:** Test Windows PS 5.1 CLI scripts end-to-end with BOM files, multi-value args, and absolute `D:\` paths.

## Issue 10: Fork `Deploy to Dokploy` `Production` Deployment Failure
- **Symptom:** GitHub Actions `Deploy to Dokploy` failed in 10s on every `main` push in `saineox/antigravity-kit` (run `44486616930`).
- **Root Cause:** Fork repositories do not inherit upstream `vudovn/ag-kit` `DOKPLOY_*` secrets, and `.github/workflows/deploy.yml` invoked `@dokploy/cli` unconditionally.
- **Fix:** Guarded `deploy.yml` to print `[SKIP]` and exit `0` when any of `DOKPLOY_AUTH_TOKEN`, `DOKPLOY_URL_RAW`, or `DOKPLOY_APPLICATION_ID` is empty (pushed to `awesome-personal` `cf38a55` and merged to `personal`).
- **Prevention Rule:** Guard fork-inherited deployment workflows on required secrets before invoking deployment CLIs.

## Issue 11: Windows PS 5.1 BOM-less `.ps1` Em-Dash Parse Crash & `Select-String` `$?` Trap
- **Symptom:** Running `00-main-machine-pack-bundle.ps1` failed with `ParserError: Unexpected token 'skills'` on line `302` (`â€"` mojibake), and `git diff --cached | Select-String ...; if ($?)` falsely triggered on zero matches.
- **Root Cause:** PowerShell 5.1 parses UTF-8 `.ps1` files without BOM as Windows-1252, turning UTF-8 em-dash (`\xe2\x80\x94`) into a closing smart quote (`”`); separately, `Select-String` returns `$? = True` even when zero lines match.
- **Fix:** Replaced non-ASCII em-dash with pure ASCII `--` in `00-main-machine-pack-bundle.ps1:302`, and captured hits via `$hits = ... | Select-String ...; if ($hits)`.
- **Prevention Rule:** Keep `.ps1` scripts pure ASCII (or UTF-8 with BOM), and always test `Select-String` output with `if ($hits)` rather than `if ($?)`.
