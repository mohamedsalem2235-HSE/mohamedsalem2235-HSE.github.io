/* جدول تصنيف الحوادث الرسمي (شركة محمد) — القايمة المرجعية الواحدة لكل الأدوات.
   الأسباب الجذرية (Root Cause) زي ما هي في الجدول، بالعربي والإنجليزي، وبنفس ترتيبه.
   أي أداة بتولّد سبب لازم ترجّعه على واحد من الأسباب دي عشان التحليل يستخدم نفس مصطلحات الإحصاء. */
(function () {
  var RC = [
    { id: 'rc01', en: 'Defective equipment or tool', ar: 'معدة أو أداة معيبة' },
    { id: 'rc02', en: 'Equipment or tool not suitable for task', ar: 'معدات أو أدوات غير مناسبة للمهمة' },
    { id: 'rc03', en: 'Poor housekeeping', ar: 'سوء مستوى النظافة' },
    { id: 'rc04', en: 'Improper/inadequate Training', ar: 'تدريب غير مناسب أو غير كافٍ' },
    { id: 'rc05', en: 'Incorrect use of tools selection', ar: 'اختيار أو استخدام غير صحيح للأدوات' },
    { id: 'rc06', en: 'Inadequate illumination/ventilation', ar: 'إضاءة أو تهوية غير كافية' },
    { id: 'rc07', en: 'Lack of awareness', ar: 'نقص الوعي' },
    { id: 'rc08', en: 'Lack of communication', ar: 'نقص التواصل' },
    { id: 'rc09', en: 'Lack of contractor management', ar: 'نقص إدارة المقاولين' },
    { id: 'rc10', en: 'Lack of competency', ar: 'نقص الكفاءة' },
    { id: 'rc11', en: 'Lack of preparation', ar: 'نقص التحضير' },
    { id: 'rc12', en: 'Lack of resources', ar: 'نقص الموارد' },
    { id: 'rc13', en: 'Lack of supervision', ar: 'نقص الإشراف' },
    { id: 'rc14', en: 'Defective material', ar: 'مادة معيبة' },
    { id: 'rc15', en: 'Mechanical failure', ar: 'فشل ميكانيكي' },
    { id: 'rc16', en: 'Mental Distractions', ar: 'التشتيت الذهني' },
    { id: 'rc17', en: 'Negligent Safety Procedures', ar: 'إهمال إجراءات السلامة' },
    { id: 'rc18', en: 'No or poor procedures', ar: 'عدم وجود إجراءات أو إجراءات رديئة' },
    { id: 'rc19', en: 'Overconfidence', ar: 'الثقة المفرطة' },
    { id: 'rc20', en: 'Poor equipment or tool placement', ar: 'الوضع أو الاستخدام غير المناسب للأدوات' },
    { id: 'rc21', en: 'Poor maintenance or design', ar: 'سوء الصيانة أو التصميم' },
    { id: 'rc22', en: 'PPE not available', ar: 'عدم توافر معدات الوقاية الشخصية' },
    { id: 'rc23', en: 'PPE not suitable for the task', ar: 'معدات وقاية غير مناسبة للمهمة' },
    { id: 'rc24', en: 'Rushing', ar: 'التسرع' },
    { id: 'rc25', en: 'Shortcuts', ar: 'الاختصارات' },
    { id: 'rc26', en: 'Slipped/broken/worn Tool', ar: 'انزلاق أو كسر أو اهتراء الأداة' },
    { id: 'rc27', en: 'Slippery Working Surfaces', ar: 'السطح المنزلق' },
    { id: 'rc28', en: 'Tool not available', ar: 'عدم توفر الأداة' },
    { id: 'rc29', en: 'Unsafe Action', ar: 'التصرف غير آمن' },
    { id: 'rc30', en: 'Unsafe Condition', ar: 'البيئة غير آمنة' },
    { id: 'rc31', en: 'Other', ar: 'أخرى' },
    { id: 'rc32', en: 'poor connection', ar: 'توصيل غير جيد' },
    { id: 'rc33', en: 'Lack of protection', ar: 'نقص الحماية' }
  ];
  var byId = {};
  RC.forEach(function (r) { byId[r.id] = r; });


  var CLASSIFICATIONS = [
    { id: 'injury', ar: 'إصابة', en: 'Injury' },
    { id: 'damage_only', ar: 'ضرر بالممتلكات فقط', en: 'Damage-Only' },
    { id: 'environmental', ar: 'حادث بيئي', en: 'Environmental' },
    { id: 'near_miss', ar: 'حادث وشيك بدون إصابة', en: 'Near Miss' },
    { id: 'lti', ar: 'إصابة غياب عن العمل (LTI)', en: 'LTI' },
    { id: 'rwc', ar: 'إصابة عمل بديل (RWC)', en: 'RWC' },
    { id: 'fac', ar: 'إسعافات أولية (FAC)', en: 'FAC' },
    { id: 'mtc', ar: 'علاج طبي (MTC)', en: 'MTC' },
    { id: 'asset', ar: 'تلف أصول (Assd)', en: 'Asset damage' }
  ];
  var INJURY_TYPES = [
    { id: 'amputation', ar: 'بتر', en: 'Amputations' },
    { id: 'bruises', ar: 'كدمات', en: 'Bruises' },
    { id: 'chem_burn', ar: 'حروق أو تآكل كيميائي', en: 'Chemical burns/corrosions' },
    { id: 'cuts', ar: 'جروح قطعية', en: 'Cuts' },
    { id: 'disability', ar: 'إعاقة', en: 'Disability' },
    { id: 'fatality', ar: 'وفاة', en: 'Fatality' },
    { id: 'fractures', ar: 'كسور', en: 'Fractures' },
    { id: 'occupational', ar: 'أمراض مهنية', en: 'Occupational diseases' },
    { id: 'soreness', ar: 'ألم أو وجع', en: 'Soreness, pain' },
    { id: 'sprains', ar: 'التواء أو شد', en: 'Sprains/strains' },
    { id: 'thermal', ar: 'حروق حرارية', en: 'Thermal burns' },
    { id: 'asphyxiation', ar: 'اختناق', en: 'Asphyxiation' },
    { id: 'electric', ar: 'صعق كهربائي', en: 'Electric Shock' },
    { id: 'foreign', ar: 'جسم غريب', en: 'Foreign Body' },
    { id: 'hearing', ar: 'فقد أو ضعف السمع', en: 'Hearing loss or impairment' },
    { id: 'inflammation', ar: 'التهاب', en: 'Inflammation' },
    { id: 'laceration', ar: 'تمزق جرحي', en: 'Laceration' },
    { id: 'eye_loss', ar: 'فقد إحدى العينين', en: 'Loss of an eye' },
    { id: 'stress', ar: 'إجهاد نفسي', en: 'Mental Stress' },
    { id: 'multiple_phys', ar: 'إصابات جسدية متعددة فقط', en: 'Multiple Physical Injuries Only' },
    { id: 'no_injury', ar: 'بدون إصابة جسدية', en: 'No Physical Injury' },
    { id: 'mental_disorder', ar: 'اضطراب عقلي', en: 'Mental Disorder' }
  ];
  var BODY_PARTS = [
    { id: 'head', ar: 'الرأس', en: 'Head' },
    { id: 'face', ar: 'الوجه', en: 'Face' },
    { id: 'eye', ar: 'العين', en: 'Eye' },
    { id: 'nose', ar: 'الأنف', en: 'Nose' },
    { id: 'neck', ar: 'الرقبة', en: 'Neck' },
    { id: 'shoulder', ar: 'الكتف', en: 'Shoulder' },
    { id: 'arm', ar: 'الذراع', en: 'Arm' },
    { id: 'wrist', ar: 'الرسغ', en: 'Wrist' },
    { id: 'hand', ar: 'اليد', en: 'Hand' },
    { id: 'back', ar: 'الظهر', en: 'Back' },
    { id: 'trunk', ar: 'الجذع', en: 'Trunk' },
    { id: 'chest', ar: 'الصدر', en: 'Chest' },
    { id: 'pelvis', ar: 'الحوض', en: 'Pelvis' },
    { id: 'thigh', ar: 'الفخذ', en: 'Thigh' },
    { id: 'knee', ar: 'الركبة', en: 'Knee' },
    { id: 'leg', ar: 'الساق', en: 'Leg' },
    { id: 'ankle', ar: 'الكاحل', en: 'Ankle' },
    { id: 'foot', ar: 'القدم', en: 'Foot' },
    { id: 'toe', ar: 'أصابع القدم', en: 'Toe, toenail' },
    { id: 'body_systems', ar: 'أجهزة الجسم', en: 'Body systems' },
    { id: 'multiple', ar: 'أماكن متعددة', en: 'Multiple' }
  ];
  /* نوع الحادث: دمج قايمة الأداة + قايمة تطبيق التصنيف + قايمة قانون العمل، بدون تكرار */
  var INCIDENT_TYPES = [
    { id: 'fire', ar: 'حريق / حرق', en: 'Fire / burn', tool: 'fire' },
    { id: 'electric', ar: 'صعق كهربائي', en: 'Electric shock', tool: 'stored_energy' },
    { id: 'collapse', ar: 'انهيار', en: 'Collapse', tool: 'other' },
    { id: 'explosion', ar: 'انفجار', en: 'Explosion', tool: 'stored_energy' },
    { id: 'hazmat', ar: 'تسرب مواد خطرة', en: 'Hazardous material spill', tool: 'chemical' },
    { id: 'crowd', ar: 'تنقل المشاة أو التزاحم', en: 'Pedestrian movement / crowding', tool: 'other' },
    { id: 'stored_energy', ar: 'طاقة مخزنة (بخار/ضغط/كهرباء)', en: 'Stored energy', tool: 'stored_energy' },
    { id: 'moving_equipment', ar: 'تصادم معدة متحركة', en: 'Moving equipment collision', tool: 'moving_equipment' },
    { id: 'fall', ar: 'سقوط من ارتفاع', en: 'Fall from height', tool: 'fall' },
    { id: 'fall_object', ar: 'سقوط أشياء', en: 'Falling objects', tool: 'fall' },
    { id: 'chemical', ar: 'مادة كيميائية', en: 'Chemical', tool: 'chemical' },
    { id: 'pinch', ar: 'انحشار / معدة دوارة', en: 'Pinch / rotating equipment', tool: 'pinch' },
    { id: 'ergonomic', ar: 'إجهاد يدوي', en: 'Manual handling', tool: 'ergonomic' },
    { id: 'other', ar: 'أخرى', en: 'Other', tool: 'other' }
  ];

  window.INCIDENT_TAXONOMY = {
    rootCauses: RC,
    classifications: CLASSIFICATIONS,
    injuryTypes: INJURY_TYPES,
    bodyParts: BODY_PARTS,
    incidentTypes: INCIDENT_TYPES,
    rc: function (id) { return byId[id] || null; },
    label: function (id) {
      var r = byId[id];
      return r ? (r.ar + ' — ' + r.en) : '';
    }
  };
})();
