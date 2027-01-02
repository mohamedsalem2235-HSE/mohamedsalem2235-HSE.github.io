#!/usr/bin/env python3
"""Standby sync: pull the live Cloudflare site, re-apply the read-only guard, write the repo.

- Reads the file list from tools/manifest.json, then crawls the fetched HTML for any
  new linked pages so a page added later still lands in the standby.
- Every fetched file must be a clean 200; if anything fails the run aborts and the
  repo is left exactly as it was (ok:false guard).
- Never fetches or writes server code: only static site files.
"""
import hashlib
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

SRC = os.environ.get('STANDBY_SRC', 'https://hse.mohamed-salem2235.workers.dev').rstrip('/')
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


def add_standby_overrides(blobs):
    """Add Pages-only fallbacks without calling Cloudflare server endpoints."""
    try:
        source = json.loads(blobs['fx-data.json'].decode('utf-8'))
    except Exception as e:  # noqa: BLE001
        raise RuntimeError('بيانات الطفايات الثابتة غير صالحة (%s)' % e)

    inspectors = source.get('inspectors')
    if not isinstance(inspectors, list) or not inspectors:
        raise RuntimeError('قائمة المفتشين غير موجودة في fx-data.json')
    clean_inspectors = []
    for item in inspectors:
        if not isinstance(item, dict):
            continue
        ident = item.get('id')
        name = item.get('name')
        if isinstance(ident, str) and isinstance(name, str) and name.strip():
            clean_inspectors.append({'id': ident, 'name': name})
    if not clean_inspectors:
        raise RuntimeError('قائمة المفتشين الثابتة فارغة')
    blobs['fx-register.json'] = json.dumps(
        {'inspectors': clean_inspectors}, ensure_ascii=False, separators=(',', ':')
    ).encode('utf-8')

    with open(os.path.join(TOOLS, 'standby-fxreg.html'), 'rb') as f:
        fxreg_template = f.read()
    blobs['fxreg.html'] = fxreg_template
    reg_version = hashlib.sha256(fxreg_template).hexdigest()[:12]

    firecheck = blobs.get('firecheck.html')
    if firecheck is None:
        raise RuntimeError('صفحة الفحص الشهري غير موجودة')
    firecheck = firecheck.decode('utf-8', 'replace')
    iframe_panel = re.compile(
        r'<div id="panel-perm" hidden>.*?<iframe id="permFrame"[^>]*></iframe>.*?</div>',
        re.I | re.S,
    )
    permits_panel = (
        '<div id="panel-perm" hidden>'
        '<div class="fnote"><strong>تسجيل تصاريح العمل يحتاج إلى السيرفر.</strong> '
        'النسخة الاحتياطية صفحات فقط، لذلك افتح سجل التصاريح على الموقع الأساسي.</div>'
        '<a class="fu" href="https://hse-permits.mohamed-salem2235.workers.dev/" '
        'target="_blank" rel="noopener">'
        '<span class="t"><b>سجل تصاريح العمل</b><small>يفتح على الموقع الأساسي</small></span>'
        '<span class="tag ok">افتح ↗</span></a></div>'
    )
    firecheck, count = iframe_panel.subn(permits_panel, firecheck, count=1)
    if count == 0:
        already_safe = (
            '<div id="panel-perm"' in firecheck
            and 'https://hse-permits.mohamed-salem2235.workers.dev/' in firecheck
            and not re.search(r'<iframe[^>]*id="permFrame"', firecheck, re.I)
        )
        if not already_safe:
            raise RuntimeError('لم أقدر أستبدل إطار التصاريح برابط آمن')
    elif count != 1:
        raise RuntimeError('ظهر أكثر من إطار للتصاريح')
    if re.search(r'<iframe[^>]*id="permFrame"', firecheck, re.I):
        raise RuntimeError('بقي إطار التصاريح في صفحة النسخة الاحتياطية')
    blobs['firecheck.html'] = firecheck.encode('utf-8')

    with open(os.path.join(TOOLS, 'standby-q.html'), 'rb') as f:
        q_template = f.read().decode('utf-8')
    codes = set()
    for unit in source.get('extinguishers', []):
        if not isinstance(unit, dict):
            continue
        raw = str(unit.get('id') or '').strip()
        if not raw.isdigit():
            continue
        number = int(raw)
        if number <= 0:
            continue
        codes.update((raw, str(number), str(number).zfill(3), str(number).zfill(4)))
    if not codes:
        raise RuntimeError('لا توجد أكواد طفايات رقمية لروابط QR')
    for code in sorted(codes, key=lambda x: (int(x), len(x), x)):
        route = 'q/%s/index.html' % code
        page = (q_template.replace('__CODE_JSON__', json.dumps(code, ensure_ascii=False))
                .replace('__CODE__', code)
                .replace('__VERSION__', reg_version))
        if '__CODE_JSON__' in page or '__CODE__' in page or '__VERSION__' in page:
            raise RuntimeError('قالب مسار QR غير مكتمل')
        blobs[route] = page.encode('utf-8')

    advanced = blobs.get('advanced.html')
    if advanced is not None:
        advanced = advanced.decode('utf-8', 'replace')
        worker_base = re.compile(r"const FXB\s*=\s*['\"]https?://[^'\"]+\.workers\.dev/['\"]\s*;")
        advanced, base_count = worker_base.subn("const FXB='';", advanced, count=1)
        if base_count == 0 and not re.search(r"const FXB\s*=\s*(['\"])\s*\1\s*;", advanced):
            raise RuntimeError('رابط بيانات النسخة الاحتياطية لا يزال يعتمد على خادم الموقع الأساسي')
        if base_count > 1:
            raise RuntimeError('وجدت أكثر من قاعدة بيانات خارجية في صفحة لوحة المؤشرات')
        record_api_reads = re.compile(
            r"\.\.\.ms\.map\(m=>\(window\.OFF\?OFF\.json\(FXB\+'fxapi/rec\?m='\+m,'fx\.rec\.'\+m\):fetch\(FXB\+'fxapi/rec\?m='\+m,\{cache:'no-store'\}\)\.then\(r=>r\.json\(\)\)\.then\(d=>\(\{data:d\}\)\)\)\.then\(r=>\(r\.data\.records\|\|\[\]\)\.length\)\.catch\(\(\)=>0\)"
        )
        advanced, api_count = record_api_reads.subn('...ms.map(m=>0', advanced, count=1)
        if api_count == 0 and '...ms.map(m=>0)' not in advanced:
            raise RuntimeError('تعذر إيقاف طلبات سجلات الفحص الحية في النسخة الاحتياطية')
        if api_count > 1:
            raise RuntimeError('وجد أكثر من طلب لسجلات الفحص في لوحة المؤشرات')
        record_card = re.compile(
            r"card\('سجلات الفحص الشهري','[^']*',mrows\.some\(r=>r\[1\]\)\?bars\(mrows,0,'سجل'\):`.*?`\),\s*card\('بيانات الأجهزة'",
            re.S,
        )
        record_notice = (
            "card('سجلات الفحص الشهري','متاحة على الموقع الأساسي',"
            "`<div style=\"text-align:center;font-size:11px;line-height:1.9\">"
            "<b style=\"font-size:14px;color:#12352B\">السجلات الحية غير متاحة في النسخة الاحتياطية</b><br>"
            "<a href=\"https://hse.mohamed-salem2235.workers.dev/\" target=\"_blank\" rel=\"noopener\" "
            "style=\"color:#12352B;text-decoration:underline\">افتح الموقع الأساسي لعرض السجلات</a></div>`),"
            "card('بيانات الأجهزة'"
        )
        advanced, card_count = record_card.subn(record_notice, advanced, count=1)
        if card_count == 0 and 'السجلات الحية غير متاحة في النسخة الاحتياطية' not in advanced:
            raise RuntimeError('تعذر إظهار أن سجلات الفحص تتطلب الموقع الأساسي')
        if card_count > 1:
            raise RuntimeError('وجدت أكثر من بطاقة سجلات فحص في صفحة لوحة المؤشرات')
        kpi_before = "val:nf(rec),ic:'📝',c:'red',tip:'عدد سجلات الفحص المسجلة آخر 4 شهور — الشهر الحالي '+(FX.recs[curM()]||0)"
        kpi_after = "val:'—',ic:'📝',c:'red',tip:'السجلات الحية متاحة على الموقع الأساسي فقط'"
        if kpi_before in advanced:
            advanced = advanced.replace(kpi_before, kpi_after, 1)
        elif kpi_after not in advanced:
            raise RuntimeError('تعذر إيقاف رقم سجلات الفحص غير المتاح في النسخة الاحتياطية')

        type_groups_before = "const types=groupBy(ex.filter(e=>e.type),'type');"
        type_groups_after = "const types=groupBy(ex.filter(e=>e.type),'type',()=>1);"
        if type_groups_before in advanced:
            advanced = advanced.replace(type_groups_before, type_groups_after, 1)
        elif type_groups_after not in advanced:
            raise RuntimeError('تعذر تصحيح أعداد أنواع الطفايات في النسخة الاحتياطية')
        if advanced.count(type_groups_after) > 1:
            raise RuntimeError('وجد أكثر من تجميع لأنواع الطفايات في لوحة المؤشرات')

        incomplete_before = "nf(ex.length-types.reduce((a,b)=>a+b[1],0))} جهاز من ${nf(ex.length)} بدون نوع/سعة/موقع مسجل"
        incomplete_after = "nf(ex.filter(e=>!e.type||!e.capacity||!e.location).length)} جهاز من ${nf(ex.length)} بدون نوع/سعة/موقع مسجل"
        if incomplete_before in advanced:
            advanced = advanced.replace(incomplete_before, incomplete_after, 1)
        elif incomplete_after not in advanced:
            raise RuntimeError('تعذر تصحيح عدد الأجهزة غير المكتملة في النسخة الاحتياطية')
        if advanced.count(incomplete_after) > 1:
            raise RuntimeError('ظهر أكثر من عدد للأجهزة غير المكتملة في لوحة المؤشرات')
        blobs['advanced.html'] = advanced.encode('utf-8')

    sw = blobs.get('sw.js')
    if sw is not None:
        sw = sw.decode('utf-8', 'replace')
        cache_key = re.compile(r"(?m)^var C\s*=\s*(['\"])(sinco-v[^'\"]+?)(?:-standby)?\1\s*;")
        sw, cache_count = cache_key.subn(lambda m: "var C = '%s-standby';" % m.group(2), sw, count=1)
        if cache_count != 1 or "-standby';" not in sw:
            raise RuntimeError('تعذر تحديث كاش النسخة الاحتياطية لإعادة تحميل صفحاتها')
        blobs['sw.js'] = sw.encode('utf-8')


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

    try:
        add_standby_overrides(blobs)
    except Exception as e:  # noqa: BLE001
        log('ok:false — فشل تجهيز المسارات الثابتة للنسخة (%s)' % e)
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
