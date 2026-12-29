/* SINCO HSE tools - service worker (offline) - v8
   v8 changes vs v7:
   - كل صفحات الموقع وملفاتها في الكاش المسبق، مش الصفحات الرئيسية بس
   - لو النت بطيء أو واقف: الصفحة بتفتح من الكاش بعد 3.5 ثانية بدل ما تعلّق على الشبكة
   - إصلاح مهم: طلبات البيانات (/fxapi/... و أي رابط فيه ?m= أو .json) بتتقابل بمفتاحها
     الكامل. قبل كده الكاش كان بيتجاهل الشهر، فطلب شهر ممكن ياخد بيانات شهر تاني.
   - الكاش القديم بيتشال بعد ما الكاش الجديد يكتمل
*/
var C = 'sinco-v20261230-2345';

var PAGES = ['/','/index.html','/dashboard.html','/tools.html','/forms.html','/checklist.html',
  '/heat.html','/tasks.html','/risk.html','/records.html','/hazards.html','/observations.html',
  '/obs-analysis.html','/confined.html','/noise.html','/injury.html','/team.html','/proc-forms.html',
  '/dashboard-old.html','/audit.html','/whatsapp.html','/incident.html','/induction.html',
  '/advanced.html','/firecheck.html','/fxcheck.html','/fxreg.html','/fxmonth.html','/fxcards.html',
  '/fxscan.html','/actcheck.html','/emergency.html','/laws.html','/instructions.html','/training.html','/la7a.html','/la7a-law.html','/tbt-preview.html'];

var ASSETS = ['/style.css','/manifest.webmanifest','/off.js','/queue.js','/fxq.js',
  '/ai.js','/dashlive.js','/tools.js','/forms.js','/records.js','/team.js','/chk.js','/chk2.js',
  '/chk-data.js','/sp-data.js','/data.js','/dash.js','/beacon.js','/navbar.js','/shelf-theme.js',
  '/fx-points.js','/fire_block.js','/xlsx-lite.js','/bodymap.js','/bodymap-dash.js',
  '/incident-case.js','/incident-archive.js','/incident-export.js','/incident-models.js',
  '/incident-taxonomy.js','/whywhy-tool.js','/fishbone-tool.js','/fta-tool.js','/bowtie-tool.js',
  '/la7a-data.js','/tbt-data.js','/act-data.js','/emer-data.js','/laws-data.js','/fx-data.json','/fx-demo.json','/fx-register.json',
  '/icon-192.png','/icon-512.png','/apple-touch-icon.png','/logo.jpg'];

var PRECACHE = PAGES.concat(ASSETS);
var ENOUGH = Math.max(8, Math.floor(PRECACHE.length * 0.8));

/* البيانات الحيّة: مفتاحها كامل (بما فيه الشهر) — ممنوع نتجاهل الاستعلام */
function isData(u) {
  return /^\/fxapi\//.test(u.pathname) || /[?&]m=/.test(u.search) || /\.json$/.test(u.pathname);
}

/* 307 (page.html -> /page) بيرجّع response.redirected=true وكروم بيرفض يعرضه كصفحة،
   فبنخزن نسخة نضيفة */
function store(k, url, r) {
  var ct = r.headers.get('Content-Type') || '';
  var body = /text\/html/.test(ct)
    ? r.blob().then(function (b) { return new Response(b, {status: 200, headers: {'Content-Type': ct}}); })
    : Promise.resolve(r);
  return body.then(function (rr) { return k.put(url, rr); }).catch(function () {});
}

function get(url, ms) {
  return new Promise(function (resolve) {
    var done = false;
    var t = setTimeout(function () { if (!done) { done = true; resolve(null); } }, ms || 12000);
    fetch(url, {cache: 'reload'}).then(function (r) {
      if (!done) { done = true; clearTimeout(t); resolve(r); }
    }).catch(function () { if (!done) { done = true; clearTimeout(t); resolve(null); } });
  });
}

function fill(k) {
  return Promise.all(PRECACHE.map(function (u) {
    return get(u).then(function (r) { if (r && r.ok) return store(k, u, r); });
  }));
}

var filling = false;
function topUp() {
  if (filling) return;
  filling = true;
  caches.open(C).then(function (k) {
    return k.keys().then(function (ks) {
      if (ks.length < ENOUGH) return fill(k);
    });
  }).catch(function () {}).then(function () { filling = false; });
}

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(C).then(function (k) { return fill(k); }).then(function () {
    return self.skipWaiting();
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.open(C).then(function (k) { return k.keys(); }).then(function (ks) {
    if (ks.length >= ENOUGH) {
      return caches.keys().then(function (all) {
        return Promise.all(all.map(function (n) { if (n !== C) return caches.delete(n); }));
      });
    }
  }).then(function () { return self.clients.claim(); }));
});

function save(req, r) {
  if (!r || !r.ok) return;
  var c = r.clone(), c2 = r.clone();
  caches.open(C).then(function (k) {
    store(k, req, c);
    if (r.redirected && r.url) store(k, r.url, c2);
  }).catch(function () {});
}

function altPaths(p) {
  var out = [];
  if (/\.html$/.test(p)) out.push(p.replace(/\.html$/, ''));
  else out.push(p + '.html');
  if (p === '/index.html') out.push('/');
  return out;
}

/* مطابقة بالمسار: للصفحات بس بنتجاهل الاستعلام؛ للبيانات لازم المفتاح كامل */
function lookup(cache, req, url) {
  return cache.match(req).then(function (hit) {
    if (hit) return hit;
    if (isData(url)) return null;
    var alts = altPaths(url.pathname);
    return alts.reduce(function (chain, a) {
      return chain.then(function (found) { return found || cache.match(a, {ignoreSearch: true}); });
    }, Promise.resolve(null));
  });
}

function fromCache(req, url) {
  return caches.open(C).then(function (k) { return lookup(k, req, url); }).then(function (hit) {
    if (hit) return hit;
    return caches.keys().then(function (names) {
      var others = names.filter(function (n) { return n !== C; });
      return others.reduce(function (chain, n) {
        return chain.then(function (found) {
          return found || caches.open(n).then(function (c) { return lookup(c, req, url); });
        });
      }, Promise.resolve(null));
    });
  }).then(function (hit) {
    return hit || caches.match('/');
  });
}

/* الشبكة الأول، ولو عدّت المهلة نروح للكاش — والتحديث يكمل في الخلفية */
function netFirst(req, ms) {
  return new Promise(function (resolve, reject) {
    var done = false;
    var t = setTimeout(function () {
      if (done) return;
      done = true;
      fromCache(req, new URL(req.url)).then(resolve, reject);
    }, ms);
    fetch(req).then(function (r) {
      save(req, r.clone());
      if (!done) { done = true; clearTimeout(t); resolve(r); }
    }).catch(function (err) {
      if (done) return;
      done = true;
      clearTimeout(t);
      fromCache(req, new URL(req.url)).then(function (hit) { if (hit) resolve(hit); else reject(err); }, reject);
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;                       // POST للسيرفر محتاج نت
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;        // Google Sheets / Apps Script / Tally: شبكة

  if (req.mode === 'navigate') {
    e.respondWith(netFirst(req, 3500).then(function (r) { topUp(); return r; }).catch(function () {
      return fromCache(req, url).then(function (hit) {
        if (hit) return hit;
        return new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>بدون إنترنت</title><body style="font-family:system-ui;padding:24px;text-align:center"><h2>هذه الصفحة غير محفوظة على الجهاز</h2><p>افتحها مرة واحدة وأنت متصل بالإنترنت.</p><p><a href="/">العودة للرئيسية</a></p></body></html>',
          {headers: {'Content-Type': 'text/html; charset=utf-8'}});
      });
    }));
    return;
  }

  e.respondWith(fetch(req).then(function (r) { save(req, r); return r; })
    .catch(function () {
      return fromCache(req, url).then(function (hit) { if (hit) return hit; throw new Error('offline'); });
    }));
});
