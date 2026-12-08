---
name: plan-review
description: Critique and review implementation plans using a 10-point checklist (including resource weight and dependency bloat) before presenting them to the user.
when_to_use: "Use immediately after generating a plan to review and improve it before presenting. NOT for reviewing code or PRs."
allowed-tools: Read, Glob, Grep
version: 1.2.0
---

# Plan Review (Critic Skill)

Use this skill to automatically review and improve plans before presenting them to the user.

## Review Protocol (10-Point Checklist)

Evaluate the plan against these 10 criteria. A passing criterion gets 1 point.

1. **Scope Realism**: Plan has < 15 tasks per phase. No "kitchen sink" PRs.
2. **Agent Coverage**: All affected domains have assigned experts (e.g., security-auditor for auth).
3. **Verification Steps**: Concrete test/verify steps are present (not just "run tests").
4. **Security Consideration**: Auth, validation, and **Secret / PII / Internal-FQDN & Filename Hygiene** (no embedded secrets, tokens, internal hostnames, or NTFS-illegal `:` in planned filenames).
5. **Edge Cases**: At least 1 error or edge case is explicitly addressed.
6. **Dependency Awareness**: File dependencies are identified (per CODEBASE.md if applicable).
7. **Tech Stack Consistency**: No conflicting libraries or patterns are introduced.
8. **Completeness**: Plan has a clear start, deliverables, and done criteria.
9. **Resource & Runtime Efficiency**: Reuses OS/runtime built-ins (Windows PowerShell, Python stdlib, Node `node:*`) and avoids heavy tooling for simple tasks.
10. **Zero Duplicate Dependencies**: Avoids downloading redundant external packages when equivalent libraries already exist in the project.

## Scoring Rubric

* **Score 0-4 (🔴 CRITICAL GAPS)**: Plan needs major revision before presenting. DO NOT PRESENT. Rewrite the plan first.
* **Score 5-7 (🟡 IMPROVEMENT NEEDED)**: Plan has gaps. Auto-fix the obvious ones, add notes for the rest, then present.
* **Score 8-9 (🟢 GOOD)**: Minor suggestions. Present with notes.
* **Score 10 (⭐ EXCELLENT)**: Present as-is.

## Anti-Pattern Detection

Ensure the plan does not contain these common anti-patterns:

- **"Kitchen Sink"** — Plan tries to do everything in one PR
- **"Agent Spam"** — Assigning 10 agents when 3 would suffice
- **"Vague Verification"** — "Run tests" without specifying which tests or how
- **"Missing Security"** — Omitting auth, validation, or secret/filename hygiene
- **"Copy-Paste Steps"** — Identical task descriptions across different agents
- **"Dependency Bloat"** — Installing external libraries when native OS/stdlib or existing repo packages solve the task
- **"Self-Grading Bias" (Adversarial Reality Check)** — Never rubber-stamp `10/10` on unverified assumptions; probe real environment capabilities (bastion TCP forwarding, OS path/socket limits, binaries, validator/test scripts) before approving

## Output Format

When reviewing a plan, silently evaluate the 10 criteria, assign a score (`X/10`), and determine the **Optimization Verdict**:

- `Lightweight ✅` (Native / existing tools only, fast execution)
- `Moderate ⚠️` (Minimal new dependencies, justified)
- `Heavy ❌` (Significant downloads or runtime overhead — must justify or simplify first)

Then present the final plan to the user along with its score, Optimization Verdict, and any remaining warnings.
