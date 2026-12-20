---
type: user
created: 2026-07-18
updated: 2026-12-14
---

# User Preferences

- **Career Targeting & Compensation:** Prefers remote-from-India (`IST UTC+5:30`) roles paying strong currencies (`USD`, `EUR`, `GBP`, `CHF`, `CAD`, `SGD`) via **Global B2B Contractor** (`W-8BEN`/`W-8BEN-E`, `GST LUT`, `Skydo`/`Wise`) or **India EOR** — filter out India-restricted/EU-EFTA-only roles with modular `--skip` flags (`SKIP_RELOCATION`, `SKIP_NAUKRI`, `SKIP_EU_RESIDENCY_BOARDS`).
- **Skill & Workflow Design:** Prefers separating domain knowledge into focused Slim Core skills and chaining them into simple directional workflows (`/w-*`) with interactive `Next Step` navigation, `--skip` / `--auto` controls, and concise usage READMEs.
- **Browser Automation Safety:** For ATS pre-filling with the inbuilt `browser` subagent, forbid LinkedIn Easy Apply and always pause for human handoff on Login/2FA, CAPTCHA/Turnstile (never bypass), unmapped questions, and before clicking final Submit.
- **SOP Versioning & Universal Job-URL Routing:** Preserve untouched prior SOP versions (`03-master-sop-v2/`) when upgrading to `v3.0.0` (`Version History`), keep `SOP -> Website -> Workflow` sequence tables + copy-paste prompts + failure troubleshooting guides in `INDEX.md`/`README.md`, and auto-classify any pasted job URL (`LinkedIn`, opt-in `--include-india-portals` `Naukri`, direct ATS, `CH/LU`, company sites) while keeping Pure Global Remote (`SKIP_NAUKRI=true`) as default.
