---
name: coordinator-mode
description: Lightweight multi-agent orchestration with right-sized Antigravity native tiering, parallel read/write isolation, and evidence synthesis.
when_to_use: "When a task spans 2+ independent domains, requires parallel research/verification, or invokes /coordinate or /orchestrate. NOT for single-file coupled fixes."
allowed-tools: Read, Grep, Glob, Bash, Write, Edit, Agent
version: 1.1.0
effort: medium
---

# Coordinator Mode — Right-Sized Multi-Agent Execution

> Pick the **lightest** execution tier that solves the task. Extra agents add coordination latency; parallelize only genuinely independent work.

## 1. Fast-Path 4-Tier Engine Selector (Antigravity-First)

| Task Profile | Recommended Tier | Model & Isolation | Why |
|---|---|---|---|
| **1–3 coupled files / single bug** | **Direct execution** (0–1 agent) | Current model, `inherit` | Zero spawn overhead; sequential dependencies cannot run faster in parallel |
| **2–4 independent lanes** (research, backend + UI, tests) | **`invoke_subagent`** | **`flash`** for read/verify; **`inherit`** + **`Workspace: "share"`** for disjoint edits | Cuts read/search latency; `share` prevents parallel file collisions |
| **5+ uniform files or multi-repo (`WORKSPACES`)** | **`run_workflow`** | Python `parallel()` / `pipeline()`, typed `schema` | Eliminates message-board chatter; scales cleanly across projects |
| **Explicit `/swarm` or `/teamwork` build** | **Native `/swarm`** | `1` worker if coupled; `2–5` `share` slices + `swarm_wait` + `1:2–4` verifier | Dedicated live board; omit `monitor`/extra explorers on small tasks |

## 2. Coordinator Lifecycle

1. **Decompose & Gate:** Check if 1 specialist suffices before spawning multiple workers.
2. **Read-Parallel (`Model: "flash"`):** Dispatch read-only discovery/audit workers concurrently with targeted queries (`< 200`-word briefs).
3. **Synthesize (Coordinator Only):** Consolidate findings yourself — **never delegate understanding** (no *"based on your findings, fix it"*).
4. **Write Safely:** Run writers concurrently **only** on disjoint file ownership using `Workspace: "share"` (or sequentially on `inherit`); never let two writers touch the same file or shared manifest.
5. **Verify-Parallel (`Model: "flash"`):** Run tests, lint, and security verification independently from writers.

## 3. Worker Brief Rules & Model Selection

- **Brief like a smart colleague:** State *(a) exact goal*, *(b) what you already ruled out*, *(c) owned paths + off-limits files*, *(d) exact verification command & output limit*.
- **Follow-up reuse (`Continue` vs. `Spawn`):** Message an existing worker ID (`send_message`) for follow-ups in the same lane; spawn fresh only for an independent domain or second opinion.
- **Anti-patterns:** Never spawn `>= 3` agents to satisfy a quota; never fabricate in-flight subagent results; never peek into in-progress transcripts.

## 4. Synthesis Report Format

```markdown
## Coordinator Synthesis
- **Task:** [summary] | **Tier:** [Direct | invoke_subagent | run_workflow | /swarm]

### Workers Dispatched
| Worker | Role / Model | Isolation | Status | Key Finding / Diff |
|---|---|---|---|---|
| [name] | [domain / flash|inherit] | [inherit|share] | ✅ | [concise outcome + file:line] |

### Decision, Changes & Verification
- **Root Decision:** [consolidated synthesis, not copy-paste]
- **Verified Checks:** `[exact commands run and results]`
```
