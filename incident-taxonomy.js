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
    { id: 'damage_only', ar: 'ضرر ممتلكات', en: 'Damage-Only' },
    { id: 'environmental', ar: 'حادث بيئي', en: 'Environmental' },
    { id: 'near_miss', ar: 'حادث وشيك', en: 'Near Miss' }
  ];
  /* نوع الإصابة (شدة الإصابة) — الأكواد الإنجليزية ثابتة للتصدير */
  var SEVERITIES = [
    { id: 'fac', ar: 'اصابة تتطلب عمل اسعافات اولية', en: 'FAC' },
    { id: 'mtc', ar: 'اصابة تتطلب تدخل طبي وعلاج', en: 'MTC' },
    { id: 'lti', ar: 'اصابة تتطلب وقت للتعافي', en: 'LTI' },
    { id: 'rwc', ar: 'اصابة مقيدة للقيام بنفس العمل مرة اخري', en: 'RWC' }
  ];
  /* ضرر الممتلكات */
  var DAMAGE_TYPES = [
    { id: 'material', ar: 'فقد المواد', en: 'Material' },
    { id: 'product', ar: 'فقد المنتجات', en: 'Product' },
    { id: 'asset', ar: 'فقد (الاصول)المباني', en: 'Asset' },
    { id: 'fire', ar: 'حريق', en: 'Fire' }
  ];
  /* الحادث البيئي */
  var ENV_TYPES = [
    { id: 'oil_spill', ar: 'انسكاب زيوت', en: 'Oil spillage' },
    { id: 'chem_spill', ar: 'انسكاب مواد كيميائية', en: 'Chemical spillage' },
    { id: 'sewage_spill', ar: 'انسكاب في الصرف', en: 'Sewage spillage' },
    { id: 'air_pollution', ar: 'تلوث هواء', en: 'Air pollution' }
  ];
  var INJURY_TYPES = [
    { id: 'amputation', ar: 'بتر', en: 'Amputations' },
    { id: 'bruises', ar: 'كدمات', en: 'Bruises' },
    { id: 'chem_burn', ar: 'حروق كيميائية / التآكلات', en: 'Chemical burns/corrosions' },
    { id: 'cuts', ar: 'الجروح الصغيرة', en: 'Cuts' },
    { id: 'disability', ar: 'الاعاقة', en: 'Disability' },
    { id: 'fatality', ar: 'الوفاة', en: 'Fatality' },
    { id: 'fractures', ar: 'الكسور', en: 'Fractures' },
    { id: 'occupational', ar: 'الأمراض المهنية', en: 'Occupational diseases' },
    { id: 'soreness', ar: 'الوجع, الألم', en: 'Soreness, pain' },
    { id: 'sprains', ar: 'الألتواءات', en: 'Sprains' },
    { id: 'thermal', ar: 'الحروق بالحرارة', en: 'Thermal burns' },
    { id: 'asphyxiation', ar: 'الاختناق', en: 'Asphyxiation' },
    { id: 'electric', ar: 'الصدمة الكهربية', en: 'Electric Shock' },
    { id: 'foreign', ar: 'دخول جسم غريب', en: 'Foreign Body' },
    { id: 'hearing', ar: 'ضعف السمع او فقدانه', en: 'Hearing Loss or Impairment' },
    { id: 'inflammation', ar: 'الالتهابات', en: 'Inflammation' },
    { id: 'laceration', ar: 'التمزقات الجلدية', en: 'Laceration' },
    { id: 'eye_loss', ar: 'فقد احدي العينين', en: 'Loss of an Eye' },
    { id: 'stress', ar: 'الاجهاد العقلي', en: 'Mental Stress' },
    { id: 'multiple_phys', ar: 'اصابات جسدية متعددة فقط', en: 'Multiple Physical Injuries Only' },
    { id: 'no_injury', ar: 'بدون اصابات جسدية', en: 'No Physical Injury' },
    { id: 'mental_disorder', ar: 'اضطراب عقلي', en: 'Mental Disorder' }
  ];
  /* القائمة القصيرة لطبيعة الإصابة لما نوع الإصابة «إسعافات أولية» */
  var FAC_NATURE = ['bruises', 'thermal', 'cuts', 'soreness', 'sprains', 'inflammation', 'laceration'];
  var BODY_PARTS = [
    { id: 'ankle', ar: 'الكاحل', en: 'Ankle' },
    { id: 'arm', ar: 'الذراع', en: 'Arm' },
    { id: 'back', ar: 'الظهر', en: 'Back' },
    { id: 'body_systems', ar: 'اجهزة الجسم', en: 'Body systems' },
    { id: 'eye', ar: 'العين', en: 'Eye' },
    { id: 'face', ar: 'الوجه', en: 'Face' },
    { id: 'foot', ar: 'القدم', en: 'Foot' },
    { id: 'hand', ar: 'اليد', en: 'Hand' },
    { id: 'head', ar: 'الرأس', en: 'Head' },
    { id: 'knee', ar: 'الركبة', en: 'Knee' },
    { id: 'leg', ar: 'الساق', en: 'Leg' },
    { id: 'multiple', ar: 'اماكن متعددة', en: 'Multiple' },
    { id: 'neck', ar: 'الرقبة', en: 'Neck' },
    { id: 'nose', ar: 'الأنف', en: 'Nose' },
    { id: 'pelvis', ar: 'الحوض', en: 'Pelvis' },
    { id: 'shoulder', ar: 'الكتف', en: 'Shoulder' },
    { id: 'toe', ar: 'اصابع,اظافر القدم', en: 'Toe, toenail' },
    { id: 'trunk', ar: 'الجذع', en: 'Trunk' },
    { id: 'wrist', ar: 'الرسغ', en: 'Wrist' }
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
    severities: SEVERITIES,
    damageTypes: DAMAGE_TYPES,
    envTypes: ENV_TYPES,
    injuryTypes: INJURY_TYPES,
    facNature: FAC_NATURE,
    bodyParts: BODY_PARTS,
    incidentTypes: INCIDENT_TYPES,
    rc: function (id) { return byId[id] || null; },
    label: function (id) {
      var r = byId[id];
      return r ? (r.ar + ' — ' + r.en) : '';
    }
  };
})();
