---
name: testing-patterns
description: Testing patterns and principles. Unit, integration, mocking strategies, and shell/infra refs.
when_to_use: "When writing unit tests, integration tests, choosing testing frameworks, or implementing mocking strategies."
allowed-tools: Read, Write, Edit, Glob, Grep, Bash
version: 1.1.0
---

# Testing Patterns

> Principles for fast, reliable test suites.

---

## 1. Testing Pyramid

```
        /\          E2E (Few) — Critical flows
       /  \
      /----\        Integration (Some) — API, DB
     /      \
    /--------\      Unit (Many) — Pure logic (<100ms)
```

---

## 2. AAA Pattern & Structure

- **Arrange** — Set up test inputs
- **Act** — Run code under test
- **Assert** — Verify outcome

### Organization

- **Naming:** `should X when Y` or `given X, when Y, then Z`
- **Grouping:** `describe` (suite), `it`/`test` (case), `beforeEach` (setup)

---

## 3. Unit Test Principles

- **Fast:** `< 100ms` per test
- **Isolated:** Zero external deps
- **Repeatable:** Same result every run
- **Self-checking:** Automated pass/fail

### Scope

- **Test:** business logic, edge cases, error handling
- **Skip:** framework code, third-party libs, trivial getters

---

## 4. Integration Tests

- **Focus:** API contracts, DB queries/transactions, external services

### Lifecycle

- `beforeAll` — Connect resources
- `beforeEach` — Reset state
- `afterEach` — Clean up artifacts
- `afterAll` — Disconnect

---

## 5. Mocking Strategy

### Boundaries

- **Mock:** external APIs, DB (unit), clock/RNG, network I/O
- **Keep Real:** code under test, pure functions, in-memory stores

### Test Doubles

- **Stub** — Fixed return values
- **Spy** — Record calls/args
- **Mock** — Verify call expectations
- **Fake** — Working lightweight impl

---

## 6. Test Data

- **Factories** — Minimal entities with overrides
- **Fixtures** — Realistic datasets (including messy inputs)
- **Builders** — Fluent nested object creation
- Keep data minimal, realistic, and isolated.

---

## 7. Anti-Patterns

| Don't | Do |
|---|---|
| Test implementation | Test behavior |
| Duplicate setup | Extract factories |
| Share mutable state | Isolate each test |
| Ignore flaky tests | Fix root cause |
| Skip teardown | Clean temp state |

---

## 8. Shell & Infra Testing (Tier-2)

For `bash -n`, messy fixtures, offline IMDS mocks, `PATH`-stubbed harnesses, timing/stderr SLAs, and VCS smoke tests:

- Load [references/shell-and-infra-testing.md](references/shell-and-infra-testing.md) on demand.

---

> **Remember:** Tests are documentation. Keep them clear and deterministic.
