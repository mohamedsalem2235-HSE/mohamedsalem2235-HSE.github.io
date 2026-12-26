/* أداة «لماذا – لماذا» التفاعلية.
   خطوة واحدة في المرة، وتقييم لكل خطوة من الـworker (Workers AI). لو التقييم وقع، الأداة تكمّل عادي.
   البيانات تتخزن في المتصفح بس (localStorage) — مفيش أي بيانات بتتبعت إلا نص الخطوة اللي بتتقيّم. */
(function () {
  var KEY = 'ia.whywhy.v1';
  var LABELS = ['WHAT', 'WHY 1', 'WHY 2', 'WHY 3', 'WHY 4', 'WHY 5', 'WHY 6'];
  var VERDICTS = {
    ok: { cls: 'v-ok', t: 'سبب حقيقي' },
    shallow: { cls: 'v-shallow', t: 'محتاج تنزل أعمق' },
    restate: { cls: 'v-restate', t: 'إعادة صياغة للمشكلة' },
    blame: { cls: 'v-blame', t: 'غلطة شخص مش سبب نظام' },
    unverifiable: { cls: 'v-unver', t: 'مش قابل للتحقق' },
    off: { cls: 'v-off', t: 'التقييم غير متاح' }
  };

  var S = null;          // الحالة
  var host = null;       // مكان العرض
  var model = null;

  function blank() {
    return {
      what: '', when: '', where: '', whatText: '',
      steps: [],          // {text, verdict, reason, root}
      actions: [],        // {text, owner, date, s, l, d}
      started: false
    };
  }
  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) {}
    return blank();
  }
  function save() {
    try { S.savedAt = Date.now(); localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- التقييم ---------- */
  function evaluate(idx) {
    var st = S.steps[idx];
    if (!st || !st.text.trim()) return;
    st.pending = true; paint();
    var ctl = new AbortController();
    var t = setTimeout(function () { ctl.abort(); }, 12000);
    return fetch('/ia/eval', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        what: (S.whatText || '') + (S.when ? ' — ' + S.when : '') + (S.where ? ' — ' + S.where : ''),
        chain: S.steps.slice(0, idx).map(function (x) { return x.text; }),
        level: idx,
        current: st.text,
        case: (window.INCIDENT_CASE ? INCIDENT_CASE.get() : null)
      }),
      signal: ctl.signal
    }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function (d) {
      clearTimeout(t);
      st.pending = false;
      st.verdict = VERDICTS[d.verdict] ? d.verdict : 'ok';
      st.reason = d.reason || '';
      st.deeper = !!d.deeper;
      save(); paint();
    }).catch(function () {
      clearTimeout(t);
      st.pending = false;
      st.verdict = 'off';
      st.reason = 'خدمة التقييم مش متاحة دلوقتي. كمّل عادي، والتقييم هيرجع لما تشتغل.';
      save(); paint();
    });
  }

  /* ---------- بلوك الحادثة المشترك + التحليل بالـAI ---------- */
  function caseInfo() {
    var c = { title: '', details: '', type: '', typeLabel: '', answers: [] };
    try {
      if (window.INCIDENT_CASE) {
        var g = INCIDENT_CASE.get() || {};
        var m = INCIDENT_CASE.getMeta ? (INCIDENT_CASE.getMeta() || {}) : {};
        c.details = String(g.details || ''); c.type = String(g.type || '');
        c.typeLabel = String(g.typeLabel || ''); c.answers = g.answers || []; c.title = String(m.title || '');
      }
    } catch (e) {}
    return c;
  }
  function caseLine() {
    var ci = caseInfo(), d = ci.details.trim();
    if (!d) return 'لسه مفيش تفاصيل حادثة في بلوك «الحادثة» اللي فوق.';
    return (ci.title ? ci.title + ' — ' : '') + d.slice(0, 150) + (d.length > 150 ? '…' : '') +
      (ci.typeLabel ? ' — النوع: ' + ci.typeLabel : '');
  }
  function setAi(msg, cls) {
    var el = document.getElementById('ww-ai-st');
    if (!el) return;
    el.textContent = msg || '';
    el.className = 'ia-st' + (cls ? ' ' + cls : '');
  }
  function aiCard() {
    return '<div class="tw-tool tw-ai"><h3>التحليل بالـAI</h3>'
      + '<div class="ia-sum" id="ww-sum">' + esc(caseLine()) + '</div>'
      + '<div class="ia-bar"><button class="tw-btn" id="ww-ai" type="button">حلّل من تفاصيل الحادثة</button>'
      + '<span class="ia-st" id="ww-ai-st"></span></div>'
      + '<div class="ia-note">بيقرا العنوان والتفاصيل والنوع وإجابات الأسئلة من بلوك «الحادثة» اللي فوق، وبيملا الموديل كمسودة للمراجعة — تعدّل أو تمسح اللي مش مناسب.</div></div>';
  }
  function runChain() {
    var ci = caseInfo(), d = ci.details.trim();
    if (d.length < 40) { setAi('اكتب تفاصيل الحادثة في البلوك اللي فوق الأول (سطرين على الأقل).', 'bad'); return; }
    if (!ci.type) { setAi('اختار نوع الحادثة في البلوك اللي فوق الأول.', 'bad'); return; }
    if (S.steps.some(function (x) { return String(x.text || '').trim(); }) &&
        !confirm('فيه خطوات مكتوبة بالفعل. التحليل الجديد هيستبدلها. نكمّل؟')) return;
    var btn = document.getElementById('ww-ai');
    if (btn) btn.disabled = true;
    setAi('بيقرا السرد وبيبني سلسلة «ليه؟»…');
    fetch('/ia/whywhy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: ci.title, details: d, type: ci.type, answers: ci.answers || [] })
    }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (out) {
        if (!out || !out.chain || !out.chain.length) throw new Error('bad');
        if (out.what) S.whatText = String(out.what).slice(0, 220);
        S.started = true;
        S.steps = out.chain.map(function (t, i) {
          return { text: String(t).slice(0, 300), editing: false, verdict: '', reason: '', root: i === out.root };
        });
        save(); paint();
        setAi('تم بناء السلسلة (' + out.chain.length + ' حلقات). بيتقيّم كل حلقة دلوقتي…', 'ok');
        evaluateAll(0);
      })
      .catch(function () {
        var b2 = document.getElementById('ww-ai');
        if (b2) b2.disabled = false;
        setAi('خدمة التحليل مش متاحة دلوقتي. تقدر تكمّل يدوي عادي، والكلام اللي كتبته محفوظ.', 'bad');
      });
  }
  function evaluateAll(i) {
    if (i >= S.steps.length) { setAi('تم بناء السلسلة وتقييم كل حلقة. راجع الأحكام وعدّل اللي مش مناسب.', 'ok'); return; }
    var pr = evaluate(i);
    if (!pr || !pr.then) { evaluateAll(i + 1); return; }
    pr.then(function () { evaluateAll(i + 1); }, function () { evaluateAll(i + 1); });
  }

  /* ---------- الرسم ---------- */
  function ensureStyle() {
    if (document.getElementById('ia-style-ww')) return;
    var st = document.createElement('style');
    st.id = 'ia-style-ww';
    st.textContent =
      '.ia-sum{font-size:13px;color:#3b4d5a;background:#f2f7fb;border:1px solid #dbe7f0;border-radius:9px;padding:8px 10px;margin:0 0 8px}' +
      '.ia-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:0 0 4px}' +
      '.ia-st{font-size:13px}.ia-st.ok{color:#1a7f45}.ia-st.bad{color:#b3141c}' +
      '.ia-note{font-size:12.5px;color:#8a6d3b;background:#fff8e8;border:1px solid #f0e0b8;border-radius:9px;padding:7px 10px;margin-top:10px}' +
      '.tw-ai h3{margin:0 0 8px}';
    document.head.appendChild(st);
  }

  function ensureCompact(){
    if (document.getElementById('ww-compact')) return;
    var st = document.createElement('style'); st.id = 'ww-compact';
    st.textContent = '@media(max-width:600px){'
      + '.tw-tool{padding:12px 12px 14px;border-radius:14px}'
      + '.tw-tool>h3{font-size:15px;margin:0 0 8px}'
      + '.tw-sub{display:none}'
      + '.tw-row3{display:grid;grid-template-columns:1fr 1fr;gap:8px}'
      + '.tw-row3>div:nth-child(3){grid-column:1/-1}'
      + '.tw-field textarea{min-height:64px}'
      + '}';
    document.head.appendChild(st);
  }

  function paint() {
    if (!host) return;
    ensureStyle(); ensureCompact();
    var h = '';
    h += '<div class="tw-tool"><h3>أداة لماذا – لماذا</h3>'
      + '<p class="tw-sub">خطوة واحدة في المرة. اكتب المشكلة، وبعدها كل «ليه» في خطوة لوحدها، والتقييم بيمشي معاك — وبيستخدم نوع الحادثة وإجابات الأسئلة من بلوك «الحادثة» اللي فوق.</p>';

    /* WHAT */
    h += '<div class="tw-field"><label>المشكلة (WHAT) — إيه اللي حصل بالظبط</label>'
      + '<textarea id="ww-what" placeholder="مثال: عامل رفع رول وزن ٣٥ كجم يدوياً بعد توقف الماكينة وأحس بوجع في ظهره">' + esc(S.whatText) + '</textarea></div>'
      + '<div class="tw-row3">'
      + '<div class="tw-field"><label>التاريخ</label><input id="ww-when" type="date" value="' + esc(S.when) + '"></div>'
      + '<div class="tw-field"><label>الساعة</label><input id="ww-time" type="time" value="' + esc(S.time || '') + '"></div>'
      + '<div class="tw-field"><label>المكان</label><input id="ww-where" placeholder="الخط / الغرفة / المنطقة" value="' + esc(S.where) + '"></div>'
      + '</div>';
    if (!S.started) {
      h += '<button class="tw-btn" id="ww-start">ابدأ التحليل</button>';
    }
    h += '</div>';

    if (S.started) {
      h += '<div class="tw-tool"><h3>سلسلة «ليه؟»</h3>';
      if (!S.steps.length) h += '<p class="tw-sub">لسه مفيش خطوات. ابدأ بأول «ليه».</p>';
      S.steps.forEach(function (st, i) {
        var label = LABELS[i + 1] || ('WHY ' + (i + 1));
        h += '<div class="tw-step' + (st.root ? ' root' : '') + '">'
          + '<div class="hdr"><span>' + label + '</span>' + (st.root ? '<span class="tag">ROOT CAUSE</span>' : '') + '</div>';
        if (st.editing || !st.text) {
          h += '<div class="tw-field"><textarea id="ww-step-' + i + '" placeholder="ليه حصل ده؟ اكتب سبب تقدر تشوفه في واقعة أو سجل">' + esc(st.text) + '</textarea></div>'
            + '<div class="tw-acts">'
            + '<button class="tw-btn" data-act="save" data-i="' + i + '">حفظ وتقييم</button>'
            + (i ? '<button class="tw-btn alt" data-act="cancel" data-i="' + i + '">إلغاء</button>' : '')
            + '</div>';
        } else {
          h += '<p class="txt">' + esc(st.text) + '</p>';
          if (st.pending) {
            h += '<div class="tw-verdict v-off"><span class="v">بيتقيّم…</span>استنى لحظة.</div>';
          } else if (st.verdict) {
            var v = VERDICTS[st.verdict];
            h += '<div class="tw-verdict ' + v.cls + '"><span class="v">' + v.t + '</span>' + esc(st.reason || '') + '</div>';
          }
          h += '<div class="tw-acts">'
            + '<button class="tw-btn alt" data-act="edit" data-i="' + i + '">عدّل</button>';
          if (i === S.steps.length - 1 && !st.root && !S.steps.some(function (x) { return x.root; })) {
            h += '<button class="tw-btn" data-act="next" data-i="' + i + '">كمّل — ليه تاني؟</button>'
              + '<button class="tw-btn ghost" data-act="root" data-i="' + i + '">ده السبب الجذري</button>';
          }
          if (st.root) h += '<button class="tw-btn alt" data-act="unroot" data-i="' + i + '">شيل علامة الجذر</button>';
          h += '</div>';
        }
        h += '</div>';
      });

      var hasRoot = S.steps.some(function (x) { return x.root; });
      if (hasRoot) h += planHtml();
      h += '<div class="tw-export">'
        + '<button class="tw-btn" data-act="print">تصدير PDF / طباعة</button>'
        + '<button class="tw-btn alt" data-act="csv">تصدير Excel</button>'
        + '<button class="tw-btn alt" data-act="reset">تحليل جديد</button>'
        + '</div>'
        + '<p class="tw-note">التقييم بيتبعت كنص الخطوة بس للـworker على موقعك. التحليل نفسه متخزن في المتصفح بتاعك.</p>'
        + '</div>';
    }
    h += aiCard();
    host.innerHTML = h;
    bind();
  }

  function planHtml() {
    var h = '<div class="tw-tool tw-plan"><h3>خطة العمل</h3>'
      + '<p class="tw-sub">إجراء لكل سبب جذري، بمسؤول بالوظيفة وتاريخ، و RPN اختياري لترتيب الأولويات.</p>'
      + '<div class="tw-field"><label>الإجراء (COUNTERMEASURE)</label><textarea id="ww-act-text" placeholder="مثال: توفير أداة رفع ميكانيكية للرول عند الخط"></textarea></div>'
      + '<div class="tw-row3">'
      + '<div class="tw-field"><label>المسؤول (وظيفة)</label><input id="ww-act-owner" placeholder="هندسة الإنتاج"></div>'
      + '<div class="tw-field"><label>التاريخ</label><input id="ww-act-date" type="date"></div>'
      + '<div class="tw-field"><label>&nbsp;</label><button class="tw-btn" id="ww-act-add">أضف الإجراء</button></div>'
      + '</div>'
      + '<div class="tw-rpn">'
      + '<div class="tw-field"><label>Severity</label><input id="ww-s" type="number" min="1" max="10" value="5"></div>'
      + '<div class="tw-field"><label>Likelihood</label><input id="ww-l" type="number" min="1" max="10" value="4"></div>'
      + '<div class="tw-field"><label>Detection</label><input id="ww-d" type="number" min="1" max="10" value="3"></div>'
      + '<div class="tw-field"><label>RPN</label><div class="out" id="ww-rpn">60</div></div>'
      + '</div>';
    if (S.actions.length) {
      h += '<ul class="tw-actions-list">' + S.actions.map(function (a, i) {
        return '<li><b>' + esc(a.text) + '</b><br>المسؤول: ' + esc(a.owner || '—') + ' · التاريخ: ' + esc(a.date || '—')
          + (a.rpn ? ' · RPN ' + a.rpn : '') + ' <button class="tw-btn alt" style="padding:4px 10px;font-size:12px;margin:0" data-act="delact" data-i="' + i + '">حذف</button></li>';
      }).join('') + '</ul>';
    }
    h += '</div>';
    return h;
  }

  /* ---------- الأحداث ---------- */
  function bind() {
    function on(id, ev, fn) { var el = document.getElementById(id); if (el) el.addEventListener(ev, fn); }

    on('ww-what', 'input', function (e) { S.whatText = e.target.value; save(); });
    on('ww-when', 'change', function (e) { S.when = e.target.value; save(); });
    on('ww-time', 'change', function (e) { S.time = e.target.value; save(); });
    on('ww-where', 'input', function (e) { S.where = e.target.value; save(); });

    on('ww-ai', 'click', runChain);

    on('ww-start', 'click', function () {
      if (!S.whatText.trim()) { alert('اكتب المشكلة الأول.'); return; }
      S.started = true;
      if (!S.steps.length) S.steps.push({ text: '', editing: true });
      save(); paint();
    });

    var rpn = function () {
      var es = document.getElementById('ww-s'), el = document.getElementById('ww-l'), ed = document.getElementById('ww-d');
      if (!es || !el || !ed) return;   /* الخانات دي بتظهر بس بعد ما يتحط ROOT CAUSE */
      var s = +es.value || 0, l = +el.value || 0, d = +ed.value || 0;
      var out = document.getElementById('ww-rpn');
      if (out) out.textContent = (s && l && d) ? (s * l * d) : '—';
    };
    ['ww-s', 'ww-l', 'ww-d'].forEach(function (id) { on(id, 'input', rpn); });
    rpn();

    on('ww-act-add', 'click', function () {
      var t = document.getElementById('ww-act-text').value.trim();
      if (!t) { alert('اكتب الإجراء.'); return; }
      var s = +document.getElementById('ww-s').value || 0, l = +document.getElementById('ww-l').value || 0, d = +document.getElementById('ww-d').value || 0;
      S.actions.push({
        text: t,
        owner: document.getElementById('ww-act-owner').value.trim(),
        date: document.getElementById('ww-act-date').value,
        s: s, l: l, d: d, rpn: (s && l && d) ? s * l * d : ''
      });
      save(); paint();
    });

    host.querySelectorAll('[data-act]').forEach(function (b) {
      b.addEventListener('click', function () {
        var act = b.getAttribute('data-act'), i = +b.getAttribute('data-i');
        var st = S.steps[i];
        if (act === 'save') {
          var ta = document.getElementById('ww-step-' + i);
          st.text = ta ? ta.value.trim() : st.text;
          if (!st.text) { alert('اكتب السبب.'); return; }
          st.editing = false; save(); paint(); evaluate(i);
        } else if (act === 'edit') {
          st.editing = true; save(); paint();
        } else if (act === 'cancel') {
          st.editing = false; save(); paint();
        } else if (act === 'next') {
          S.steps.push({ text: '', editing: true }); save(); paint();
        } else if (act === 'root') {
          st.root = true; save(); paint();
        } else if (act === 'unroot') {
          st.root = false; save(); paint();
        } else if (act === 'delact') {
          S.actions.splice(i, 1); save(); paint();
        } else if (act === 'print') {
          window.print();
        } else if (act === 'csv') {
          exportCsv();
        } else if (act === 'reset') {
          if (confirm('تحليل جديد؟ اللي مكتوب هيتمسح من المتصفح.')) { S = blank(); save(); paint(); }
        }
      });
    });
  }

  /* ---------- التصدير ---------- */
  function exportCsv() {
    var rows = [];
    rows.push(['تحليل لماذا-لماذا']);
    rows.push(['المشكلة (WHAT)', S.whatText]);
    rows.push(['التاريخ', S.when, 'الساعة', S.time || '', 'المكان', S.where]);
    rows.push([]);
    rows.push(['الخطوة', 'النص', 'التقييم', 'سبب التقييم']);
    S.steps.forEach(function (st, i) {
      rows.push([(LABELS[i + 1] || ('WHY ' + (i + 1))) + (st.root ? ' — ROOT CAUSE' : ''), st.text,
                 st.verdict && VERDICTS[st.verdict] ? VERDICTS[st.verdict].t : '', st.reason || '']);
    });
    rows.push([]);
    rows.push(['الإجراء', 'المسؤول', 'التاريخ', 'Severity', 'Likelihood', 'Detection', 'RPN']);
    S.actions.forEach(function (a) { rows.push([a.text, a.owner, a.date, a.s, a.l, a.d, a.rpn]); });
    var csv = rows.map(function (r) {
      return r.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');
    var blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'why-why-analysis.csv';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  }

  window.WHYWHY = {
    mount: function (el, m) { host = el; model = m; S = load(); paint(); }
  };
})();
