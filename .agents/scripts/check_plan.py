#!/usr/bin/env python3
"""Zero-token executable plan critic linter for AG Kit plans.

Checks that a plan includes required safety/preservation invariants, live probe
evidence, and honest Critic Score capping (blocks fake 10/10 without probes or
with unresolved BLOCKERs). Decodes with utf-8-sig for Windows PS 5.1 BOM safety.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

REQUIRED_SECTIONS: list[tuple[str, re.Pattern[str]]] = [
    ("must_preserve", re.compile(r"Must-Preserve", re.IGNORECASE)),
    ("non_goals", re.compile(r"Explicit Non-Goals|NOT Building", re.IGNORECASE)),
    ("rollback", re.compile(r"Rollback", re.IGNORECASE)),
    ("probes", re.compile(r"Probe[s]?\s*(?:Verified|Executed|& Risks|Check)|\[PROBED", re.IGNORECASE)),
    ("critic_score", re.compile(r"Critic(?:\s+Score)?[:*\s`]*(\d{1,2})\s*/\s*10", re.IGNORECASE)),
]


def check_plan(text: str) -> dict[str, object]:
    errors: list[str] = []
    warnings: list[str] = []

    for code, pat in REQUIRED_SECTIONS:
        if not pat.search(text):
            errors.append(f"[missing.{code}] Plan is missing required section/marker for '{code}'")

    score_match = re.search(r"Critic(?:\s+Score)?[:*\s`]*(\d{1,2})\s*/\s*10", text, re.IGNORECASE)
    score = int(score_match.group(1)) if score_match else None

    # Count evidence markers: file:line citations, [PROBED...], or numbered probe entries
    evidence_hits = len(re.findall(r"(?:\[PROBED|:\d{1,4}\b|Probe\s*#?\d+)", text))
    # Detect explicit unresolved BLOCKER row (e.g., "| **BLOCKER** | ... | Open |" or "BLOCKER" without Fixed/Resolved/Mitigated on same line)
    open_blockers = []
    for ln_no, line in enumerate(text.splitlines(), 1):
        if re.search(r"\bBLOCKER\b", line) and re.search(r"\|\s*\*?\*?Open\*?\*?\s*\|", line, re.IGNORECASE):
            open_blockers.append(ln_no)

    if score is not None:
        if score >= 8 and evidence_hits < 2:
            errors.append(
                f"[score.unprobed_high] Critic Score {score}/10 exceeds cap (<=7/10) with only {evidence_hits} evidence/probe marker(s)"
            )
        if score > 5 and open_blockers:
            errors.append(
                f"[score.open_blocker] Critic Score {score}/10 exceeds cap (<=5/10) with open BLOCKER(s) at line(s) {open_blockers}"
            )
        if score == 10 and not re.search(r"Risk|Pre-Mortem|Failure|Fixed\s*✅|Mitigated\s*⚠", text, re.IGNORECASE):
            errors.append("[score.rubber_stamp] 10/10 rejected — list at least 1 concrete risk/pre-mortem item and its mitigation")

    if re.search(r"\[UNVERIFIED", text) and score is not None and score == 10:
        warnings.append("[grounding.unverified_with_10] Plan contains [UNVERIFIED] tags alongside 10/10 score; confirm unknowns do not block safety")

    return {
        "passed": len(errors) == 0,
        "score": score,
        "evidenceMarkers": evidence_hits,
        "openBlockers": open_blockers,
        "errors": errors,
        "warnings": warnings,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate an AG Kit plan file against Critic invariants")
    parser.add_argument("plan", help="Path to plan markdown file")
    parser.add_argument("--json", action="store_true", dest="as_json", help="Emit JSON output")
    args = parser.parse_args()

    plan_path = Path(args.plan)
    if not plan_path.is_file():
        print(f"[ERROR] [check_plan] Plan file not found: {plan_path} -> Pass an existing plan .md path", file=sys.stderr)
        return 1

    try:
        text = plan_path.read_text("utf-8-sig")
    except OSError as exc:
        print(f"[ERROR] [check_plan] Failed to read {plan_path}: {exc} -> Verify file permissions/encoding", file=sys.stderr)
        return 1

    result = check_plan(text)
    result["file"] = str(plan_path)
    if args.as_json:
        print(json.dumps(result, indent=2, ensure_ascii=False))
    else:
        for err in result["errors"]:
            print(f"[ERROR] [check_plan] {err}", file=sys.stderr)
        for warn in result["warnings"]:
            print(f"[WARNING] [check_plan] {warn}", file=sys.stderr)
        status = "PASS" if result["passed"] else "FAIL"
        print(f"[{status}] {plan_path.name} (score={result['score']}, evidence={result['evidenceMarkers']}, errors={len(result['errors'])}, warnings={len(result['warnings'])})")
    return 0 if result["passed"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
