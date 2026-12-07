---
name: gemini-cli-development
description: Strict schema validation constraints and execution rules for building Gemini CLI agents, TOML commands, and skills. Read before creating or modifying Gemini CLI extensions.
when_to_use: "When building, debugging, or migrating Gemini CLI agents (.gemini/agents/*.md), TOML workflows (.gemini/commands/*.toml), or GEMINI.md context files."
allowed-tools: Read, Write, Edit, Grep, Glob
version: 1.0.0
---

# Gemini CLI Extension Guidelines

> Strict schema and execution rules to prevent Gemini CLI startup validation failures and Memport crashes.

---

## Critical Constraints Summary

| Component | Must Follow | Common Failure Trigger |
| :--- | :--- | :--- |
| **Agents (`.gemini/agents/*.md`)** | Supported YAML keys only (`name`, `description`, `tools`, `model`, optional `kind`, `max_turns`); use `snake_case` tool names | Adding custom keys like `skills:` throws `Unrecognized key(s) in object` |
| **Commands (`.gemini/commands/*.toml`)** | Flat root keys (`description`, `prompt`) only | Nested TOML tables (`[command]`, `[command.prompt]`) fail `[FileCommandLoader]` |
| **`GEMINI.md` Context** | Reference agents as plain text (`mobile-developer`) or markdown links | Prefixing with `@` (`@mobile-developer`) triggers Memport `ENOENT` file-import crash |
| **Skills (`.gemini/skills/*/SKILL.md`)** | Require `name` and `description`; keep `SKILL.md` concise (< 200 lines) with Tier-2 `references/` | Loading bulky monolithic files wastes context |
| **Execution Concurrency** | Batch read-only tools in parallel; run file-modifying agents/writes sequentially | Parallel writes cause race conditions and lost edits |

---

## Reference Guide

- **Full Schemas, Templates, Memport Table & Concurrency Protocol:** Read [references/schemas-and-concurrency.md](references/schemas-and-concurrency.md) on demand.
