/* أداة ربطة العنق (Bow-Tie) — إدخال بمربعات فاضية، والرسمة SVG حية بتتولد من اللي بتكتبه.
   - الحواجز بتترسم على الخطوط بين التهديد والحدث (وقاية) وبين الحدث والعاقبة (تخفيف)، مش صناديق تحت.
   - عوامل التصعيد في شريط تحت بخطوط متقطعة على الحواجز.
   - الشكل المرجعي (الصورة اللي فوق) بيفضل زي ما هو للتوضيح.
   - الحالة في المتصفح، والتصدير: صورة PNG بخلفية بيضا + CSV + طباعة. */
(function () {
  var KEY = 'ia.bowtie.v1';
  var T = 3;                 /* ٣ تهديدات و٣ عواقب كحد أقصى */
  var B = 2;                 /* حاجزين على كل خط */
  var W = 1300, H = 690;

  var COL = {
    threat: '#FFF2CC', threatEdge: '#BF9000', ink: '#0B1622',
    event: '#ED7D31', eventInk: '#000000',
    bar: '#BDD7EE', barEdge: '#2E75B6',
    cons: '#F8CBAD', consEdge: '#C55A11',
    esc: '#E2EFDA', escEdge: '#548235',
    line: '#44546A', mut: '#5B7285'
  };
  var FONT = "Calibri, 'Segoe UI', Tahoma, Arial, sans-serif";

  var S = null, host = null;

  function blank() {
    return {
      top: '',
      threats: [{ t: '', bars: ['', ''] }, { t: '', bars: ['', ''] }, { t: '', bars: ['', ''] }],
      cons: [{ c: '', bars: ['', ''] }, { c: '', bars: ['', ''] }, { c: '', bars: ['', ''] }],
      esc: ['', '', '']
    };
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && Array.isArray(o.threats)) {
          var n = blank();
          n.top = String(o.top || '');
          ['threats', 'cons'].forEach(function (k) {
            (o[k] || []).slice(0, T).forEach(function (row, i) {
              n[k][i].t = row.t || row.c || '';
              n[k][i].c = row.c || '';
              n[k][i].bars = (row.bars || []).slice(0, B);
              while (n[k][i].bars.length < B) n[k][i].bars.push('');
            });
          });
          (o.esc || []).slice(0, 3).forEach(function (v, i) { n.esc[i] = v; });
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
    var out = '', lh = size * 1.35, start = cy - (lines.length - 1) * lh / 2 + size * 0.34;
    for (var i = 0; i < lines.length; i++) {
      out += '<text x="' + cx + '" y="' + (start + i * lh) + '" font-family="' + FONT + '" font-size="' + size +
        '" font-weight="' + weight + '" fill="' + fill + '" text-anchor="middle" direction="rtl" style="direction:rtl">' +
        esc(lines[i]) + '</text>';
    }
    return out;
  }

  /* ---------- الرسمة ---------- */
  function diagram() {
    var rows = [];
    for (var i = 0; i < T; i++) {
      if (String(S.threats[i].t || '').trim() || String(S.cons[i].c || '').trim()) rows.push(i);
    }
    var hasAny = rows.length > 0;
    var escs = S.esc.map(function (x) { return String(x || '').trim(); }).filter(Boolean);
    /* لو مفيش حاجة مكتوبة، منسيبش مساحة كبيرة فاضية */
    var compact = !hasAny && !escs.length;
    var HH = compact ? 430 : H;

    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + HH + '" width="' + W + '" height="' + HH + '" font-family="' + FONT + '">';
    s += '<rect x="0" y="0" width="' + W + '" height="' + HH + '" fill="#FFFFFF"/>';

    /* مفتاح القراءة: من اليمين للشمال زي الشكل المرجعي */
    s += '<text x="' + (W / 2) + '" y="34" font-family="' + FONT + '" font-size="13" fill="' + COL.mut +
      '" text-anchor="middle" direction="rtl" style="direction:rtl">من اليمين للشمال: تهديد ← حاجز وقائي ← الحدث الأعلى ← حاجز تخفيفي ← عاقبة</text>';

    var evX = 560, evW = 200, evY = 300, evH = 90;
    var evCy = evY + evH / 2;

    /* توزيع صفوف التهديدات والعواقب */
    var n = Math.max(rows.length, 1);
    function rowY(k) { return 110 + k * (380 / Math.max(n - 1, 1)); }
    if (n === 1) rowY = function () { return 250; };

    /* الحدث الأعلى */
    s += '<rect x="' + evX + '" y="' + evY + '" width="' + evW + '" height="' + evH + '" rx="12" ry="12" fill="' + COL.event +
      '" stroke="#fff" stroke-width="2"/>';
    var topTxt = wrap(S.top, 20, 3);
    s += svgLines(topTxt.length ? topTxt : ['الحدث الأعلى'], evX + evW / 2, evCy, 15, 'bold', COL.eventInk);

    var barPts = [];
    var rowIdx = 0;
    rows.forEach(function (i) {
      var y = rowY(rowIdx++);
      var th = S.threats[i], co = S.cons[i];

      /* التهديدات على اليمين: خط من التهديد (يمين) للحدث */
      if (String(th.t || '').trim()) {
        s += '<line x1="1050" y1="' + y + '" x2="' + (evX + evW) + '" y2="' + evCy + '" stroke="' + COL.line + '" stroke-width="1.8"/>';
        s += '<rect x="1050" y="' + (y - 34) + '" width="220" height="68" rx="10" ry="10" fill="' + COL.threat +
          '" stroke="' + COL.threatEdge + '" stroke-width="1.6"/>';
        s += svgLines(wrap(th.t, 24), 1160, y, 12.5, 'normal', COL.ink);
        /* الحواجز الوقائية على الخط */
        [0.28, 0.68].forEach(function (t, bi) {
          var px = 1050 + ((evX + evW) - 1050) * t, py = y + (evCy - y) * t;
          var m = barrierBox(th.bars[bi], px, py);
          if (m) { s += m; barPts.push({ x: px, y: py }); }
        });
      }
      /* العواقب على الشمال: خط من الحدث للعاقبة */
      if (String(co.c || '').trim()) {
        s += '<line x1="' + evX + '" y1="' + evCy + '" x2="230" y2="' + y + '" stroke="' + COL.line + '" stroke-width="1.8"/>';
        s += '<rect x="30" y="' + (y - 34) + '" width="200" height="68" rx="10" ry="10" fill="' + COL.cons +
          '" stroke="' + COL.consEdge + '" stroke-width="1.6"/>';
        s += svgLines(wrap(co.c, 22), 130, y, 12.5, 'normal', COL.ink);
        [0.28, 0.68].forEach(function (t, bi) {
          var px = evX + (230 - evX) * t, py = evCy + (y - evCy) * t;
          var m = barrierBox(co.bars[bi], px, py);
          if (m) { s += m; barPts.push({ x: px, y: py }); }
        });
      }
    });

    /* عوامل التصعيد */
    if (escs.length) {
      s += '<text x="' + (W / 2) + '" y="' + (HH - 96) + '" font-family="' + FONT + '" font-size="13" font-weight="bold" fill="' + COL.escEdge +
        '" text-anchor="middle" direction="rtl" style="direction:rtl">عوامل التصعيد (بتقلل فعالية الحواجز)</text>';
      var bw = 300, gap = 20, totalW = escs.length * bw + (escs.length - 1) * gap;
      var x0 = (W - totalW) / 2;
      escs.forEach(function (e, k) {
        var x = x0 + k * (bw + gap);
        s += '<rect x="' + x + '" y="' + (HH - 80) + '" width="' + bw + '" height="46" rx="9" ry="9" fill="' + COL.esc +
          '" stroke="' + COL.escEdge + '" stroke-width="1.4" stroke-dasharray="5 3"/>';
        s += svgLines(wrap(e, 40, 2), x + bw / 2, HH - 57, 11.5, 'normal', COL.ink);
        var cx = x + bw / 2, best = null, bd = 1e9;
        barPts.forEach(function (p) {
          var d = Math.abs(p.x - cx) + Math.abs(p.y - (HH - 80));
          if (d < bd) { bd = d; best = p; }
        });
        if (best) {
          s += '<line x1="' + cx + '" y1="' + (HH - 80) + '" x2="' + best.x + '" y2="' + (best.y + 23) +
            '" stroke="' + COL.escEdge + '" stroke-width="1.1" stroke-dasharray="4 3" opacity="0.75"/>';
        }
      });
    }

    if (!hasAny) {
      s += '<text x="' + (W / 2) + '" y="' + (HH - 16) + '" font-family="' + FONT + '" font-size="13" fill="' + COL.mut +
        '" text-anchor="middle" direction="rtl" style="direction:rtl">اكتب تهديد أو عاقبة الأول — الرسمة بتتولد لوحدها</text>';
    }
    s += '</svg>';
    return s;
  }

  function barrierBox(label, x, y) {
    var txt = String(label || '').trim();
    if (!txt) return '';
    var w = 106, h = 46;
    var out = '<rect x="' + (x - w / 2) + '" y="' + (y - h / 2) + '" width="' + w + '" height="' + h + '" rx="8" ry="8" fill="' + COL.bar +
      '" stroke="' + COL.barEdge + '" stroke-width="1.6"/>';
    out += svgLines(wrap(txt, 15, 2), x, y, 10.5, 'normal', COL.ink);
    return out;
  }

  /* ---------- بلوك الحادثة المشترك ---------- */
  function caseInfo() {
    var c = { title: '', details: '', type: '', typeLabel: '', answers: [] };
    try {
      if (window.INCIDENT_CASE) {
        var g = INCIDENT_CASE.get() || {};
        var m = INCIDENT_CASE.getMeta ? (INCIDENT_CASE.getMeta() || {}) : {};
        c.details = String(g.details || '');
        c.type = String(g.type || '');
        c.typeLabel = String(g.typeLabel || '');
        c.answers = g.answers || [];
        c.title = String(m.title || '');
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
    var el = document.getElementById('bt-sum');
    if (el) el.textContent = caseLine();
  }
  function setAiStatus(msg, cls) {
    var el = document.getElementById('bt-ai-st');
    if (!el) return;
    el.textContent = msg || '';
    el.className = 'bt-aist' + (cls ? ' ' + cls : '');
  }

  /* ---------- الواجهة ---------- */
  function style() {
    if (document.getElementById('bt-style')) return;
    var st = document.createElement('style');
    st.id = 'bt-style';
    st.textContent =
      '.bt-wrap{display:flex;flex-direction:column;gap:14px}' +
      '.bt-card{background:#fff;border:1px solid #e2e8ee;border-radius:14px;padding:14px 15px}' +
      '.bt-card h3{margin:0 0 8px;font-size:16px;color:#8f1016}' +
      '.bt-svg{overflow-x:auto;background:#fff;border-radius:10px}' +
      '.bt-svg svg{display:block;min-width:900px;width:100%;height:auto}' +
      '.bt-ta{width:100%;box-sizing:border-box;border:1px solid #d5dee3;border-radius:9px;padding:8px 10px;font:inherit;font-size:13.5px;line-height:1.6;resize:vertical;min-height:40px;direction:rtl}' +
      '.bt-row{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin:0 0 8px}' +
      '@media(max-width:700px){.bt-row{grid-template-columns:1fr}}' +
      '.bt-lab{display:block;font-size:12px;color:#5B7285;margin:0 2px 3px}' +
      '.bt-bar{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}' +
      '.bt-bar button{border:1px solid #d5dee3;background:#fff;color:#0b1622;border-radius:9px;padding:8px 13px;font:inherit;font-size:14px;cursor:pointer}' +
      '.bt-bar .pri{background:#ED7D31;border-color:#ED7D31;color:#fff;font-weight:600}' +
      '.bt-note{font-size:12.5px;color:#8a6d3b;background:#fff8e8;border:1px solid #f0e0b8;border-radius:9px;padding:7px 10px;margin-top:10px}' +
      '.bt-sum{font-size:13px;color:#3b4d5a;background:#f2f7fb;border:1px solid #dbe7f0;border-radius:9px;padding:8px 10px;margin:0 0 8px}' +
      '.bt-aist{font-size:13px;align-self:center}.bt-aist.ok{color:#1a7f45}.bt-aist.bad{color:#b3141c}' +
      '.bt-printsum{display:none}' +
      '@media print{.bt-bar,.bt-panel,.bt-note,.bt-card h3{display:none!important}.bt-card{border:0;padding:0;margin:0}' +
      '.bt-svg{overflow:visible}.bt-svg svg{min-width:0;width:100%}.bt-printsum{display:block!important}}';
    document.head.appendChild(st);
  }

  function paint() {
    style();
    var h = '<div class="bt-wrap">';
    h += '<div class="bt-card"><h3>الحدث الأعلى <button type="button" class="ia-view" onclick="iaDiagram(\'bt-svg\')">شوف الرسمة</button></h3>' +
      '<input class="bt-ta" id="bt-top" placeholder="مثال: فشل نظام المكافحة بالغاز عند نشوب حريق في الغرفة" value="' + esc(S.top) + '"></div>';

    h += '<div class="bt-card bt-panel"><h3>التهديدات والحواجز الوقائية</h3>';
    for (var i = 0; i < T; i++) {
      h += '<div class="bt-row"><div><span class="bt-lab">التهديد ' + (i + 1) + '</span>' +
        '<textarea class="bt-ta" data-k="threat" data-i="' + i + '" rows="2">' + esc(S.threats[i].t) + '</textarea></div>';
      for (var b = 0; b < B; b++) {
        h += '<div><span class="bt-lab">حاجز وقائي ' + (i + 1) + '.' + (b + 1) + '</span>' +
          '<textarea class="bt-ta" data-k="tbar" data-i="' + i + '" data-b="' + b + '" rows="2">' + esc(S.threats[i].bars[b]) + '</textarea></div>';
      }
      h += '</div>';
    }
    h += '</div>';

    h += '<div class="bt-card bt-panel"><h3>العواقب وحواجز التخفيف</h3>';
    for (var j = 0; j < T; j++) {
      h += '<div class="bt-row"><div><span class="bt-lab">العاقبة ' + (j + 1) + '</span>' +
        '<textarea class="bt-ta" data-k="cons" data-i="' + j + '" rows="2">' + esc(S.cons[j].c) + '</textarea></div>';
      for (var b2 = 0; b2 < B; b2++) {
        h += '<div><span class="bt-lab">حاجز تخفيف ' + (j + 1) + '.' + (b2 + 1) + '</span>' +
          '<textarea class="bt-ta" data-k="cbar" data-i="' + j + '" data-b="' + b2 + '" rows="2">' + esc(S.cons[j].bars[b2]) + '</textarea></div>';
      }
      h += '</div>';
    }
    h += '</div>';

    h += '<div class="bt-card bt-panel"><h3>عوامل التصعيد</h3><div class="bt-row">';
    for (var k = 0; k < 3; k++) {
      h += '<div><span class="bt-lab">عامل تصعيد ' + (k + 1) + '</span>' +
        '<textarea class="bt-ta" data-k="esc" data-i="' + k + '" rows="2">' + esc(S.esc[k]) + '</textarea></div>';
    }
    h += '</div><div class="bt-note">عامل التصعيد = ظرف بيقلل فعالية الحاجز (زي: ظروف تشغيل مختلفة، تدريب ناقص، معدات قديمة).</div></div>';

    h += '<div class="bt-card"><h3>الرسمة</h3><div class="bt-svg" id="bt-svg"></div>' +
      '<div class="bt-bar"><button class="pri" id="bt-png" type="button">تنزيل صورة PNG</button>' +
      '<button id="bt-csv" type="button">تنزيل CSV</button><button id="bt-print" type="button">طباعة / PDF</button>' +
      '<button id="bt-clear" type="button">مسح الكل</button></div>' +
      '<div class="bt-note">الحواجز بتظهر على الخطوط نفسها: الوقاية بين التهديد والحدث، والتخفيف بين الحدث والعاقبة.</div></div>';

    h += '<div class="bt-card"><h3>التحليل بالـAI</h3>' +
      '<div class="bt-sum" id="bt-sum">' + esc(caseLine()) + '</div>' +
      '<div class="bt-bar"><button class="pri" id="bt-ai" type="button">حلّل من تفاصيل الحادثة</button>' +
      '<span class="bt-aist" id="bt-ai-st"></span></div>' +
      '<div class="bt-note">بيقرا العنوان والتفاصيل والنوع وإجابات الأسئلة من بلوك «الحادثة» اللي فوق، وبيملا الموديل كمسودة للمراجعة — تعدّل أو تمسح اللي مش مناسب.</div></div>';
    h += '<div class="bt-printsum"><h3>الحدث الأعلى: ' + esc(S.top || '—') + '</h3></div>';
    h += '</div>';
    host.innerHTML = h;
    document.getElementById('bt-svg').innerHTML = diagram();
    host.addEventListener('input', onInput);
    host.addEventListener('click', onClick);
  }

  function refresh() {
    var box = document.getElementById('bt-svg');
    if (box) box.innerHTML = diagram();
  }

  function onInput(e) {
    var t = e.target;
    if (!t || !t.classList || !t.classList.contains('bt-ta')) return;
    var k = t.getAttribute('data-k'), i = +t.getAttribute('data-i'), b = +t.getAttribute('data-b');
    if (t.id === 'bt-top') S.top = t.value;
    else if (k === 'threat') S.threats[i].t = t.value;
    else if (k === 'tbar') S.threats[i].bars[b] = t.value;
    else if (k === 'cons') S.cons[i].c = t.value;
    else if (k === 'cbar') S.cons[i].bars[b] = t.value;
    else if (k === 'esc') S.esc[i] = t.value;
    else return;
    save(); refresh();
  }

  function onClick(e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    if (b.id === 'bt-ai') { runAI(); return; }
    if (b.id === 'bt-png') { toPNG(); return; }
    if (b.id === 'bt-csv') { toCSV(); return; }
    if (b.id === 'bt-print') { window.print(); return; }
    if (b.id === 'bt-clear') {
      if (!confirm('تمسح كل اللي مكتوب في الأداة؟')) return;
      S = blank(); save(); paint(); return;
    }
  }

  /* ---------- حلّل واملأ (Workers AI) ---------- */
  function runAI() {
    var ci = caseInfo(), d = ci.details.trim();
    if (d.length < 40) { setAiStatus('اكتب تفاصيل الحادثة في البلوك اللي فوق الأول (سطرين على الأقل).', 'bad'); return; }
    if (!ci.type) { setAiStatus('اختار نوع الحادثة في البلوك اللي فوق الأول.', 'bad'); return; }
    var has = String(S.top || '').trim() ||
      S.threats.some(function (t) { return String(t.t || '').trim(); }) ||
      S.cons.some(function (c) { return String(c.c || '').trim(); }) ||
      S.esc.some(function (e) { return String(e || '').trim(); });
    if (has && !confirm('فيه كلام مكتوب بالفعل في الأداة. التحليل الجديد هيستبدله. نكمّل؟')) return;
    var btn = document.getElementById('bt-ai');
    if (btn) btn.disabled = true;
    setAiStatus('بيقرا السرد ويملا التهديدات والحواجز والعواقب…');
    fetch('/ia/bowtie', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: ci.title, details: d, type: ci.type, answers: ci.answers || [] })
    }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (out) {
        if (!out || (!out.top && !(out.threats || []).length && !(out.cons || []).length)) throw new Error('bad');
        var th = out.threats || [], co = out.cons || [], es = out.esc || [];
        if (String(out.top || '').trim()) S.top = String(out.top).slice(0, 160);
        S.threats = [0, 1, 2].map(function (i) {
          var r = th[i] || {};
          var bars = r.bars || [];
          return { t: String(r.t || '').slice(0, 160), bars: [String(bars[0] || '').slice(0, 120), String(bars[1] || '').slice(0, 120)] };
        });
        S.cons = [0, 1, 2].map(function (i) {
          var r = co[i] || {};
          var bars = r.bars || [];
          return { c: String(r.c || '').slice(0, 160), bars: [String(bars[0] || '').slice(0, 120), String(bars[1] || '').slice(0, 120)] };
        });
        S.esc = [0, 1, 2].map(function (i) { return String(es[i] || '').slice(0, 120); });
        save(); paint();
        setAiStatus('تم الملء. راجع كل خانة وعدّل أو امسح اللي مش مناسب.', 'ok');
      })
      .catch(function () {
        var b2 = document.getElementById('bt-ai');
        if (b2) b2.disabled = false;
        setAiStatus('خدمة التحليل مش متاحة دلوقتي. تقدر تكمّل يدوي عادي، والكلام اللي كتبته محفوظ.', 'bad');
      });
  }

  function download(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  function toPNG() {
    var svgEl = document.querySelector('#bt-svg svg');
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
      if (cv.toBlob) cv.toBlob(function (b) { download(b, 'bowtie.png'); }, 'image/png');
      else { var a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = 'bowtie.png'; a.click(); }
    };
    img.onerror = function () { URL.revokeObjectURL(url); alert('الصورة ما اتعملتش. جرّب الطباعة بدلها.'); };
    img.src = url;
  }

  function toCSV() {
    var rows = [['ربطة العنق'], ['الحدث الأعلى', S.top || ''], []];
    rows.push(['النوع', 'العنصر', 'الحاجز 1', 'الحاجز 2']);
    S.threats.forEach(function (t, i) { rows.push(['تهديد ' + (i + 1), t.t, t.bars[0], t.bars[1]]); });
    S.cons.forEach(function (c, i) { rows.push(['عاقبة ' + (i + 1), c.c, c.bars[0], c.bars[1]]); });
    S.esc.forEach(function (e, i) { if (String(e || '').trim()) rows.push(['عامل تصعيد ' + (i + 1), e, '', '']); });
    var csv = '\uFEFF' + rows.map(function (r) {
      return r.map(function (x) { return '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');
    download(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'bowtie.csv');
  }

  window.BOWTIE = {
    mount: function (el) {
      host = el; S = load(); paint();
      if (window.INCIDENT_CASE && INCIDENT_CASE.onChange) INCIDENT_CASE.onChange(refreshCaseSum);
    },
    get: function () { return S; }
  };
})();
