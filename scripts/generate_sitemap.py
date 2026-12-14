#!/usr/bin/env python3
"""Regenerate sitemap.xml from every page in the repo (each folder with index.html).

Run from the repo root:  python3 scripts/generate_sitemap.py
- Scans for index.html files, skipping .github/, scripts/, assets/, images/,
  node_modules/ and hidden folders.
- Skips pages whose <head> contains a robots noindex meta.
- lastmod comes from the last git commit touching the file (YYYY-MM-DD),
  falling back to the file mtime when git history is unavailable.
- Deterministic order: home, /en/, then sorted paths. No ping is sent:
  Google retired the sitemap ping endpoint in 2023; discovery is via
  robots.txt (Sitemap: line) and Google Search Console.
"""
import os, re, subprocess, sys
from datetime import datetime, timezone

BASE = "https://yekrooz-dar-gozashteh.github.io"
ROOT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.getcwd()
SKIP_DIRS = {".github", "scripts", "assets", "images", "node_modules", "__pycache__"}

def lastmod(path):
    rel = os.path.relpath(path, ROOT)
    try:
        out = subprocess.run(["git", "-C", ROOT, "log", "-1", "--format=%cs", "--", rel],
                             capture_output=True, text=True, timeout=30)
        d = out.stdout.strip()
        if re.fullmatch(r"\d{4}-\d{2}-\d{2}", d):
            return d
    except Exception:
        pass
    return datetime.fromtimestamp(os.path.getmtime(path), timezone.utc).strftime("%Y-%m-%d")

def main():
    pages = []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS and not d.startswith(".")]
        if "index.html" not in filenames:
            continue
        full = os.path.join(dirpath, "index.html")
        with open(full, encoding="utf-8", errors="ignore") as f:
            head = f.read(20000).split("</head>")[0]
        if re.search(r'<meta[^>]+name=["\']robots["\'][^>]+content=["\'][^"\']*noindex', head, re.I):
            continue
        rel_dir = os.path.relpath(dirpath, ROOT)
        url = BASE + "/" if rel_dir == "." else f"{BASE}/{rel_dir.replace(os.sep, '/')}/"
        pages.append((url, lastmod(full)))
    order = {BASE + "/": 0, BASE + "/en/": 1}
    pages.sort(key=lambda p: (order.get(p[0], 2), p[0]))
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for url, mod in pages:
        lines.append(f"  <url><loc>{url}</loc><lastmod>{mod}</lastmod></url>")
    lines.append("</urlset>")
    out_path = os.path.join(ROOT, "sitemap.xml")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print(f"sitemap.xml: {len(pages)} urls")

if __name__ == "__main__":
    main()
