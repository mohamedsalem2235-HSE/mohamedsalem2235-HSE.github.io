#!/usr/bin/env python3
"""Standby sync: pull the live Cloudflare site, re-apply the read-only guard, write the repo.

- Reads the file list from tools/manifest.json, then crawls the fetched HTML for any
  new linked pages so a page added later still lands in the standby.
- Every fetched file must be a clean 200; if anything fails the run aborts and the
  repo is left exactly as it was (ok:false guard).
- Never fetches or writes server code: only static site files.
"""
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

SRC = os.environ.get('STANDBY_SRC', 'https://old-bread-f5ce.mohamed-salem2235.workers.dev').rstrip('/')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOOLS = os.path.join(ROOT, 'tools')
KEEP = {'.git', '.github', 'tools'}
GUARD_TAG = '<script src="standby-guard.js"></script>'
UA = {'User-Agent': 'hse-standby-sync/1.0'}
MAX_FILES = 500


def log(*a):
    print(*a, flush=True)


def fetch(path):
    url = SRC + '/' + path.lstrip('/')
    last = None
    for _ in range(3):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=45) as r:
                if r.status != 200:
                    raise RuntimeError('status %s' % r.status)
                return r.read(), dict(r.headers)
        except Exception as e:  # noqa: BLE001
            last = e
    raise RuntimeError('%s: %s' % (path, last))


def internal_links(html, base_path):
    out = set()
    for m in re.finditer(r'href\s*=\s*["\']([^"\'>]+)["\']', html):
        h = m.group(1).strip()
        if h.startswith(('http://', 'https://', '//', '#', 'mailto:', 'tel:', 'data:', 'javascript:')):
            continue
        h = h.split('#')[0].split('?')[0]
        if not h:
            continue
        if h.startswith('/'):
            p = h.lstrip('/')
        else:
            p = urllib.parse.urljoin(base_path, h)
        p = urllib.parse.unquote(p)
        if p.startswith('./'):
            p = p[2:]
        if re.match(r'^[A-Za-z0-9._-]+\.html?$', p):
            out.add(p)
    return out


def patch_html(data, name):
    s = data.decode('utf-8', 'replace')
    if GUARD_TAG not in s:
        m = re.search(r'<head[^>]*>', s, re.I)
        if m:
            s = s[:m.end()] + GUARD_TAG + s[m.end():]
        elif '</body>' in s:
            s = s.replace('</body>', GUARD_TAG + '</body>', 1)
        else:
            s = GUARD_TAG + s
    s = re.sub(r'https://script\.google\.com/macros/s/[A-Za-z0-9_-]+/exec', '/readonly.html', s)
    return s.encode('utf-8')


def main():
    manifest = json.load(open(os.path.join(TOOLS, 'manifest.json'), encoding='utf-8'))
    wanted = [p for p in manifest['files']]
    seen = set(wanted)
    blobs = {}
    build = ''
    queue = [p for p in wanted if p.endswith('.html')]
    crawled = set()

    while queue:
        p = queue.pop(0)
        if p in crawled or len(blobs) >= MAX_FILES:
            continue
        crawled.add(p)
        try:
            data, headers = fetch(p)
        except Exception as e:  # noqa: BLE001
            log('ok:false — فشل تحميل %s (%s)' % (p, e))
            return 1
        build = build or headers.get('X-FX-Build', '') or headers.get('x-fx-build', '')
        blobs[p] = patch_html(data, p)
        for extra in internal_links(data.decode('utf-8', 'replace'), p):
            if extra not in seen and len(seen) < MAX_FILES:
                seen.add(extra)
                wanted.append(extra)
                queue.append(extra)
                log('  + صفحة جديدة من اللينكات: %s' % extra)

    for p in wanted:
        if p in blobs:
            continue
        try:
            data, headers = fetch(p)
        except Exception as e:  # noqa: BLE001
            log('ok:false — فشل تحميل %s (%s)' % (p, e))
            return 1
        build = build or headers.get('X-FX-Build', '') or headers.get('x-fx-build', '')
        blobs[p] = patch_html(data, p) if p.endswith(('.html', '.htm')) else data

    if 'index.html' not in blobs or len(blobs) < 50:
        log('ok:false — التحميل ناقص (%d ملف)' % len(blobs))
        return 1
    if 'أدوات السلامة' not in blobs['index.html'].decode('utf-8', 'replace'):
        log('ok:false — الصفحة الرئيسية مش شكلها صفحة الموقع')
        return 1

    # managed files that are not part of the live site
    for name in ('standby-guard.js', 'readonly.html', '404.html', 'beacon.js'):
        blobs[name] = open(os.path.join(TOOLS, name), 'rb').read()
    blobs['.nojekyll'] = b''

    added = updated = unchanged = 0
    for p, data in blobs.items():
        dest = os.path.join(ROOT, p)
        old = None
        if os.path.exists(dest):
            with open(dest, 'rb') as f:
                old = f.read()
        if old == data:
            unchanged += 1
            continue
        os.makedirs(os.path.dirname(dest) or ROOT, exist_ok=True)
        with open(dest, 'wb') as f:
            f.write(data)
        if old is None:
            added += 1
        else:
            updated += 1

    removed = []
    for name in sorted(os.listdir(ROOT)):
        if name in KEEP or name in blobs:
            continue
        full = os.path.join(ROOT, name)
        if os.path.isfile(full):
            os.remove(full)
            removed.append(name)
        elif os.path.isdir(full) and name not in KEEP:
            pass  # never touch unexpected directories

    log('build=%s files=%d added=%d updated=%d unchanged=%d removed=%d'
        % (build or '?', len(blobs), added, updated, unchanged, len(removed)))
    for r in removed:
        log('  - اتشال: %s' % r)
    return 0


if __name__ == '__main__':
    sys.exit(main())
