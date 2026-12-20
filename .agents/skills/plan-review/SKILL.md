---
name: plan-review
description: Evidence-first critic checklist (10-point + 3 live read-only probes + 4 bug classes + Pre-Mortem + check_plan.py + hard score caps) used inline on Lightweight plans or by the read-only plan-critic agent on Moderate/Heavy plans.
when_to_use: "Use immediately after generating a plan to review and harden it before presenting. NOT for reviewing code or PRs."
allowed-tools: Read, Glob, Grep, Bash
version: 1.6.0
---

# Plan Review (Evidence-First Critic Skill)

Automatically break and harden every plan **on paper** before editing a single file. Use `Bash` strictly for **read-only probes** (`--dry-run`, `Select-String`, `git status`, `check_plan.py`).

## Mandatory 3-Probe Reality Check (BEFORE Scoring)

1. **Coupling & Version Probe:** Check `manifest.json` SemVer pins (`^x.y.z`), callers (`Grep` / `repo_map.py`), and coupled tests.
2. **Bundled-Artifact Probe:** Verify any import/move/copy tool handles sibling `references/`, `assets/`, `resources/`, `scripts/` — not just the main file.
3. **Edge & Platform Probe:** Check regex false-positives (historical tables/comments), destructive flag combos (`--bundle` + `--clean-legacy`), and Windows traps (PS 5.1 UTF-8 BOM → `utf-8-sig`, `D:` drive-letter `split(":")`, CRLF → LF lockfile hashes, `MAX_PATH`).

Run zero-token linter on every plan file:
```bash
python .agents/scripts/check_plan.py <plan-path>
```

## 10-Point Checklist (`10/10` max)

1. **Scope Realism & Anti-Bloat:** `< 15` tasks per phase AND `Explicit Non-Goals (NOT Building)` exclude extras.
2. **Agent Coverage:** Right-sized owners (no idle agent spam).
3. **Dual-Side & Prod-Safe Verify:** Concrete isolated sandbox proof for target + older/newer working behavior.
4. **Security & Hygiene:** Auth/validation covered; zero secrets, PII, internal FQDNs, or NTFS-illegal `:`.
5. **Exceptions, Timeouts, Partial-Failure & Rollback:** Fail-fast catches, bounded `timeout=`, cleanup, clear `stderr`, atomic/clean rollback if Step N fails halfway.
6. **Dependency & Preservation:** Pre-Edit Baseline, caller blast-radius, and `Must-Preserve` invariants locked.
7. **Tech Stack & SemVer Consistency:** No conflicting libs, breaking CLI defaults, or `^x.y.z` pin breaks.
8. **Completeness & Startup Alignment:** Memory/rules/skill-index recalled; transposed comparison table + done criteria.
9. **Resource & Token Efficiency:** Slim Core (`SKILL.md ≤ 200`L, `rules ≤ 180`L, `workflows ≤ 200`L), stdlib-first.
10. **Zero Duplicate Dependencies:** No redundant downloads, duplicate skills, or parallel wrappers.

## Hard Score Caps & Reject Rules

- **0 live probes OR 0 named Pre-Mortem failure modes** → **cap `≤ 7/10`** (`PROVISIONAL`).
- **Any `Open` `BLOCKER`** → **cap `≤ 5/10`** (blocks `/orchestrate`).
- **Unresolved `[UNVERIFIED]` claim affecting safety/correctness** → flag **`HIGH`**; never rubber-stamp `10/10`.
- **Escalation:** On `Moderate`/`Heavy` plans, invoke read-only `plan-critic` agent (`Model: "flash"`, **`max_rounds: 2`** cap).
- **Reject Anti-Patterns:** *Silent/Hanging Error*, *Speculative Generation*, *Blind Brownfield Mutation*, *Tunnel-Vision Verify*, *Unsafe Prod Verify*, *Hallucinated Claim*, *Self-Grading Bias*.

## Output Verdict Format

```markdown
## Probes & Risks Caught
| Severity | Finding / Pre-Mortem Failure Mode | Evidence (`file:line` / stdout) | Concrete Fix | Status |
|---|---|---|---|---|
| **BLOCKER \| HIGH \| MED** | ... | ... | ... | `Open` \| `Fixed ✅` \| `Mitigated ⚠️` |

- **Critic Score:** `X/10` (`check_plan.py`: `PASS | FAIL`)
- **Optimization Verdict:** `Lightweight ✅` | `Moderate ⚠️` | `Heavy ❌`
- **Preservation, Prod-Safety & Grounding Gate:** `Confirmed ✅` | `Missing ❌`
```
