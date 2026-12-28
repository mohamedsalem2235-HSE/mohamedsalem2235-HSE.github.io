/* SINCO HSE tools - service worker (offline shell) - v7: drops the pre-honey stylesheet from phones
   v3 changes vs v2:
   - each pre-cache download gives up after 8s, so install can never hang on a weak phone connection
   - skipWaiting runs only after the pre-cache attempt finished
   - if the new cache is incomplete, the previous version's cache is kept and used as a fallback
   - a page that fails offline is looked up in every cache, by "page.html" and "/page"
   - an online page load tops up an incomplete cache in the background */
var C = 'sinco-v20261228-1537';

var PAGES = ['/', '/index.html','/dashboard.html','/tools.html','/forms.html','/checklist.html',
  '/heat.html','/tasks.html','/risk.html','/records.html','/hazards.html','/observations.html',
  '/obs-analysis.html','/confined.html','/noise.html','/injury.html','/team.html','/proc-forms.html',
  '/dashboard-old.html','/audit.html','/whatsapp.html','/incident.html','/induction.html'];

var ASSETS = ['/style.css','/manifest.webmanifest','/ai.js','/dashlive.js','/tools.js','/forms.js',
  '/records.js','/team.js','/chk.js','/chk2.js','/chk-data.js','/sp-data.js','/data.js','/dash.js',
  '/beacon.js','/icon-192.png','/icon-512.png','/apple-touch-icon.png','/logo.jpg','/photo.jpg','/photo_card.jpg','/qr.jpg'];

var PRECACHE = PAGES.concat(ASSETS);
var ENOUGH = PRECACHE.length - 6;

/* a 307 (page.html -> /page) leaves response.redirected=true, and Chrome
   refuses to show a redirected response as a page, so store a clean copy */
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
    var t = setTimeout(function () { if (!done) { done = true; resolve(null); } }, ms || 8000);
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

function lookup(cache, req, url) {
  return cache.match(req, {ignoreSearch: true}).then(function (hit) {
    if (hit) return hit;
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

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;                       // POST to the sheet/script needs internet anyway
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;        // Google Sheets / Apps Script / Tally: leave to the network

  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (r) { save(req, r); topUp(); return r; })
      .catch(function () {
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
      return caches.open(C).then(function (k) { return k.match(req, {ignoreSearch: true}); })
        .then(function (hit) { return hit || caches.match(req, {ignoreSearch: true}); });
    }));
});
