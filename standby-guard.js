/* حارس النسخة الاحتياطية (standby) — يمنع أي كتابة على بيانات الموقع الحقيقية.
   المسموح: قراءة الملفات من نفس الموقع، وقراءة شيت جوجل، وقائمة سجل الدخول.
   الممنوع: كل مسارات /fxapi/* و /ia/*، وكل نداء لـ Apps Script، وتسجيل الزيارات. */
(function () {
  var origFetch = window.fetch ? window.fetch.bind(window) : null;
  if (!origFetch) return;

  function deny(msg) {
    var body = JSON.stringify({ ok: false, error: msg || 'نسخة احتياطية للقراءة فقط — التسجيل مقفول هنا' });
    return Promise.resolve(new Response(body, {
      status: 403,
      statusText: 'Standby read-only',
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    }));
  }

  function decide(u, method) {
    var url;
    try { url = new URL(u, location.href); } catch (e) { return null; }
    var host = url.hostname.toLowerCase();
    var path = url.pathname;
    var m = (method || 'GET').toUpperCase();

    // نفس الموقع: مسارات السيرفر مقفولة
    if (url.origin === location.origin) {
      if (/^\/(fxapi|ia)(\/|$)/i.test(path)) return 'server';
      return null;
    }
    // Apps Script (رفع الصور + المهام): مقفول بالكامل
    if (host === 'script.google.com') return 'apps-script';
    // سجل الزيارات على الـworker: الكتابة مقفولة، القراءة مسموحة
    if (host === 'hse-risk.mohamed-salem2235.workers.dev' && /\/api\/audit(\/|$)/i.test(path) && m === 'POST') return 'audit-write';
    return null;
  }

  window.fetch = function (input, init) {
    var u = (typeof input === 'string') ? input : (input && input.url) || '';
    var method = (init && init.method) || (input && input.method) || 'GET';
    var why = decide(u, method);
    if (why === 'apps-script') return deny('رفع الصور والمهام مقفول في النسخة الاحتياطية');
    if (why) return deny();
    return origFetch(input, init);
  };

  // أي محاولة إرسال بالطريقة القديمة تتقفل كمان
  var OrigXHR = window.XMLHttpRequest;
  if (OrigXHR) {
    var open = OrigXHR.prototype.open;
    var send = OrigXHR.prototype.send;
    OrigXHR.prototype.open = function (m, u) { this.__sbWhy = decide(u, m); return open.apply(this, arguments); };
    OrigXHR.prototype.send = function () {
      if (this.__sbWhy) { try { this.abort(); } catch (e) {} return; }
      return send.apply(this, arguments);
    };
  }

  window.__standbyGuard = true;
})();
