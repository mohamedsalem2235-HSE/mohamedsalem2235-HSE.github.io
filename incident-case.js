/* بلوك «الحادثة» المشترك في تاب تحليل الحوادث.
   بيتكتب مرة واحدة فوق (تفاصيل + نوع + أسئلة النوع وإجاباتها)، وكل الموديلات بتقرا منه:
   عظمة السمكة (توزيع الأسباب)، لماذا-لماذا (تقييم كل خطوة)، شجرة الأعطال وربطة العنق (سياق).
   الحالة في المتصفح (localStorage) — بيانات الحادثة تفضل موجودة لو حللت بنفس الموديل أو بموديل تاني. */
(function () {
  var KEY = 'ia.case.v1';

  var TYPES = [
    { id: 'stored_energy', label: 'طاقة مخزنة (بخار/ضغط/كهرباء)', qs: [
      'هل الطاقة اتعزلت واتأكد منها قبل الشغل (LOTO)؟',
      'هل الضغط/الشحنة اتصرفت (تفريغ) قبل الفك؟',
      'فيه تصريح عمل حراري أو بارد؟',
      'معدات العزل (قفل، بطاقة، صمام) سليمة ومستخدمة؟',
      'فيه تحقق موقّع قبل الفك؟'
    ] },
    { id: 'moving_equipment', label: 'تصادم معدة متحركة', qs: [
      'مسار المشاة مفصول عن مسار المعدة؟',
      'السائق شايف المنطقة (مرايا/كاميرا/إضاءة)؟',
      'السرعة داخل الموقع محددة ومراقبة؟',
      'إنذار الرجوع شغال؟',
      'فيه تنظيم مرور داخل الموقع؟'
    ] },
    { id: 'fall', label: 'سقوط من ارتفاع', qs: [
      'حواجز حماية موجودة على الحافة؟',
      'نقاط تثبيت/حبال أمان مستخدمة؟',
      'السقالة أو السلم مفحوص ومعتمد؟',
      'فيه تصريح عمل على ارتفاع؟',
      'اللي اشتغل متدرب على العمل على ارتفاع؟'
    ] },
    { id: 'chemical', label: 'مادة كيميائية', qs: [
      'MSDS متاح ومتاح للفريق؟',
      'التهوية كافية؟',
      'مهمات الوقاية مناسبة ومستخدمة؟',
      'التخزين مطابق؟',
      'فيه إجراء انسكاب وأدواته؟'
    ] },
    { id: 'pinch', label: 'انحشار / معدة دوارة', qs: [
      'حواجز حماية على الأجزاء الدوارة؟',
      'حساسات أو فصل تلقائي شغالة؟',
      'فيه إجراء عزل قبل التنظيف؟',
      'التدريب على المهمة تم؟'
    ] },
    { id: 'ergonomic', label: 'إجهاد يدوي', qs: [
      'وزن الحمل معروف ومكتوب؟',
      'فيه مساعدة أو أداة رفع؟',
      'فيه تقييم مخاطر للمناولة؟',
      'التدريب على الرفع الآمن تم؟'
    ] },
    { id: 'fire', label: 'حريق / حرق', qs: [
      'مصادر الإشعال محددة ومتحكم فيها؟',
      'مواد قابلة للاشتعال بعيدة؟',
      'معدات الكشف والإطفاء متاحة وسليمة؟',
      'فيه تصريح عمل ساخن؟',
      'الإخلاء والاستجابة معروفين؟'
    ] },
    { id: 'other', label: 'أخرى', qs: [
      'فيه إجراء مكتوب للمهمة؟',
      'التدريب على المهمة تم؟',
      'فيه إشراف أو رقابة وقت الشغل؟',
      'معدات الوقاية المناسبة متاحة ومستخدمة؟'
    ] }
  ];
  var ANS_LABEL = { yes: 'نعم', no: 'لا', unclear: 'مش واضح' };

  var S = null, host = null, listeners = [];

  function blank() { return { title: '', date: '', details: '', type: '', qa: {}, cls: '', sev: '', dmg: '', env: '', injury: '', body: '', nature: '' }; }
  /* قايمة الأنواع المدمجة (الأداة + تطبيق التصنيف + قانون العمل) من ملف التصنيف، مع أسئلة كل نوع */
  var LIST = null;
  function typesList() {
    if (LIST) return LIST;
    var TX = window.INCIDENT_TAXONOMY;
    if (!TX || !TX.incidentTypes || !TX.incidentTypes.length) { LIST = TYPES; return LIST; }
    var byId = {};
    TYPES.forEach(function (t) { byId[t.id] = t; });
    LIST = TX.incidentTypes.map(function (x) {
      var base = byId[x.tool] || byId.other || TYPES[TYPES.length - 1];
      return { id: x.id, label: x.ar, en: x.en, ar: x.ar, qs: base.qs };
    });
    return LIST;
  }

  function typeById(id) {
    var L = typesList();
    for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i];
    return null;
  }
  function qaOf(id) {
    if (!S.qa[id] || typeof S.qa[id] !== 'object') S.qa[id] = { ans: {}, note: {} };
    if (!S.qa[id].ans) S.qa[id].ans = {};
    if (!S.qa[id].note) S.qa[id].note = {};
    return S.qa[id];
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o === 'object') {
          o.details = typeof o.details === 'string' ? o.details : '';
          o.title = typeof o.title === 'string' ? o.title : '';
          o.date = typeof o.date === 'string' ? o.date : '';
          o.type = typeof o.type === 'string' ? o.type : '';
          o.qa = (o.qa && typeof o.qa === 'object') ? o.qa : {};
          return o;
        }
      }
      /* ترحيل من نسخة عظمة السمكة اللي كان فيها البلوك جواها */
      var f = localStorage.getItem('ia.fishbone.v2');
      if (f) {
        var p = JSON.parse(f);
        if (p && (p.details || p.type)) {
          var n = blank();
          n.details = p.details || '';
          n.type = p.type || '';
          n.qa = (p.qa && typeof p.qa === 'object') ? p.qa : {};
          return n;
        }
      }
    } catch (e) {}
    return blank();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function fire() {
    listeners.forEach(function (fn) { try { fn(api.get()); } catch (e) {} });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function style() {
    if (document.getElementById('ic-style')) return;
    var st = document.createElement('style');
    st.id = 'ic-style';
    st.textContent =
      '.ic-card{background:#fff;border:2px solid #b3141c33;border-radius:18px;padding:16px;margin:0 0 18px}' +
      '.ic-card h3{margin:0 0 4px;font-size:18px;color:#8f1016}' +
      '.ic-sub{font-size:13px;color:#5B7285;margin:0 0 12px}' +
      '.ic-ta{width:100%;box-sizing:border-box;border:1px solid #cfd9e1;border-radius:10px;padding:10px 12px;font:inherit;font-size:14px;line-height:1.7;min-height:96px;resize:vertical;direction:rtl}' +
      '.ic-lbl{display:block;font-size:13px;font-weight:600;margin:14px 0 6px}' +
      '.ic-types{display:block}' +
      '.ic-tb{display:flex;flex-direction:column;gap:1px;align-items:center;justify-content:center;text-align:center;width:100%;box-sizing:border-box;min-height:58px;padding:8px 6px;border:1.5px solid #cfd9e1;border-radius:10px;background:#fff;color:#0b1622;font:inherit;font-size:12.5px;font-weight:600;line-height:1.3;cursor:pointer}' +
      '.ic-en{white-space:nowrap;font-size:11px}.ic-enb{display:block;font-size:11px;font-weight:600;opacity:.92;margin-top:2px;direction:ltr;unicode-bidi:isolate;text-align:center}' +
      '.ic-tb.on{background:#15803d;border-color:#0d5c2b;color:#fff;font-weight:700}.ic-tb.on:hover{background:#0d5c2b}@media(min-width:601px){.ic-tb{font-size:13px;padding:8px 10px;min-height:54px}}' +
      '.ic-qs{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:start}' +
      '@media(max-width:760px){.ic-qs{grid-template-columns:1fr}}' +
      '.ic-q{border:1px solid #e6eef4;border-radius:11px;padding:10px 11px;margin:0 0 9px;background:#fbfdfe}' +
      '.ic-qt{font-size:14px;margin:0 0 8px;color:#22303a}' +
      '.ic-qrow{display:flex;gap:8px;align-items:center;flex-wrap:wrap}' +
      '.ic-qa{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;width:100%}' +
      '.ic-ab{display:flex;align-items:center;justify-content:center;text-align:center;width:100%;box-sizing:border-box;min-height:42px;border:1.5px solid #cfd9e1;background:#fff;color:#3b4d5a;border-radius:10px;padding:6px 8px;font:inherit;font-size:13px;line-height:1.3;cursor:pointer}' +
      '.ic-ab.on.yes{background:#e8f6ee;border-color:#8ecfaa;color:#1a7f45;font-weight:600}' +
      '.ic-ab.on.no{background:#fdeceb;border-color:#eeb3ae;color:#b3141c;font-weight:600}' +
      '.ic-ab.on.unclear{background:#fff6e5;border-color:#f0d9a8;color:#8a6d3b;font-weight:600}' +
      '.ic-row2{display:grid;grid-template-columns:2fr 1fr;gap:10px}@media(max-width:600px){.ic-row2{grid-template-columns:1fr}}' +
      '.ic-cls{grid-template-columns:1fr 1fr;margin:0 0 10px}' +
      '.ic-sel{width:100%;box-sizing:border-box;min-height:46px;border:1.5px solid #cfd9e1;border-radius:10px;padding:8px 10px;font:inherit;font-size:13.5px;background:#fff;direction:rtl}' +
      '.ic-in{width:100%;box-sizing:border-box;border:1px solid #cfd9e1;border-radius:10px;padding:9px 12px;font:inherit;font-size:14px;direction:rtl}' +
      '.ic-qrow{display:flex;gap:8px;align-items:center;flex-wrap:wrap;width:100%;box-sizing:border-box}' +
      '.ic-note-in{flex:1 1 160px!important;width:auto!important;min-width:0;box-sizing:border-box;border:1px solid #d5dee3;border-radius:8px;padding:7px 10px;font:inherit;font-size:13px;direction:rtl}' +
      '@media(max-width:600px){.ic-note-in{flex:1 1 100%!important;min-width:0}}' +
      '.ic-hint{font-size:12.5px;color:#8a6d3b;background:#fff8e8;border:1px solid #f0e0b8;border-radius:9px;padding:7px 10px;margin-top:10px}' +
      '.ic-sum{font-size:13px;color:#3b4d5a;background:#f2f7fb;border:1px solid #dbe7f0;border-radius:9px;padding:8px 10px;margin-bottom:8px}';
    document.head.appendChild(st);
  }

  function paint() {
    style();
    var t = typeById(S.type);
    function btnInner(ar, en) {
      if (!en) return esc(ar);
      return esc(ar) + ' <span class="ic-en">\u2014 ' + esc(String(en).replace(/-/g, '\u2011')) + '</span>';
    }
    function btnInnerWrap(ar, en) {
      if (!en) return esc(ar);
      return esc(ar) + '<span class="ic-enb">\u2014 ' + esc(String(en).replace(/-/g, '\u2011')) + '</span>';
    }
    var h = '';
    h += '<div class="ic-card"><h3>الحادثة</h3>';
    h += '<p class="ic-sub">تكتب هنا مرة واحدة. نفس التفاصيل والنوع والإجابات بيستخدموها كل الموديلات (عظمة السمكة، لماذا-لماذا، شجرة الأعطال، ربطة العنق).</p>';
    h += '<div class="ic-row2"><div><span class="ic-lbl" style="margin-top:0">عنوان الحادثة</span>' +
      '<input class="ic-in" id="ic-title" placeholder="مثال: حرق ذراع من خط بخار أثناء فك وصلة" value="' + esc(S.title) + '"></div>' +
      '<div><span class="ic-lbl" style="margin-top:0">تاريخ الحادثة</span>' +
      '<input class="ic-in" id="ic-date" type="date" value="' + esc(S.date) + '"></div></div>';
    h += '<span class="ic-lbl">تفاصيل الحادثة</span>';
    h += '<textarea class="ic-ta" id="ic-details" placeholder="اكتب الحادثة بالتفصيل: إيه اللي حصل، إمتى وفين، مين كان موجود، وإيه اللي كان شغال قبلها وإيه اللي اتغير.">' + esc(S.details) + '</textarea>';
    h += '<span class="ic-lbl">نوع الحادثة</span><div class="ic-types">';
    typesList().forEach(function (x) {
      h += '<button type="button" class="ic-tb' + (S.type === x.id ? ' on' : '') + '" data-type="' + x.id + '">' + btnInnerWrap(x.label, x.en) + '</button>';
    });
    h += '</div>';
    if (t) {
      var qa = qaOf(t.id);
      var TX = window.INCIDENT_TAXONOMY || {};
      function opts(list, cur) {
        var o = '<option value="">— غير محدد —</option>';
        (list || []).forEach(function (x) {
          o += '<option value="' + x.id + '"' + (cur === x.id ? ' selected' : '') + '>' + esc(x.ar + ' — ' + x.en) + '</option>';
        });
        return o;
      }
      function btn(attr, id, cur, label, en) {
        return '<button type="button" class="ic-tb' + (cur === id ? ' on' : '') + '" ' + attr + '="' + id + '">' + btnInner(label, en) + '</button>';
      }
      function btnList(list, attr, cur) {
        var o = '';
        (list || []).forEach(function (x) { o += btn(attr, x.id, cur, x.ar, x.en); });
        return o;
      }
      /* ١) تصنيف الحادث */
      h += '<span class="ic-lbl">تصنيف الحادث</span><div class="ic-types" data-per="4" data-per-m="2">' +
        btnList(TX.classifications, 'data-cls', S.cls) + '</div>';
      /* ٢) الحقول اللي بتظهر بالتبعية */
      if (S.cls === 'injury') {
        h += '<span class="ic-lbl">نوع الإصابة</span><div class="ic-types" data-per="2">' +
          btnList(TX.severities, 'data-sev', S.sev) + '</div>';
        if (S.sev) {
          var natList = TX.injuryTypes || [];
          if (S.sev === 'fac') {
            natList = (TX.facNature || []).map(function (id) {
              for (var k = 0; k < natList.length; k++) if (natList[k].id === id) return natList[k];
              return null;
            }).filter(Boolean);
          }
          h += '<div class="ic-row2 ic-cls">' +
            '<div><span class="ic-lbl">طبيعة الإصابة</span><select class="ic-sel" data-f="nature">' + opts(natList, S.nature) + '</select></div>' +
            '<div><span class="ic-lbl">الجزء المصاب</span><select class="ic-sel" data-f="body">' + opts(TX.bodyParts, S.body) + '</select></div>' +
            '</div>';
        }
      } else if (S.cls === 'damage_only') {
        h += '<span class="ic-lbl">نوع الضرر</span><div class="ic-types" data-per="2">' +
          btnList(TX.damageTypes, 'data-dmg', S.dmg) + '</div>';
      } else if (S.cls === 'environmental') {
        h += '<span class="ic-lbl">نوع الحادث البيئي</span><div class="ic-types" data-per="2">' +
          btnList(TX.envTypes, 'data-env', S.env) + '</div>';
      } else if (S.cls === 'near_miss') {
        h += '<div class="ic-hint">حادث وشيك: مفيش إصابة ولا ضرر، فمش هيظهر أي حقل تاني.</div>';
      }
      h += '<span class="ic-lbl">أسئلة النوع ده</span><div class="ic-qs">';
      t.qs.forEach(function (q, i) {
        var a = qa.ans[i] || '';
        h += '<div class="ic-q"><div class="ic-qt">' + esc(q) + '</div><div class="ic-qrow"><div class="ic-qa">';
        ['yes', 'no', 'unclear'].forEach(function (v) {
          h += '<button type="button" class="ic-ab' + (a === v ? ' on ' + v : '') + '" data-ans="' + v + '" data-q="' + i + '">' + ANS_LABEL[v] + '</button>';
        });
        h += '</div><input class="ic-note-in" data-note="' + i + '" placeholder="ملاحظة قصيرة (اختياري)" value="' + esc(qa.note[i] || '') + '"></div></div>';
      });
      h += '</div>';
    } else {
      h += '<div class="ic-hint">اختار نوع الحادثة الأول، وبعدها هتظهر أسئلته.</div>';
    }
    h += '<div class="ic-hint">إجابة «مش واضح» مش بتتحول لسبب في أي موديل — بتتسجل كحاجة محتاجة تسأل عنها في التحقيق.</div>';
    h += '</div>';
    host.innerHTML = h;
    packTypes(host);
  }

  /* توزيع أزرار «نوع الحادثة»: عدد ثابت في السطر حسب عرض الشاشة،
     والأزرار في السطر الواحد بعرض واحد متساوي، وآخر سطر بيتملي لآخره. */
  function packBox(box) {
    if (!box) return;
    var btns = [].slice.call(box.querySelectorAll('.ic-tb'));
    if (!btns.length) return;
    var olds = [].slice.call(box.querySelectorAll('.ic-trow'));
    if (olds.length) {
      btns.forEach(function (b) { box.appendChild(b); });
      olds.forEach(function (r) { if (r.parentNode) r.parentNode.removeChild(r); });
    }
    btns.forEach(function (b) { b.style.width = ''; b.style.flex = ''; });
    var cs = getComputedStyle(box);
    var gap = parseFloat(cs.columnGap || cs.gap || '8') || 8;
    var W = Math.round(box.clientWidth);
    if (!W) return;
    var perAttr = parseInt(box.getAttribute('data-per') || '0', 10);
    var perM = parseInt(box.getAttribute('data-per-m') || '0', 10);
    var per = perAttr > 0 ? perAttr : (W <= 600 ? 3 : (W <= 900 ? 4 : 5));
    if (perM > 0 && W <= 600) per = perM;
    var rows = [];
    for (var i = 0; i < btns.length; i += per) rows.push(btns.slice(i, i + per));
    var frag = document.createDocumentFragment();
    rows.forEach(function (r, ri) {
      var d = document.createElement('div');
      d.className = 'ic-trow';
      d.style.cssText = 'display:flex;gap:' + gap + 'px;margin:0 0 ' + (ri === rows.length - 1 ? 0 : gap) + 'px';
      r.forEach(function (b) { b.style.flex = '1 1 0'; b.style.width = 'auto'; b.style.minWidth = '0'; d.appendChild(b); });
      for (var sp = r.length; sp < per; sp++) {
        var ph = document.createElement('div');
        ph.className = 'ic-ph';
        ph.setAttribute('aria-hidden', 'true');
        ph.style.cssText = 'flex:1 1 0;min-width:0;visibility:hidden';
        d.appendChild(ph);
      }
      frag.appendChild(d);
    });
    box.innerHTML = '';
    box.appendChild(frag);
  }
  function packTypes(host) { if (host) [].slice.call(host.querySelectorAll('.ic-types')).forEach(packBox); }
  window.addEventListener('resize', function () { packTypes(document); }, { passive: true });
  var _packT = null;
  window.addEventListener('resize', function () {
    clearTimeout(_packT);
    _packT = setTimeout(function () {
      [].slice.call(document.querySelectorAll('.ic-types')).forEach(packBox);
    }, 150);
  });

  function onInput(e) {
    var t = e.target;
    if (!t || !t.classList) return;
    if (t.id === 'ic-details') { S.details = t.value; save(); fire(); return; }
    if (t.id === 'ic-title') { S.title = t.value; save(); fire(); return; }
    if (t.id === 'ic-date') { S.date = t.value; save(); fire(); return; }
    if (t.classList && t.classList.contains('ic-sel')) {
      S[t.getAttribute('data-f')] = t.value;
      save(); fire();
      return;
    }
    if (t.classList.contains('ic-note-in')) {
      var t2 = typeById(S.type);
      if (!t2) return;
      qaOf(t2.id).note[t.getAttribute('data-note')] = t.value;
      save(); fire();
    }
  }

  function onClick(e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    var ty = b.getAttribute('data-type');
    if (ty) {
      S.type = ty;
      save(); paint(); fire(); return;
    }
    var cl = b.getAttribute('data-cls');
    if (cl) {
      if (S.cls !== cl) {
        /* أي اختيارات قديمة تحت التصنيف تتشال */
        S.sev = ''; S.dmg = ''; S.env = ''; S.nature = ''; S.body = '';
      }
      S.cls = cl;
      save(); paint(); fire(); return;
    }
    var sv = b.getAttribute('data-sev');
    if (sv) {
      if (S.sev !== sv) S.nature = '';
      S.sev = sv; S.injury = sv;
      save(); paint(); fire(); return;
    }
    var dm = b.getAttribute('data-dmg');
    if (dm) { S.dmg = dm; save(); paint(); fire(); return; }
    var ev = b.getAttribute('data-env');
    if (ev) { S.env = ev; save(); paint(); fire(); return; }
    var v = b.getAttribute('data-ans');
    if (v) {
      var t = typeById(S.type);
      if (!t) return;
      var qi = b.getAttribute('data-q');
      qaOf(t.id).ans[qi] = v;
      save();
      var row = b.closest('.ic-q');
      if (row) {
        var btns = row.querySelectorAll('[data-ans]');
        for (var i = 0; i < btns.length; i++) {
          var av = btns[i].getAttribute('data-ans');
          btns[i].className = 'ic-ab' + (av === v ? ' on ' + v : '');
        }
      }
      fire();
    }
  }

  var api = {
    mount: function (el) {
      host = el;
      S = load();
      paint();
      host.addEventListener('input', onInput);
      host.addEventListener('click', onClick);
      fire();
    },
    get: function () {
      var t = typeById(S.type);
      var answers = [];
      if (t) {
        var qa = qaOf(t.id);
        t.qs.forEach(function (q, i) {
          answers.push({ q: q, a: qa.ans[i] || 'unclear', note: String(qa.note[i] || '') });
        });
      }
      var TX = window.INCIDENT_TAXONOMY || {};
      function lab(list, id) {
        for (var i = 0; list && i < list.length; i++) if (list[i].id === id) return list[i].ar + ' — ' + list[i].en;
        return '';
      }
      var meta = [];
      if (S.cls) meta.push('تصنيف الحادث: ' + (lab(TX.classifications, S.cls) || 'غير محدد'));
      if (S.cls === 'injury') {
        if (S.sev) meta.push('نوع الإصابة: ' + lab(TX.severities, S.sev));
        if (S.nature) meta.push('طبيعة الإصابة: ' + lab(TX.injuryTypes, S.nature));
        if (S.body) meta.push('الجزء المصاب: ' + lab(TX.bodyParts, S.body));
      } else if (S.cls === 'damage_only') {
        if (S.dmg) meta.push('نوع الضرر: ' + lab(TX.damageTypes, S.dmg));
        meta.push('طبيعة الإصابة: N/A | الجزء المصاب: N/A');
      } else if (S.cls === 'environmental') {
        if (S.env) meta.push('نوع الحادث البيئي: ' + lab(TX.envTypes, S.env));
        meta.push('طبيعة الإصابة: N/A | الجزء المصاب: N/A');
      } else if (S.cls === 'near_miss') {
        meta.push('طبيعة الإصابة: N/A | الجزء المصاب: N/A');
      }
      var details = S.details || '';
      if (meta.length) details += (details ? '\n\n' : '') + '[' + meta.join(' | ') + ']';
      return {
        details: details, type: S.type || '', typeLabel: t ? t.label : '', answers: answers,
        cls: S.cls || '', sev: S.sev || '', dmg: S.dmg || '', env: S.env || '', injury: S.sev || '', body: S.body || '', nature: S.nature || '',
        clsLabel: lab(TX.classifications, S.cls), injuryLabel: lab(TX.injuryTypes, S.injury),
        bodyLabel: lab(TX.bodyParts, S.body), natureLabel: lab(TX.injuryTypes, S.nature)
      };
    },
    onChange: function (fn) { listeners.push(fn); },
    getMeta: function () { return { title: S.title || '', date: S.date || '' }; },
    set: function (data) {
      var n = blank();
      if (data) {
        n.title = data.title || '';
        n.date = data.date || '';
        n.details = data.details || '';
        n.type = data.type || '';
        n.qa = (data.qa && typeof data.qa === 'object') ? data.qa : {};
        n.cls = data.cls || ''; n.injury = data.injury || ''; n.body = data.body || ''; n.nature = data.nature || '';
      }
      S = n; save(); if (host) paint(); fire();
    },
    reset: function () { S = blank(); save(); if (host) paint(); fire(); },
    types: typesList
  };

  window.INCIDENT_CASE = api;
})();
