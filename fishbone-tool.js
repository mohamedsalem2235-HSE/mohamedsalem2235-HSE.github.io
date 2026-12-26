/* أداة عظمة السمكة (Fishbone / Ishikawa) — الرسمة SVG حية وبتتولد من البيانات، مش صورة.
   مطابقة لملف محمد (شيت Fishbone + ماكرو FrmFishBone):
   - ٦ تصنيفات × ٣ أسباب (Cause N.1 / N.2 / N.3) زي txtcause11 … txtcause63 في ملفه.
   - أي سبب فاضي مش بيظهر في الرسمة (لا مربع ولا سهم)، وأول ما يتكتب بيظهر مكانه.
   - أي تصنيف مفيهوش ولا سبب بيتشال من الرسمة (الاسم + الضلع + السهم)، ويرجع أول ما يتكتب فيه.
   - المشكلة (Effect) ظاهرة دايمًا في الراس.
   - الألوان والخطوط من شيت Fishbone نفسه: المشكلة والتصنيفات ED7D31 بحد أبيض،
     الأسباب 5B9BD5، والأسهم 4472C4، والخط Calibri.
   - تصدير صورة PNG للرسمة لوحدها بخلفية بيضا (زي SelectAll → Copy → لزق صورة في ملفه)،
     وكمان CSV وطباعة.
   الحالة في المتصفح (localStorage). */
(function () {
  var KEY = 'ia.fishbone.v2';
  var AI_ENABLED = true;           /* «حلّل ووزّع» بيستخدم /ia/fishbone على نفس الـAI binding */

  var COL = {
    orange: '#ED7D31',             /* accent2 في ملفه: المشكلة + التصنيفات */
    orangeEdge: '#FFFFFF',         /* lnRef idx=3 بلون lt1: حد أبيض 1.5pt */
    cause: '#5B9BD5',              /* accent5: مربعات الأسباب */
    causeEdge: '#FFFFFF',
    ink: '#000000',                /* نص المشكلة */
    white: '#FFFFFF',              /* نص التصنيفات والأسباب */
    arrow: '#4472C4',              /* accent1: الأسهم */
    spine: '#44546A',
    mut: '#5B7285'
  };
  var FONT = "Calibri, 'Segoe UI', Tahoma, Arial, sans-serif";
  var SLOTS = 3;                   /* ٣ أسباب لكل تصنيف زي ملفه */

  function caseGet() {
    try { return (window.INCIDENT_CASE && INCIDENT_CASE.get()) || { details: '', type: '', typeLabel: '', answers: [] }; }
    catch (e) { return { details: '', type: '', typeLabel: '', answers: [] }; }
  }

  var CATS = [
    { id: 'equipment',   en: 'Equipment',   ar: 'المعدات',    side: 'top' },
    { id: 'process',     en: 'Process',     ar: 'الإجراءات',  side: 'top' },
    { id: 'people',      en: 'People',      ar: 'الأفراد',    side: 'top' },
    { id: 'material',    en: 'Material',    ar: 'المواد',     side: 'bottom' },
    { id: 'environment', en: 'Environment', ar: 'البيئة',     side: 'bottom' },
    { id: 'management',  en: 'Management',  ar: 'الإدارة',    side: 'bottom' }
  ];

  /* ---------- بنك أسئلة التصنيفات ----------
     كل سؤال مصوغ كسؤال عن «الوضع المفروض يكون إيه». إجابة «لا» = فيه قصور، وبتتحول لسبب
     في تصنيفه. إجابة «نعم» = الوضع سليم، مفيش سبب. «لا ينطبق» = مش من ضمن الحادثة دي.
     types: 'all' يعني لكل الأنواع، أو مصفوفة بأنواع الحادثة اللي السؤال يخصها. */
  var QB = [
    /* المعدات */
    { id: 'eq1', cat: 'equipment', types: 'all', t: 'هل كانت المعدة مفحوصة وسليمة قبل الاستخدام؟', c: 'عدم فحص المعدة قبل الاستخدام', rc: 'rc01' },
    { id: 'eq2', cat: 'equipment', types: 'all', t: 'هل كانت الحواجز والأغطية وأنظمة الإيقاف على المعدة موجودة وتعمل؟', c: 'نقص أو خلل في حواجز وأغطية المعدة وأنظمة الإيقاف', rc: 'rc33' },
    { id: 'eq3', cat: 'equipment', types: ['stored_energy'], t: 'هل تم عزل الطاقة (LOTO) قبل بدء العمل؟', c: 'عدم تنفيذ عزل الطاقة (LOTO) قبل بدء العمل', rc: 'rc18' },
    { id: 'eq4', cat: 'equipment', types: ['stored_energy'], t: 'هل تم تفريغ الضغط أو الشحنة المختزنة قبل الفك؟', c: 'عدم تفريغ الضغط قبل عملية الفك', rc: 'rc18' },
    { id: 'eq5', cat: 'equipment', types: ['stored_energy'], t: 'هل كانت معدات العزل (الأقفال والبطاقات والصمامات) متاحة وسليمة؟', c: 'عدم توفر معدات العزل أو عدم صلاحيتها', rc: 'rc28' },
    { id: 'eq6', cat: 'equipment', types: ['moving_equipment'], t: 'هل كان إنذار الرجوع وصوت التنبيه في المعدة يعمل؟', c: 'تعطل إنذار الرجوع في المعدة', rc: 'rc01' },
    { id: 'eq7', cat: 'equipment', types: ['moving_equipment'], t: 'هل كانت المرايا أو الكاميرات عند التقاطع موجودة وتعمل؟', c: 'عدم توفر مرايا أو كاميرات عند التقاطع', rc: 'rc20' },
    { id: 'eq8', cat: 'equipment', types: ['fall'], t: 'هل كانت السقالة أو السلم مفحوصة ومعتمدة وبطاقتها سارية؟', c: 'عدم فحص السقالة أو السلم واعتمادهما', rc: 'rc01' },
    { id: 'eq9', cat: 'equipment', types: ['fire'], t: 'هل كانت أنظمة الإنذار والإطفاء تعمل ومفحوصة؟', c: 'تعطل أنظمة الإنذار والإطفاء أو عدم فحصها', rc: 'rc01' },
    { id: 'eq10', cat: 'equipment', types: ['chemical'], t: 'هل كانت الخزانات والمواسير محكمة دون تسريب؟', c: 'عدم إحكام الخزانات والمواسير', rc: 'rc14' },
    { id: 'eq11', cat: 'equipment', types: ['pinch'], t: 'هل توجد حواجز على الأجزاء المتحركة أو الدوارة؟', c: 'عدم وجود حواجز على الأجزاء المتحركة', rc: 'rc33' },

    /* الإجراءات */
    { id: 'pr1', cat: 'process', types: 'all', t: 'هل يوجد تصريح عمل أو تصريح موقع معتمد قبل بدء العمل؟', c: 'عدم وجود تصريح عمل معتمد قبل بدء العمل', rc: 'rc18' },
    { id: 'pr2', cat: 'process', types: 'all', t: 'هل يوجد إجراء مكتوب ومعروف للعملية؟', c: 'عدم وجود إجراء مكتوب للعملية', rc: 'rc18' },
    { id: 'pr3', cat: 'process', types: 'all', t: 'هل تم إعداد تقييم مخاطر (JSA) للعملية قبل التنفيذ؟', c: 'عدم إعداد تقييم مخاطر (JSA) للعملية', rc: 'rc18' },
    { id: 'pr4', cat: 'process', types: ['stored_energy'], t: 'هل يوجد إجراء معتمد لعزل الطاقة وتأمينها؟', c: 'عدم وجود إجراء معتمد لعزل الطاقة', rc: 'rc18' },
    { id: 'pr5', cat: 'process', types: ['stored_energy'], t: 'هل توجد خطوة موثقة لتأكيد تفريغ الضغط بقراءة على العداد؟', c: 'عدم وجود خطوة موثقة لتأكيد تفريغ الضغط', rc: 'rc18' },
    { id: 'pr6', cat: 'process', types: ['moving_equipment'], t: 'هل توجد خطة لتنظيم حركة المعدات والمشاة؟', c: 'عدم وجود خطة لتنظيم حركة المعدات والمشاة', rc: 'rc18' },
    { id: 'pr7', cat: 'process', types: ['moving_equipment'], t: 'هل السرعة داخل الموقع محددة وموضحة للسائق؟', c: 'عدم تحديد السرعة داخل الموقع', rc: 'rc18' },
    { id: 'pr8', cat: 'process', types: ['fire'], t: 'هل يوجد إجراء معتمد للأعمال الساخنة (Hot Work)؟', c: 'عدم وجود إجراء معتمد للأعمال الساخنة', rc: 'rc18' },
    { id: 'pr9', cat: 'process', types: ['fall'], t: 'هل يوجد إجراء معتمد للعمل على ارتفاع؟', c: 'عدم وجود إجراء معتمد للعمل على ارتفاع', rc: 'rc18' },
    { id: 'pr10', cat: 'process', types: ['chemical'], t: 'هل يوجد إجراء لتداول وتخزين المادة الكيميائية؟', c: 'عدم وجود إجراء لتداول المادة الكيميائية', rc: 'rc18' },
    { id: 'pr11', cat: 'process', types: ['pinch', 'ergonomic'], t: 'هل توجد خطوة لتأمين الأجزاء المتحركة قبل التنظيف أو الفك؟', c: 'عدم وجود خطوة لتأمين الأجزاء المتحركة قبل العمل', rc: 'rc18' },

    /* الأفراد */
    { id: 'pe1', cat: 'people', types: 'all', t: 'هل تلقى الفني تدريبًا على هذه المهمة تحديدًا؟', c: 'عدم تدريب الفني على المهمة', rc: 'rc04' },
    { id: 'pe2', cat: 'people', types: 'all', t: 'هل كان هناك مشرف موجود أثناء العمل؟', c: 'عدم وجود مشرف أثناء تنفيذ العمل', rc: 'rc13' },
    { id: 'pe3', cat: 'people', types: 'all', t: 'هل الفريق على دراية بمخاطر العملية؟', c: 'نقص الوعي بمخاطر العملية لدى الفريق', rc: 'rc07' },
    { id: 'pe4', cat: 'people', types: 'all', t: 'هل كان الوقت كافيًا للتنفيذ دون استعجال؟', c: 'الاستعجال في تنفيذ العمل', rc: 'rc24' },
    { id: 'pe5', cat: 'people', types: ['stored_energy'], t: 'هل الفني مدرب على أنظمة البخار أو الفك تحت الضغط؟', c: 'عدم تدريب الفني على أنظمة البخار والفك تحت الضغط', rc: 'rc04' },
    { id: 'pe6', cat: 'people', types: ['moving_equipment'], t: 'هل السائق مدرب ومعتمد على المعدة؟', c: 'عدم تدريب السائق واعتماده على المعدة', rc: 'rc04' },
    { id: 'pe7', cat: 'people', types: ['fire'], t: 'هل تلقى الفريق تدريبًا على الإخلاء واستخدام الطفايات؟', c: 'عدم تدريب الفريق على الإخلاء واستخدام الطفايات', rc: 'rc04' },
    { id: 'pe8', cat: 'people', types: ['fall'], t: 'هل العامل على ارتفاع مؤهل ومرتبط بنظام حماية؟', c: 'عدم تأهيل العامل للعمل على ارتفاع وعدم استخدام نظام حماية', rc: 'rc10' },
    { id: 'pe9', cat: 'people', types: ['chemical'], t: 'هل العامل المتعامل مع المادة مدرب على مخاطرها؟', c: 'عدم تدريب العامل على مخاطر المادة', rc: 'rc04' },
    { id: 'pe10', cat: 'people', types: ['ergonomic'], t: 'هل تلقى العامل تدريبًا على الرفع الآمن؟', c: 'عدم التدريب على الرفع الآمن', rc: 'rc04' },

    /* المواد */
    { id: 'ma1', cat: 'material', types: 'all', t: 'هل المادة أو قطعة الغيار مطابقة للمواصفات؟', c: 'عدم مطابقة المادة أو قطعة الغيار للمواصفات', rc: 'rc14' },
    { id: 'ma2', cat: 'material', types: ['chemical'], t: 'هل بطاقة بيانات السلامة (SDS) متاحة للفريق؟', c: 'عدم توفر بطاقة بيانات السلامة (SDS) للفريق', rc: 'rc07' },
    { id: 'ma3', cat: 'material', types: ['stored_energy'], t: 'هل الجوانات والفلانشات مطابقة ومركبة بشكل صحيح؟', c: 'عدم مطابقة الجوانات والفلانشات أو سوء تركيبها', rc: 'rc14' },
    { id: 'ma4', cat: 'material', types: ['chemical'], t: 'هل المادة مخزنة في مكان مناسب (فصل وتهوية)؟', c: 'تخزين المادة في مكان غير مناسب', rc: 'rc03' },
    { id: 'ma5', cat: 'material', types: ['fall'], t: 'هل مواد السقالة (الألواح والوصلات) سليمة؟', c: 'عدم سلامة مواد السقالة', rc: 'rc14' },
    { id: 'ma6', cat: 'material', types: ['fire'], t: 'هل المواد القابلة للاشتعال بعيدة عن مصادر الإشعال؟', c: 'تخزين مواد قابلة للاشتعال قرب مصادر إشعال', rc: 'rc03' },
    { id: 'ma7', cat: 'material', types: 'all', t: 'هل المواد الخطرة معلمة وموضوعة في مكانها الصحيح؟', c: 'عدم تعليم المواد الخطرة أو وضعها في غير مكانها', rc: 'rc03' },

    /* البيئة */
    { id: 'en1', cat: 'environment', types: 'all', t: 'هل مكان العمل منور ومهوى بشكل كافٍ؟', c: 'عدم كفاية الإضاءة أو التهوية', rc: 'rc06' },
    { id: 'en2', cat: 'environment', types: 'all', t: 'هل الأرضية نظيفة ومستوية وغير زلقة؟', c: 'عدم استواء الأرضية أو وجود أسطح زلقة', rc: 'rc27' },
    { id: 'en3', cat: 'environment', types: ['moving_equipment'], t: 'هل الرؤية عند التقاطع أو المسار واضحة وغير محجوبة؟', c: 'حجب الرؤية عند التقاطع', rc: 'rc30' },
    { id: 'en4', cat: 'environment', types: ['moving_equipment'], t: 'هل مسار المشاة مفصول عن مسار المعدات؟', c: 'عدم فصل مسار المشاة عن مسار المعدات', rc: 'rc30' },
    { id: 'en5', cat: 'environment', types: ['fall'], t: 'هل الفتحات والحواف محمية أو مغطاة؟', c: 'عدم حماية الفتحات والحواف', rc: 'rc33' },
    { id: 'en6', cat: 'environment', types: ['chemical'], t: 'هل توجد تهوية كافية في مكان تداول المادة؟', c: 'عدم كفاية التهوية في مكان تداول المادة', rc: 'rc06' },
    { id: 'en7', cat: 'environment', types: ['fire'], t: 'هل مخارج الطوارئ واضحة ومفتوحة؟', c: 'عدم وضوح مخارج الطوارئ أو إغلاقها', rc: 'rc33' },
    { id: 'en8', cat: 'environment', types: ['ergonomic'], t: 'هل يسمح المكان بوضعية عمل سليمة (ارتفاع ومساحة)؟', c: 'عدم ملاءمة المكان لوضعية عمل سليمة', rc: 'rc20' },

    /* الإدارة */
    { id: 'mg1', cat: 'management', types: 'all', t: 'هل يوجد إشراف ومتابعة من الإدارة على العمل؟', c: 'نقص في نظام الرقابة والإشراف الإداري على الأعمال', rc: 'rc13' },
    { id: 'mg2', cat: 'management', types: 'all', t: 'هل الصيانة الوقائية منتظمة؟', c: 'عدم انتظام الصيانة الوقائية', rc: 'rc21' },
    { id: 'mg3', cat: 'management', types: 'all', t: 'هل المسؤوليات موزعة بوضوح على الفريق؟', c: 'عدم وضوح توزيع المسؤوليات', rc: 'rc08' },
    { id: 'mg4', cat: 'management', types: 'all', t: 'هل يوجد نظام للإبلاغ عن المخاطر والأحداث الوشيكة؟', c: 'عدم وجود نظام للإبلاغ عن المخاطر', rc: 'rc08' },
    { id: 'mg5', cat: 'management', types: ['moving_equipment'], t: 'هل يوجد تنظيم مروري بالموقع (لوحات ومسارات ومراقبة سرعة)؟', c: 'عدم وجود تنظيم مروري بالموقع', rc: 'rc13' },
    { id: 'mg6', cat: 'management', types: ['stored_energy'], t: 'هل توجد متابعة لتطبيق إجراءات العزل والتصاريح؟', c: 'عدم وجود متابعة لتطبيق إجراءات العزل والتصاريح', rc: 'rc13' },
    { id: 'mg7', cat: 'management', types: ['fire'], t: 'هل يوجد تدريب وتوعية دورية على الحريق والإخلاء؟', c: 'عدم وجود تدريب دوري على الحريق والإخلاء', rc: 'rc04' }
  ];

  var W = 1060, H = 800, SPINE_Y = 400;
  var TOP_LABEL_Y = 56, TOP_TIP = 100, BOT_LABEL_Y = 744, BOT_TIP = 700;
  var RIB_DX = 132;                              /* إزاحة بداية الضلع على العمود */
  var LABEL_W = 152, LABEL_H = 36;
  var BOX_W = 172, LINE_H = 17, BOX_PAD = 9;

  var S = null, host = null;

  function blank() {
    var cats = {}, extra = {};
    CATS.forEach(function (c) { cats[c.id] = ['', '', '']; extra[c.id] = []; });
    return { effect: '', details: '', analyzed: false, type: '', qa: {}, checks: {}, qopen: {}, cats: cats, extra: extra, open: 'equipment' };
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && o.cats) {
          CATS.forEach(function (c) {
            var a = o.cats[c.id];
            if (!Array.isArray(a)) a = [];
            while (a.length < SLOTS) a.push('');
            o.cats[c.id] = a.slice(0, SLOTS);
            if (!Array.isArray(o.extra && o.extra[c.id])) { o.extra = o.extra || {}; o.extra[c.id] = []; }
          });
          o.effect = typeof o.effect === 'string' ? o.effect : '';
          o.details = typeof o.details === 'string' ? o.details : '';
          o.analyzed = !!o.analyzed;
          o.type = typeof o.type === 'string' ? o.type : '';
          o.qa = (o.qa && typeof o.qa === 'object') ? o.qa : {};
          o.checks = (o.checks && typeof o.checks === 'object') ? o.checks : {};
          o.qopen = (o.qopen && typeof o.qopen === 'object') ? o.qopen : {};
          return o;
        }
      }
      /* ترحيل من النسخة الأولى */
      var old = localStorage.getItem('ia.fishbone.v1');
      if (old) {
        var p = JSON.parse(old), n = blank();
        if (p && p.cats) {
          CATS.forEach(function (c) {
            var a = (p.cats[c.id] || []).filter(function (x) { return String(x || '').trim(); });
            n.cats[c.id] = [a[0] || '', a[1] || '', a[2] || ''];
            n.extra[c.id] = a.slice(3);
          });
        }
        n.effect = (p && p.effect) || '';
        n.details = '';
        return n;
      }
    } catch (e) {}
    return blank();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  function filled(list) { return (list || []).filter(function (x) { return String(x || '').trim(); }); }
  function catCauses(id) { return S.cats[id].slice(0, SLOTS); }
  function catShown(id) { return filled(catCauses(id)).length > 0; }
  function shownCount() { return CATS.filter(function (c) { return catShown(c.id); }).length; }


  function rcLabel(rcId) {
    try { return window.INCIDENT_TAXONOMY ? INCIDENT_TAXONOMY.label(rcId) : ''; } catch (e) { return ''; }
  }
  function rcForCause(catId, text) {
    var t = String(text || '').trim();
    if (!t) return '';
    for (var i = 0; i < QB.length; i++) {
      if (QB[i].cat === catId && String(QB[i].c || '').trim() === t) return QB[i].rc || '';
    }
    return '';
  }
  /* ---------- تقسيم النص على أسطر للرسمة ---------- */
  function wrap(txt, per) {
    var t = String(txt || '').replace(/\s+/g, ' ').trim();
    if (!t) return [];
    var words = t.split(' '), lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var cand = cur ? cur + ' ' + words[i] : words[i];
      if (cand.length <= per || !cur) { cur = cand; }
      else { lines.push(cur); cur = words[i]; }
    }
    if (cur) lines.push(cur);
    if (lines.length > 4) { lines = lines.slice(0, 4); lines[3] = lines[3].slice(0, per - 1) + '…'; }
    return lines;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------- الرسمة ---------- */
  function svgTextLines(lines, cx, cy, size, weight, fill, anchor) {
    var out = '', start = cy - (lines.length - 1) * LINE_H / 2 + size * 0.35;
    for (var i = 0; i < lines.length; i++) {
      out += '<text x="' + cx + '" y="' + (start + i * LINE_H) + '" font-family="' + FONT + '" font-size="' + size +
        '" font-weight="' + weight + '" fill="' + fill + '" text-anchor="' + (anchor || 'middle') +
        '" direction="rtl" style="direction:rtl">' + esc(lines[i]) + '</text>';
    }
    return out;
  }

  function diagram() {
    var hasTop = CATS.some(function (c) { return c.side === 'top' && catShown(c.id); });
    var hasBot = CATS.some(function (c) { return c.side === 'bottom' && catShown(c.id); });
    var y0 = hasTop ? 22 : SPINE_Y - 110;
    var y1 = hasBot ? H - 10 : SPINE_Y + 110;
    var vh = y1 - y0;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ' + y0 + ' ' + W + ' ' + vh + '" width="' + W + '" height="' + vh +
      '" font-family="' + FONT + '">';
    s += '<rect x="0" y="' + y0 + '" width="' + W + '" height="' + vh + '" fill="#FFFFFF"/>';

    /* العمود الفقري + السهم ناحية الراس */
    var headX = W - 200;
    s += '<line x1="28" y1="' + SPINE_Y + '" x2="' + (headX - 6) + '" y2="' + SPINE_Y + '" stroke="' + COL.spine +
      '" stroke-width="2.2" marker-end="url(#fbSpineArrow)"/>';
    s += '<defs>' +
      '<marker id="fbArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
      '<path d="M0,0 L10,5 L0,10 z" fill="' + COL.arrow + '"/></marker>' +
      '<marker id="fbSpineArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
      '<path d="M0,0 L10,5 L0,10 z" fill="' + COL.spine + '"/></marker></defs>';

    /* المشكلة (Effect) — ثابتة في الراس */
    var ex = W - 192, ew = 180, eh = 72, ey = SPINE_Y - eh / 2;
    s += '<rect x="' + ex + '" y="' + ey + '" width="' + ew + '" height="' + eh + '" rx="13" ry="13" fill="' + COL.orange +
      '" stroke="' + COL.orangeEdge + '" stroke-width="2"/>';
    var eff = wrap(S.effect, 22);
    if (!eff.length) eff = ['المشكلة (Effect)'];
    s += svgTextLines(eff, ex + ew / 2, ey + eh / 2, 13.5, 'bold', COL.ink);

    /* التصنيفات الستة */
    var order = CATS.filter(function (c) { return c.side === 'top'; }).map(function (c) { return c; })
      .concat(CATS.filter(function (c) { return c.side === 'bottom'; }).map(function (c) { return c; }));
    var topX = {}, botX = {};
    var xs = [W - 372, W - 604, W - 836];       /* من ناحية الراس للخارج */
    CATS.forEach(function (c, i) {
      var k = i % 3;
      if (c.side === 'top') topX[c.id] = xs[k]; else botX[c.id] = xs[k];
    });

    order.forEach(function (c) {
      if (!catShown(c.id)) return;              /* تصنيف فاضي = مش موجود في الرسمة */
      var top = c.side === 'top';
      var lx = top ? topX[c.id] : botX[c.id];
      var ly = top ? TOP_LABEL_Y : BOT_LABEL_Y;      /* مكان اسم التصنيف */
      var ty = top ? TOP_TIP : BOT_TIP;              /* طرف الضلع */
      var spineX = lx + RIB_DX + (top ? 0 : 74);   /* الضلوع السفلية متزحزحة شوية عشان متبانش خط واحد */
      /* الضلع */
      s += '<line x1="' + spineX + '" y1="' + SPINE_Y + '" x2="' + lx + '" y2="' + ty +
        '" stroke="' + COL.spine + '" stroke-width="1.9"/>';
      /* اسم التصنيف */
      s += '<rect x="' + (lx - LABEL_W / 2) + '" y="' + (ly - LABEL_H / 2) + '" width="' + LABEL_W + '" height="' + LABEL_H +
        '" rx="' + (LABEL_H / 2) + '" ry="' + (LABEL_H / 2) + '" fill="' + COL.orange + '" stroke="' + COL.orangeEdge + '" stroke-width="2"/>';
      s += svgTextLines([c.en + ' — ' + c.ar], lx, ly, 12.5, 'bold', COL.white);

      /* الأسباب: ٣ خانات بس زي ملفه، وكل سبب فاضي مش بيترسم */
      var t = [0.26, 0.50, 0.74];   /* Cause N.1 أقرب لاسم التصنيف زي ملفه */
      catCauses(c.id).forEach(function (txt, i) {
        var line = wrap(txt, 24);
        if (!line.length) return;
        var px = lx + (spineX - lx) * t[i];
        var py = ty + (SPINE_Y - ty) * t[i];
        var bh = BOX_PAD * 2 + LINE_H * (line.length - 1) + 20;
        var by = top ? py - 24 - bh : py + 24;
        /* سهم صغير من الضلع للمربع */
        s += '<line x1="' + px + '" y1="' + py + '" x2="' + px + '" y2="' + (top ? by + bh : by) +
          '" stroke="' + COL.arrow + '" stroke-width="1.4" marker-end="url(#fbArrow)"/>';
        s += '<rect x="' + (px - BOX_W / 2) + '" y="' + by + '" width="' + BOX_W + '" height="' + bh +
          '" rx="7" ry="7" fill="' + COL.cause + '" stroke="' + COL.causeEdge + '" stroke-width="1.6"/>';
        s += svgTextLines(line, px, by + bh / 2, 12, 'normal', COL.white);
      });
    });

    s += '</svg>';
    return s;
  }

  function hintText() {
    var miss = CATS.length - shownCount();
    if (!miss) return '';
    if (miss === 1) return 'تصنيف واحد لسه فاضي — هيظهر في الرسمة أول ما تكتب فيه أسباب';
    if (miss === 2) return 'تصنيفين لسه فاضيين — هيظهروا في الرسمة أول ما تكتب فيهم أسباب';
    return miss + ' تصنيفات لسه فاضية — هيظهروا في الرسمة أول ما تكتب فيهم أسباب';
  }


  /* ---------- أسئلة التصنيفات ---------- */
  var bound = false;
  function typeNow() { return String(caseGet().type || ''); }
  function qById(id) { for (var i = 0; i < QB.length; i++) if (QB[i].id === id) return QB[i]; return null; }
  function qsFor(catId) {
    var ty = typeNow();
    return QB.filter(function (q) { return q.cat === catId && (q.types === 'all' || q.types.indexOf(ty) >= 0); });
  }
  function aKey(qid) { return (typeNow() || 'none') + '|' + qid; }
  function ansOf(qid) { return S.checks[aKey(qid)] || ''; }
  function noCount(catId) {
    return qsFor(catId).filter(function (q) { return ansOf(q.id) === 'no'; }).length;
  }
  function placeCause(catId, text) {
    var t = String(text || '').trim(); if (!t) return;
    var arr = S.cats[catId];
    for (var i = 0; i < SLOTS; i++) { if (!String(arr[i] || '').trim()) { arr[i] = t; return; } }
    var ex = (S.extra[catId] = S.extra[catId] || []);
    for (var j = 0; j < ex.length; j++) { if (!String(ex[j] || '').trim()) { ex[j] = t; return; } }
    ex.push(t);
  }
  function removeCause(catId, text) {
    var t = String(text || '').trim(); if (!t) return;
    var arr = S.cats[catId];
    for (var i = 0; i < arr.length; i++) { if (String(arr[i] || '').trim() === t) { arr[i] = ''; return; } }
    var ex = S.extra[catId] || [];
    for (var j = 0; j < ex.length; j++) { if (String(ex[j] || '').trim() === t) { ex.splice(j, 1); return; } }
  }
  function setAnswer(qid, a) {
    var q = qById(qid); if (!q) return;
    var k = aKey(qid), prev = S.checks[k] || '';
    if (prev === a) {                       /* نفس الزرار تاني = إلغاء الإجابة */
      delete S.checks[k];
      if (prev === 'no') removeCause(q.cat, q.c);
    } else {
      if (prev === 'no') removeCause(q.cat, q.c);
      S.checks[k] = a;
      if (a === 'no') placeCause(q.cat, q.c);
    }
    save(); paint();
  }
  function qbtn(qid, a, label, cur) {
    return '<button type="button" class="fb-qbtn' + (cur === a ? ' on' : '') + '" data-q="' + qid + '" data-a="' + a + '">' + label + '</button>';
  }
  function checksPayload() {
    var out = [];
    CATS.forEach(function (c) {
      qsFor(c.id).forEach(function (q) {
        var a = ansOf(q.id);
        if (a) out.push({ cat: c.ar, q: q.t, a: a });
      });
    });
    return out;
  }

  function checksCard() {
    var cs = caseGet(), ty = typeNow();
    var total = 0, answered = 0, no = 0;
    CATS.forEach(function (c) {
      qsFor(c.id).forEach(function (q) {
        total++;
        var a = ansOf(q.id);
        if (a) answered++;
        if (a === 'no') no++;
      });
    });
    var h = '<div class="fb-card fb-qcard"><h3>أسئلة التصنيفات</h3>';
    if (!ty) {
      h += '<div class="fb-note">اختار نوع الحادثة في البلوك اللي فوق الأول — الأسئلة بتتغير حسب النوع، وهتلاقي هنا أسئلة النوع بس.</div>';
    } else {
      h += '<div class="fb-qsum">النوع: <b>' + esc(cs.typeLabel || ty) + '</b> — ' + total + ' سؤال مناسب للنوع ده. جاوبت على ' + answered +
        (no ? '، ومنهم <b>' + no + '</b> «لا» = ' + no + ' سبب اتولد في تصنيفه.' : '.') + '</div>';
    }
    CATS.forEach(function (c) {
      var qs = qsFor(c.id);
      if (!qs.length) return;
      var n = noCount(c.id);
      var open = S.qopen[c.id] === false ? '' : ' open';
      h += '<details class="fb-qcat" data-qcat="' + c.id + '"' + open + '><summary>' + esc(c.en + ' — ' + c.ar) +
        '<span class="fb-qn">' + qs.length + ' سؤال' + (n ? ' · ' + n + ' «لا»' : '') + '</span></summary>';
      h += '<div class="fb-qgrid">';
      qs.forEach(function (q) {
        var a = ansOf(q.id);
        h += '<div class="fb-q"><div class="fb-qt">' + esc(q.t) + '</div>' +
          (rcLabel(q.rc) ? '<div class="fb-qrc">السبب الجذري: ' + esc(rcLabel(q.rc)) + '</div>' : '') +
          '<div class="fb-qb">' +
          qbtn(q.id, 'yes', 'نعم', a) + qbtn(q.id, 'no', 'لا', a) + qbtn(q.id, 'na', 'لا ينطبق', a) + '</div></div>';
      });
      h += '</div></details>';
    });
    h += '<div class="fb-note">إجابة «لا» = فيه قصور في النقطة دي، وبتتحول لسبب في تصنيفه جاهز للرسمة (تقدر تعدّله أو تمسحه من تحت). ' +
      '«نعم» = الوضع سليم، مفيش سبب. «لا ينطبق» = النقطة دي مش من ضمن الحادثة. والكتابة اليدوية لسه شغالة عادي.</div></div>';
    return h;
  }

  /* ---------- الواجهة ---------- */
  function style() {
    if (document.getElementById('fb-style')) return;
    var st = document.createElement('style');
    st.id = 'fb-style';
    st.textContent =
      '.fb-wrap{display:flex;flex-direction:column;gap:14px}' +
      '.fb-card{background:#fff;border:1px solid #e2e8ee;border-radius:14px;padding:14px 15px}' +
      '.fb-card h3{margin:0 0 8px;font-size:16px;color:#8f1016}' +
      '.fb-svg{overflow-x:auto;border-radius:10px;background:#fff}' +
      '.fb-svg svg{display:block;min-width:760px;width:100%;height:auto}' +
      '.fb-hint{font-size:13px;color:#5B7285;margin:8px 2px 0;min-height:1px}' +
      '.fb-bar{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}' +
      '.fb-bar button,.fb-bar a{border:1px solid #d5dee3;background:#fff;color:#0b1622;border-radius:9px;padding:8px 13px;' +
      'font-family:inherit;font-size:14px;cursor:pointer;text-decoration:none}' +
      '.fb-bar .pri{background:#ED7D31;border-color:#ED7D31;color:#fff;font-weight:600}' +
      '.fb-ta{width:100%;box-sizing:border-box;border:1px solid #d5dee3;border-radius:9px;padding:8px 10px;' +
      'font-family:inherit;font-size:14px;line-height:1.7;resize:vertical;min-height:44px;direction:rtl}' +
      '.fb-slot{margin:0 0 9px}' +
      '.fb-sl{display:block;font-size:12px;color:#5B7285;margin:0 2px 3px}' +
      '.fb-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 10px;flex-wrap:wrap}' +
      '.fb-head b{font-size:15.5px}' +
      '.fb-st{font-size:12px;border-radius:20px;padding:3px 10px;background:#f1f5f8;color:#5B7285}' +
      '.fb-st.on{background:#fdece0;color:#b4530c}' +
      '.fb-add{border:1px dashed #c9d5de;background:#fbfdfe;color:#22303a;border-radius:9px;padding:7px 12px;' +
      'font-family:inherit;font-size:13.5px;cursor:pointer;margin-top:2px}' +
      '.fb-note{font-size:12.5px;color:#8a6d3b;background:#fff8e8;border:1px solid #f0e0b8;border-radius:9px;' +
      'padding:7px 10px;margin:8px 0 0}' +
      '.fb-x{margin:0 0 7px;display:flex;gap:6px;align-items:flex-start}' +
      '.fb-x .fb-ta{flex:1}' +
      '.fb-x button{border:1px solid #e6d2d2;background:#fff5f5;color:#8f1016;border-radius:8px;padding:8px 10px;cursor:pointer;font-family:inherit}' +
      '.fb-sum{font-size:13px;color:#3b4d5a;background:#f2f7fb;border:1px solid #dbe7f0;border-radius:9px;padding:8px 10px;margin-bottom:8px}' +
      '.fb-qgrid{display:grid;grid-template-columns:1fr 1fr;gap:4px 20px;align-items:start}' +
      '@media(max-width:760px){.fb-qgrid{grid-template-columns:1fr}}' +
      '.fb-qcat{display:block!important;width:100%!important;box-sizing:border-box;border:1px solid #e6eef4;border-radius:10px;margin:0 0 8px;padding:6px 10px;background:#fbfdfe}' +
      '.fb-qcat>summary{display:block;width:100%;box-sizing:border-box;cursor:pointer;font-size:14px;font-weight:600;color:#22303a;list-style:none}' +
      '.fb-qcat>summary::-webkit-details-marker{display:none}' +
      '.fb-qcat>summary::before{content:"▾ ";color:#ED7D31}' +
      '.fb-qcat:not([open])>summary::before{content:"▸ "}' +
      '.fb-qn{font-size:12px;color:#5B7285;font-weight:400;margin-inline-start:6px}' +
      '.fb-q{display:block;width:100%;box-sizing:border-box;padding:8px 0;border-top:1px dashed #e6eef4}' +
      '.fb-qt{display:block;width:100%;font-size:13.5px;line-height:1.7;color:#22303a;margin:0 0 6px;text-align:start}' +
      '.fb-qb{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-start;width:100%;margin-top:2px}' +
      '.fb-qbtn{border:1px solid #d5dee3;background:#fff;border-radius:8px;padding:5px 11px;font-family:inherit;font-size:12.5px;cursor:pointer;color:#3b4d5a}' +
      '.fb-qbtn.on{background:#eaf3fb;border-color:#2E75B6;color:#0b3d61;font-weight:600}' +
      '.fb-qbtn[data-a="no"].on{background:#ffe9e9;border-color:#b3141c;color:#8f1016}' +
      '.fb-qbtn[data-a="na"].on{background:#f0f0f0;border-color:#9aa7b1;color:#3b4d5a}' +
      '.fb-qsum{font-size:13px;color:#3b4d5a;background:#f2f7fb;border:1px solid #dbe7f0;border-radius:9px;padding:8px 10px;margin:0 0 9px}' +
      '.fb-qrc{display:block;width:100%;font-size:12px;color:#5B7285;margin:0 0 8px;text-align:start}' +
      '.fb-rc{font-size:11.5px;color:#8f1016;background:#fdf0ef;border:1px solid #f3d6d4;border-radius:7px;padding:2px 8px;display:inline-block;margin:4px 0 0}' +
      '.fb-printsum{display:none}' +
      '.fb-checks{display:flex;flex-direction:column;gap:6px}' +
      '.fb-type{font-size:13px;color:#3b4d5a;margin:0 0 9px;background:#eef5fb;border:1px solid #d8e6f2;border-radius:9px;padding:7px 10px}' +
      '.fb-type b{color:#8f1016}' +
      '.fb-chk{display:flex;gap:8px;align-items:flex-start;font-size:13.5px;line-height:1.7;background:#f7fafc;border:1px solid #e6eef4;border-radius:9px;padding:7px 10px}' +
      '.fb-chk b{color:#22303a;min-width:150px;flex:0 0 auto}' +
      '.fb-chk span{color:#3b4d5a}' +
      '.fb-chk.unclear{background:#fff8e8;border-color:#f0e0b8}.fb-chk.unclear span{color:#8a6d3b}' +
      '.fb-aist.ok{color:#1a7f45}.fb-aist.bad{color:#b3141c}' +
      '.fb-tabs{display:flex;gap:6px;flex-wrap:nowrap;margin:0 0 10px}' +
      '.fb-tab{flex:1 1 0;min-width:0;padding:9px 4px;border:1.5px solid #cfd9e1;border-radius:10px;background:#fff;color:#0b1622;font:inherit;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.fb-tab.on{background:#15803d;border-color:#0d5c2b;color:#fff}' +
      '.fb-cat{display:none}.fb-cat.on{display:block}' +
      '@media(max-width:600px){.fb-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}.fb-tab{width:auto;font-size:11.5px;padding:8px 1px}'
      + '.fb-wrap{padding-bottom:84px}.fb-catcard{padding-bottom:74px}'
      + '.fb-card{padding:11px 12px}.fb-wrap{gap:10px}.fb-catcard>h3{display:none}'
      + '.fb-effcard h3{font-size:12.5px;margin:0 0 5px}}' +
      '@media print{.fb-bar,.fb-hint,#fb-cats,#fb-effect,.fb-tabs,.fb-cat,.fb-cascard,.fb-effcard,.fb-catcard,.fb-qcard{display:none!important}' +
      '.fb-printsum{display:block!important}.fb-printsum h3{font-size:15px;margin:12px 0 6px}.fb-printsum ul{margin:0;padding-inline-start:20px;font-size:13px}' +
      '.fb-card{border:0!important;padding:0!important;margin:0!important;box-shadow:none!important}' +
      '.fb-card h3{display:none!important}' +
      '.fb-svg{overflow:visible!important}.fb-svg svg{min-width:0!important;width:100%!important}}';
    document.head.appendChild(st);
  }

  function statusOf(id) {
    return catShown(id) ? '<span class="fb-st on">ظاهر في الرسمة</span>' : '<span class="fb-st">فاضي — مش ظاهر في الرسمة</span>';
  }

  function paint() {
    style();
    var html = '';
    html += '<div class="fb-wrap">';
    var cs = caseGet();
    var catsHtml = '';
    var openCat = S.open || CATS[0].id;
    catsHtml += '<div class="fb-card fb-catcard"><h3>التصنيفات والأسباب</h3><div class="fb-tabs" id="fb-tabs">';
    CATS.forEach(function (c) {
      catsHtml += '<button type="button" class="fb-tab' + (c.id === openCat ? ' on' : '') + '" data-tab="' + c.id + '">' + esc(c.ar) + '</button>';
    });
    catsHtml += '</div><div id="fb-cats">';
    CATS.forEach(function (c, ci) {
      catsHtml += '<div class="fb-cat' + (c.id === openCat ? ' on' : '') + '" data-cat="' + c.id + '">';
      catsHtml += '<div class="fb-head"><b>' + esc(c.en + ' — ' + c.ar) + '</b><span id="st-' + c.id + '">' + statusOf(c.id) + '</span></div>';
      for (var i = 0; i < SLOTS; i++) {
        catsHtml += '<div class="fb-slot"><span class="fb-sl">Cause ' + (ci + 1) + '.' + (i + 1) + '</span>' +
          '<textarea class="fb-ta fb-c" data-cat="' + c.id + '" data-i="' + i + '" rows="1">' + esc(S.cats[c.id][i]) + '</textarea>' +
          (rcForCause(c.id, S.cats[c.id][i]) ? '<div class="fb-rc">السبب الجذري: ' + esc(rcLabel(rcForCause(c.id, S.cats[c.id][i]))) + '</div>' : '') +
          '</div>';
      }
      (S.extra[c.id] || []).forEach(function (t, j) {
        catsHtml += '<div class="fb-x"><textarea class="fb-ta fb-xc" data-cat="' + c.id + '" data-j="' + j + '" rows="1">' + esc(t) + '</textarea>' +
          '<button type="button" class="fb-del" data-cat="' + c.id + '" data-j="' + j + '" title="حذف">✕</button></div>';
      });
      catsHtml += '<button type="button" class="fb-add" data-cat="' + c.id + '">أضف سبب تاني (مش هيظهر في الرسمة)</button>';
      catsHtml += '</div>';
    });
    catsHtml += '</div></div>';
    html += '<div class="fb-card fb-effcard"><h3>المشكلة (Effect) <button type="button" class="ia-view" onclick="iaDiagram(\'fb-svg\')">شوف الرسمة</button></h3>' +
      '<textarea class="fb-ta" id="fb-effect" rows="2" placeholder="مثال: عامل وقع من سقالة أثناء تركيب مواسير">' + esc(S.effect) + '</textarea></div>';
    html += catsHtml;

    html += checksCard();

    var sum = '<div class="fb-printsum"><h3>تفاصيل الحادثة</h3><p>' + esc(cs.details || '—') + '</p>' +
      '<h3>نوع الحادثة: ' + esc(cs.typeLabel || '—') + '</h3>';
    if (cs.answers && cs.answers.length) {
      sum += '<ul>';
      cs.answers.forEach(function (row) {
        var lab = { yes: 'نعم', no: 'لا', unclear: 'مش واضح' }[row.a] || 'مش متجاوب';
        sum += '<li>' + esc(row.q) + ' — <b>' + esc(lab) + '</b>' + (String(row.note || '').trim() ? ' (' + esc(String(row.note).trim()) + ')' : '') + '</li>';
      });
      sum += '</ul>';
    }
    var nos = [];
    CATS.forEach(function (c) {
      qsFor(c.id).forEach(function (q) { if (ansOf(q.id) === 'no') nos.push(c.ar + ': ' + q.c); });
    });
    if (nos.length) {
      sum += '<h3>الأسئلة اللي إجابتها «لا» (' + nos.length + ')</h3><ul>';
      nos.forEach(function (x) { sum += '<li>' + esc(x) + '</li>'; });
      sum += '</ul>';
    }
    sum += '</div>';
    html += sum;

    html += '<div class="fb-card fb-figcard"><h3>الرسمة</h3><div class="fb-svg" id="fb-svg"></div>' +
      '<div class="fb-hint" id="fb-hint"></div>' +
      '<div class="fb-bar">' +
      '<button class="pri" id="fb-png" type="button">تنزيل صورة PNG</button>' +
      '<button id="fb-csv" type="button">تنزيل CSV</button>' +
      '<button id="fb-print" type="button">طباعة / PDF</button>' +
      '<button id="fb-clear" type="button">مسح الكل</button>' +
      '</div></div>';

    html += '<div class="fb-card fb-cascard"><h3>التحليل بالـAI</h3>' +
      '<div class="fb-sum">' + (cs.details.trim()
        ? 'الحادثة: ' + esc(cs.details.trim().slice(0, 150)) + (cs.details.trim().length > 150 ? '…' : '') +
          (cs.typeLabel ? ' — النوع: ' + esc(cs.typeLabel) : '')
        : 'لسه مفيش تفاصيل حادثة في البلوك اللي فوق.') + '</div>' +
      '<div class="fb-bar"><button class="pri" id="fb-ai" type="button">' + (S.analyzed ? 'حلّل تاني' : 'حلّل من تفاصيل الحادثة') + '</button>' +
      '<span class="fb-aist" id="fb-ai-st"></span></div>' +
      '<div class="fb-note">بيقرا العنوان والتفاصيل والنوع وإجابات الأسئلة من بلوك «الحادثة» اللي فوق، وبيملا الموديل كمسودة للمراجعة — تعدّل أو تمسح اللي مش مناسب.</div></div>';

    html += '</div>';
    host.innerHTML = html;

    document.getElementById('fb-effect').value = S.effect;
    document.getElementById('fb-svg').innerHTML = diagram();
    document.getElementById('fb-hint').textContent = hintText();

    if (!bound) {
      host.addEventListener('input', onInput);
      host.addEventListener('click', onClick);
      host.addEventListener('toggle', onToggle, true);
      bound = true;
    }
  }

  function refresh() {
    var box = document.getElementById('fb-svg');
    if (box) box.innerHTML = diagram();
    var h = document.getElementById('fb-hint');
    if (h) h.textContent = hintText();
    CATS.forEach(function (c) {
      var el = document.getElementById('st-' + c.id);
      if (el) el.outerHTML = '<span id="st-' + c.id + '">' + statusOf(c.id) + '</span>';
    });
  }

  function onToggle(e) {
    var d = e.target;
    if (!d || !d.classList || !d.classList.contains('fb-qcat')) return;
    S.qopen[d.getAttribute('data-qcat')] = !!d.open;
    save();
  }

  function onInput(e) {
    var t = e.target;
    if (!t || !t.classList) return;
    if (t.id === 'fb-effect') { S.effect = t.value; }
    else if (t.classList.contains('fb-c')) { S.cats[t.getAttribute('data-cat')][+t.getAttribute('data-i')] = t.value; }
    else if (t.classList.contains('fb-xc')) { S.extra[t.getAttribute('data-cat')][+t.getAttribute('data-j')] = t.value; }
    else return;
    save(); refresh();
  }

  function onClick(e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    var id = b.id;
    if (id === 'fb-ai') { runAI(); return; }
    if (id === 'fb-png') { toPNG(); return; }
    if (id === 'fb-csv') { toCSV(); return; }
    if (id === 'fb-print') { window.print(); return; }
    if (id === 'fb-clear') {
      if (!confirm('تمسح كل اللي مكتوب في الأداة؟')) return;
      S = blank(); save(); paint(); return;
    }
    if (b.classList.contains('fb-qbtn')) {
      setAnswer(b.getAttribute('data-q'), b.getAttribute('data-a'));
      return;
    }
    if (b.classList.contains('fb-tab')) {
      S.open = b.getAttribute('data-tab') || CATS[0].id; save(); paint(); return;
    }
    if (b.classList.contains('fb-add')) {
      var cid = b.getAttribute('data-cat');
      (S.extra[cid] = S.extra[cid] || []).push('');
      save(); paint(); return;
    }
    if (b.classList.contains('fb-del')) {
      var c2 = b.getAttribute('data-cat'), j = +b.getAttribute('data-j');
      S.extra[c2].splice(j, 1); save(); paint(); return;
    }
  }

  /* ---------- حلّل ووزّع (Workers AI) ---------- */
  function setAiStatus(msg, cls) {
    var el = document.getElementById('fb-ai-st');
    if (!el) return;
    el.textContent = msg || '';
    el.className = 'fb-aist' + (cls ? ' ' + cls : '');
  }

  function runAI() {
    var cs = caseGet();
    var d = String(cs.details || '').trim();
    if (d.length < 40) { setAiStatus('اكتب تفاصيل الحادثة في البلوك اللي فوق الأول (سطرين على الأقل).', 'bad'); return; }
    if (!cs.type) { setAiStatus('اختار نوع الحادثة في البلوك اللي فوق الأول.', 'bad'); return; }
    var has = S.effect.trim() || CATS.some(function (c) { return catShown(c.id); });
    if (has && !confirm('فيه كلام مكتوب بالفعل في المشكلة والأسباب. التحليل الجديد هيستبدله. نكمّل؟')) return;
    var btn = document.getElementById('fb-ai');
    if (btn) btn.disabled = true;
    setAiStatus('بيحلّل السرد والإجابات ويوزّع الأسباب…');
    fetch('/ia/fishbone', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ details: d, type: cs.type, answers: cs.answers || [], checks: checksPayload() })
    }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (out) {
        if (!out || !out.causes) throw new Error('bad');
        if (out.effect) S.effect = String(out.effect).slice(0, 160);
        S.analyzed = true;
        CATS.forEach(function (c) {
          var list = (out.causes[c.id] || []).filter(function (x) { return String(x || '').trim(); }).slice(0, SLOTS);
          S.cats[c.id] = [list[0] || '', list[1] || '', list[2] || ''];
        });
        S.analyzed = true;
        save(); paint();
        setAiStatus('تم التوزيع. راجع الأسباب وعدّل أو امسح اللي مش مناسب.', 'ok');
      })
      .catch(function () {
        var b2 = document.getElementById('fb-ai');
        if (b2) b2.disabled = false;
        setAiStatus('خدمة التحليل مش متاحة دلوقتي. تقدر تكمّل يدوي عادي، والكلام اللي كتبته محفوظ.', 'bad');
      });
  }

  /* ---------- تصدير ---------- */
  function download(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  /* صورة PNG للرسمة لوحدها بخلفية بيضا — زي SelectAll → Copy → لزق صورة في ملفه */
  function toPNG() {
    var svgEl = document.querySelector('#fb-svg svg');
    if (!svgEl) return;
    var vb = (svgEl.getAttribute('viewBox') || ('0 0 ' + W + ' ' + H)).split(/\s+/);
    var vw = +vb[2] || W, vhh = +vb[3] || H;
    var src = new XMLSerializer().serializeToString(svgEl);
    var blob = new Blob(['<?xml version="1.0" encoding="UTF-8"?>' + src], { type: 'image/svg+xml;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var img = new Image();
    var scale = 2;
    img.onload = function () {
      var cv = document.createElement('canvas');
      cv.width = vw * scale; cv.height = vhh * scale;
      var ctx = cv.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      if (cv.toBlob) cv.toBlob(function (b) { download(b, 'fishbone.png'); }, 'image/png');
      else { var a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = 'fishbone.png'; a.click(); }
    };
    img.onerror = function () { URL.revokeObjectURL(url); alert('الصورة ما اتعملتش. جرّب الطباعة بدلها.'); };
    img.src = url;
  }

  function toCSV() {
    var cs = caseGet();
    var rows = [['تحليل عظمة السمكة']];
    rows.push(['تفاصيل الحادثة', cs.details || '']);
    rows.push(['نوع الحادثة', cs.typeLabel || cs.type || '']);
    rows.push([]);
    rows.push(['أسئلة النوع', 'الإجابة', 'ملاحظة']);
    (cs.answers || []).forEach(function (r) {
      var lab = { yes: 'نعم', no: 'لا', unclear: 'مش واضح' }[r.a] || 'مش متجاوب';
      rows.push([r.q, lab, r.note || '']);
    });
    rows.push([]);
    rows.push(['أسئلة التصنيفات', 'التصنيف', 'الإجابة', 'السبب المولَّد']);
    CATS.forEach(function (c) {
      qsFor(c.id).forEach(function (q) {
        var a = ansOf(q.id);
        if (!a) return;
        rows.push([q.t, c.ar, { yes: 'نعم', no: 'لا', na: 'لا ينطبق' }[a] || '', a === 'no' ? q.c : '']);
      });
    });
    rows.push([]);
    rows.push(['التصنيف', 'Category', 'السبب', 'Cause', 'السبب الجذري (Root Cause)', 'ظاهر في الرسمة', 'Shown']);
    CATS.forEach(function (c, ci) {
      S.cats[c.id].slice(0, SLOTS).forEach(function (t, i) {
        rows.push([c.ar, c.en, t, 'Cause ' + (ci + 1) + '.' + (i + 1), rcLabel(rcForCause(c.id, t)), t.trim() ? 'نعم' : 'لا', t.trim() ? 'yes' : 'no']);
      });
      (S.extra[c.id] || []).forEach(function (t, j) {
        rows.push([c.ar, c.en, t, 'إضافي ' + (j + 1), 'لا', 'no']);
      });
    });
    var csv = '\uFEFF' + rows.map(function (r) {
      return r.map(function (x) { return '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');
    download(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'fishbone.csv');
  }

  /* ---------- مكان التقييم بالـAI (معطّل دلوقتي) ----------
     لما يتفعّل: نبعت السبب لنفس نقطة النهاية /ia/eval ونعرض الحكم زي الـWhy-Why. */
  function evaluateCause(cat, index) {
    if (!AI_ENABLED) return Promise.resolve(null);
    var cause = (S.cats[cat] || [])[index];
    return fetch('/ia/eval', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ what: S.effect, chain: [], level: 0, current: cause })
    }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }

  function caseSummaryText() {
    var cs = caseGet();
    var d = String(cs.details || '').trim();
    if (!d) return 'لسه مفيش تفاصيل حادثة في البلوك اللي فوق.';
    return 'الحادثة: ' + d.slice(0, 150) + (d.length > 150 ? '…' : '') + (cs.typeLabel ? ' — النوع: ' + cs.typeLabel : '');
  }
  function refreshCaseSum() {
    var el = document.querySelector('.fb-sum');
    if (el) el.textContent = caseSummaryText();
  }

  window.FISHBONE = {
    mount: function (el) {
      host = el; S = load(); bound = false; paint();
      if (window.INCIDENT_CASE && INCIDENT_CASE.onChange) INCIDENT_CASE.onChange(refreshCaseSum);
    },
    questions: function () { return QB; },
    evaluateCause: evaluateCause,
    aiEnabled: function () { return AI_ENABLED; }
  };
})();
