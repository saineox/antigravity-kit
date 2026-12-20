#!/usr/bin/env python3
"""Zero-token AST & symbol repo-map helper.

Uses Rust accelerators (`sg` / `rg`) when available with automatic Python `ast`
fallback so agents get a compact structural skeleton without full-file reads.
"""
from __future__ import annotations

import argparse
import ast
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

SKIP_DIRS = {".git", "node_modules", "__pycache__", ".next", "dist", ".venv", "venv"}


def _python_symbols(path: Path) -> list[str]:
    try:
        tree = ast.parse(path.read_text("utf-8", errors="replace"), filename=str(path))
    except (OSError, SyntaxError):
        return []
    syms: list[str] = []
    for node in tree.body:
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            syms.append(f"def {node.name}:{node.lineno}")
        elif isinstance(node, ast.ClassDef):
            syms.append(f"class {node.name}:{node.lineno}")
    return syms


def _rg_symbols(target: Path, max_files: int) -> dict[str, list[str]] | None:
    rg = shutil.which("rg")
    if not rg:
        return None
    try:
        proc = subprocess.run(
            [rg, "--no-heading", "--line-number", "--max-count", "15",
             r"^(export\s+)?(async\s+)?(function|class|def|fn|struct|interface|type)\s+[A-Za-z0-9_]+",
             str(target)],
            capture_output=True,
            text=True,
            timeout=10,
            check=False,
        )
    except (OSError, subprocess.TimeoutExpired):
        return None
    if proc.returncode not in (0, 1):
        return None
    out: dict[str, list[str]] = {}
    line_re = re.compile(r"^(.+?):(\d+):(.*)$")
    for line in proc.stdout.splitlines():
        m = line_re.match(line)
        if not m:
            continue
        file_part, line_no, snippet = m.groups()
        rel = Path(file_part).resolve().relative_to(target.resolve()).as_posix()
        if any(part in SKIP_DIRS for part in Path(rel).parts):
            continue
        out.setdefault(rel, []).append(f"{snippet.strip()[:60]}:{line_no}")
        if len(out) >= max_files:
            break
    return out


def build_repo_map(target: Path, max_files: int = 40) -> dict[str, object]:
    engine = "rg" if shutil.which("rg") else "python-ast"
    symbols = _rg_symbols(target, max_files)
    if symbols is None:
        engine = "python-ast"
        symbols = {}
        for py_file in sorted(target.rglob("*.py")):
            if any(part in SKIP_DIRS for part in py_file.parts):
                continue
            syms = _python_symbols(py_file)
            if syms:
                symbols[py_file.relative_to(target).as_posix()] = syms
            if len(symbols) >= max_files:
                break
    return {
        "root": str(target),
        "engine": engine,
        "astGrepAvailable": bool(shutil.which("sg")),
        "fileCount": len(symbols),
        "files": symbols,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate a compact AST/symbol repo map")
    parser.add_argument("path", nargs="?", default=".", help="Target directory to map")
    parser.add_argument("--max-files", type=int, default=40, help="Maximum files to include")
    args = parser.parse_args()

    target = Path(args.path).resolve()
    if not target.is_dir():
        print(f"[ERROR] [repo_map] Directory does not exist: {target} -> Pass a valid workspace path", file=sys.stderr)
        return 1

    payload = build_repo_map(target, max_files=max(1, args.max_files))
    print(json.dumps(payload, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
