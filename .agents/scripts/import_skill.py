#!/usr/bin/env python3
"""Selective single-skill importer compatible with agentskills.io / AAS SKILL.md.

Safely imports ONE skill at a time (default --dry-run), adapts frontmatter to
AG Kit's contract, optionally copies bundled sibling directories (--with-deps),
and runs security + SemVer + symlink + size + token-budget checks before write.
"""
from __future__ import annotations

import argparse
import os
import re
import sys
from pathlib import Path

from component_registry import is_semver
from validate_kit import SECURITY_PATTERNS

ALLOWED_DEP_DIRS = ("references", "examples", "resources", "assets", "scripts")
SCANNABLE_SUFFIXES = {".md", ".py", ".sh", ".ps1", ".js", ".mjs", ".yaml", ".yml", ".json", ".txt", ".template"}
MAX_TOTAL_BYTES = 2 * 1024 * 1024  # 2 MB safety cap per imported skill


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


def scan_security(text: str, label: str = "SKILL.md") -> list[str]:
    hits: list[str] = []
    lines = text.splitlines()
    for idx, line in enumerate(lines, 1):
        prev = lines[idx - 2] if idx >= 2 else ""
        if "security-scan: allow-example" in line or "security-scan: allow-example" in prev:
            continue
        for code, pat, msg in SECURITY_PATTERNS:
            if pat.search(line):
                hits.append(f"{label}:L{idx} [{code}] {msg}")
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
    if not is_semver(version):
        raise ValueError(f"[ERROR] [import_skill] Invalid SemVer {version!r} in {src} -> Set strict x.y.z")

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
    findings = scan_security(adapted, "SKILL.md")
    return name, adapted, findings


def collect_deps(src_dir: Path) -> tuple[list[tuple[Path, str]], int, list[str]]:
    """Collect safe bundled files under ALLOWED_DEP_DIRS with traversal/symlink/size checks."""
    items: list[tuple[Path, str]] = []
    findings: list[str] = []
    total_bytes = 0
    src_resolved = src_dir.resolve()
    for folder_name in ALLOWED_DEP_DIRS:
        sub = src_dir / folder_name
        if not sub.exists():
            continue
        if sub.is_symlink():
            raise ValueError(f"[ERROR] [import_skill] Symlink directory blocked: {sub} -> Remove symlink before importing")
        for root_str, dirnames, filenames in os.walk(sub, followlinks=False):
            root_path = Path(root_str)
            for dname in dirnames:
                dp = root_path / dname
                if dp.is_symlink():
                    raise ValueError(f"[ERROR] [import_skill] Symlink directory blocked: {dp} -> Remove symlink before importing")
            for fname in sorted(filenames):
                fp = root_path / fname
                if fp.is_symlink():
                    raise ValueError(f"[ERROR] [import_skill] Symlink file blocked: {fp} -> Remove symlink before importing")
                resolved = fp.resolve()
                try:
                    rel = resolved.relative_to(src_resolved).as_posix()
                except ValueError as exc:
                    raise ValueError(f"[ERROR] [import_skill] Path traversal blocked: {fp} -> Keep deps inside skill folder") from exc
                size = resolved.stat().st_size
                total_bytes += size
                if total_bytes > MAX_TOTAL_BYTES:
                    raise ValueError(f"[ERROR] [import_skill] Skill bundle exceeds {MAX_TOTAL_BYTES // (1024 * 1024)} MB cap -> Trim heavy assets")
                if resolved.suffix.lower() in SCANNABLE_SUFFIXES:
                    text = resolved.read_text("utf-8", errors="replace").replace("\r\n", "\n")
                    findings.extend(scan_security(text, rel))
                items.append((resolved, rel))
    return items, total_bytes, findings


def main() -> int:
    parser = argparse.ArgumentParser(description="Selectively import a single agentskills.io SKILL.md into AG Kit")
    parser.add_argument("source", help="Path to source SKILL.md")
    parser.add_argument("--name", default=None, help="Override target skill directory name")
    parser.add_argument("--dest", default=None, help="Target .agents/skills root (defaults to repo .agents/skills)")
    parser.add_argument("--with-deps", action="store_true", help="Also copy safe references/examples/resources/assets/scripts")
    parser.add_argument("--force", action="store_true", help="Allow overwriting an existing target skill directory")
    parser.add_argument("--apply", action="store_true", help="Write adapted skill (default is --dry-run)")
    args = parser.parse_args()

    src = Path(args.source).resolve()
    if not src.is_file():
        print(f"[ERROR] [import_skill] Source file not found: {src} -> Pass a valid SKILL.md path", file=sys.stderr)
        return 1
    if src.is_symlink():
        print(f"[ERROR] [import_skill] Symlink source blocked: {src} -> Pass a regular SKILL.md file", file=sys.stderr)
        return 1

    try:
        name, adapted, findings = adapt_skill(src, args.name)
        dep_items: list[tuple[Path, str]] = []
        dep_bytes = 0
        if args.with_deps:
            dep_items, dep_bytes, dep_findings = collect_deps(src.parent)
            findings.extend(dep_findings)
    except (OSError, ValueError) as exc:
        print(str(exc), file=sys.stderr)
        return 1

    if len(adapted.encode("utf-8")) + dep_bytes > MAX_TOTAL_BYTES:
        print(f"[ERROR] [import_skill] Total bundle exceeds {MAX_TOTAL_BYTES // (1024 * 1024)} MB cap -> Trim heavy assets", file=sys.stderr)
        return 1

    if findings:
        print(f"[ERROR] [import_skill] Security scan blocked {name}: " + "; ".join(findings), file=sys.stderr)
        return 1

    line_count = len(adapted.splitlines())
    if line_count > 250:
        print(f"[WARNING] [import_skill] {name} has {line_count} lines (>250 budget); consider moving details to references/", file=sys.stderr)

    skills_root = Path(args.dest).resolve() if args.dest else Path(__file__).resolve().parents[1] / "skills"
    target_dir = skills_root / name
    target = target_dir / "SKILL.md"
    if target.exists() and not args.force and args.apply:
        print(f"[ERROR] [import_skill] Target already exists: {target} -> Pass --force to overwrite", file=sys.stderr)
        return 1

    if not args.apply:
        print(f"[DRY-RUN] Would write {target} ({line_count} lines, {len(dep_items)} dep file(s), security=PASS)")
        return 0

    target_dir.mkdir(parents=True, exist_ok=True)
    target.write_text(adapted, encoding="utf-8", newline="\n")
    for src_fp, rel in dep_items:
        dst_fp = target_dir / rel
        dst_fp.parent.mkdir(parents=True, exist_ok=True)
        if src_fp.suffix.lower() in SCANNABLE_SUFFIXES:
            dst_fp.write_text(src_fp.read_text("utf-8", errors="replace").replace("\r\n", "\n"), encoding="utf-8", newline="\n")
        else:
            dst_fp.write_bytes(src_fp.read_bytes())
    print(f"[OK] Imported {name} -> {target_dir} ({line_count} lines, {len(dep_items)} dep file(s))")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
