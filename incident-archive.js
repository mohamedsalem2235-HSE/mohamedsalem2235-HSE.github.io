/* أرشيف «الحوادث السابقة» في تاب تحليل الحوادث.
   - بيحفظ أوتوماتيك كل تحليل: العنوان والتاريخ والنوع والأسئلة وإجاباتها، وأسباب عظمة السمكة، وسلسلة لماذا-لماذا.
   - قايمة بالكود التلقائي (INC-YYYY-NNN)، بحث بالكود أو الاسم، فتح وتحويل لنسخة جديدة.
   - تصدير واستيراد نسخة احتياطية JSON.
   كل ده في المتصفح (localStorage) — مفيش أي حاجة بتتبعت لسيرفر. */
(function () {
  var KEY = 'ia.incidents.v1';
  var CUR = 'ia.incidents.current';
  var host = null, S = null, timer = null, q = '';

  /* ---------- مكان التخزين في دالة واحدة ----------
     دلوقتي التخزين محلي في المتصفح. لما نضيف نسخة على السيرفر بكود دخول،
     بيتغيّر الملف ده بس: نفس الدوال (get/set/del) تتحول لنداء API، وباقي الأداة ما تتلمسش. */
  var storage = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  function blankStore() { return { seq: 0, items: [] }; }
  function load() {
    try {
      var raw = storage.get(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && Array.isArray(o.items)) { o.seq = +o.seq || o.items.length; return o; }
      }
    } catch (e) {}
    return blankStore();
  }
  function save() { try { storage.set(KEY, JSON.stringify(S)); } catch (e) {} }
  function currentId() { try { return storage.get(CUR) || ''; } catch (e) { return ''; } }
  function setCurrent(id) { try { id ? storage.set(CUR, id) : storage.del(CUR); } catch (e) {} }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function readJSON(k) { try { var v = storage.get(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function pad(n) { return (n < 10 ? '00' : (n < 100 ? '0' : '')) + n; }

  function caseData() {
    if (!window.INCIDENT_CASE) return null;
    var c = INCIDENT_CASE.get();
    var m = INCIDENT_CASE.getMeta ? INCIDENT_CASE.getMeta() : { title: '', date: '' };
    var raw = readJSON('ia.case.v1') || {};
    return {
      title: m.title || '', date: m.date || '', details: c.details || '', type: c.type || '',
      typeLabel: c.typeLabel || '', answers: c.answers || [], qa: raw.qa || {}
    };
  }

  function snapshot(id) {
    var c = caseData();
    if (!c) return null;
    var fb = readJSON('ia.fishbone.v2') || null;
    var ww = readJSON('ia.whywhy.v1') || null;
    var rec = {
      id: id, code: '', title: c.title || '', date: c.date || '', type: c.type || '', typeLabel: c.typeLabel || '',
      details: c.details || '', answers: c.answers || [], qa: c.qa || {},
      fishbone: fb, whywhy: ww, updated: new Date().toISOString()
    };
    return rec;
  }

  function hasContent(rec) {
    return !!(rec && (String(rec.details || '').trim().length > 15 || String(rec.title || '').trim()));
  }

  function modelsOf(rec) {
    var out = [];
    if (rec.fishbone && (rec.fishbone.effect || (rec.fishbone.cats && Object.keys(rec.fishbone.cats).some(function (k) {
      return (rec.fishbone.cats[k] || []).some(function (x) { return String(x || '').trim(); });
    })))) out.push('عظمة السمكة');
    if (rec.whywhy && rec.whywhy.steps && rec.whywhy.steps.some(function (s) { return String(s.text || '').trim(); })) out.push('لماذا-لماذا');
    return out;
  }

  /* ---------- الحفظ التلقائي ---------- */
  function autoSave() {
    if (!window.INCIDENT_CASE) return;
    var id = currentId();
    var rec = snapshot(id || '');
    if (!hasContent(rec)) return;
    if (!id) {
      S.seq = (+S.seq || 0) + 1;
      id = 'inc-' + Date.now().toString(36) + '-' + S.seq;
      rec.id = id;
      rec.code = 'INC-' + (rec.date ? rec.date.slice(0, 4) : new Date().getFullYear()) + '-' + pad(S.seq);
      rec.created = rec.updated;
      S.items.unshift(rec);
      setCurrent(id);
    } else {
      var i = -1;
      for (var k = 0; k < S.items.length; k++) if (S.items[k].id === id) { i = k; break; }
      if (i < 0) { S.items.unshift(rec); } else {
        rec.code = S.items[i].code;
        rec.created = S.items[i].created || rec.updated;
        S.items[i] = rec;
      }
    }
    save();
    render();
  }
  function scheduleSave() {
    clearTimeout(timer);
    timer = setTimeout(autoSave, 1200);
  }

  /* ---------- القايمة ---------- */
  function filtered() {
    var t = q.trim().toLowerCase();
    if (!t) return S.items;
    return S.items.filter(function (r) {
      return (r.code || '').toLowerCase().indexOf(t) >= 0 ||
        (r.title || '').toLowerCase().indexOf(t) >= 0 ||
        (r.details || '').toLowerCase().indexOf(t) >= 0 ||
        (r.typeLabel || '').toLowerCase().indexOf(t) >= 0;
    });
  }

  function render() {
    if (!host) return;
    var rows = filtered();
    var cur = currentId();
    var h = '<div class="ar-card"><h3>الحوادث السابقة</h3>';
    h += '<p class="ar-sub">كل تحليل بيتحفظ لوحده في المتصفح: العنوان والنوع والأسئلة وإجاباتها، وأسباب عظمة السمكة، وسلسلة لماذا-لماذا. تقدر تفتح أي حادثة وتكمّل، أو تعمل منها نسخة جديدة.</p>';
    h += '<div class="ar-bar"><input class="ar-search" id="ar-q" placeholder="ابحث بالكود أو الاسم أو النوع" value="' + esc(q) + '">' +
      '<button type="button" class="ar-btn" id="ar-new">حادثة جديدة</button>' +
      '<button type="button" class="ar-btn" id="ar-exp">تصدير نسخة احتياطية</button>' +
      '<button type="button" class="ar-btn" id="ar-imp">استيراد نسخة</button>' +
      '<input type="file" id="ar-file" accept="application/json,.json" style="display:none"></div>';
    if (!rows.length) {
      h += '<div class="ar-empty">' + (S.items.length ? 'مفيش نتايج للبحث ده.' : 'لسه مفيش حوادث محفوظة. أول ما تكتب تفاصيل حادثة فوق، هتتحفظ هنا لوحدها.') + '</div>';
    } else {
      h += '<div class="ar-list">';
      rows.forEach(function (r) {
        var mods = modelsOf(r);
        h += '<div class="ar-row' + (r.id === cur ? ' on' : '') + '">' +
          '<div class="ar-code">' + esc(r.code) + '</div>' +
          '<div class="ar-main"><b>' + esc(r.title || (r.details || '').slice(0, 60) || 'بدون عنوان') + '</b>' +
          '<small>' + esc(r.date || 'بدون تاريخ') + ' · ' + esc(r.typeLabel || 'نوع غير محدد') +
          (mods.length ? ' · ' + esc(mods.join(' + ')) : ' · لسه مفيش تحليل') + '</small></div>' +
          '<div class="ar-acts">' +
          '<button type="button" class="ar-mini" data-open="' + r.id + '">فتح</button>' +
          '<button type="button" class="ar-mini" data-dup="' + r.id + '">نسخة جديدة</button>' +
          '<button type="button" class="ar-mini del" data-del="' + r.id + '">حذف</button>' +
          '</div></div>';
      });
      h += '</div>';
    }
    h += '<div class="ar-note">التخزين محلي في المتصفح. لو مسحت بيانات المتصفح، الحوادث بتتمسح — نزّل نسخة احتياطية من وقت للتاني.</div></div>';
    host.innerHTML = h;
    host.addEventListener('input', onInput);
    host.addEventListener('click', onClick);
    host.addEventListener('change', onChange);
  }

  function onInput(e) {
    if (e.target && e.target.id === 'ar-q') { q = e.target.value; render(); }
  }

  function onChange(e) {
    if (e.target && e.target.id === 'ar-file' && e.target.files && e.target.files[0]) importFile(e.target.files[0]);
  }

  function find(id) {
    for (var i = 0; i < S.items.length; i++) if (S.items[i].id === id) return S.items[i];
    return null;
  }

  function applyRecord(rec) {
    if (!rec) return;
    try { storage.set('ia.case.v1', JSON.stringify({ title: rec.title, date: rec.date, details: rec.details, type: rec.type, qa: rec.qa || {} })); } catch (e) {}
    try {
      if (rec.fishbone) storage.set('ia.fishbone.v2', JSON.stringify(rec.fishbone));
      else storage.del('ia.fishbone.v2');
      if (rec.whywhy) storage.set('ia.whywhy.v1', JSON.stringify(rec.whywhy));
      else storage.del('ia.whywhy.v1');
    } catch (e) {}
    setCurrent(rec.id);
    location.reload();
  }

  function onClick(e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    var id = b.getAttribute('data-open');
    if (id) { applyRecord(find(id)); return; }
    var d = b.getAttribute('data-dup');
    if (d) {
      var src = find(d);
      if (!src) return;
      S.seq = (+S.seq || 0) + 1;
      var copy = JSON.parse(JSON.stringify(src));
      copy.id = 'inc-' + Date.now().toString(36) + '-' + S.seq;
      copy.code = 'INC-' + (copy.date ? copy.date.slice(0, 4) : new Date().getFullYear()) + '-' + pad(S.seq);
      copy.title = (copy.title || '') ? copy.title + ' (نسخة)' : 'نسخة جديدة';
      copy.updated = copy.created = new Date().toISOString();
      S.items.unshift(copy);
      save();
      applyRecord(copy);
      return;
    }
    var del = b.getAttribute('data-del');
    if (del) {
      if (!confirm('تحذف الحادثة دي من الأرشيف؟')) return;
      S.items = S.items.filter(function (r) { return r.id !== del; });
      if (currentId() === del) setCurrent('');
      save(); render();
      return;
    }
    if (b.id === 'ar-new') {
      if (!confirm('حادثة جديدة؟ هيفتح على بلوك فاضي، والحادثة اللي مفتوحة دلوقتي محفوظة في الأرشيف.')) return;
      autoSave();
      try {
        storage.del('ia.case.v1');
        storage.del('ia.fishbone.v2');
        storage.del('ia.whywhy.v1');
      } catch (e) {}
      setCurrent('');
      location.reload();
      return;
    }
    if (b.id === 'ar-exp') { exportFile(); return; }
    if (b.id === 'ar-imp') { var f = document.getElementById('ar-file'); if (f) f.click(); return; }
  }

  function exportFile() {
    autoSave();
    var payload = { app: 'hse-incident-analysis', version: 1, exported: new Date().toISOString(), seq: S.seq, items: S.items };
    var blob = new Blob([JSON.stringify(payload, null, 1)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'incidents-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  function importFile(file) {
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var o = JSON.parse(String(fr.result));
        var items = Array.isArray(o) ? o : (o.items || []);
        if (!Array.isArray(items) || !items.length) { alert('الملف مفيهوش حوادث.'); return; }
        var added = 0;
        items.forEach(function (r) {
          if (!r || !r.id) return;
          var exists = false;
          for (var i = 0; i < S.items.length; i++) if (S.items[i].id === r.id) { exists = true; break; }
          if (!exists) { S.items.push(r); added++; }
        });
        S.items.sort(function (a, b) { return String(b.updated || '').localeCompare(String(a.updated || '')); });
        if (o && +o.seq > S.seq) S.seq = +o.seq;
        save(); render();
        alert('تم الاستيراد: ' + added + ' حادثة جديدة.');
      } catch (e) { alert('الملف مش صالح.'); }
    };
    fr.readAsText(file);
  }

  function style() {
    if (document.getElementById('ar-style')) return;
    var st = document.createElement('style');
    st.id = 'ar-style';
    st.textContent =
      '.ar-card{background:#fff;border:1px solid var(--line,#e2e8ee);border-radius:18px;padding:16px;margin:0 0 18px}' +
      '.ar-card h3{margin:0 0 4px;font-size:18px}' +
      '.ar-sub{font-size:13px;color:#5B7285;margin:0 0 12px}' +
      '.ar-bar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}' +
      '.ar-search{flex:1;min-width:180px;border:1px solid #cfd9e1;border-radius:9px;padding:9px 12px;font:inherit;font-size:14px;direction:rtl}' +
      '.ar-btn{border:1px solid #d5dee3;background:#fff;color:#0b1622;border-radius:9px;padding:9px 13px;font:inherit;font-size:13.5px;cursor:pointer}' +
      '.ar-list{display:flex;flex-direction:column;gap:8px}' +
      '.ar-row{display:flex;gap:10px;align-items:center;border:1px solid #e6eef4;border-radius:11px;padding:9px 11px;background:#fbfdfe;flex-wrap:wrap}' +
      '.ar-row.on{border-color:#b3141c;background:#fff6f6}' +
      '.ar-code{font:600 12.5px/1 monospace;color:#8f1016;background:#fdeceb;border-radius:7px;padding:6px 8px}' +
      '.ar-main{flex:1;min-width:180px}.ar-main b{display:block;font-size:14px;color:#0b1622}' +
      '.ar-main small{color:#5B7285;font-size:12px}' +
      '.ar-acts{display:flex;gap:6px;flex-wrap:wrap}' +
      '.ar-mini{border:1px solid #d5dee3;background:#fff;color:#22303a;border-radius:8px;padding:6px 10px;font:inherit;font-size:12.5px;cursor:pointer}' +
      '.ar-mini.del{color:#b3141c;border-color:#e6d2d2;background:#fff5f5}' +
      '.ar-empty{font-size:13.5px;color:#5B7285;padding:10px 2px}' +
      '.ar-note{font-size:12.5px;color:#8a6d3b;background:#fff8e8;border:1px solid #f0e0b8;border-radius:9px;padding:7px 10px;margin-top:12px}';
    document.head.appendChild(st);
  }

  window.INCIDENT_ARCHIVE = {
    mount: function (el) {
      style();
      host = el; S = load(); render();
      if (window.INCIDENT_CASE) INCIDENT_CASE.onChange(scheduleSave);
      document.addEventListener('input', scheduleSave, true);
      document.addEventListener('click', scheduleSave, true);
      window.addEventListener('beforeunload', function () { clearTimeout(timer); autoSave(); });
    },
    saveNow: function () { clearTimeout(timer); autoSave(); },
    list: function () { return S.items; }
  };
})();
