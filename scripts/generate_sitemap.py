#!/usr/bin/env python3
"""Regenerate sitemap.xml from every page in the repo (each folder with index.html).

v2 (2026-12-14) — drop-in replacement for the existing scripts/generate_sitemap.py.
Same output format and ordering as v1, plus:
  --check          exit 1 (and print a diff summary) if sitemap.xml is stale;
                   writes nothing. Use in pre-commit / publish gate / CI.
  --base-url URL   site origin (default: env SITE_BASE_URL, else the current
                   github.io origin). Use this the day a custom domain goes
                   live, e.g. --base-url https://yekroozdargozashteh.ir
  XML-escapes URLs.

Run from the repo root:  python3 scripts/generate_sitemap.py [--check]
- Scans for index.html files, skipping .github/, scripts/, assets/, images/,
  docs/, node_modules/ and hidden folders.
- Skips pages whose <head> contains a robots noindex meta.
- lastmod comes from the last git commit touching the file (YYYY-MM-DD),
  falling back to the file mtime when git history is unavailable.
  NOTE: in GitHub Actions the checkout MUST use fetch-depth: 0, otherwise
  every lastmod collapses to the latest commit date.
- Deterministic order: home, /en/, then sorted paths. No ping is sent:
  Google retired the sitemap ping endpoint in 2023; discovery is via
  robots.txt (Sitemap: line) and Google Search Console.
"""
import argparse
import os
import re
import subprocess
import sys
from datetime import datetime, timezone
from xml.sax.saxutils import escape

DEFAULT_BASE = "https://yekrooz-dar-gozashteh.github.io"
SKIP_DIRS = {".github", "scripts", "assets", "images", "docs",
             "node_modules", "__pycache__"}


def lastmod(root, path):
    rel = os.path.relpath(path, root)
    try:
        out = subprocess.run(
            ["git", "-C", root, "log", "-1", "--format=%cs", "--", rel],
            capture_output=True, text=True, timeout=30)
        d = out.stdout.strip()
        if re.fullmatch(r"\d{4}-\d{2}-\d{2}", d):
            return d
    except Exception:
        pass
    return datetime.fromtimestamp(
        os.path.getmtime(path), timezone.utc).strftime("%Y-%m-%d")


def build(root, base):
    pages = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames
                       if d not in SKIP_DIRS and not d.startswith(".")]
        if "index.html" not in filenames:
            continue
        full = os.path.join(dirpath, "index.html")
        with open(full, encoding="utf-8", errors="ignore") as f:
            head = f.read(20000).split("</head>")[0]
        if re.search(r'<meta[^>]+name=["\']robots["\'][^>]+content=["\']'
                     r'[^"\']*noindex', head, re.I):
            continue
        rel_dir = os.path.relpath(dirpath, root)
        url = base + "/" if rel_dir == "." else \
            f"{base}/{rel_dir.replace(os.sep, '/')}/"
        pages.append((url, lastmod(root, full)))
    order = {base + "/": 0, base + "/en/": 1}
    pages.sort(key=lambda p: (order.get(p[0], 2), p[0]))
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for url, mod in pages:
        lines.append(
            f"  <url><loc>{escape(url)}</loc><lastmod>{mod}</lastmod></url>")
    lines.append("</urlset>")
    return "\n".join(lines) + "\n", len(pages)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("root", nargs="?", default=os.getcwd(),
                    help="repo root (default: current directory)")
    ap.add_argument("--check", action="store_true",
                    help="fail if sitemap.xml differs from a fresh build")
    ap.add_argument("--base-url",
                    default=os.environ.get("SITE_BASE_URL", DEFAULT_BASE),
                    help="site origin, no trailing slash")
    args = ap.parse_args()
    root = os.path.abspath(args.root)
    base = args.base_url.rstrip("/")
    content, count = build(root, base)
    out_path = os.path.join(root, "sitemap.xml")

    if args.check:
        current = ""
        if os.path.exists(out_path):
            with open(out_path, encoding="utf-8") as f:
                current = f.read()
        if current == content:
            print(f"sitemap.xml: up to date ({count} urls)")
            return 0
        old = set(re.findall(r"<loc>([^<]+)</loc>", current))
        new = set(re.findall(r"<loc>([^<]+)</loc>", content))
        for u in sorted(new - old):
            print(f"  + missing from sitemap: {u}")
        for u in sorted(old - new):
            print(f"  - stale in sitemap:     {u}")
        if old == new:
            print("  (same URLs; lastmod values differ)")
        print("sitemap.xml is STALE — run: python3 scripts/generate_sitemap.py")
        return 1

    with open(out_path, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"sitemap.xml: {count} urls")
    return 0


if __name__ == "__main__":
    sys.exit(main())
