---
name: plan
description: Create shift-left, live-aligned project plan using project-planner, zero-token check_plan.py, and right-sized plan-critic review. No code writing - only plan file generation.
version: 1.5.0
requires_agents: project-planner
requires_skills: plan-writing, plan-review, architecture
artifact_outputs: implementation-plan
---

# /plan - Project Planning Mode

$ARGUMENTS

## Critical Rules

1. **NO CODE WRITING** — Plan file only.
2. **Shift-Left Startup Alignment (`project-planner`)** — Recall `.agents/memory/` + `~/.gemini/config/SKILL_INDEX.md`, capture live Pre-Edit Baseline, and cite ONLY verified `file:line` / stdout (tag gaps `[UNVERIFIED]`).
3. **Plan Path** — Configured storage path first (`.local_plans/plans/{YYYY-MM-DD}/{NNN}-{slug}.md`), fallback `{task-slug}.md` in project root.
4. **3-Layer Critic Gate (Right-Sized, Anti-Loop):**
   - **L1 (Always, `0` LLM tokens):** Run `python .agents/scripts/check_plan.py <plan-path>`.
   - **L2 (`Lightweight`, `1–3` files):** `project-planner` runs `plan-review` (`v1.6.0`, 3 live probes) inline.
   - **L3 (`Moderate` / `Heavy`, `4+` files / shared scripts / infra):** Spawn independent read-only **`plan-critic`** agent (`Model: "flash"`, **`max_rounds: 2`** cap). Escalate to user if a `BLOCKER` survives 2 rounds.

## Task

1. Phase -1 & 0: Memory/SKILL_INDEX recall, Pre-Edit Baseline & Socratic Gate.
2. Author plan via `plan-writing` (`v1.8.0`: `Must-Preserve`, `Explicit Non-Goals`, `Rollback`, `Probes & Risks Caught`). **If planning a website, UI, dashboard, landing page, or mobile/desktop interface**, automatically apply `flawless-ui-ux` (`direction` + `structure` + `craft` + `anti-slop`) + `design-spec` directly from the brief (do **not** pause for manual `init`).
3. Run `check_plan.py <plan-path>` + right-sized `plan-review` / `plan-critic` pass.
4. Resolve findings, save plan, and report path, Resource Profile, and Critic Score.

## Expected Output

| Deliverable | Location |
|---|---|
| Plan File | Configured path or `{task-slug}.md` |
| Baseline, Invariants & Probes | Inside plan (`Must-Preserve`, `Non-Goals`, `Rollback`, `Probes & Risks Caught`) |
| `check_plan.py` & Critic Score | `PASS` + `X/10` (`≤ 7/10` unprobed, `≤ 5/10` open `BLOCKER`) |

## After Planning

```text
[OK] Plan reviewed & saved: <plan-path>
Resource Profile: <Lightweight | Moderate | Heavy> | Critic: <X/10> (check_plan.py: PASS)
```

---

## Next Step (Auto-Advance on A / Y / S)

Next: `/orchestrate` — **`[A]` Approve · `[Y/S]` Yes**
