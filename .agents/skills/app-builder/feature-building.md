# Feature Building

> Analyze, preserve working behavior, and integrate safely into existing projects.

## Feature & Coupling Analysis

```text
Request: "add payment system" (or "fix older exporter without breaking JSON export")
├── Working Baseline (Must-Preserve): existing auth, CLI flags, newer working modules
├── Target Scope & Files: DB tables, API/CLI endpoints, UI/components, config
├── Shared Coupling: callers, shared helpers, global state, schema contracts
└── Prod-Safety Plan: additive flags/defaults, dry-run/sandbox target, rollback path
```

## Iterative Preserve-First Process

1. **Discover & Map:** Inspect existing project, callers, shared state, and tests (`file:line` observed).
2. **Capture Pre-Edit Baseline:** Run existing tests/smoke checks before mutating anything; add Golden Master check if shared logic is untested.
3. **Plan & Approve:** Create change plan (`.local_plans/plans/...` or `{task-slug}.md`) listing `Must-Preserve` invariants, `Off-Limits` files, and `Dual-Side Verify`; align `DESIGN.md` if UI changes; get approval.
4. **Implement Cleanly:** Add features additively / behind safe defaults; apply `clean-code` Scope Lock (never touch unrelated working code).
5. **Dual-Side Verify:** Run lint, typecheck, and tests in isolated sandbox proving BOTH new feature AND older/newer existing behavior pass; preview (`python .agents/scripts/auto_preview.py` for web apps).

## Error & Recovery Strategy

1. Detect exact error from live command output (never guess).
2. Isolate root cause without altering working neighbor functions.
3. Verify fix on target + regression checks (max 2 attempts before escalating).
4. Roll back cleanly to pre-edit checkpoint if regression persists.
