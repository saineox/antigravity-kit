#!/usr/bin/env python3
"""Zero-token, self-contained HTML investigation report renderer.

Converts a compact JSON payload into a lightweight, dark/light-aware, printable,
XSS-escaped HTML page stored under `.local_plans/reports/{YYYY-MM-DD}/{NNN}-{slug}.html`.
Zero external CDNs, zero JS frameworks, zero LLM tokens spent on CSS/HTML.
"""
from __future__ import annotations

import argparse
import datetime as dt
import html
import json
import re
import sys
from pathlib import Path

REQUIRED_KEYS = ("title", "mode", "summary", "root_cause", "confidence")


def slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug[:48] or "investigation"


def next_report_path(out_root: Path, title: str, date_str: str | None = None) -> Path:
    day = date_str or dt.date.today().isoformat()
    day_dir = out_root / day
    day_dir.mkdir(parents=True, exist_ok=True)
    existing = sorted(p.name for p in day_dir.glob("*.html"))
    nums = [int(m.group(1)) for name in existing if (m := re.match(r"^(\d{3})-", name))]
    seq = (max(nums) + 1) if nums else 1
    return day_dir / f"{seq:03d}-{slugify(title)}.html"


def _safe_url(url: str) -> str:
    u = url.strip()
    if u.startswith(("https://", "http://")):
        return html.escape(u, quote=True)
    return "#"


def render_html(data: dict[str, object]) -> str:
    for key in REQUIRED_KEYS:
        if key not in data or str(data[key]).strip() == "":
            raise ValueError(f"[ERROR] [render_report] Missing required field '{key}' -> Provide JSON with {', '.join(REQUIRED_KEYS)}")

    title = html.escape(str(data["title"]))
    mode = str(data["mode"]).strip().capitalize()
    mode_class = "deep" if mode.lower() == "deep" else "normal"
    severity = html.escape(str(data.get("severity", "INFO")).upper())
    component = html.escape(str(data.get("component", "general")))
    timestamp = html.escape(str(data.get("timestamp", dt.datetime.now().strftime("%Y-%m-%d %H:%M"))))
    summary = html.escape(str(data["summary"]))
    root_cause = html.escape(str(data["root_cause"]))
    try:
        confidence = max(0, min(100, int(data["confidence"])))  # type: ignore[arg-type]
    except (TypeError, ValueError) as exc:
        raise ValueError("[ERROR] [render_report] 'confidence' must be integer 0..100") from exc

    evidence_items = data.get("evidence") or []
    evidence_html = "".join(f"<li><code>{html.escape(str(e))}</code></li>" for e in evidence_items) if evidence_items else "<li>None recorded</li>"

    solutions = data.get("solutions") or []
    sol_rows = []
    for idx, s in enumerate(solutions, 1):
        if isinstance(s, dict):
            sol_rows.append(
                f"<tr><td>{idx}</td><td>{html.escape(str(s.get('name', '')))}</td>"
                f"<td><strong>{html.escape(str(s.get('effectiveness', '')))}</strong></td>"
                f"<td>{html.escape(str(s.get('weight', 'Lightweight')))}</td>"
                f"<td>{html.escape(str(s.get('rollback', 'git revert')))}</td></tr>"
            )
    sol_html = "\n".join(sol_rows) or "<tr><td colspan='5'>No candidate solutions recorded</td></tr>"

    refs = data.get("references") or []
    ref_items = []
    for r in refs:
        if isinstance(r, dict):
            label = html.escape(str(r.get("label", r.get("url", "Source"))))
            url = _safe_url(str(r.get("url", "")))
            ref_items.append(f'<li><a href="{url}" target="_blank" rel="noopener noreferrer">{label}</a></li>')
        else:
            ref_items.append(f'<li><a href="{_safe_url(str(r))}" target="_blank" rel="noopener noreferrer">{html.escape(str(r))}</a></li>')
    refs_section = (
        f'<section><h2>Official Docs &amp; GitHub References</h2><ul>{"".join(ref_items)}</ul></section>'
        if ref_items
        else ""
    )

    sop_note = html.escape(str(data.get("sop_status", "Not requested (SOP skill placeholder ready)")))
    next_step = html.escape(str(data.get("next_step", "Reply A (approve), Y or S (yes) to proceed to /w-debug.")))

    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} — Investigation Report</title>
<style>
  :root {{ --bg:#f6f7f9; --card:#fff; --ink:#171a1f; --muted:#5c6573; --line:#e1e5eb; --accent:#0b6bcb; --ok:#18794e; --warn:#b25000; --bad:#c62828; }}
  @media (prefers-color-scheme: dark) {{ :root {{ --bg:#0f1217; --card:#171b22; --ink:#edf1f7; --muted:#9aa4b2; --line:#29313d; --accent:#5aa9ff; }} }}
  * {{ box-sizing:border-box; }}
  body {{ margin:0; padding:24px; background:var(--bg); color:var(--ink); font:14px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif; }}
  main {{ max-width:920px; margin:0 auto; display:grid; gap:16px; }}
  header, section {{ background:var(--card); border:1px solid var(--line); border-radius:12px; padding:18px 20px; }}
  .meta {{ display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:8px; font-size:12px; color:var(--muted); }}
  .badge {{ padding:2px 9px; border-radius:999px; font-weight:600; font-size:11px; letter-spacing:.03em; background:var(--line); color:var(--ink); }}
  .badge.normal {{ background:#e6f4ea; color:var(--ok); }}
  .badge.deep {{ background:#e8f0fe; color:var(--accent); }}
  h1 {{ margin:0 0 6px; font-size:20px; }}
  h2 {{ margin:0 0 10px; font-size:14px; text-transform:uppercase; letter-spacing:.05em; color:var(--muted); }}
  .bar {{ height:8px; background:var(--line); border-radius:999px; overflow:hidden; margin-top:8px; }}
  .bar > span {{ display:block; height:100%; width:{confidence}%; background:linear-gradient(90deg,var(--accent),var(--ok)); }}
  ul {{ margin:0; padding-left:18px; }}
  code {{ font-family:ui-monospace,SFMono-Regular,Consolas,monospace; font-size:12.5px; word-break:break-word; }}
  table {{ width:100%; border-collapse:collapse; font-size:13px; }}
  th, td {{ text-align:left; padding:8px 10px; border-bottom:1px solid var(--line); vertical-align:top; }}
  th {{ color:var(--muted); font-weight:600; }}
  a {{ color:var(--accent); text-decoration:none; }}
  a:hover {{ text-decoration:underline; }}
  footer {{ text-align:center; font-size:12px; color:var(--muted); }}
  @media print {{ body {{ background:#fff; padding:0; }} header, section {{ break-inside:avoid; }} }}
</style>
</head>
<body>
<main>
  <header>
    <div class="meta">
      <span class="badge {mode_class}">{html.escape(mode.upper())} INVESTIGATION</span>
      <span class="badge">{severity}</span>
      <span>Component: <strong>{component}</strong></span>
      <span>· {timestamp}</span>
    </div>
    <h1>{title}</h1>
    <p style="margin:0;color:var(--muted);">{summary}</p>
  </header>
  <section>
    <h2>Root Cause · Confidence {confidence}%</h2>
    <p style="margin:0;">{root_cause}</p>
    <div class="bar" aria-label="Confidence {confidence}%"><span></span></div>
  </section>
  <section>
    <h2>Evidence Gathered (Read-Only)</h2>
    <ul>{evidence_html}</ul>
  </section>
  <section>
    <h2>Solutions &amp; Effectiveness %</h2>
    <table>
      <thead><tr><th>#</th><th>Solution</th><th>Effectiveness</th><th>Weight</th><th>Rollback</th></tr></thead>
      <tbody>{sol_html}</tbody>
    </table>
  </section>
  {refs_section}
  <section>
    <h2>SOP &amp; Recommended Next Step</h2>
    <p style="margin:0 0 6px;"><strong>SOP Status:</strong> {sop_note}</p>
    <p style="margin:0;"><strong>Next Step:</strong> {next_step}</p>
  </section>
  <footer>Generated locally by AG Kit render_investigation_report.py · Self-contained · Zero external CDNs</footer>
</main>
</body>
</html>
"""


def main() -> int:
    parser = argparse.ArgumentParser(description="Render a compact JSON investigation report as single-file HTML")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--input", help="Path to JSON payload file")
    group.add_argument("--json", dest="json_str", help="Inline JSON payload string")
    parser.add_argument("--out-dir", default=".local_plans/reports", help="Output root directory")
    parser.add_argument("--out-file", default=None, help="Explicit output HTML path")
    args = parser.parse_args()

    try:
        raw = Path(args.input).read_text("utf-8-sig") if args.input else args.json_str
        payload = json.loads(raw)
        if not isinstance(payload, dict):
            raise ValueError("[ERROR] [render_report] Root JSON must be an object")
        html_doc = render_html(payload)
    except (OSError, json.JSONDecodeError, ValueError) as exc:
        print(f"[ERROR] [render_report] {exc} -> Pass valid JSON with title, mode, summary, root_cause, confidence", file=sys.stderr)
        return 1

    out_path = Path(args.out_file) if args.out_file else next_report_path(Path(args.out_dir), str(payload["title"]))
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(html_doc, encoding="utf-8", newline="\n")
    print(f"[OK] Report written: {out_path.resolve()} ({len(html_doc.encode('utf-8'))} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
