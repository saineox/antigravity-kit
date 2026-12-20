#!/usr/bin/env python3
"""Selective single-skill importer compatible with agentskills.io / AAS SKILL.md.

Safely imports ONE skill at a time (default --dry-run), adapts frontmatter to
AG Kit's contract, and runs security + token-budget checks before writing.
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

from validate_kit import SECURITY_PATTERNS


def parse_frontmatter(text: str) -> tuple[dict[str, str], str]:
    if not text.startswith("---\n"):
        return {}, text
    end = text.find("\n---\n", 4)
    if end < 0:
        return {}, text
    raw, body = text[4:end], text[end + 5 :]
    meta: dict[str, str] = {}
    for line in raw.splitlines():
        m = re.match(r"^([A-Za-z0-9_-]+):\s*(.*)$", line)
        if m:
            meta[m.group(1)] = m.group(2).strip().strip('"\'')
    return meta, body


def scan_security(text: str) -> list[str]:
    hits: list[str] = []
    lines = text.splitlines()
    for idx, line in enumerate(lines, 1):
        prev = lines[idx - 2] if idx >= 2 else ""
        if "security-scan: allow-example" in line or "security-scan: allow-example" in prev:
            continue
        for code, pat, msg in SECURITY_PATTERNS:
            if pat.search(line):
                hits.append(f"L{idx} [{code}] {msg}")
    return hits


def adapt_skill(src: Path, skill_name: str | None) -> tuple[str, str, list[str]]:
    raw = src.read_text("utf-8", errors="replace").replace("\r\n", "\n")
    meta, body = parse_frontmatter(raw)
    name = (skill_name or meta.get("name") or src.parent.name).strip().lower()
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", name):
        raise ValueError(f"[ERROR] [import_skill] Invalid skill name {name!r} -> Use lowercase hyphenated ID")
    desc = meta.get("description") or f"Imported skill: {name}"
    when_to_use = meta.get("when_to_use") or f"Use when working on {name.replace('-', ' ')} tasks."
    allowed = meta.get("allowed-tools") or "Read, Grep, Glob"
    version = meta.get("version") or "1.0.0"

    adapted = (
        f"---\n"
        f"name: {name}\n"
        f'description: "{desc.replace(chr(34), chr(39))}"\n'
        f'when_to_use: "{when_to_use.replace(chr(34), chr(39))}"\n'
        f"allowed-tools: {allowed}\n"
        f"version: {version}\n"
        f"---\n\n"
        f"{body.lstrip()}"
    )
    findings = scan_security(adapted)
    return name, adapted, findings


def main() -> int:
    parser = argparse.ArgumentParser(description="Selectively import a single agentskills.io SKILL.md into AG Kit")
    parser.add_argument("source", help="Path to source SKILL.md")
    parser.add_argument("--name", default=None, help="Override target skill directory name")
    parser.add_argument("--dest", default=None, help="Target .agents/skills root (defaults to repo .agents/skills)")
    parser.add_argument("--apply", action="store_true", help="Write adapted SKILL.md (default is --dry-run)")
    args = parser.parse_args()

    src = Path(args.source).resolve()
    if not src.is_file():
        print(f"[ERROR] [import_skill] Source file not found: {src} -> Pass a valid SKILL.md path", file=sys.stderr)
        return 1

    try:
        name, adapted, findings = adapt_skill(src, args.name)
    except (OSError, ValueError) as exc:
        print(str(exc), file=sys.stderr)
        return 1

    if findings:
        print(f"[ERROR] [import_skill] Security scan blocked {name}: " + "; ".join(findings), file=sys.stderr)
        return 1

    line_count = len(adapted.splitlines())
    if line_count > 250:
        print(f"[WARNING] [import_skill] {name} has {line_count} lines (>250 budget); consider moving details to references/", file=sys.stderr)

    skills_root = Path(args.dest).resolve() if args.dest else Path(__file__).resolve().parents[1] / "skills"
    target = skills_root / name / "SKILL.md"
    if not args.apply:
        print(f"[DRY-RUN] Would write {target} ({line_count} lines, security=PASS)")
        return 0

    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(adapted, encoding="utf-8", newline="\n")
    print(f"[OK] Imported {name} -> {target} ({line_count} lines)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
