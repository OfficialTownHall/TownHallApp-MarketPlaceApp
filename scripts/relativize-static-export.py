#!/usr/bin/env python3
"""Make the Next.js static export work from file://, a subfolder, or web root.

Root-relative URLs (/_next/..., /assets/..., /shop) only work at a domain
root; extracted locally or uploaded to a subfolder the CSS/JS/images 404 and
the page renders unstyled. Rewrite them relative to each file's depth.
OG/canonical absolute https URLs are untouched.
"""
import re, sys
from pathlib import Path

root = Path(sys.argv[1]).resolve()
ROUTES = {"shop","cart","checkout","seller","login","register","forgot-password",
          "reset-password","admin","404","documentation","account/documentation","account/downloads","checkout/confirmation"}

def map_path(path, prefix):
    """Root-relative path -> depth-relative file path."""
    # split query/hash
    m = re.match(r'^([^?#]*)(.*)$', path, re.S)
    p, suffix = m.group(1), m.group(2)
    if p in ("", "/"):
        return prefix + "index.html" + suffix
    rel = p.lstrip("/")
    if rel in ROUTES:
        rel += ".html"
    elif re.fullmatch(r'products/[^/]+', rel):
        rel += ".html"
    return prefix + rel + suffix

changed = {}
for html in sorted(root.rglob("*.html")):
    depth = len(html.relative_to(root).parts) - 1
    prefix = "./" if depth == 0 else "../" * depth
    s = orig = html.read_text(encoding="utf-8", errors="surrogateescape")

    # attributes: href/src/action/poster/data-* with root-relative values
    # (skip protocol-relative //)
    def attr_repl(m):
        return f'{m.group(1)}="{map_path(m.group(2), prefix)}"'
    s = re.sub(r'\b(href|src|action|poster)="(/[^"/][^"]*|/)"', attr_repl, s)
    # srcset entries
    def srcset_repl(m):
        parts = []
        for entry in m.group(2).split(","):
            entry = entry.strip()
            if entry.startswith("/") and not entry.startswith("//"):
                bits = entry.split()
                bits[0] = map_path(bits[0], prefix)
                entry = " ".join(bits)
            parts.append(entry)
        return f'{m.group(1)}="{", ".join(parts)}"'
    s = re.sub(r'\b(srcset)="([^"]*)"', srcset_repl, s)
    # inline style / CSS url(/...)
    s = re.sub(r'url\((["\']?)(/[^)"\']+)\1\)',
               lambda m: f'url({m.group(1)}{map_path(m.group(2), prefix)}{m.group(1)})', s)
    # RSC payload / inline script string literals for assets & chunks
    s = re.sub(r'"(/_next/[^"]*|/assets/[^"]*)"',
               lambda m: f'"{map_path(m.group(1), prefix)}"', s)
    s = re.sub(r'\\"(/_next/[^"\\]*|/assets/[^"\\]*)\\"',
               lambda m: f'\\"{map_path(m.group(1), prefix)}\\"', s)
    # package-root helper for JS chunk asset literals, before any chunk loads
    if "__TH_ROOT__" not in s:
        helper = (f'<script>window.__TH_ROOT__=new URL("{prefix}",location.href).href;</script>')
        # insert right after <head...> if present, else before first script
        if re.search(r'<head[^>]*>', s):
            s = re.sub(r'(<head[^>]*>)', r'\1' + helper, s, count=1)
        else:
            s = helper + s
    if s != orig:
        html.write_text(s, encoding="utf-8", errors="surrogateescape")
        changed[str(html.relative_to(root))] = depth

# RSC payload .txt files: same asset-literal rewrites as HTML (no helper
# script injection — these are data, not documents), depth-relative so
# client navigation payloads never point at the domain root either.
for txt in sorted(root.rglob("*.txt")):
    if "assets" in txt.relative_to(root).parts:
        continue  # transcripts etc. are content, not payloads
    depth = len(txt.relative_to(root).parts) - 1
    prefix = "./" if depth == 0 else "../" * depth
    s = orig = txt.read_text(encoding="utf-8", errors="surrogateescape")
    s = re.sub(r'"(/_next/[^"]*|/assets/[^"]*)"',
               lambda m: f'"{map_path(m.group(1), prefix)}"', s)
    s = re.sub(r'\\"(/_next/[^"\\]*|/assets/[^"\\]*)\\"',
               lambda m: f'\\"{map_path(m.group(1), prefix)}\\"', s)
    if s != orig:
        txt.write_text(s, encoding="utf-8", errors="surrogateescape")
        changed[str(txt.relative_to(root))] = depth

# CSS files: url(/assets/...) relative to the CSS file location
for css in sorted(root.rglob("*.css")):
    depth = len(css.relative_to(root).parts) - 1
    prefix = "../" * depth
    s = orig = css.read_text(encoding="utf-8", errors="surrogateescape")
    s = re.sub(r'url\((["\']?)(/[^)"\']+)\1\)',
               lambda m: f'url({m.group(1)}{prefix}{m.group(2).lstrip("/")}{m.group(1)})', s)
    if s != orig:
        css.write_text(s, encoding="utf-8", errors="surrogateescape")
        changed[str(css.relative_to(root))] = depth

# JS chunks
for js in sorted(root.rglob("*.js")):
    s = orig = js.read_text(encoding="utf-8", errors="surrogateescape")
    # webpack public path: derive package root from this script's own URL
    s = s.replace('.p="/_next/"',
                  '.p=(document.currentScript?new URL("../../../_next/",document.currentScript.src).href:"/_next/")')
    # asset literals -> package-root based
    s = re.sub(r'"/assets/([^"]*)"',
               r'(window.__TH_ROOT__+"assets/\1")', s)
    s = s.replace('"/how-it-works.html"', '(window.__TH_ROOT__+"how-it-works.html")')
    # dynamic root-relative image URLs built at runtime (admin table/editor,
    # product gallery/cards, cart rows): "/"+featuredImage, "/".concat(img),
    # '<img src="/'+img -- these 404 from file:// or a subfolder, and from
    # trailing-slash pages such as admin/ and products/<slug>/.
    s = re.sub(r'src:"/"\+(\w+)\.featuredImage\.replace\(/\^\\\//,""\)',
               r'src:(\1.featuredImage.startsWith("data:")||\1.featuredImage.startsWith("http")'
               r'?\1.featuredImage:window.__TH_ROOT__+\1.featuredImage.replace(/^\//,""))', s)
    s = re.sub(r'\?(\w+)\.featuredImage:"/"\+(\w+)\.featuredImage\.replace\(/\^\\\//,""\)',
               r'?\1.featuredImage:window.__TH_ROOT__+\2.featuredImage.replace(/^\//,"")', s)
    s = re.sub(r'\?(\w+):"/"\+(\w+)\.replace\(/\^\\\//,""\)',
               r'?\1:window.__TH_ROOT__+\2.replace(/^\//,"")', s)
    s = re.sub(r'src:"/"\.concat\((\w+)\.img\)',
               r'src:(window.__TH_ROOT__+\1.img.replace(/^\//,""))', s)
    s = re.sub(r"""<img src="/'\+(\w+)\.img\+'\"""",
               r"""<img src="'+window.__TH_ROOT__+\1.img.replace(/^\//,"")+'\"""", s)
    s = re.sub(r"""href="/products/'\+(\w+)\.slug\+'\"""",
               'href="\'+window.__TH_ROOT__+\'products/\'+\\1.slug+\'.html\'+\'"', s)
    s = s.replace('href="/shop"', 'href="\'+window.__TH_ROOT__+\'shop.html\'+\'"')
    s = s.replace('location.href="/checkout"',
                  'location.href=window.__TH_ROOT__+"checkout.html"')
    s = s.replace('location.href="/login"',
                  'location.href=window.__TH_ROOT__+"login.html"')
    if s != orig:
        js.write_text(s, encoding="utf-8", errors="surrogateescape")
        changed[str(js.relative_to(root))] = -1

print(f"changed {len(changed)} files")
for k in list(changed)[:10]:
    print(" ", k)
