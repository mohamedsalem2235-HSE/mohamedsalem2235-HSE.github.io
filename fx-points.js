/* بنود فحص الطفايات حسب النوع — مرجع بصري لكل نوع مع نقاط الفحص.
   الصور والبنود مأخوذة من الرسومات اللي بعتها محمد نجيب (٨ رسومات).
   الربط بالكود: CODEMAP[الكود] = مفتاح النوع. لحد ما شيت الأكواد يوصل، الربط بيتعمل
   من النوع والسعة المسجلين في حصر الطفايات (fx-data.json) — ومفيش أي تخمين. */
(function () {
  var TYPES = {
    fm200: {
      name: 'FM200 — إطفاء غمر كلي',
      img: 'ext-fm200.jpg',
      items: [
        'سلامة البدن الخارجي للاسطوانة',
        'سلامة الأحزمة والحوامل',
        'مؤشر الضغط في المدى الأخضر',
        'المشغل الكهربائي واليدوي (Solenoid)',
        'خراطيم التفريغ ومجمع المواسير (Manifold)',
        'كارت الفحص الدوري'
      ]
    },
    co2_flood: {
      name: 'CO2 — إطفاء غمر كلي',
      img: 'ext-co2-flood-black.jpg',
      img2: 'ext-co2-flood-red.jpg',
      items: [
        'سلامة البدن الخارجي للاسطوانات',
        'الحوامل وأحزمة التثبيت',
        'رأس التشغيل والمشغل (Actuator)',
        'خراطيم التفريغ ومجمع المواسير (Manifold)',
        'فحص الوزن للتأكد من كمية الغاز',
        'كارت الفحص الدوري',
        'المشغل الهوائي/الكهربائي (في نسخة الاسطوانات الحمراء)',
        'نظافة الطفاية / الأسطوانة — هل تم عمل النظافة؟'
      ]
    },
    powder: {
      name: 'طفاية بودرة محمولة',
      img: 'ext-powder.jpg',
      /* بند الضغط على الرسمة: النص في مكان واحد يتغيّر من هنا */
      labels: [{ t: 'الضغط', v: 'من 11.5 لـ 17.5 بار', x: 49, y: 41.5 }],
      items: [
        'البدن الخارجي',
        'وحدة الرأس',
        'تيلة الأمان',
        'مؤشر الضغط',
        'الخرطوم والقاذف',
        'سلامة الحامل',
        'كارت المرور الشهري'
      ]
    },
    co2_hand: {
      name: 'طفاية ثاني أكسيد الكربون (CO2) محمولة',
      img: 'ext-co2-hand.jpg',
      items: [
        'البدن الخارجي',
        'مكبس الغلق والفتح',
        'تيلة الأمان',
        'الخرطوم والقاذف',
        'سلامة الحامل',
        'كارت المرور الشهري'
      ]
    },
    powder_trolley: {
      name: 'طفاية بودرة كبيرة (٥٠ كجم) على عجل',
      img: 'ext-powder-trolley.jpg',
      items: [
        'سلامة البدن الخارجي',
        'وحدة الرأس وتيلة الأمان',
        'مؤشر الضغط',
        'سلامة الخرطوم والقاذف',
        'سلامة العجل والشاسيه',
        'كارت المرور الشهري'
      ]
    },
    foam_trolley: {
      name: 'طفاية فوم كبيرة (٤٥ لتر) على عجل',
      img: 'ext-foam-trolley.jpg',
      items: [
        'سلامة البدن الخارجي',
        'وحدة الرأس وتيلة الأمان',
        'زر الضغط',
        'سلامة الخرطوم والقاذف',
        'سلامة العجل والشاسيه',
        'كارت المرور الشهري'
      ]
    },
    foam: {
      name: 'طفاية فوم ٩ لتر',
      img: 'ext-foam.jpg',
      items: [
        'البدن الخارجي',
        'وحدة الرأس',
        'تيلة الأمان',
        'زر الضغط',
        'الخرطوم والقاذف',
        'سلامة الحامل',
        'كارت المرور الشهري'
      ]
    }
  };

  /* بند إلزامي في كل الأنواع (قرار محمد نجيب) */
  var CLEAN_ITEM = 'نظافة الطفاية / الأسطوانة — هل تم عمل النظافة؟';
  Object.keys(TYPES).forEach(function (k) {
    if (TYPES[k].items.indexOf(CLEAN_ITEM) < 0) TYPES[k].items.push(CLEAN_ITEM);
  });

  /* يتعبأ لما يوصل شيت الأكواد: { "EXT-001": "powder", ... } */
  var CODEMAP = {};

  function kg(cap) {
    var m = String(cap || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).match(/(\d+(?:\.\d+)?)/);
    return m ? parseFloat(m[1]) : null;
  }
  function isLitres(cap) { return /لتر|لترا|liter|litre/i.test(String(cap || '')); }

  /* بيرجّع {key, why} — key فاضي يعني مفيش ربط، والسبب بيظهر على الشاشة */
  function pick(unit) {
    if (!unit) return { key: '', why: 'مفيش بيانات للطفاية.' };
    var byCode = CODEMAP[unit.id];
    if (byCode && TYPES[byCode]) return { key: byCode, why: 'من شيت الأكواد' };
    var t = String(unit.type || '').trim();
    var cap = unit.capacity || '';
    var n = kg(cap);
    if (/FM\s*200/i.test(t)) return { key: 'fm200', why: 'من النوع المسجل' };
    if (/CO2/i.test(t)) {
      if (/غمر|منظومة|اسطوان/i.test(t + ' ' + cap) || (n && n > 10 && !isLitres(cap))) return { key: 'co2_flood', why: 'من النوع المسجل' };
      return { key: 'co2_hand', why: 'من النوع المسجل' };
    }
    if (/فوم|foam/i.test(t)) {
      if (isLitres(cap) && n && n >= 20) return { key: 'foam_trolley', why: 'من النوع المسجل' };
      return { key: 'foam', why: 'من النوع المسجل' };
    }
    if (/بودرة|powder/i.test(t)) {
      if (n && n >= 20) return { key: 'powder_trolley', why: 'من النوع المسجل' };
      return { key: 'powder', why: 'من النوع المسجل' };
    }
    return { key: '', why: 'النوع المسجل مش مربوط بصورة وبنود لحد ما شيت الأكواد يوصل.' };
  }

  window.FXPOINTS = { TYPES: TYPES, CODEMAP: CODEMAP, pick: pick };
})();
