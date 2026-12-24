/* تصدير تقرير الحادثة كملف Excel واحد — بلوك الحادثة + الأسئلة + جدول عظمة السمكة + نتيجة كل موديل
   + صورة الرسمة النهائية لكل موديل استُخدم، جوه الملف نفسه.
   بيقرا الحالة من المتصفح (نفس مفاتيح الأدوات)، وبيولّد الصور من نفس دوال الرسم عند الحاجة. */
(function () {
  'use strict';
  var KEYS = { case: 'ia.case.v1', fishbone: 'ia.fishbone.v2', whywhy: 'ia.whywhy.v1', fta: 'ia.fta.v1', bowtie: 'ia.bowtie.v1' };

  function read(k) {
    try { var raw = localStorage.getItem(k); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }
  function TX() { return window.INCIDENT_TAXONOMY || {}; }
  function label(list, id) {
    list = list || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].ar;
    return id || '';
  }
  function rcLabel(id) {
    var L = TX().rootCauses || [];
    for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i].ar;
    return '';
  }

  /* ---------- الصور: نحوّل SVG لأداة معيّنة لـ PNG ---------- */
  function svgToPng(svgEl) {
    return new Promise(function (resolve) {
      if (!svgEl) return resolve(null);
      try {
        var vb = (svgEl.getAttribute('viewBox') || '0 0 900 600').split(/\s+/);
        var w = +vb[2] || 900, h = +vb[3] || 600;
        var src = new XMLSerializer().serializeToString(svgEl);
        var blob = new Blob(['<?xml version="1.0" encoding="UTF-8"?>' + src], { type: 'image/svg+xml;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var img = new Image();
        img.onload = function () {
          var scale = 2, cv = document.createElement('canvas');
          cv.width = w * scale; cv.height = h * scale;
          var ctx = cv.getContext('2d');
          ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, cv.width, cv.height);
          ctx.drawImage(img, 0, 0, cv.width, cv.height);
          URL.revokeObjectURL(url);
          cv.toBlob(function (b) {
            var fr = new FileReader();
            fr.onload = function () {
              var u8 = new Uint8Array(fr.result);
              resolve({ data: u8, w: w, h: h });
            };
            fr.readAsArrayBuffer(b);
          }, 'image/png');
        };
        img.onerror = function () { URL.revokeObjectURL(url); resolve(null); };
        img.src = url;
      } catch (e) { resolve(null); }
    });
  }

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function withTool(name, fn) {
    var slot = document.getElementById('tool-slot');
    if (!slot) return Promise.resolve(null);
    var route = '#/' + name;
    var onIt = (location.hash || '').indexOf(route) >= 0;
    var step = onIt ? Promise.resolve(true) : (function () {
      location.hash = route;
      return wait(700).then(function () { return true; });
    })();
    return step.then(function () {
      var el = document.getElementById('tool-slot');
      var svg = el ? el.querySelector('svg') : null;
      if (!svg) return wait(500).then(function () {
        var e2 = document.getElementById('tool-slot');
        return fn(e2 ? e2.querySelector('svg') : null);
      });
      return fn(svg);
    });
  }

  /* ---------- بناء الأوراق ---------- */
  function buildSheets(imgs) {
    var c = read(KEYS.case) || {};
    var fb = read(KEYS.fishbone) || {};
    var ww = read(KEYS.whywhy) || {};
    var fta = read(KEYS.fta) || {};
    var bt = read(KEYS.bowtie) || {};
    var H = function (t) { return { t: t, b: true }; };
    var sheets = [];

    /* 1) الحادثة */
    var typeLabel = '';
    (TX().incidentTypes || []).forEach(function (x) { if (x.id === c.type) typeLabel = x.ar; });
    var TXX = TX();
    var isInj = c.cls === 'injury';
    var clsKnown = false;
    (TXX.classifications || []).forEach(function (x) { if (x.id === c.cls) clsKnown = true; });
    var clsLbl = c.cls ? (clsKnown ? label(TXX.classifications, c.cls) : 'غير محدد') : '';
    var sevLbl = isInj ? label(TXX.severities, c.sev || c.injury) : 'N/A';
    var natLbl = isInj ? label(TXX.injuryTypes, c.nature) : 'N/A';
    var bodyLbl = isInj ? label(TXX.bodyParts, c.body) : 'N/A';
    var rows = [
      [H('تقرير حادثة — تحليل كامل')],
      [],
      [H('العنوان'), c.title || ''],
      [H('التاريخ'), c.date || ''],
      [H('نوع الحادثة'), typeLabel],
      [H('تصنيف الحادث'), clsLbl],
      [H('نوع الإصابة'), sevLbl],
      [H('العضو المصاب'), bodyLbl],
      [H('طبيعة الإصابة'), natLbl]
    ];
    if (c.cls === 'damage_only') rows.push([H('نوع الضرر'), label(TXX.damageTypes, c.dmg)]);
    if (c.cls === 'environmental') rows.push([H('نوع الحادث البيئي'), label(TXX.envTypes, c.env)]);
    rows.push([], [H('تفاصيل الحادثة')], [c.details || '']);
    sheets.push({ name: 'الحادثة', cols: [24, 90], rows: rows });

    /* 2) أسئلة النوع */
    var t = null;
    (TX().incidentTypes || []).forEach(function (x) { if (x.id === c.type) t = x; });
    var qrows = [[H('السؤال'), H('الإجابة'), H('ملاحظة')]];
    var ansMap = {};
    var qa = (c.qa && c.qa[c.type]) || { ans: {}, note: {} };
    var LAB = { yes: 'نعم', no: 'لا', unclear: 'مش واضح' };
    var TYPESQ = null;
    try { TYPESQ = (window.INCIDENT_CASE && INCIDENT_CASE.types && INCIDENT_CASE.types()) || null; } catch (e) {}
    if (TYPESQ) {
      for (var i = 0; i < TYPESQ.length; i++) if (TYPESQ[i].id === c.type) t = TYPESQ[i];
    }
    ((t && t.qs) || []).forEach(function (q, i) {
      var a = (qa.ans && qa.ans[i]) || '';
      qrows.push([q, LAB[a] || 'مش متجاوب', (qa.note && qa.note[i]) || '']);
    });
    if (qrows.length > 1) sheets.push({ name: 'أسئلة نوع الحادثة', cols: [80, 14, 40], rows: qrows });

    /* 3) جدول عظمة السمكة: السؤال + الإجابة + السبب + السبب الجذري */
    var CATS = [['equipment', 'المعدات'], ['process', 'الإجراءات'], ['people', 'الأفراد'], ['material', 'المواد'], ['environment', 'البيئة'], ['management', 'الإدارة']];
    var fbRows = [[H('التصنيف'), H('السؤال'), H('الإجابة'), H('السبب المولَّد'), H('السبب الجذري')]];
    var QB = (window.FISHBONE && FISHBONE.questions) ? FISHBONE.questions() : null;
    var checks = fb.checks || {};
    if (QB) {
      QB.forEach(function (q) {
        var key = (c.type || 'none') + '|' + q.id;
        var a = checks[key] || '';
        if (!a) return;
        fbRows.push([
          (CATS.filter(function (x) { return x[0] === q.cat; })[0] || [, q.cat])[1],
          q.t, LAB[a] || a, a === 'no' ? q.c : '', a === 'no' ? rcLabel(q.rc) : ''
        ]);
      });
    }
    var causeRows = [[H('التصنيف'), H('السبب'), H('السبب الجذري')]];
    CATS.forEach(function (c2) {
      ((fb.cats || {})[c2[0]] || []).forEach(function (t2) {
        if (String(t2 || '').trim()) causeRows.push([c2[1], t2, '']);
      });
      ((fb.extra || {})[c2[0]] || []).forEach(function (t2) {
        if (String(t2 || '').trim()) causeRows.push([c2[1], t2, '']);
      });
    });
    if (fbRows.length > 1 || causeRows.length > 1) {
      var rowsFb = [[H('المشكلة (Effect)'), fb.effect || '']];
      rowsFb.push([]);
      rowsFb = rowsFb.concat(fbRows);
      if (causeRows.length > 1) {
        rowsFb.push([]);
        rowsFb.push([H('أسباب عظمة السمكة كما ظهرت في الرسمة')]);
        rowsFb = rowsFb.concat(causeRows);
      }
      sheets.push({ name: 'عظمة السمكة', cols: [16, 70, 12, 50, 40], rows: rowsFb });
    }

    /* 4) لماذا-لماذا */
    if (ww.steps && ww.steps.length) {
      var wrows = [[H('المشكلة'), ww.whatText || ''], [], [H('الخطوة'), H('النص'), H('التقييم'), H('السبب الجذري؟')]];
      ww.steps.forEach(function (st, i) {
        wrows.push(['WHY ' + (i + 1), st.text || '', st.reason || '', st.root ? 'نعم' : '']);
      });
      if (ww.actions && ww.actions.length) {
        wrows.push([], [H('الإجراء'), H('المسؤول'), H('التاريخ'), H('RPN')]);
        ww.actions.forEach(function (a) { wrows.push([a.text, a.owner, a.date, a.rpn || '']); });
      }
      sheets.push({ name: 'لماذا-لماذا', cols: [14, 70, 40, 14], rows: wrows });
    }

    /* 5) شجرة الأعطال */
    if (String(fta.top || '').trim() || (fta.branches || []).some(function (b) { return String(b.mid || '').trim(); })) {
      var frows = [[H('الحدث الأعلى'), fta.top || '', H('البوابة'), fta.gate === 'and' ? 'AND' : 'OR'], [], [H('الفرع'), H('الحدث الوسيط'), H('البوابة'), H('الأحداث الأساسية')]];
      (fta.branches || []).forEach(function (b, i) {
        var bs = (b.basics || []).filter(function (x) { return String(x || '').trim(); });
        if (!String(b.mid || '').trim() && !bs.length) return;
        frows.push(['الفرع ' + (i + 1), b.mid || '', b.gate === 'and' ? 'AND' : 'OR', bs.join(' | ')]);
      });
      sheets.push({ name: 'شجرة الأعطال', cols: [14, 50, 12, 70], rows: frows });
    }

    /* 6) ربطة العنق */
    if (String(bt.top || '').trim() || (bt.threats || []).some(function (x) { return String(x.t || '').trim(); })) {
      var brows = [[H('الحدث الأعلى'), bt.top || ''], [], [H('النوع'), H('العنصر'), H('الحاجز 1'), H('الحاجز 2')]];
      (bt.threats || []).forEach(function (x, i) {
        if (String(x.t || '').trim()) brows.push(['تهديد ' + (i + 1), x.t, (x.bars || [])[0] || '', (x.bars || [])[1] || '']);
      });
      (bt.cons || []).forEach(function (x, i) {
        if (String(x.c || '').trim()) brows.push(['عاقبة ' + (i + 1), x.c, (x.bars || [])[0] || '', (x.bars || [])[1] || '']);
      });
      (bt.esc || []).forEach(function (e, i) {
        if (String(e || '').trim()) brows.push(['عامل تصعيد ' + (i + 1), e, '', '']);
      });
      sheets.push({ name: 'ربطة العنق', cols: [18, 60, 30, 30], rows: brows });
    }

    /* 7) أوراق الصور */
    ['fishbone', 'whywhy', 'fta', 'bowtie'].forEach(function (k) {
      if (imgs[k]) {
        var nm = { fishbone: 'رسمة عظمة السمكة', whywhy: 'سلسلة لماذا-لماذا', fta: 'رسمة شجرة الأعطال', bowtie: 'رسمة ربطة العنق' }[k];
        sheets.push({ name: nm, cols: [4], rows: [], image: imgs[k] });
      }
    });
    return sheets;
  }

  function exportNow(btn) {
    if (!window.XLSXLITE) { alert('أداة التصدير مش محمّلة.'); return; }
    if (btn) { btn.disabled = true; btn.textContent = 'بيجهّز الملف…'; }
    var imgs = {};
    var chain = Promise.resolve();
    var c = read(KEYS.case) || {};
    var has = {
      fishbone: !!read(KEYS.fishbone),
      whywhy: !!(read(KEYS.whywhy) || {}).steps,
      fta: !!read(KEYS.fta),
      bowtie: !!read(KEYS.bowtie)
    };
    ['fishbone', 'whywhy', 'fta', 'bowtie'].forEach(function (k) {
      if (!has[k]) return;
      chain = chain.then(function () {
        return withTool(k, function (svg) { return svgToPng(svg); }).then(function (png) { if (png) imgs[k] = png; });
      });
    });
    chain.then(function () {
      var sheets = buildSheets(imgs);
      var bytes = XLSXLITE.build(sheets);
      var name = 'حادثة-' + (c.title ? String(c.title).slice(0, 40).replace(/[\\/:*?"<>|]/g, '') : 'بدون-عنوان') + '.xlsx';
      var blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
      if (btn) { btn.disabled = false; btn.textContent = 'تصدير تقرير Excel'; }
    }).catch(function () {
      if (btn) { btn.disabled = false; btn.textContent = 'تصدير تقرير Excel'; }
      alert('التصدير ما تمّش. جرّب تاني.');
    });
  }

  window.INCIDENT_EXPORT = { run: exportNow, buildSheets: buildSheets, svgToPng: svgToPng };

  /* الزرار: بيتحط في بلوك الحادثة تحت */
  function place() {
    var slot = document.getElementById('case-slot');
    if (!slot || document.getElementById('ie-btn')) return;
    var card = slot.querySelector('.ic-card');
    if (!card) return;
    var bar = document.createElement('div');
    bar.style.cssText = 'margin-top:10px;display:flex;gap:8px;flex-wrap:wrap';
    var b = document.createElement('button');
    b.id = 'ie-btn';
    b.type = 'button';
    b.textContent = 'تصدير تقرير Excel';
    b.style.cssText = 'border:1px solid #b3141c;background:#fff;color:#b3141c;border-radius:10px;padding:8px 14px;font:inherit;font-size:13.5px;font-weight:600;cursor:pointer';
    b.onclick = function () { exportNow(b); };
    bar.appendChild(b);
    card.appendChild(bar);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', place);
  else place();
  new MutationObserver(place).observe(document.body, { childList: true, subtree: true });
})();
