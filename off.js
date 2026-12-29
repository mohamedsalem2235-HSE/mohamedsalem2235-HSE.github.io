/* off.js — طبقة الأوفلاين: كاش بيانات على الجهاز + شريط حالة صغير.
   بتشتغل مع queue.js: لو فيه إدخالات مستنية المزامنة، الشريط بيقول كده. */
(function () {
  if (window.OFF) return;
  var P = 'off1.';
  var mem = {};

  function raw(k) {
    try { var v = localStorage.getItem(P + k); if (v !== null) return v; } catch (e) {}
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null;
  }
  function put(k, v) { mem[k] = v; try { localStorage.setItem(P + k, v); } catch (e) {} }
  function n(v) { var x = parseInt(v, 10); return isFinite(x) ? x : 0; }

  var newest = 0;        /* أحدث وقت بيانات اتجابت من النت */
  var usedCache = false; /* آخر قراءة جات من الكاش */

  function hhmm(ts) {
    try {
      return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hour12: true }).format(new Date(ts));
    } catch (e) {
      var d = new Date(ts);
      return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    }
  }

  /* قراءة نص (CSV/JSON) مع كاش على الجهاز: بترجع {text, ts, cached} */
  function text(url, key) {
    var ck = 'd.' + key, tk = 't.' + key;
    function local() {
      var c = raw(ck);
      if (c === null) return Promise.reject(new Error('no-cache'));
      usedCache = true;
      var ts = n(raw(tk));
      if (ts > newest) newest = ts;
      paint();
      return Promise.resolve({ text: c, ts: ts, cached: true });
    }
    if (!navigator.onLine) return local();
    return fetch(url, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.text();
    }).then(function (t) {
      put(ck, t); put(tk, String(Date.now()));
      newest = Date.now();
      return { text: t, ts: newest, cached: false };
    }).catch(function () { return local(); });
  }

  function json(url, key) {
    return text(url, key).then(function (r) { r.data = JSON.parse(r.text); return r; });
  }

  /* ---- شريط الحالة ---- */
  var bar = null, flashText = '', flashUntil = 0;
  function mk() {
    if (bar && bar.parentNode) return bar;
    bar = document.createElement('div');
    bar.id = 'offbar';
    bar.setAttribute('dir', 'rtl');
    bar.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:2147483000;display:none;max-width:92vw;box-sizing:border-box;font:700 12.5px/1.5 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;padding:7px 13px;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.18);text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:opacity .18s';
    bar.addEventListener('click', function () { try { if (window.Q) Q.flush(true); } catch (e) {} });
    document.body.appendChild(bar);
    return bar;
  }
  function paint() {
    if (!document.body) return;
    var q = window.Q ? Q.count() : 0;
    var off = !navigator.onLine;
    var t = '', bg = '', click = false;
    if (flashText && Date.now() < flashUntil) { t = flashText; bg = '#1a8f4c'; }
    else if (off) {
      t = 'أوفلاين — بآخر بيانات محفوظة' + (newest ? ' (' + hhmm(newest) + ')' : '');
      bg = '#8a5a00';
      if (q) { t += ' · مستني ' + q; click = true; }
    } else if (q) { t = 'بانتظار المزامنة (' + q + ') — اضغط للمحاولة'; bg = '#b26a00'; click = true; }
    else if (usedCache && newest) { t = 'بيانات محفوظة من ' + hhmm(newest); bg = '#5b6670'; }
    if (!t) { if (bar) bar.style.display = 'none'; return; }
    var b = mk();
    b.textContent = t;
    b.style.background = bg;
    b.style.color = '#fff';
    b.style.display = 'block';
    b.style.pointerEvents = click ? 'auto' : 'none';
  }
  function flash(t, ms) {
    flashText = t; flashUntil = Date.now() + (ms || 3500);
    paint();
    setTimeout(paint, (ms || 3500) + 50);
  }

  window.OFF = {
    text: text,
    json: json,
    paint: paint,
    flash: flash,
    hhmm: hhmm,
    newest: function () { return newest; },
    cached: function () { return usedCache; }
  };

  /* أي صفحة بتحمّل off.js لازم يكون عندها الـservice worker مسجّل، وإلا مش هتفتح أوفلاين */
  if ('serviceWorker' in navigator) {
    try { navigator.serviceWorker.register('/sw.js'); } catch (e) {}
  }

  addEventListener('online', function () { usedCache = false; paint(); try { if (window.Q) Q.flush(); } catch (e) {} });
  addEventListener('offline', paint);
  addEventListener('load', paint);
  setInterval(paint, 20000);
  if (document.readyState !== 'loading') paint();
})();
