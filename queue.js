/* queue.js — طابور الإرسال: أي إدخال يتعمل أوفلاين يتخزن على الجهاز ويتبعت لوحده
   أول ما الشبكة ترجع. الصور بتتخزن في IndexedDB (مش localStorage) عشان الحجم. */
(function () {
  if (window.Q) return;
  var K = 'fxq1', MAX = 300;
  var senders = {}, flushing = false;

  function load() {
    try { var a = JSON.parse(localStorage.getItem(K) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function save(a) {
    try { localStorage.setItem(K, JSON.stringify(a)); } catch (e) {}
    fire();
  }
  function fire() {
    try { window.dispatchEvent(new CustomEvent('fxq-change')); } catch (e) {}
    if (window.OFF && OFF.paint) { try { OFF.paint(); } catch (e) {} }
  }
  function uid() { return 'q' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function setItem(id, patch) {
    var a = load();
    for (var i = 0; i < a.length; i++) if (a[i].id === id) { for (var k in patch) a[i][k] = patch[k]; break; }
    save(a);
  }
  function remove(id) {
    var a = load().filter(function (x) { return x.id !== id; });
    save(a);
    pdel(id);
  }

  /* ---- IndexedDB للصور ---- */
  var _db = null;
  function db() {
    return new Promise(function (res, rej) {
      if (!window.indexedDB) return rej(new Error('no-idb'));
      if (_db) return res(_db);
      var r = indexedDB.open('fxq', 1);
      r.onupgradeneeded = function () { try { if (!r.result.objectStoreNames.contains('p')) r.result.createObjectStore('p'); } catch (e) {} };
      r.onsuccess = function () { _db = r.result; res(_db); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function tx(mode, fn) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction('p', mode), s = t.objectStore('p'), out;
        out = fn(s);
        t.oncomplete = function () { res(out && out.result !== undefined ? out.result : out); };
        t.onerror = function () { rej(t.error); };
        t.onabort = function () { rej(t.error); };
      });
    });
  }
  function pput(id, v) { return tx('readwrite', function (s) { return s.put(v, id); }).catch(function () { return false; }); }
  function pget(id) { return tx('readonly', function (s) { return s.get(id); }).catch(function () { return null; }); }
  function pdel(id) { return tx('readwrite', function (s) { return s.delete(id); }).catch(function () { return false; }); }

  /* ---- الواجهة ---- */
  var Q = {
    add: function (kind, payload, photo) {
      var a = load();
      if (a.length >= MAX) a = a.slice(a.length - MAX + 1);
      var it = { id: uid(), kind: kind, p: payload || {}, at: Date.now(), tries: 0, err: '' };
      a.push(it);
      save(a);
      if (photo) pput(it.id, photo);
      return it.id;
    },
    all: load,
    count: function () { return load().length; },
    has: function (id) { return load().some(function (x) { return x.id === id; }); },
    on: function (kind, fn) { senders[kind] = fn; },
    photo: pget,
    kinds: function () { return Object.keys(senders); },
    flush: flush,
    busy: function () { return flushing; }
  };
  window.Q = Q;

  function flush(force) {
    if (flushing) return Promise.resolve('busy');
    if (!load().length) return Promise.resolve('empty');
    if (!navigator.onLine && !force) return Promise.resolve('offline');
    flushing = true;
    var sent = 0;
    if (window.OFF && OFF.paint) { try { OFF.paint(); } catch (e) {} }

    function step() {
      var list = load();
      if (!list.length) return Promise.resolve('done');
      var it = list[0], fn = senders[it.kind];
      if (!fn) { setItem(it.id, { tries: (it.tries || 0) + 1, err: 'no-sender:' + it.kind }); return 'stop'; }
      return Promise.resolve().then(function () { return fn(it); }).then(function (r) {
        if (r === 'ok') { remove(it.id); sent++; return step(); }
        if (r === 'drop') { remove(it.id); return step(); }
        var patch = { tries: (it.tries || 0) + 1, err: (r && r.err) || String(r || 'error') };
        if (r && r.needAuth) patch.needAuth = true;
        setItem(it.id, patch);
        return 'stop';
      }, function (e) {
        setItem(it.id, { tries: (it.tries || 0) + 1, err: String((e && e.message) || e || 'error') });
        return 'stop';
      });
    }

    return step().then(function (r) {
      flushing = false;
      if (sent && window.OFF && OFF.flash) OFF.flash('اتزامن ' + sent + (sent === 1 ? ' إدخال ✔' : ' إدخالات ✔'));
      fire();
      return r;
    }, function () { flushing = false; fire(); return 'stop'; });
  }

  addEventListener('online', function () { setTimeout(function () { flush(); }, 800); });
  addEventListener('visibilitychange', function () { if (!document.hidden) flush(); });
  setInterval(function () { flush(); }, 30000);
  if (document.readyState !== 'loading') setTimeout(function () { flush(); }, 1500);
  else addEventListener('load', function () { setTimeout(function () { flush(); }, 1500); });
})();
