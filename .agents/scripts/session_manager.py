#!/usr/bin/env python3
"""
Session Manager - AG Kit
=================================
Analyzes polyglot project state, detects tech stack, entrypoints, test paths,
and file statistics for brownfield baseline discovery.

Usage:
    python .agents/scripts/session_manager.py status [path]
    python .agents/scripts/session_manager.py info [path]
"""

import argparse
import json
import os
from pathlib import Path
from typing import Any, Dict, List

EXCLUDE_DIRS = {
    ".git",
    "node_modules",
    ".next",
    "dist",
    "build",
    ".agents",
    ".gemini",
    "__pycache__",
    ".venv",
    "venv",
    ".local_plans",
    ".local_machine_bundle",
}

CODE_EXTENSIONS = {
    ".py": "Python",
    ".ps1": "PowerShell",
    ".sh": "Bash",
    ".go": "Go",
    ".rs": "Rust",
    ".ts": "TypeScript",
    ".tsx": "TypeScript",
    ".js": "JavaScript",
    ".jsx": "JavaScript",
}


def get_project_root(path: str) -> Path:
    return Path(path).resolve()


def _read_package_json(root: Path) -> Dict[str, Any]:
    pkg_file = root / "package.json"
    if not pkg_file.is_file():
        return {}
    try:
        data = json.loads(pkg_file.read_text("utf-8"))
        all_deps = {**data.get("dependencies", {}), **data.get("devDependencies", {})}
        stack: List[str] = []
        for dep, label in (
            ("next", "Next.js"),
            ("react", "React"),
            ("vue", "Vue"),
            ("svelte", "Svelte"),
            ("express", "Express"),
            ("nestjs", "NestJS"),
            ("@nestjs/core", "NestJS"),
            ("tailwindcss", "Tailwind CSS"),
            ("prisma", "Prisma"),
            ("typescript", "TypeScript"),
        ):
            if dep in all_deps and label not in stack:
                stack.append(label)
        return {
            "name": data.get("name", root.name),
            "version": data.get("version", "0.0.0"),
            "stack": stack,
            "scripts": list(data.get("scripts", {}).keys()),
        }
    except Exception as exc:
        return {"error": str(exc)}


def analyze_project(root: Path) -> Dict[str, Any]:
    pkg = _read_package_json(root)
    stack: List[str] = list(pkg.get("stack", []))
    entrypoints: List[str] = []
    test_paths: List[str] = []
    total_files = 0

    for root_dir, dirs, files in os.walk(root):
        dirs[:] = sorted(d for d in dirs if d not in EXCLUDE_DIRS)
        rel_dir = Path(root_dir).relative_to(root)
        for fname in sorted(files):
            total_files += 1
            rel_path = (rel_dir / fname).as_posix() if rel_dir != Path(".") else fname
            ext = Path(fname).suffix.lower()
            lang = CODE_EXTENSIONS.get(ext)
            if lang and lang not in stack:
                stack.append(lang)
            if ext in CODE_EXTENSIONS and (
                any(part.lower() in {"test", "tests", "__tests__"} for part in rel_dir.parts)
                or fname.lower().startswith("test_")
                or ".test." in fname.lower()
                or ".spec." in fname.lower()
            ):
                if len(test_paths) < 10:
                    test_paths.append(rel_path)
            elif len(rel_dir.parts) <= 1 and ext in CODE_EXTENSIONS and len(entrypoints) < 10:
                entrypoints.append(rel_path)

    for manifest, label in (
        ("pyproject.toml", "Python"),
        ("requirements.txt", "Python"),
        ("go.mod", "Go"),
        ("Cargo.toml", "Rust"),
    ):
        if (root / manifest).is_file() and label not in stack:
            stack.append(label)

    verify_hints: List[str] = []
    if "test" in pkg.get("scripts", []):
        verify_hints.append("npm test")
    if "Python" in stack and test_paths:
        verify_hints.append("python -m unittest")
    if (root / "go.mod").is_file():
        verify_hints.append("go test ./...")
    if (root / "Cargo.toml").is_file():
        verify_hints.append("cargo test")

    info: Dict[str, Any] = {
        "name": pkg.get("name", root.name),
        "version": pkg.get("version", "0.0.0"),
        "type": "brownfield" if (stack or total_files > 0) else "empty",
        "stack": stack,
        "scripts": pkg.get("scripts", []),
        "entrypoints": entrypoints,
        "test_paths": test_paths,
        "suggested_verify": verify_hints,
        "total_files": total_files,
    }
    if "error" in pkg:
        info["error"] = pkg["error"]
    return info


def analyze_package_json(root: Path) -> Dict[str, Any]:
    return analyze_project(root)


def count_files(root: Path) -> Dict[str, int]:
    info = analyze_project(root)
    return {"created": 0, "modified": 0, "total": info["total_files"]}


def detect_features(root: Path) -> List[str]:
    features: List[str] = []
    src = root / "src"
    if src.exists():
        for d in ("components", "modules", "features", "app", "pages", "services"):
            p = src / d
            if p.is_dir():
                features.extend(child.name for child in sorted(p.iterdir()) if child.is_dir())
    return features[:10]


def print_status(root: Path) -> None:
    info = analyze_project(root)
    features = detect_features(root)
    print("\n=== Project Status ===")
    print(f"Project: {info['name']} ({info['type']})")
    print(f"Path: {root}")
    print(f"Stack: {', '.join(info['stack']) or 'Generic'}")
    print(f"Entrypoints ({len(info['entrypoints'])}): {', '.join(info['entrypoints']) or 'None'}")
    print(f"Tests ({len(info['test_paths'])}): {', '.join(info['test_paths']) or 'None'}")
    print(f"Modules ({len(features)}): {', '.join(features) or 'None'}")
    print(f"Files: {info['total_files']} total files tracked\n")


def main() -> None:
    parser = argparse.ArgumentParser(description="AG Kit Session Manager")
    parser.add_argument("command", choices=["status", "info"], help="Command to run")
    parser.add_argument("path", nargs="?", default=".", help="Target project path")
    args = parser.parse_args()
    root = get_project_root(args.path)
    if args.command == "status":
        print_status(root)
    elif args.command == "info":
        print(json.dumps(analyze_project(root), indent=2))


if __name__ == "__main__":
    main()
