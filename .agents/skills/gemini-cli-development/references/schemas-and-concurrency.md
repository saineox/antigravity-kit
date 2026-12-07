# Gemini CLI Schemas, Memport & Concurrency Reference

## 1. Agent Frontmatter Schema (`.gemini/agents/*.md`)

Gemini CLI validates agent YAML strictly and rejects unknown keys (`Unrecognized key(s) in object`). Place skill lists inside the Markdown body instead of frontmatter.

```markdown
---
name: example-agent
description: Focused domain specialist agent.
tools:
  - read_file
  - search_file_content
  - list_directory
model: inherit
---

# Example Agent

**Available Skills:**
- clean-code
- api-patterns
```

- **Tool Naming:** Always use `snake_case` (`read_file`, `write_file`, `run_shell_command`), never `PascalCase`.

---

## 2. Flat TOML Command Schema (`.gemini/commands/*.toml`)

Nested TOML tables such as `[command]` or `[command.prompt]` trigger `[FileCommandLoader]` errors. Use flat top-level keys only:

```toml
description = "Concise command description"

prompt = """
Instruction prompt body.
User input: {{args}}
"""
```

- Keep planning commands as thin pointers referencing `.agents/workflows/<name>.md` to avoid duplicating Markdown instructions in the command prompt.

---

## 3. The `@` Memport Import Trap in `GEMINI.md`

Gemini CLI's Memory Import Processor (`Memport`) treats `@<name>` inside `GEMINI.md` as a file import directive relative to `.gemini/`.

| Context | Syntax | Result |
|---|---|---|
| Inside `GEMINI.md` body | `@mobile-developer` | `ENOENT: no such file or directory` |
| Inside `GEMINI.md` body | `mobile-developer` (plain text) | Safe reference |
| Interactive user chat | `@mobile-developer` | Valid subagent invocation |

---

## 4. Subagent Execution & Speed Optimization

### Safe Parallelism (Read-Only)
- Batch independent `read_file`, search, and directory listing calls in a single turn.
- Dispatch multiple read-only review/audit subagents concurrently.

### Strict Serialization (Writes)
- Run file-modifying tool calls or file-editing subagents on overlapping files sequentially to prevent write collisions and merge conflicts.

### Socratic Gate on Multi-Agent Workflows
- Before spawning multi-agent implementation work on ambiguous requirements, align on scope, constraints, and edge cases first.
