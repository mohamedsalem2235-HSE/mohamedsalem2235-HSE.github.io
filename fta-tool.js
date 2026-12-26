/* أداة شجرة الأعطال (FTA) — إدخال الحدث الأعلى والفروع والأحداث الأساسية، والرسمة SVG حية بتتولد من البيانات.
   - الحدث الأعلى فوق، وبوابته (OR / AND) تحته، وتحتها ٣ فروع وسطى، وكل فرع ليه بوابته وأحداثه الأساسية.
   - أي خانة فاضية مش بتترسم، والفرع اللي مفيهوش ولا حدث أساسي بيتشال من الرسمة.
   - كارت «التحليل بالـAI» فوق: بيقرا بلوك «الحادثة» ويملا الشجرة كمسودة للمراجعة.
   - تصدير صورة PNG بخلفية بيضا + CSV + طباعة. الحالة في المتصفح. */
(function () {
  var KEY = 'ia.fta.v1';
  var W = 1060, H = 780;
  var NB = 3;          /* ٣ فروع */

  var COL = {
    top: '#ED7D31', topInk: '#000000',
    mid: '#5B9BD5', midInk: '#FFFFFF',
    basic: '#BDD7EE', basicInk: '#0B1622',
    gate: '#FFFFFF', gateEdge: '#44546A', line: '#44546A', mut: '#5B7285'
  };
  var FONT = "Calibri, 'Segoe UI', Tahoma, Arial, sans-serif";

  var S = null, host = null;

  function blank() {
    return {
      top: '', gate: 'or',
      branches: [
        { mid: '', gate: 'or', basics: ['', '', ''] },
        { mid: '', gate: 'or', basics: ['', '', ''] },
        { mid: '', gate: 'or', basics: ['', '', ''] }
      ]
    };
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && Array.isArray(o.branches)) {
          var n = blank();
          n.top = String(o.top || '');
          n.gate = o.gate === 'and' ? 'and' : 'or';
          o.branches.slice(0, NB).forEach(function (b, i) {
            n.branches[i].mid = String((b && b.mid) || '');
            n.branches[i].gate = b && b.gate === 'and' ? 'and' : 'or';
            var bs = (b && b.basics) || [];
            for (var k = 0; k < 3; k++) n.branches[i].basics[k] = String(bs[k] || '');
          });
          return n;
        }
      }
    } catch (e) {}
    return blank();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function wrap(txt, per, maxLines) {
    var t = String(txt || '').replace(/\s+/g, ' ').trim();
    if (!t) return [];
    var words = t.split(' '), lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var cand = cur ? cur + ' ' + words[i] : words[i];
      if (cand.length <= per || !cur) cur = cand;
      else { lines.push(cur); cur = words[i]; }
    }
    if (cur) lines.push(cur);
    var ml = maxLines || 3;
    if (lines.length > ml) { lines = lines.slice(0, ml); lines[ml - 1] = lines[ml - 1].slice(0, per - 1) + '…'; }
    return lines;
  }
  function svgLines(lines, cx, cy, size, weight, fill) {
    var out = '', lh = size * 1.32, start = cy - (lines.length - 1) * lh / 2 + size * 0.34;
    for (var i = 0; i < lines.length; i++) {
      out += '<text x="' + cx + '" y="' + (start + i * lh) + '" font-family="' + FONT + '" font-size="' + size +
        '" font-weight="' + weight + '" fill="' + fill + '" text-anchor="middle" direction="rtl" style="direction:rtl">' +
        esc(lines[i]) + '</text>';
    }
    return out;
  }
  function gateShape(cx, y, type) {
    var w = 54, h = 42, r = w / 2;
    var d = type === 'and'
      ? 'M' + (cx - r) + ',' + y + ' L' + (cx + r) + ',' + y + ' L' + (cx + r) + ',' + (y + h - r) +
        ' A' + r + ',' + r + ' 0 0 1 ' + (cx - r) + ',' + (y + h - r) + ' Z'
      : 'M' + (cx - r) + ',' + (y + 6) + ' Q' + cx + ',' + (y + 22) + ' ' + (cx + r) + ',' + (y + 6) +
        ' L' + (cx + r) + ',' + (y + h - r) + ' A' + r + ',' + r + ' 0 0 1 ' + (cx - r) + ',' + (y + h - r) + ' Z';
    var out = '<path d="' + d + '" fill="' + COL.gate + '" stroke="' + COL.gateEdge + '" stroke-width="1.8"/>';
    out += '<text x="' + cx + '" y="' + (y + h - 8) + '" font-family="' + FONT + '" font-size="10.5" font-weight="bold" fill="' + COL.gateEdge +
      '" text-anchor="middle">' + (type === 'and' ? 'AND' : 'OR') + '</text>';
    return out;
  }
  function box(cx, cy, w, h, fill, ink, txt, per, size) {
    var lines = wrap(txt, per, 3);
    var out = '<rect x="' + (cx - w / 2) + '" y="' + (cy - h / 2) + '" width="' + w + '" height="' + h +
      '" rx="8" ry="8" fill="' + fill + '" stroke="#FFFFFF" stroke-width="1.6"/>';
    out += svgLines(lines, cx, cy, size || 11.5, 'normal', ink);
    return out;
  }
  function wire(x1, y1, x2, y2) {
    var my = y1 + (y2 - y1) / 2;
    return '<path d="M' + x1 + ',' + y1 + ' L' + x1 + ',' + my + ' L' + x2 + ',' + my + ' L' + x2 + ',' + y2 +
      '" fill="none" stroke="' + COL.line + '" stroke-width="1.6"/>';
  }

  function activeBranches() {
    return S.branches.filter(function (b) {
      return String(b.mid || '').trim() && b.basics.some(function (x) { return String(x || '').trim(); });
    });
  }

  var BW = 150, BH = 58;      /* مقاس مربع الحدث الأساسي */

  function layout() {
    var cx = W / 2, topY = 60, topH = 64;
    var g1y = topY + topH / 2 + 22;
    var midY = g1y + 92, midH = 62;
    var g2y = midY + midH / 2 + 20;
    var basicsTop = g2y + 78;
    var br = activeBranches();
    var cols = [190, 530, 870];
    var rows = br.map(function (b, i) {
      var basics = b.basics.map(function (x) { return String(x || '').trim(); }).filter(Boolean).slice(0, 3);
      var pos = [];
      if (basics.length === 1) pos = [{ x: cols[i], y: basicsTop + BH / 2 }];
      else if (basics.length === 2) pos = [{ x: cols[i] - 88, y: basicsTop + BH / 2 }, { x: cols[i] + 88, y: basicsTop + BH / 2 }];
      else pos = [{ x: cols[i] - 105, y: basicsTop + BH / 2 }, { x: cols[i] + 105, y: basicsTop + BH / 2 }, { x: cols[i], y: basicsTop + BH + 34 }];
      return { b: b, x: cols[i], basics: basics, pos: pos };
    });
    var bottom = basicsTop + BH;
    rows.forEach(function (r) { r.pos.forEach(function (p) { bottom = Math.max(bottom, p.y + BH / 2); }); });
    return { cx: cx, topY: topY, topH: topH, g1y: g1y, midY: midY, midH: midH, g2y: g2y, rows: rows, bottom: bottom };
  }

  function diagram() {
    var has = activeBranches().length > 0 || String(S.top || '').trim();
    var L = layout();
    var HH = has ? Math.max(L.bottom + 40, 420) : 430;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + HH + '" width="' + W + '" height="' + HH + '" font-family="' + FONT + '">';
    s += '<rect x="0" y="0" width="' + W + '" height="' + HH + '" fill="#FFFFFF"/>';

    var cx = L.cx;
    s += box(cx, L.topY, 340, L.topH, COL.top, COL.topInk, S.top || 'الحدث الأعلى (Top Event)', 30, 13);

    if (!has) {
      s += '<text x="' + cx + '" y="' + (HH - 20) + '" font-family="' + FONT + '" font-size="13" fill="' + COL.mut +
        '" text-anchor="middle" direction="rtl" style="direction:rtl">اكتب الحدث الأعلى وفروع الشجرة — الرسمة بتتولد لوحدها</text>';
      s += '</svg>';
      return s;
    }

    s += '<line x1="' + cx + '" y1="' + (L.topY + L.topH / 2) + '" x2="' + cx + '" y2="' + L.g1y + '" stroke="' + COL.line + '" stroke-width="1.6"/>';
    s += gateShape(cx, L.g1y, S.gate);

    var rows = L.rows;
    var g1Bottom = L.g1y + 42;
    var midTop = L.midY - L.midH / 2;
    if (rows.length === 1) {
      s += wire(cx, g1Bottom, rows[0].x, midTop);
    } else if (rows.length > 1) {
      var my = g1Bottom + (midTop - g1Bottom) / 2;
      s += '<path d="M' + cx + ',' + g1Bottom + ' L' + cx + ',' + my + ' L' + rows[rows.length - 1].x + ',' + my +
        ' L' + rows[0].x + ',' + my + '" fill="none" stroke="' + COL.line + '" stroke-width="1.6"/>';
      rows.forEach(function (r) {
        s += '<line x1="' + r.x + '" y1="' + my + '" x2="' + r.x + '" y2="' + midTop + '" stroke="' + COL.line + '" stroke-width="1.6"/>';
      });
    }

    rows.forEach(function (r) {
      s += box(r.x, L.midY, 250, L.midH, COL.mid, COL.midInk, r.b.mid, 24, 11.5);
      if (!r.basics.length) return;
      s += '<line x1="' + r.x + '" y1="' + (L.midY + L.midH / 2) + '" x2="' + r.x + '" y2="' + L.g2y + '" stroke="' + COL.line + '" stroke-width="1.6"/>';
      s += gateShape(r.x, L.g2y, r.b.gate);
      var gBottom = L.g2y + 42;
      var pos = r.pos;
      if (pos.length === 1) {
        s += wire(r.x, gBottom, pos[0].x, pos[0].y - BH / 2);
      } else {
        var my2 = gBottom + ((pos[0].y - BH / 2) - gBottom) / 2;
        s += '<path d="M' + r.x + ',' + gBottom + ' L' + r.x + ',' + my2 + ' L' + pos[pos.length - 1].x + ',' + my2 +
          ' L' + pos[0].x + ',' + my2 + '" fill="none" stroke="' + COL.line + '" stroke-width="1.6"/>';
        pos.forEach(function (p) {
          s += '<line x1="' + p.x + '" y1="' + my2 + '" x2="' + p.x + '" y2="' + (p.y - BH / 2) + '" stroke="' + COL.line + '" stroke-width="1.6"/>';
        });
      }
      r.basics.forEach(function (t, k) {
        var p = pos[k];
        if (!p) return;
        s += box(p.x, p.y, BW, BH, COL.basic, COL.basicInk, t, 17, 10.5);
      });
    });

    s += '</svg>';
    return s;
  }

  /* ---------- بلوك الحادثة المشترك ---------- */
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
  function refreshCaseSum() {
    var el = document.getElementById('fta-sum');
    if (el) el.textContent = caseLine();
  }
  function setAi(msg, cls) {
    var el = document.getElementById('fta-ai-st');
    if (!el) return;
    el.textContent = msg || '';
    el.className = 'ia-st' + (cls ? ' ' + cls : '');
  }
  function runAI() {
    var ci = caseInfo(), d = ci.details.trim();
    if (d.length < 40) { setAi('اكتب تفاصيل الحادثة في البلوك اللي فوق الأول (سطرين على الأقل).', 'bad'); return; }
    if (!ci.type) { setAi('اختار نوع الحادثة في البلوك اللي فوق الأول.', 'bad'); return; }
    var has = String(S.top || '').trim() || S.branches.some(function (b) {
      return String(b.mid || '').trim() || b.basics.some(function (x) { return String(x || '').trim(); });
    });
    if (has && !confirm('فيه كلام مكتوب بالفعل في الشجرة. التحليل الجديد هيستبدله. نكمّل؟')) return;
    var btn = document.getElementById('fta-ai');
    if (btn) btn.disabled = true;
    setAi('بيقرا السرد وبيبني الشجرة…');
    fetch('/ia/fta', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: ci.title, details: d, type: ci.type, answers: ci.answers || [] })
    }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (out) {
        if (!out || (!out.top && !(out.branches || []).length)) throw new Error('bad');
        var n = blank();
        n.top = String(out.top || '').slice(0, 160);
        n.gate = out.gate === 'and' ? 'and' : 'or';
        (out.branches || []).slice(0, NB).forEach(function (b, i) {
          n.branches[i].mid = String(b.mid || '').slice(0, 140);
          n.branches[i].gate = b.gate === 'and' ? 'and' : 'or';
          (b.basics || []).slice(0, 3).forEach(function (t, k) { n.branches[i].basics[k] = String(t).slice(0, 140); });
        });
        S = n; save(); paint();
        setAi('تم بناء الشجرة. راجع كل فرع وعدّل أو امسح اللي مش مناسب.', 'ok');
      })
      .catch(function () {
        var b2 = document.getElementById('fta-ai');
        if (b2) b2.disabled = false;
        setAi('خدمة التحليل مش متاحة دلوقتي. تقدر تكمّل يدوي عادي، واللي كتبته محفوظ.', 'bad');
      });
  }

  /* ---------- الواجهة ---------- */
  function style() {
    if (document.getElementById('fta-style')) return;
    var st = document.createElement('style');
    st.id = 'fta-style';
    st.textContent =
      '.fta-wrap{display:flex;flex-direction:column;gap:14px}' +
      '.fta-card{background:#fff;border:1px solid #e2e8ee;border-radius:14px;padding:14px 15px}' +
      '.fta-card h3{margin:0 0 8px;font-size:16px;color:#8f1016}' +
      '.fta-svg{overflow-x:auto;background:#fff;border-radius:10px}' +
      '.fta-svg svg{display:block;min-width:900px;width:100%;height:auto}' +
      '.ia-sum{font-size:13px;color:#3b4d5a;background:#f2f7fb;border:1px solid #dbe7f0;border-radius:9px;padding:8px 10px;margin:0 0 8px}' +
      '.ia-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center}' +
      '.ia-bar button{border:1px solid #d5dee3;background:#fff;color:#0b1622;border-radius:9px;padding:8px 13px;font-family:inherit;font-size:14px;cursor:pointer}' +
      '.ia-bar .pri{background:#ED7D31;border-color:#ED7D31;color:#fff;font-weight:600}' +
      '.ia-st{font-size:13px}.ia-st.ok{color:#1a7f45}.ia-st.bad{color:#b3141c}' +
      '.ia-note{font-size:12.5px;color:#8a6d3b;background:#fff8e8;border:1px solid #f0e0b8;border-radius:9px;padding:7px 10px;margin-top:10px}' +
      '.fta-ta{width:100%;box-sizing:border-box;border:1px solid #d5dee3;border-radius:9px;padding:8px 10px;font:inherit;font-size:13.5px;line-height:1.6;resize:vertical;min-height:42px;direction:rtl}' +
      '.fta-lab{display:block;font-size:12px;color:#5B7285;margin:0 2px 3px}' +
      '.fta-row{display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:8px;margin:0 0 10px}' +
      '@media(max-width:760px){.fta-row{grid-template-columns:1fr}}' +
      '.fta-g{display:flex;gap:6px;flex-wrap:wrap;margin:2px 0 8px}' +
      '.fta-g button{border:1px solid #d5dee3;background:#fff;color:#3b4d5a;border-radius:8px;padding:6px 12px;font-family:inherit;font-size:13px;cursor:pointer}' +
      '.fta-g button.on{background:#eaf3fb;border-color:#2E75B6;color:#0b3d61;font-weight:600}' +
      '.fta-b{border:1px solid #e6eef4;border-radius:10px;padding:10px 12px;margin:0 0 10px;background:#fbfdfe}' +
      '.fta-b>b{font-size:14px;color:#22303a}' +
      '.fta-bar{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}' +
      '.fta-bar button{border:1px solid #d5dee3;background:#fff;color:#0b1622;border-radius:9px;padding:8px 13px;font-family:inherit;font-size:14px;cursor:pointer}' +
      '.fta-bar .pri{background:#ED7D31;border-color:#ED7D31;color:#fff;font-weight:600}' +
      '@media print{.fta-bar,.ia-bar,.ia-note,.ia-sum,.fta-card h3,#fta-inputs{display:none!important}.fta-card{border:0;padding:0;margin:0}' +
      '.fta-svg{overflow:visible}.fta-svg svg{min-width:0;width:100%}}';
    document.head.appendChild(st);
  }

  function paint() {
    style();
    var h = '<div class="fta-wrap">';

    h += '<div class="fta-card" id="fta-inputs"><h3>الحدث الأعلى والفروع <button type="button" class="ia-view" onclick="iaDiagram(\'fta-svg\')">شوف الرسمة</button></h3>';
    h += '<div class="fta-lab">الحدث الأعلى (Top Event) — الحد غير المرغوب</div>' +
      '<textarea class="fta-ta" id="fta-top" rows="2" placeholder="مثال: انطلاق بخار ساخن من فلانجة خط البخار أثناء الفك">' + esc(S.top) + '</textarea>';
    h += '<div class="fta-lab" style="margin-top:8px">بوابة الحدث الأعلى</div><div class="fta-g" data-g="top">' +
      '<button type="button" class="' + (S.gate === 'or' ? 'on' : '') + '" data-v="or">OR — أي فرع لوحده كفاية</button>' +
      '<button type="button" class="' + (S.gate === 'and' ? 'on' : '') + '" data-v="and">AND — لازم الفروع مع بعض</button></div>';

    S.branches.forEach(function (b, i) {
      h += '<div class="fta-b"><b>الفرع ' + (i + 1) + '</b>';
      h += '<div class="fta-lab" style="margin-top:6px">الحدث الوسيط</div>' +
        '<textarea class="fta-ta" data-k="mid" data-i="' + i + '" rows="1">' + esc(b.mid) + '</textarea>';
      h += '<div class="fta-lab" style="margin-top:8px">بوابة الفرع</div><div class="fta-g" data-g="br" data-i="' + i + '">' +
        '<button type="button" class="' + (b.gate === 'or' ? 'on' : '') + '" data-v="or">OR</button>' +
        '<button type="button" class="' + (b.gate === 'and' ? 'on' : '') + '" data-v="and">AND</button></div>';
      for (var k = 0; k < 3; k++) {
        h += '<div class="fta-lab">الحدث الأساسي ' + (i + 1) + '.' + (k + 1) + '</div>' +
          '<textarea class="fta-ta" data-k="basic" data-i="' + i + '" data-b="' + k + '" rows="1" style="margin-bottom:6px">' + esc(b.basics[k]) + '</textarea>';
      }
      h += '</div>';
    });
    h += '</div></div>';

    h += '<div class="fta-card"><h3>الرسمة</h3><div class="fta-svg" id="fta-svg"></div>' +
      '<div class="fta-bar"><button class="pri" id="fta-png" type="button">تنزيل صورة PNG</button>' +
      '<button id="fta-csv" type="button">تنزيل CSV</button><button id="fta-print" type="button">طباعة / PDF</button>' +
      '<button id="fta-clear" type="button">مسح الكل</button></div></div>';

    h += '<div class="fta-card"><h3>التحليل بالـAI</h3>' +
      '<div class="ia-sum" id="fta-sum">' + esc(caseLine()) + '</div>' +
      '<div class="ia-bar"><button class="pri" id="fta-ai" type="button">حلّل من تفاصيل الحادثة</button>' +
      '<span class="ia-st" id="fta-ai-st"></span></div>' +
      '<div class="ia-note">بيقرا العنوان والتفاصيل والنوع وإجابات الأسئلة من بلوك «الحادثة» اللي فوق، وبيملا الموديل كمسودة للمراجعة — تعدّل أو تمسح اللي مش مناسب.</div></div>';

    host.innerHTML = h;
    document.getElementById('fta-svg').innerHTML = diagram();
    if (!bound) {
      host.addEventListener('input', onInput);
      host.addEventListener('click', onClick);
      bound = true;
    }
  }
  var bound = false;

  function refresh() {
    var box = document.getElementById('fta-svg');
    if (box) box.innerHTML = diagram();
  }

  function onInput(e) {
    var t = e.target;
    if (!t || !t.classList || !t.classList.contains('fta-ta')) return;
    if (t.id === 'fta-top') S.top = t.value;
    else {
      var k = t.getAttribute('data-k'), i = +t.getAttribute('data-i'), b = +t.getAttribute('data-b');
      if (k === 'mid') S.branches[i].mid = t.value;
      else if (k === 'basic') S.branches[i].basics[b] = t.value;
      else return;
    }
    save(); refresh();
  }

  function onClick(e) {
    var btn = e.target.closest ? e.target.closest('button') : null;
    if (!btn) return;
    if (btn.id === 'fta-ai') { runAI(); return; }
    if (btn.id === 'fta-png') { toPNG(); return; }
    if (btn.id === 'fta-csv') { toCSV(); return; }
    if (btn.id === 'fta-print') { window.print(); return; }
    if (btn.id === 'fta-clear') {
      if (!confirm('تمسح الشجرة كلها؟')) return;
      S = blank(); save(); paint(); return;
    }
    var g = btn.parentNode;
    if (g && g.classList && g.classList.contains('fta-g')) {
      var v = btn.getAttribute('data-v') === 'and' ? 'and' : 'or';
      if (g.getAttribute('data-g') === 'top') S.gate = v;
      else S.branches[+g.getAttribute('data-i')].gate = v;
      save(); paint(); return;
    }
  }

  function download(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  function toPNG() {
    var svgEl = document.querySelector('#fta-svg svg');
    if (!svgEl) return;
    var vb = (svgEl.getAttribute('viewBox') || ('0 0 ' + W + ' ' + H)).split(/\s+/);
    var vw = +vb[2] || W, vh = +vb[3] || H;
    var src = new XMLSerializer().serializeToString(svgEl);
    var blob = new Blob(['<?xml version="1.0" encoding="UTF-8"?>' + src], { type: 'image/svg+xml;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var img = new Image();
    img.onload = function () {
      var cv = document.createElement('canvas');
      cv.width = vw * 2; cv.height = vh * 2;
      var ctx = cv.getContext('2d');
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      if (cv.toBlob) cv.toBlob(function (b) { download(b, 'fta.png'); }, 'image/png');
      else { var a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = 'fta.png'; a.click(); }
    };
    img.onerror = function () { URL.revokeObjectURL(url); alert('الصورة ما اتعملتش. جرّب الطباعة بدلها.'); };
    img.src = url;
  }

  function toCSV() {
    var ci = caseInfo();
    var rows = [['شجرة الأعطال (FTA)']];
    rows.push(['تفاصيل الحادثة', ci.details || '']);
    rows.push(['نوع الحادثة', ci.typeLabel || ci.type || '']);
    rows.push([]);
    rows.push(['الحدث الأعلى', S.top || '', 'البوابة', S.gate === 'and' ? 'AND' : 'OR']);
    rows.push([]);
    rows.push(['الفرع', 'الحدث الوسيط', 'البوابة', 'الأحداث الأساسية']);
    S.branches.forEach(function (b, i) {
      var bs = b.basics.map(function (x) { return String(x || '').trim(); }).filter(Boolean);
      if (!String(b.mid || '').trim() && !bs.length) return;
      rows.push(['الفرع ' + (i + 1), b.mid, b.gate === 'and' ? 'AND' : 'OR', bs.join(' | ')]);
    });
    var csv = '\uFEFF' + rows.map(function (r) {
      return r.map(function (x) { return '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');
    download(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'fta.csv');
  }

  window.FTA = {
    mount: function (el) {
      host = el; S = load(); bound = false; paint();
      if (window.INCIDENT_CASE && INCIDENT_CASE.onChange) INCIDENT_CASE.onChange(refreshCaseSum);
    },
    get: function () { return S; }
  };
})();
