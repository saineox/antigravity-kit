---
type: feedback
created: 2026-07-18
updated: 2026-12-13
---

# Feedback History

## Rule 1: Show Updated Plans in Chat & Require Explicit Approval Before Executing (2026-12-13)
- **Correction:** When the user asks to create or improve a plan (e.g., `/w-plan`), always present the updated plan summary directly in chat and wait for explicit `"Approve"` before editing files. Never infer execution approval solely from an option choice (such as `"with option B"`).
- **Rule:** Both `project-planner` Exit Gate and global `GEMINI.md` planning routing enforce showing the plan first and receiving explicit approval before implementation.

## Rule 2: Zero-Hallucination Grounding & Self-Correction Without User Prompting (2026-12-13)
- **Correction:** Never assume, extrapolate, or wait for the user to catch unverified/hallucinated claims or skipped verification gates. Always verify files, counts, and outputs directly before claiming, and treat corrective user feedback immediately as a durable rule.

## Rule 3: Affirmative Reply Auto-Advance to Next Workflow (2026-12-14)
- **Preference:** Whenever ending a workflow phase (`/w-brainstorm`, `/w-plan`, `/w-investigate`, `/w-create`, `/w-enhance`, `/w-test`, `/w-verify`, `/w-job-*`) with a next-step question, if the user replies positively (`yes`, `go`, `go ahead`, `proceed`, `approve`, `start`, `next`, `continue`), immediately launch and execute the next workflow automatically without asking them to retype the command (while preserving `plan`-before-complex-edits and final ATS/prod submit gates).
