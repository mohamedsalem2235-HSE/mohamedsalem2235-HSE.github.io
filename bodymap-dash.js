/* خريطة الإصابات — كل عضو من قايمة التصنيف الرسمية لوحده، والتلوين بعدد الإصابات.
   المصدر: شيت incidents (classification = Injury) من نفس الشيت اللي الداشبورد بيقراه.
   فيه فلتر سنين: تختار سنة فتظهر إصاباتها هي بس والشكل يتلوّن على أساسها. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var SHEET = 'https://docs.google.com/spreadsheets/d/1lCiSnVBOOq08eFv3wnD0mHPfey7vR47IP7iorDI5igw/gviz/tq?tqx=out:csv&sheet=incidents';

  // كل فئة -> مناطقها في شكل body-muscles (مفيش منطقة في فئتين)
  var MUSCLES = {
    head: ['head', 'head-back'],
    face: ['face'],
    neck: ['neck-left', 'neck-right'],
    shoulder: ['shoulder-front-left', 'shoulder-front-right'],
    arm: ['biceps-left', 'biceps-right'],
    hand: ['hand-left', 'hand-right'],
    trunk: ['abs-upper-left', 'abs-upper-right'],
    back: ['spine'],
    pelvis: ['gluteus-maximus-left', 'gluteus-maximus-right'],
    leg: ['quads-left', 'quads-right'],
    knee: ['knee-left', 'knee-right'],
    foot: ['foot-left', 'foot-right']
  };
  var OVERLAYS = { eye: 1, nose: 1, wrist: 1, ankle: 1, toe: 1 };

  var FALLBACK_PARTS = [
    { id: 'ankle', ar: 'الكاحل', en: 'Ankle' }, { id: 'arm', ar: 'الذراع', en: 'Arm' },
    { id: 'back', ar: 'الظهر', en: 'Back' }, { id: 'body_systems', ar: 'اجهزة الجسم', en: 'Body systems' },
    { id: 'eye', ar: 'العين', en: 'Eye' }, { id: 'face', ar: 'الوجه', en: 'Face' },
    { id: 'foot', ar: 'القدم', en: 'Foot' }, { id: 'hand', ar: 'اليد', en: 'Hand' },
    { id: 'head', ar: 'الرأس', en: 'Head' }, { id: 'knee', ar: 'الركبة', en: 'Knee' },
    { id: 'leg', ar: 'الساق', en: 'Leg' }, { id: 'multiple', ar: 'اماكن متعددة', en: 'Multiple' },
    { id: 'neck', ar: 'الرقبة', en: 'Neck' }, { id: 'nose', ar: 'الأنف', en: 'Nose' },
    { id: 'pelvis', ar: 'الحوض', en: 'Pelvis' }, { id: 'shoulder', ar: 'الكتف', en: 'Shoulder' },
    { id: 'toe', ar: 'اصابع,اظافر القدم', en: 'Toe, toenail' }, { id: 'trunk', ar: 'الجذع', en: 'Trunk' },
    { id: 'wrist', ar: 'الرسغ', en: 'Wrist' }
  ];

  // أرقام محفوظة كاحتياطي لو الشيت مفتحش (نفس بيانات ٢٩ ديسمبر)
  var SNAPSHOT = [['Hand', 9], ['Foot', 4], ['Arm', 3], ['Face', 2], ['Leg', 2], ['Eye', 2], ['Back', 1], ['Head', 1], ['Multiple', 1], ['Body systems', 1], ['', 3]];

  var CSS = ''
    + '.bmd{direction:rtl;display:flex;flex-direction:column;height:100%;min-height:0;gap:4px;--bm-off:#D9E4ED}'
    + 'html[data-theme=dark] .bmd{--bm-off:#35506b}'
    + '.bmd .bmd-hd{display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:800;color:var(--g,#0f2a47);flex:0 0 auto;min-width:0}'
    + '.bmd .bmd-hd .dot{width:7px;height:7px;border-radius:50%;background:var(--g3,#1d4e79);flex:none}'
    + '.bmd .bmd-hd .nm{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.bmd .bmd-ctl{display:flex;align-items:center;gap:4px;flex:none;margin-inline-start:auto}'
    + '.bmd .bmd-ctl select{border:1px solid var(--line,#dfe6ec);background:var(--white,#fff);color:var(--g,#0f2a47);font:inherit;font-size:10px;font-weight:800;padding:2px 4px;border-radius:7px;cursor:pointer;line-height:1.5;max-width:96px}'
    + '.bmd .bmd-seg{display:flex;gap:3px}'
    + '.bmd .bmd-seg button{border:1px solid var(--line,#dfe6ec);background:var(--mint,#f6f8fa);color:var(--g,#0f2a47);font:inherit;font-size:10px;font-weight:700;padding:2px 8px;border-radius:7px;cursor:pointer;line-height:1.5}'
    + '.bmd .bmd-seg button.on{background:var(--g,#0f2a47);border-color:var(--g,#0f2a47);color:#fff}'
    + '.bmd .bmd-body{flex:1 1 auto;min-height:0;display:flex;gap:8px;align-items:stretch}'
    + '.bmd .bmd-stage{flex:1 1 auto;min-width:0;display:flex;justify-content:center;align-items:stretch;gap:2px;overflow:hidden}'
    + '.bmd .bmd-fig{flex:1 1 0;min-width:0;min-height:0;display:flex;flex-direction:column;align-items:center}'
    + '.bmd .bmd-fig svg{flex:1 1 auto;min-height:0;width:100%;height:100%;display:block;direction:ltr}'
    + '.bmd .bmd-figlb{flex:0 0 auto;font-size:9px;font-weight:800;color:var(--mut,#3d4f5e);line-height:1.1;margin-top:-3px}'
    + '.bmd .bmd-nums{flex:0 1 auto;width:auto;max-width:44%;min-width:92px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-content:center;gap:4px;overflow:auto;padding-inline-start:2px}'
    + '.bmd .bmd-tot{grid-column:1/-1;display:flex;align-items:baseline;gap:4px;font-size:9.5px;font-weight:700;color:var(--mut,#3d4f5e);line-height:1.1;margin-bottom:1px}'
    + '.bmd .bmd-tot b{font-size:19px;color:var(--g,#0f2a47);font-weight:900}'
    + '.bmd .bmd-pill{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--line,#dfe6ec);background:var(--white,#fff);color:var(--ink,#0b1622);border-radius:7px;padding:1px 6px;font:inherit;font-size:10px;font-weight:600;cursor:pointer;line-height:1.6;white-space:nowrap;min-width:0;justify-content:flex-start}'
    + '.bmd .bmd-pill i{width:8px;height:8px;border-radius:2px;border:1px solid #0001;flex:none}'
    + '.bmd .bmd-pill b{color:var(--g,#0f2a47);font-weight:800;margin-inline-start:auto}'
    + '.bmd .bmd-pill.on{border-color:var(--g,#0f2a47);box-shadow:0 0 0 1px var(--g,#0f2a47) inset}'
    + '.bmd .bmd-pill.zero{opacity:.45}'
    + '.bmd .bmd-ft{flex:0 0 auto;display:flex;align-items:center;gap:5px;font-size:9.5px;color:var(--mut,#3d4f5e);font-weight:600;line-height:1.4}'
    + '.bmd .bmd-ft b{color:var(--g,#0f2a47);font-weight:800}'
    + '.bmd .bmd-ft button{margin-inline-start:auto;border:1px solid var(--line,#dfe6ec);background:var(--white,#fff);color:var(--g,#0f2a47);font:inherit;font-size:9px;font-weight:700;padding:0 7px;border-radius:6px;cursor:pointer;line-height:1.6}'
    + '.bmd .bmd-tip{position:fixed;z-index:60;background:#0f2a47;color:#fff;font-size:10.5px;padding:2px 7px;border-radius:6px;pointer-events:none;opacity:0;transition:opacity .1s}'
    + '.bmd .bmd-tip.on{opacity:1}'
    + '.bmd .rg{transition:fill .18s}'
    + '@media(max-width:900px){'
    + ' .bmd .bmd-hd{font-size:11px}'
    + ' .bmd .bmd-body{flex-direction:column;gap:4px}'
    + ' .bmd .bmd-stage{flex:1 1 auto;min-height:0}'
    + ' .bmd .bmd-nums{width:auto;display:flex;flex-wrap:wrap;justify-content:center;align-content:flex-start;max-height:68px;gap:3px}'
    + ' .bmd .bmd-tot{display:none}'
    + ' .bmd .bmd-pill{font-size:9px;padding:0 5px}'
    + '}';

  function styleOnce() {
    if (document.getElementById('bm-css')) return;
    var st = document.createElement('style');
    st.id = 'bm-css'; st.textContent = CSS;
    document.head.appendChild(st);
  }

  function parts() {
    var t = window.INCIDENT_TAXONOMY;
    return (t && t.bodyParts && t.bodyParts.length) ? t.bodyParts : FALLBACK_PARTS;
  }

  function parseCSV(text) {
    var rows = [], row = [], cur = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (c !== '\r') cur += c;
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    if (!rows.length) return [];
    var head = rows[0].map(function (h) { return h.trim().toLowerCase(); });
    return rows.slice(1).filter(function (r) { return r.length > 1; }).map(function (r) {
      var o = {};
      head.forEach(function (h, i) { o[h] = r[i] === undefined ? '' : r[i]; });
      return o;
    });
  }

  function blankTally() { return { byLabel: {}, blank: 0, total: 0 }; }

  function addRow(t, lab, n) {
    if (!lab) t.blank += n; else t.byLabel[lab] = (t.byLabel[lab] || 0) + n;
    t.total += n;
  }

  // تجميع الإصابات: الإجمالي + كل سنة لوحدها
  function tallyAll(rows) {
    var byYear = {}, all = blankTally(), order = [];
    rows.forEach(function (r) {
      if ((r.classification || '').trim().toLowerCase() !== 'injury') return;
      var n = parseInt(r.count, 10); if (!n || n < 1) n = 1;
      var lab = (r.injury_type || '').trim();
      var y = (r.year || '').trim();
      if (!byYear[y]) { byYear[y] = blankTally(); order.push(y); }
      addRow(byYear[y], lab, n);
      addRow(all, lab, n);
    });
    return { byYear: byYear, all: all, years: order };
  }

  function tally(rows) { return tallyAll(rows).all; }

  function buildCounts(list, raw) {
    var counts = {}, unmatched = [], extra = 0;
    list.forEach(function (p) { counts[p.id] = 0; });
    Object.keys(raw.byLabel).forEach(function (lab) {
      var hit = list.filter(function (p) { return p.en === lab; })[0];
      if (hit) counts[hit.id] += raw.byLabel[lab];
      else { unmatched.push([lab, raw.byLabel[lab]]); extra += raw.byLabel[lab]; }
    });
    return { counts: counts, unknown: raw.blank + extra, unmatched: unmatched, total: raw.total };
  }

  var cache = window.__BM_CACHE || (window.__BM_CACHE = { rows: null, note: '' });

  function rowsFromDash() {
    var d = window.D && window.D.incidents;
    return (d && d.length) ? d : null;
  }

  function pageYear() {
    var s = document.getElementById('fy');
    var v = (s && s.value) ? String(s.value) : '';
    if (!/^\d{4}$/.test(v)) { try { if (typeof FY !== 'undefined' && FY) v = String(FY); } catch (e) { v = ''; } }
    return /^\d{4}$/.test(v) ? v : '';
  }

  function mount(host, opts) {
    styleOnce();
    if (!host || host.__bmMounted) return host && host.__bm;
    var list = parts();
    var BM = window.BodyMuscles;
    if (!BM) { host.innerHTML = '<p style="font-size:10px;color:#3d4f5e">مكتبة الشكل مش محمّلة.</p>'; return; }

    var owner = {}, FRONT = {}, BACK = {};
    list.forEach(function (p) { (MUSCLES[p.id] || []).forEach(function (m) { owner[m] = p.id; }); });
    BM.FRONT_MUSCLES.forEach(function (m) { FRONT[m.id] = 1; });
    BM.BACK_MUSCLES.forEach(function (m) { BACK[m.id] = 1; });

    host.innerHTML = ''
      + '<div class="bmd">'
      + '  <div class="bmd-hd"><i class="dot"></i><span class="nm">خريطة الإصابات</span>'
      + '    <span class="bmd-ctl"><select id="bmYear" aria-label="السنة"></select></span></div>'
      + '  <div class="bmd-body">'
      + '    <div class="bmd-stage">'
      + '      <div class="bmd-fig"><svg id="bmFigFront" xmlns="' + NS + '" role="img" aria-label="خريطة أعضاء الجسم المصابة — أمامي"></svg><span class="bmd-figlb">أمامي</span></div>'
      + '      <div class="bmd-fig"><svg id="bmFigBack" xmlns="' + NS + '" role="img" aria-label="خريطة أعضاء الجسم المصابة — خلفي"></svg><span class="bmd-figlb">خلفي</span></div>'
      + '    </div>'
      + '    <div class="bmd-nums" id="bmNums"></div>'
      + '  </div>'
      + '  <div class="bmd-ft"><span id="bmFt">…</span><button id="bmClear" style="display:none">عرض الكل</button></div>'
      + '  <div class="bmd-tip" id="bmTip"></div>'
      + '</div>';

    var $ = function (id) { return host.querySelector('#' + id); };
    var svgF = $('bmFigFront'), svgB = $('bmFigBack'), tip = $('bmTip');
    var selected = null, data = null, RAW = null, yearSel = 'all';
    var OFF = (getComputedStyle(host.querySelector('.bmd') || host).getPropertyValue('--bm-off') || '#D9E4ED').trim() || '#D9E4ED';

    var MAXC = 1;
    var STOPS = [[0x8E, 0xC9, 0xA4], [0xE4, 0xAC, 0x3A], [0xB3, 0x14, 0x1C]];
    function ramp(t) {
      t = Math.max(0, Math.min(1, t));
      var a = t < 0.5 ? STOPS[0] : STOPS[1], b = t < 0.5 ? STOPS[1] : STOPS[2];
      var k = t < 0.5 ? t / 0.5 : (t - 0.5) / 0.5;
      var c = a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); });
      return 'rgb(' + c.join(',') + ')';
    }
    function colorOf(count) {
      if (!count) return OFF;
      return ramp((Math.max(1, Math.round(Math.pow(count / MAXC, 0.75) * 10)) - 1) / 9);
    }
    function countOf(id) { return data ? (data.counts[id] || 0) : 0; }
    function hasRegion(p, v) {
      if (OVERLAYS[p.id]) return p.id === 'wrist' || p.id === 'ankle' || p.id === 'toe' || v === 'front';
      var set = v === 'front' ? FRONT : BACK;
      return (MUSCLES[p.id] || []).some(function (m) { return !!set[m]; });
    }
    function anyRegion(p) { return hasRegion(p, 'front') || hasRegion(p, 'back'); }

    function el(name, attrs) {
      var e = document.createElementNS(NS, name);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      return e;
    }
    function bb(svgEl, id) {
      var n = svgEl.querySelector('[data-muscle="' + id + '"]');
      if (!n) return null;
      var b = n.getBBox();
      return (b && b.width > 0) ? b : null;
    }
    function wire(n, pid) {
      n.setAttribute('data-part', pid);
      n.setAttribute('class', 'rg');
      n.addEventListener('click', function (ev) { ev.stopPropagation(); pick(pid); });
      n.addEventListener('mouseenter', function (ev) { showTip(ev, pid); });
      n.addEventListener('mousemove', function (ev) { moveTip(ev); });
      n.addEventListener('mouseleave', hideTip);
      return n;
    }
    function addOverlays(g, svgEl, view) {
      if (view === 'front') {
        var f = bb(svgEl, 'face');
        if (f) {
          var eyeY = f.y + f.height * 0.31, eyeR = Math.max(0.055, f.width * 0.055);
          [-1, 1].forEach(function (s) {
            g.appendChild(wire(el('ellipse', { cx: f.x + f.width * (0.5 + s * 0.155), cy: eyeY, rx: eyeR, ry: eyeR * 0.85 }), 'eye'));
          });
          var nTop = f.y + f.height * 0.42, nBot = f.y + f.height * 0.55, nW = f.width * 0.062, nX = f.x + f.width * 0.5;
          g.appendChild(wire(el('path', { d: 'M' + (nX - nW) + ' ' + nTop + ' L' + (nX + nW) + ' ' + nTop + ' L' + nX + ' ' + nBot + ' Z' }), 'nose'));
        }
      }
      ['left', 'right'].forEach(function (s) {
        var wb = bb(svgEl, view === 'front' ? 'forearm-' + s : 'forearm-extensors-' + s);
        if (!wb) return;
        var h = Math.max(0.42, wb.height * 0.13);
        g.appendChild(wire(el('rect', { x: wb.x + wb.width * 0.26, y: wb.y + wb.height * 0.87, width: wb.width * 0.48, height: h, rx: Math.min(0.22, h / 2) }), 'wrist'));
      });
      ['left', 'right'].forEach(function (s) {
        var fb = bb(svgEl, view === 'front' ? 'foot-' + s : 'foot-back-' + s);
        if (!fb) return;
        var h = Math.max(0.4, fb.height * 0.24);
        g.appendChild(wire(el('rect', { x: fb.x + fb.width * 0.18, y: fb.y - h * 0.45, width: fb.width * 0.64, height: h, rx: Math.min(0.22, h / 2) }), 'ankle'));
        var tw = fb.width * 0.32;
        g.appendChild(wire(el('rect', { x: fb.x + fb.width * 0.34, y: fb.y + fb.height * 0.62, width: tw, height: fb.height * 0.42, rx: Math.min(0.22, tw / 2) }), 'toe'));
      });
    }
    function drawFig(svgEl, view) {
      while (svgEl.firstChild) svgEl.removeChild(svgEl.firstChild);
      svgEl.setAttribute('viewBox', view === 'front' ? '0 0 35 93' : '37 0 35 93');
      svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      (view === 'front' ? BM.FRONT_MUSCLES : BM.BACK_MUSCLES).forEach(function (m) {
        var p = el('path', { d: m.path, 'data-muscle': m.id });
        var pid = owner[m.id] || '';
        p.setAttribute('data-part', pid);
        p.setAttribute('class', 'rg');
        p.addEventListener('click', function (ev) { ev.stopPropagation(); pick(pid); });
        p.addEventListener('mouseenter', function (ev) { showTip(ev, pid); });
        p.addEventListener('mousemove', function (ev) { moveTip(ev); });
        p.addEventListener('mouseleave', hideTip);
        svgEl.appendChild(p);
      });
      addOverlays(svgEl.appendChild(el('g', {})), svgEl, view);
    }
    function render() { drawFig(svgF, 'front'); drawFig(svgB, 'back'); paint(); }
    function paint() {
      [svgF, svgB].forEach(function (svgEl) {
        var nodes = svgEl.querySelectorAll('.rg');
        for (var i = 0; i < nodes.length; i++) {
          var n = nodes[i], pid = n.getAttribute('data-part');
          var show = selected === null ? countOf(pid) > 0 : pid === selected;
          var col = show ? colorOf(countOf(pid)) : OFF;
          n.setAttribute('fill', col);
          n.setAttribute('stroke', pid === selected ? '#0f2a47' : col);
          n.setAttribute('stroke-width', pid === selected ? '1.1' : '0.4');
          n.setAttribute('stroke-linejoin', 'round');
          n.style.vectorEffect = 'non-scaling-stroke';
          n.style.cursor = 'pointer';
        }
      });
    }
    function showTip(ev, pid) {
      var p = list.filter(function (x) { return x.id === pid; })[0];
      if (!p) return;
      tip.textContent = p.ar + ' — ' + countOf(p.id);
      tip.classList.add('on'); moveTip(ev);
    }
    function moveTip(ev) {
      tip.style.left = Math.min(window.innerWidth - 110, ev.clientX + 12) + 'px';
      tip.style.top = (ev.clientY - 26) + 'px';
    }
    function hideTip() { tip.classList.remove('on'); }

    function pick(id) {
      selected = (selected === id) ? null : id;
      paint(); foot(); nums();
    }
    function scopeTxt() { return yearSel === 'all' ? 'كل السنين' : 'سنة ' + yearSel; }
    function foot() {
      var ft = $('bmFt'), clr = $('bmClear');
      if (selected === null) {
        var aff = list.filter(function (p) { return countOf(p.id) > 0; }).length;
        ft.innerHTML = data ? ('<b>' + data.total + '</b> إصابة · <b>' + aff + '</b> عضو متأثر · ' + scopeTxt()) : '…';
        clr.style.display = 'none';
      } else if (selected === '__unknown') {
        ft.innerHTML = '<b>غير محدد</b> · ' + (data ? data.unknown : 0) + ' إصابة · ' + scopeTxt();
        clr.style.display = 'inline-block';
      } else {
        var p = list.filter(function (x) { return x.id === selected; })[0];
        if (!p) return;
        ft.innerHTML = '<b>' + p.ar + '</b> · ' + countOf(p.id) + ' إصابة · ' + scopeTxt();
        clr.style.display = 'inline-block';
      }
    }
    function nums() {
      var box = $('bmNums');
      box.innerHTML = '';
      if (data) {
        var tot = document.createElement('div');
        tot.className = 'bmd-tot';
        tot.innerHTML = '<b>' + data.total + '</b><span>إصابة · ' + scopeTxt() + '</span>';
        box.appendChild(tot);
      }
      list.slice().sort(function (a, b) { return countOf(b.id) - countOf(a.id); })
        .filter(function (p) { return countOf(p.id) > 0; })
        .forEach(function (p) {
          var c = countOf(p.id);
          var b = document.createElement('button');
          b.className = 'bmd-pill' + (selected === p.id ? ' on' : '');
          b.innerHTML = '<i style="background:' + colorOf(c) + '"></i>' + p.ar + '<b>' + c + '</b>';
          b.addEventListener('click', function () { pick(p.id); });
          box.appendChild(b);
        });
      if (data) {
        var u = document.createElement('button');
        u.className = 'bmd-pill' + (selected === '__unknown' ? ' on' : '') + (data.unknown ? '' : ' zero');
        u.innerHTML = '<i style="background:' + OFF + ';border-color:#c9d4dd"></i>غير محدد<b>' + data.unknown + '</b>';
        u.title = 'إصابات من غير عضو مسجّل في الشيت';
        u.addEventListener('click', function () { pick('__unknown'); });
        box.appendChild(u);
      }
    }
    function seg() {}

    // ---------- فلتر السنين ----------
    function yearList() {
      var ys = (RAW && RAW.years ? RAW.years : []).filter(function (y) { return /^\d{4}$/.test(y); });
      var py = pageYear();
      if (py && +py >= 2009 && ys.indexOf(py) < 0) ys.push(py);
      return ys.sort(function (a, b) { return b - a; });
    }
    function buildYearSel() {
      var sel = $('bmYear'); if (!sel) return;
      var ys = yearList();
      sel.innerHTML = '<option value="all">كل السنين</option>' + ys.map(function (y) {
        return '<option value="' + y + '">سنة ' + y + '</option>';
      }).join('');
      sel.value = yearSel;
    }
    function emptyTally() { return { byLabel: {}, blank: 0, total: 0 }; }
    function useYear(y) {
      yearSel = y;
      var raw;
      if (y === 'all') raw = (RAW && RAW.all) ? RAW.all : emptyTally();
      else raw = (RAW && RAW.byYear[y]) ? RAW.byYear[y] : emptyTally();
      data = buildCounts(list, raw);
      MAXC = Math.max(1, Math.max.apply(null, list.map(function (p) { return data.counts[p.id] || 0; })));
      var sel = $('bmYear'); if (sel) sel.value = y;
      paint(); foot(); nums(); seg();
    }
    function defaultYear() {
      if (!RAW || !RAW.fromSheet) return 'all';
      var py = pageYear();
      if (py && +py >= 2009) return py;
      return 'all';
    }

    $('bmClear').addEventListener('click', function () { selected = null; paint(); foot(); nums(); });
    $('bmYear').addEventListener('change', function (e) { selected = null; useYear(e.target.value); });

    render(); foot(); nums(); seg();

    function apply(tallied, fromSheet) {
      RAW = tallied;
      RAW.fromSheet = !!fromSheet;
      yearSel = defaultYear();
      buildYearSel();
      useYear(yearSel);
      deepSelect();
    }
    function deepSelect() {
      var q = (location.hash.split('?')[1] || '');
      var m = q.match(/(?:^|&)p=([a-z_]+)/);
      if (!m) return;
      if (m[1] === 'unknown') { selected = '__unknown'; paint(); foot(); nums(); return; }
      if (list.some(function (p) { return p.id === m[1]; })) pick(m[1]);
    }

    var rows = rowsFromDash() || cache.rows;
    if (rows) { apply(tallyAll(rows), true); }
    else {
      fetch(SHEET + '&t=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.text(); })
        .then(function (txt) {
          var rr = parseCSV(txt);
          if (!rr.length) throw new Error('empty');
          cache.rows = rr;
          apply(tallyAll(rr), true);
        })
        .catch(function () {
          var byLabel = {};
          SNAPSHOT.forEach(function (x) { if (x[0]) byLabel[x[0]] = (byLabel[x[0]] || 0) + x[1]; });
          var blank = SNAPSHOT.filter(function (x) { return !x[0]; }).reduce(function (a, x) { return a + x[1]; }, 0);
          apply({ byYear: {}, all: { byLabel: byLabel, blank: blank, total: SNAPSHOT.reduce(function (a, x) { return a + x[1]; }, 0) }, years: [] }, false);
        });
    }

    host.__bmMounted = true;
    host.__bm = {
      refresh: function () { render(); paint(); foot(); nums(); seg(); },
      setYear: function (y) { selected = null; buildYearSel(); useYear(String(y)); }
    };
    return host.__bm;
  }

  window.BODYMAP_DASH = { mount: mount };
})();
