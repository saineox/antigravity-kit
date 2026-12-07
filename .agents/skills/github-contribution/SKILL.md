---
name: github-contribution
description: Step-by-step open-source contribution workflow. Atomic commits with per-commit README comparison tables, branch strategy, and PR creation. Use when preparing code for GitHub push or PR.
when_to_use: "When preparing open-source contributions, structuring atomic commits, creating feature branches, or writing PR comparison tables."
allowed-tools: Read, Grep, Glob, Bash
version: 1.0.0
---

# GitHub Contribution Skill

> Systematic workflow for preparing, committing, and shipping code changes to GitHub.

## When to Use

- Pushing new features, skills, or agents to the repository
- Creating a contribution branch with atomic, reviewable commits
- Preparing a PR with per-commit comparison tables

## Branch Strategy

```bash
# Feature branch from upstream/main
git checkout -b feat/{feature-slug} upstream/main

# Naming conventions:
# feat/     → new features, skills, agents, workflows
# fix/      → bug fixes, schema corrections
# refactor/ → restructuring without behavior change
# docs/     → documentation-only changes
```

## Atomic Commit Protocol

Each commit must be:
1. **Self-contained** — repo never breaks mid-sequence
2. **Independently reviewable** — makes sense without later commits
3. **Conventionally named** — `type(scope): description`

### Commit Types

| Type | Scope Examples | When |
|------|---------------|------|
| `feat(skills)` | add, enhance | New skill or major skill update |
| `feat(agents)` | add | New agent file |
| `feat(workflows)` | add, enhance | New or improved workflow |
| `refactor(workflows)` | remove, merge | Consolidating or removing workflows |
| `feat(rules)` | update | Routing or workspace rule updates |
| `docs(readme)` | update | README, badges, progress tables |
| `fix(core)` | resolve | Schema validation or parser fixes |

### Commit Ordering Rules

1. **Dependencies first** — skills before agents that reference them
2. **Add before remove** — new unified workflow before deleting old split ones
3. **Code before docs** — README always last (needs final counts)
4. **Never break the repo** — each commit must pass `validate_kit.py` and `npm run test:toolkit`

## Per-Commit README Comparison Table

Every contribution branch's README update should include a clear progress table:

```markdown
## {Feature Name} Implementation Progress

| Commit Feature | Changed Assets | Before → After |
|----------------|----------------|----------------|
| `feat(skills): add {name}` | SKILL.md + refs | Skills: N → N+1 |
| `feat(agents): add {name}` | New agent | Agents: N → N+1 |
| `docs: update README` | README + badges | Final counts |
```

## Workflow

```
1. Plan    → /plan or /brainstorm → get approval
2. Branch  → git checkout -b feat/{slug} upstream/main
3. Execute → commit-by-commit, atomic, dependency-ordered
4. Verify  → validate_kit.py, manifest checks, and tests pass
5. Docs    → update ARCHITECTURE.md / README with comparison table
6. Push    → git push -u origin feat/{slug}
7. PR      → open PR with summary and verification results
```
