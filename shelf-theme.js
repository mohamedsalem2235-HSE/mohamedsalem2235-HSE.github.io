/* ثيمات الموقع — محمد نجيب (2026-12-17، اتحدّثت 2026-12-17 مساءً)
   «الحالي»: الشكل الأصلي. «المكتبة»: نفس التابات على رفوف. «لوحة العمل»: عمودين بأيقونات كبيرة
   على طريقة شاشة نماذج Falcony، مع شريط أرقام من سجلاته وزر «سجّل ملاحظة».
   الاختيار محفوظ على نفس الجهاز (localStorage) ويرجع للشكل الحالي لو اتمسحت بيانات الموقع.
   لإضافة ثيم جديد: ضيف عنصر في THEMES وابني الشكل بتاعه في apply(). */
(function () {
  var KEY = 'fx.theme';
  var THEMES = [
    { id: 'shelf', name: 'الرفوف' },
    { id: 'classic', name: 'الكلاسيك' },
    { id: 'board', name: 'مجلة' },
    { id: 'dark', name: 'الليلي' }
  ];

  var ICONS = {
    slides: '<rect x="2.6" y="4.4" width="18.8" height="12.4" rx="2" fill="none" stroke="#4a2f14" stroke-width="1.8"/><path d="M10 8.2l5.2 2.9-5.2 2.9z" fill="#b3141c"/><path d="M12 17v3M8.4 20.6h7.2" stroke="#4a2f14" stroke-width="1.8" stroke-linecap="round"/>',
    cal: '<rect x="3.4" y="5" width="17.2" height="15.4" rx="2.4" fill="none" stroke="#4a2f14" stroke-width="1.8"/><path d="M3.4 9.4h17.2" stroke="#4a2f14" stroke-width="1.8"/><path d="M8 3.2v3.4M16 3.2v3.4" stroke="#4a2f14" stroke-width="1.8" stroke-linecap="round"/><path d="M7 12.4h3.2v3.2H7z" fill="#b3141c"/>',
    house: '<path d="M12 3 2.6 11.2h2.6V21h5.2v-5.6h3.2V21h5.2v-9.8h2.6z" fill="#4a2f14"/>',
    gauge: '<path d="M12 5a8 8 0 0 0-8 8h2.4a5.6 5.6 0 1 1 11.2 0H20a8 8 0 0 0-8-8z" fill="#4a2f14"/><path d="M12 13.2 16 8.4l-2.4 5.6z" fill="#b3141c"/><circle cx="12" cy="13.4" r="1.8" fill="#4a2f14"/>',
    tasks: '<path d="M8.6 3.4h6.8v3H8.6z" fill="#4a2f14"/><path d="M5.6 5.2h2.2v2.6h8.4V5.2h2.2c.7 0 1.2.5 1.2 1.2v13c0 .7-.5 1.2-1.2 1.2H5.6c-.7 0-1.2-.5-1.2-1.2v-13c0-.7.5-1.2 1.2-1.2z" fill="none" stroke="#4a2f14" stroke-width="1.8"/><path d="M8 11h1.2v1.2H8zM8 14.4h1.2v1.2H8zM8 17.8h1.2V19H8z" fill="#2b6a44"/><path d="M10.8 11.4h6M10.8 14.8h6M10.8 18.2h4.4" stroke="#4a2f14" stroke-width="1.6" stroke-linecap="round"/>',
    login: '<path d="M4.4 3.8h7.2v16.4H4.4z" fill="none" stroke="#4a2f14" stroke-width="1.8"/><circle cx="9.6" cy="12" r="1.1" fill="#4a2f14"/><path d="M12.6 12h8" stroke="#b3141c" stroke-width="2.2" stroke-linecap="round"/><path d="M17.4 8.2 21.4 12l-4 3.8z" fill="#b3141c"/>',
    hazard: '<path d="M12 3.4 22 20.4H2z" fill="#e0a02c"/><path d="M11 9h2v5.6h-2z" fill="#3a2408"/><circle cx="12" cy="17.2" r="1.3" fill="#3a2408"/>',
    helmet: '<path d="M12 4.2c-4.2 0-7.4 3.2-7.6 7.4h15.2C19.4 7.4 16.2 4.2 12 4.2z" fill="#e8b93f"/><path d="M3 12.6h18a1.4 1.4 0 0 1 1.4 1.4v1.6H1.6V14A1.4 1.4 0 0 1 3 12.6z" fill="#d99c1f"/><path d="M10.8 5.4c.3-1.6 2.1-1.6 2.4 0" stroke="#4a2f14" stroke-width="1.4" fill="none"/>',
    scales: '<path d="M11.1 4h1.8v16h-1.8z" fill="#4a2f14"/><path d="M3.4 6.6h17.2v1.8H3.4z" fill="#4a2f14"/><path d="M6.2 8.4 2.6 15h7.2z" fill="#2b6a44"/><path d="M17.8 8.4 14.2 15h7.2z" fill="#2b6a44"/><path d="M7.6 19.4h8.8v1.6H7.6z" fill="#4a2f14"/>',
    tools: '<path d="M13.2 2.4a4.6 4.6 0 0 0-4 6.8L2.6 15.8a2.2 2.2 0 0 0 3.1 3.1l6.6-6.6a4.6 4.6 0 0 0 6.8-4l-3 1.7-2.1-.9-.9-2.1z" fill="#8a8f96"/><path d="M15.4 13.4 21.4 19.4" stroke="#b3141c" stroke-width="3" stroke-linecap="round"/><path d="M14.2 3.6 20.4 9.8" stroke="#8a8f96" stroke-width="2.4" stroke-linecap="round"/><circle cx="18.6" cy="7.4" r="2" fill="#b3141c"/>',
    doc: '<path d="M5.6 2.8h7.6l5.2 5.2v13.2H5.6z" fill="#f6efe0" stroke="#4a2f14" stroke-width="1.8"/><path d="M13 2.8v5.4h5.4" fill="none" stroke="#4a2f14" stroke-width="1.6"/><circle cx="11.4" cy="14.6" r="2.8" fill="#b3141c"/><path d="M9.6 17.2 8.2 20.2" stroke="#b3141c" stroke-width="1.8" stroke-linecap="round"/>',
    flow: '<rect x="2.6" y="3.4" width="7.4" height="5.2" rx="1" fill="#2b6a44"/><rect x="14" y="9.4" width="7.4" height="5.2" rx="1" fill="#4a2f14"/><rect x="2.6" y="15.4" width="7.4" height="5.2" rx="1" fill="#e0a02c"/><path d="M10 6h2.6a1.6 1.6 0 0 1 1.6 1.6V9.4M14 12h-2.6a1.6 1.6 0 0 0-1.6 1.6v1.8" fill="none" stroke="#4a2f14" stroke-width="1.7"/>',
    note: '<rect x="4.4" y="2.8" width="13" height="18.4" rx="1.6" fill="#f6efe0" stroke="#4a2f14" stroke-width="1.8"/><path d="M7.4 7.4h7M7.4 11h7M7.4 14.6h4.4" stroke="#4a2f14" stroke-width="1.7" stroke-linecap="round"/><path d="M14.4 15.6 21 9l1.6 1.6-6.6 6.6-2.6 1z" fill="#b3141c"/>',
    chat: '<path d="M3.4 6.6A3.2 3.2 0 0 1 6.6 3.4h10.8a3.2 3.2 0 0 1 3.2 3.2v7.2a3.2 3.2 0 0 1-3.2 3.2h-5.6l-5 3.6v-3.6h-.2a3.2 3.2 0 0 1-3.2-3.2z" fill="#2b6a44"/><path d="M9.4 8.6a4.4 4.4 0 0 0 6 6L9.4 8.6z" fill="#f6efe0"/>',
    extinguisher: '<rect x="8.4" y="6.6" width="7.2" height="13.4" rx="3.4" fill="#b3141c"/><rect x="9.8" y="3.4" width="4.4" height="2.8" rx="1" fill="#4a2f14"/><path d="M14.4 4.6h3.4l1.6-2.2" fill="none" stroke="#4a2f14" stroke-width="1.9" stroke-linecap="round"/><path d="M8.6 11h6.8v1.6H8.6z" fill="#f6efe0"/>',
    folder: '<path d="M2.6 6.6c0-.9.7-1.6 1.6-1.6h4.6l2.2 2.6h8c.9 0 1.6.7 1.6 1.6v8.8c0 .9-.7 1.6-1.6 1.6H4.2c-.9 0-1.6-.7-1.6-1.6z" fill="#e0a02c"/><path d="M7 11.4h10M7 14.6h7" stroke="#4a2f14" stroke-width="1.7" stroke-linecap="round"/>',
    cap: '<path d="M12 4 1.8 8.6 12 13.2l10.2-4.6z" fill="#4a2f14"/><path d="M6.2 10.8v4.4c0 1.8 2.6 3.2 5.8 3.2s5.8-1.4 5.8-3.2v-4.4l-5.8 2.6z" fill="#2b6a44"/><path d="M20.6 9.4v5.8" stroke="#e0a02c" stroke-width="2" stroke-linecap="round"/>',
    gavel: '<path d="M3.4 19.4h9.2v1.8H3.4z" fill="#4a2f14"/><rect x="9.6" y="2.6" width="6.4" height="7.4" rx="1.2" transform="rotate(45 12.8 6.3)" fill="#b3141c"/><path d="M7.4 12.2 13.2 18" stroke="#4a2f14" stroke-width="2" stroke-linecap="round"/><path d="M15.6 4.2 20 8.6" stroke="#4a2f14" stroke-width="2.4" stroke-linecap="round"/>'
    ,siren: '<path d="M6 14.4a6 6 0 0 1 12 0v2.8H6z" fill="#b3141c"/><path d="M4.2 17.4h15.6v2.4H4.2z" fill="#4a2f14"/><path d="M12 3.2v2.6M5.2 6.2l1.7 1.7M18.8 6.2l-1.7 1.7" stroke="#e0a02c" stroke-width="1.9" stroke-linecap="round"/>'
  };

  /* نفس ترتيب المعاينة اللي اتوافق عليها. m = نص من عنوان التاب في القائمة،
     والرابط بياخده من القائمة نفسها عشان يفضل مطابق لها لو اتغيّر. */
  /* الترتيب الموحّد للأدوات في التلاتة أشكال — مصدره ترتيب القائمة في الموقع */
  var ORDER = [
    { n: 'الرئيسية', i: 'house', h: 'index.html', m: 'الرئيسية' },
    { n: 'الأدوات', i: 'tools', h: 'tools.html', m: 'الأدوات' },
    { n: 'تحليل الأخطار', i: 'hazard', h: 'hazards.html', m: 'تحليل الأخطار' },
    { n: 'الحوادث', i: 'helmet', h: 'incident.html', m: 'الحوادث' },
    { n: 'المؤشرات', i: 'gauge', h: 'dashboard.html', m: 'المؤشرات' },
    { n: 'النماذج والسجلات', i: 'doc', h: 'forms.html', m: 'النماذج' },
    { n: 'التدريب', i: 'cap', h: 'training.html', m: 'ملف التدريب' },
    { n: 'Safety Induction', i: 'slides', h: 'induction.html', m: 'Safety Induction' },
    { n: 'الطفايات', i: 'extinguisher', h: 'firecheck.html', m: 'الطفايات' },
    { n: 'الإجراءات', i: 'flow', h: 'proc-forms.html', m: 'الإجراءات' },
    { n: 'الملاحظات', i: 'note', h: 'https://hse-tools.mohamed-salem2235.workers.dev/', m: 'الملاحظات' },
    { n: 'واتساب', i: 'chat', h: 'whatsapp.html', m: 'واتساب' },
    { n: 'مهامي', i: 'tasks', h: 'tasks.html', m: 'مهامي' },
    { n: 'سجل الدخول', i: 'login', h: 'audit.html', m: 'سجل الدخول' },
    { n: 'خطة الطوارئ', i: 'siren', h: 'emergency.html', m: 'خطة الطوارئ' }
  ];
  var ITEMS = ORDER;

  var BDCSS = ''
    + '#fxBoard{display:none}'
    + 'html.bd-on #fxBoard{display:block}'
    + '.bd-wrap{max-width:560px;margin:0 auto 20px;padding:0 2px}'
    + '.bd-strip{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:9px}'
    + '.bd-kpi{display:flex;align-items:center;gap:9px;background:#fff;border:1px solid #e2e6f0;border-radius:14px;'
    + 'padding:9px 11px;text-decoration:none;box-shadow:0 1px 2px rgba(15,42,71,.05)}'
    + '.bd-kpi b{font-size:23px;line-height:1;color:#b3141c;font-weight:900;min-width:26px;text-align:center}'
    + '.bd-kpi.bd-kpi2 b{color:#0f2a47}'
    + '.bd-kpi span{font-size:11.5px;font-weight:800;color:#3d4f5e;line-height:1.25}'
    + '.bd-kpi i{display:block;font-style:normal;font-size:10px;font-weight:700;color:#8a94a6;margin-top:1px}'
    + '.bd-act{display:flex;align-items:center;gap:11px;background:linear-gradient(135deg,#12365c,#0f2a47 58%,#1d4a75);'
    + 'color:#fff;border-radius:16px;padding:13px 14px;text-decoration:none;margin-bottom:14px;'
    + 'box-shadow:0 8px 18px rgba(15,42,71,.22)}'
    + '.bd-act .bd-plus{flex:0 0 auto;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;'
    + 'background:#e6a52b;color:#3a2408;font-size:24px;font-weight:900;line-height:1;padding-bottom:2px}'
    + '.bd-act>span:last-child{flex:1;min-width:0;text-align:right}'
    + '.bd-act b{display:block;font-size:15px;font-weight:900}'
    + '.bd-act i{display:block;font-style:normal;font-size:11.5px;color:#cfe0f0;margin-top:2px}'
    + '.bd-h{font-size:11.5px;font-weight:900;color:#5b6b73;margin:0 2px 8px}'
    + '.bd-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}'
    + '.bd-card{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:106px;'
    + 'padding:12px 8px;background:#fff;border:1px solid #e2e6f0;border-radius:16px;text-decoration:none;'
    + 'color:#0f2a47;font-size:13.5px;font-weight:800;text-align:center;box-shadow:0 1px 2px rgba(15,42,71,.05)}'
    + '.bd-card svg{width:42px;height:42px;display:block}'
    + '#bdRest[hidden]{display:none}'
    + '.bd-card:active{transform:scale(.985)}'
    + '.bd-card{position:relative}'
    + '.bd-no{position:absolute;top:7px;inset-inline-start:9px;font-style:normal;font-size:10.5px;font-weight:900;color:#9aa6b5;line-height:1}'
    + '.bd-card.bd-cur{box-shadow:0 0 0 2px #1a8f4c inset,0 1px 2px rgba(15,42,71,.05)}'
    + '.bd-grid-all{gap:10px}'
    + '.bd-grid-all .bd-card{min-height:100px;font-size:14px}'
    + '.bd-grid-all .bd-card svg{width:46px;height:46px}'
    + '.bd-grid-all .bd-card:last-child:nth-child(odd){grid-column:1/-1;flex-direction:row;gap:14px;min-height:66px;font-size:15px}'
    + '@media (max-width:340px){.bd-grid-all .bd-card{min-height:92px;font-size:13px}.bd-grid-all .bd-card svg{width:40px;height:40px}}'
    + '.bd-more{display:flex;align-items:center;justify-content:center;gap:7px;width:100%;margin-top:9px;padding:11px;'
    + 'border-radius:14px;border:1px solid #d8deea;background:#fff;color:#0f2a47;font:inherit;font-size:13px;'
    + 'font-weight:800;cursor:pointer}'
    + '.bd-more span{display:inline-block;transition:transform .15s}'
    + '.bd-more[aria-expanded="true"] span{transform:rotate(180deg)}'
    + 'html.bd-on nav{display:none!important}'
    + 'html.bd-on #fxtog{display:none!important}'
    + 'html.bd-on #fxbottomnav{display:none!important}'
    + 'html.bd-on body{background:#eef1f8!important;padding-bottom:0!important}'
    + '@media print{.bd-wrap{display:none!important}}';

  var CSS = ''
    + '#fxShelf{display:none;margin:0 0 24px}'
    + 'html.sh-on #fxShelf{display:block}'
    + 'html.sh-on nav{display:none!important}'
    + 'html.sh-on #fxtog{display:none!important}'
    + 'html.sh-on #fxbottomnav{display:none!important}'
    + 'html.sh-on body{padding-bottom:0!important}'
    + '.sh-case{display:grid;grid-template-rows:15.64% 15.64% 15.64% 15.64% 15.64% 15.64% 6.16%;'
    + 'width:100%;max-width:460px;margin:0 auto;aspect-ratio:390/345;'
    + 'background:#2a1a0e url(shelf-bg.jpg) center/100% 100% no-repeat;border-radius:14px;overflow:hidden;'
    + 'box-shadow:0 10px 24px rgba(15,42,71,.18)}'
    + '.sh-row{display:flex;align-items:flex-end;justify-content:space-evenly;gap:4px;padding:0 8px 2px;min-width:0}'
    + '.sh-plq{position:relative;display:inline-flex;align-items:center;gap:5px;max-width:33%;padding:4px 8px;'
    + 'border:1px solid #6b431d;border-bottom:3px solid #6b431d;border-radius:5px;'
    + 'background:linear-gradient(#e9bd78,#cb8f49 58%,#a9702f);color:#fffdf6;'
    + 'font-size:clamp(10px,2.9vw,12.5px);font-weight:800;line-height:1.2;white-space:nowrap;text-decoration:none;'
    + 'text-shadow:0 1px 1px rgba(0,0,0,.45);'
    + 'box-shadow:0 6px 8px -2px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.5),inset 0 -2px 3px rgba(0,0,0,.16)}'
    + '.sh-plq::after{content:"";position:absolute;inset:-11px -4px;border-radius:8px}'
    + '.sh-plq:active{transform:translateY(1px)}'
    + '.sh-plq:focus-visible{outline:2px solid #e6a52b;outline-offset:3px}.sh-plq.sh-cur{box-shadow:0 6px 8px -2px rgba(0,0,0,.55),0 0 0 2px #fff,0 0 0 4px #1a8f4c,inset 0 1px 0 rgba(255,255,255,.5)}@media print{#fxShelf{display:none!important}html.sh-on nav{display:flex!important}}'
    + '.sh-bd{flex:0 0 auto;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;'
    + 'background:#fbf1dc;border:1px solid #6b431d;box-shadow:inset 0 1px 2px rgba(0,0,0,.18)}'
    + '.sh-bd svg{display:block}'
    + '.sh-nm{display:block;overflow:hidden;text-overflow:ellipsis}'
    + '.sh-no{font-style:normal;font-size:7px;font-weight:900;color:rgba(255,255,255,.75);margin-inline-end:0;letter-spacing:-.2px}'
    + '@media (max-width:380px){.sh-plq{font-size:10px;gap:4px;padding:3px 6px}.sh-bd{width:22px;height:22px}.sh-bd svg{width:18px;height:18px}}'
    + '@media (max-width:340px){.sh-row{gap:2px;padding:0 5px 2px}.sh-plq{font-size:8px;padding:2px 3px}'
    + '.sh-bd{width:16px;height:16px}.sh-bd svg{width:14px;height:14px}}'
    /* شكل المكتبة: مبدّل الأشكال فوق شمال جنب العنوان، وهيدر أقصر، ورفوف أكبر */
    + 'html.sh-on .top{position:relative;padding-top:4px!important;padding-bottom:6px!important;row-gap:4px}'
    /* تجربة: السهم ينزل العناصر في شريط سفلي بستايل كل شكل */
    + '#fxBot{position:fixed;left:0;right:0;bottom:0;z-index:9996;display:none;overflow-x:auto;overflow-y:hidden;white-space:nowrap;padding:8px 10px;box-sizing:border-box;background:rgba(26,18,10,.96);border-top:2px solid #6b431d}'
    + 'html.bd-bot #fxBot{background:#fff;border-top:2px solid #dfe6ec}'
    + 'html.sh-bot #fxBot,html.bd-bot #fxBot{display:block}'
    + 'html.dk-bot #fxDark{display:none!important}'
    + 'html.dk-bot #fxBot{display:flex;align-items:stretch;gap:10px;padding:8px 10px;box-sizing:border-box;white-space:normal;overflow-x:auto;overflow-y:hidden;background:#0b1420;border-top:2px solid #1e3a55}'
    + 'html.dk-bot #fxBot .dk-t{flex:0 0 auto;width:150px;min-height:99px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:18px 8px 10px;border-radius:16px;background:#111f31;border:1px solid #1e3a55;color:#cfe1f2!important;text-decoration:none;box-sizing:border-box;position:relative;white-space:normal}'
    + 'html.dk-bot #fxBot .dk-t.on{border-color:#27c07a;box-shadow:0 0 0 1px #27c07a inset}'
    + 'html.dk-bot #fxBot .dkno{position:absolute;top:7px;left:9px;font-size:10px;color:#4d6b86;font-weight:800;line-height:1}'
    + 'html.dk-bot #fxBot .dkic{font-size:22px;line-height:1}'
    + 'html.dk-bot #fxBot .dknm{font-size:12px;font-weight:700;line-height:1.25;text-align:center;white-space:normal;overflow-wrap:anywhere}'
    + 'html.sh-bot #fxShelf,html.bd-bot #fxBoard{display:none!important}'
    + 'html.sh-on #fxtog,html.bd-on #fxtog,html.sh-bot #fxtog,html.bd-bot #fxtog{display:inline-flex!important}'
    + '#fxBot .sh-plq{display:inline-flex;vertical-align:middle;margin:0 4px;max-width:none;white-space:nowrap;width:auto}'
    + '#fxBot .bd-card{display:inline-flex;vertical-align:middle;margin:0 4px;width:150px;min-height:84px}'
    + 'html.sh-bot body,html.bd-bot body{padding-bottom:112px!important}'
    + 'html.sh-on #fxTheme{margin:0}'
    + 'html.sh-on #fxShelf{margin-top:0}'
    + 'html.sh-on .sh-case{aspect-ratio:390/505}'
    + 'html.sh-on .sh-plq{white-space:normal;text-align:center;max-width:36%;line-height:1.15}'
    + 'html.sh-on .sh-nm{white-space:normal;overflow:visible;text-overflow:clip}'
    + 'html.sh-on .top a.btn{height:34px;padding:0 10px;font-size:11.5px}'
    /* صف الهيدر الموحّد في كل الأشكال: Tabs يمين، المفتاح في النص، «سجل مشاركة» شمال، والأيقونات بعده */
    + '.top{display:flex;flex-wrap:wrap;align-items:center;column-gap:6px;row-gap:6px}'
    + '.top{position:relative}'
    + '#fxMenu{position:absolute!important;left:8px;top:8px;margin:0;z-index:5}'
    + '@media (max-width:360px){#fxMenu{width:30px;height:27px;font-size:14px}}'
    + '#fxctl{order:2;display:flex;align-items:center;gap:6px;width:auto;max-width:none;padding:0;background:none;border:0}'
    + '#fxRow{flex:1 1 100%;display:flex;flex-wrap:nowrap;align-items:center;gap:8px;justify-content:space-between;margin:2px 0 0;direction:rtl;min-width:0;width:100%}'
    + '#fxRow>#fxctl{margin:0}'
    + '#fxRow #fxctl{order:1;direction:rtl}'
    + '#fxRow #fxTheme{order:2;margin:0}'
    + '#fxRow>*{flex:0 0 auto;min-width:0}'
    /* زرار الرجوع الدائري: يتشال من صف الهيدر ويتحط فوق شمال تحت ☰ جنب العنوان */
    + '.top{position:sticky!important;top:0!important;z-index:60!important}'
    /* overflow-x:hidden على html/body بيكسر sticky في الموبايل — clip بيقص زيها من غير ما يكسره */
    + 'html,body{overflow-x:clip!important}'
    /* وضع QR: من غير مبدّل الأشكال ولا التابات، والزرار جوه الهيدر جنب ☰ */
    + 'html.fx-qr #fxTheme,html.fx-qr #fxtog{display:none!important}'
    + 'html.fx-qr #fxMenu,html.fx-qr .bkbar{display:none!important;visibility:hidden!important}'
    + 'html.fx-qr #fxback#fxback#fxback,html.fx-qr.fx-inner #fxback#fxback#fxback{display:none!important;visibility:hidden!important}'
    + 'html.fx-qr .top .brand{pointer-events:none}'
    + 'html.fx-qr #fxbackSp{display:none!important;height:0!important}'
    + 'html.fx-qr .bkbar{display:none!important}'
    + 'html.fx-qr #fxback#fxback{top:15px!important;left:47px!important;right:auto!important;height:27px!important;'
    + 'font-size:11px!important;padding:0 6px!important;gap:4px!important;z-index:61!important}'

    + 'html.fx-qr .top{padding-bottom:6px!important}'
    + '#fxback{display:inline-flex!important;align-items:center!important;gap:6px!important;position:fixed!important;'
    + 'left:10px!important;right:auto!important;z-index:55!important;margin:0!important;padding:0 14px!important;'
    + 'height:36px!important;border-radius:999px!important;background:#0f2a47!important;color:#fff!important;border:0!important;'
    + 'font-size:13.5px!important;font-weight:800!important;font-family:inherit!important;cursor:pointer!important;width:auto!important;min-width:0!important;white-space:nowrap!important;'
    + 'box-shadow:0 4px 12px rgba(15,42,71,.22)!important}'
    + 'html.fx-inner #fxback{display:inline-flex!important;align-items:center!important;position:fixed!important;'
    + 'left:10px!important;right:auto!important;margin:0!important;padding:0 14px!important;height:36px!important;'
    + 'border-radius:999px!important;background:#0f2a47!important;color:#fff!important;border:0!important;z-index:55!important;'
    + 'font-size:13.5px!important;font-weight:800!important;font-family:inherit!important;cursor:pointer!important;'
    + 'box-shadow:0 4px 12px rgba(15,42,71,.22)!important}'
    /* الشكل الرابع: غرفة التحكم */
    + 'html.dk-on,html.dk-on body{background:#0b1420!important;color:#dfe9f3}'
    + 'html.dk-on .top{background:linear-gradient(180deg,#0f1d2e,#0b1420)!important;border-bottom:1px solid #1e3a55}'
    + 'html.dk-on .brand b,html.dk-on .brand small{color:#dfe9f3!important}'
    + 'html.dk-on main{background:#0b1420}'
    /* الليلي: الكروت الفاتحة كانت بتفضل فاتحة والنص بيبقى فاتح فمش بيتشاف */
    + 'html.dk-on main .box,html.dk-on main .card,html.dk-on main .fstat,html.dk-on main .fine,'
    + 'html.dk-on main .note,html.dk-on main .fnote,html.dk-on main .big3 a,html.dk-on main .rg-c,'
    + 'html.dk-on main .fwrap,html.dk-on main .sec,html.dk-on main .fic,html.dk-on main .hdrf'
    + '{background:#111f31!important;color:#e6eef7!important;border-color:#1e3a55!important}'
    + 'html.dk-on main .box *,html.dk-on main .card *,html.dk-on main .fstat *,html.dk-on main .rg-c *,'
    + 'html.dk-on main .fwrap *{color:#e6eef7!important}'
    + 'html.dk-on main input,html.dk-on main textarea,html.dk-on main select'
    + '{background:#0f1d2e!important;color:#eaf3fb!important;border-color:#1e3a55!important}'
    + 'html.dk-on main h1,html.dk-on main h2,html.dk-on main h3,html.dk-on main label,html.dk-on main b'
    + '{color:#eaf3fb!important}'
    /* الشكل الرابع «الليلي»: غرفة تحكم كاملة زي المعاينة — التابات بتتشال من الهيدر
       وبتتحوّل لشبكة أدوات بأيقونات، والصفحة كلها بتاخد الشكل الغامق */
    + 'html.dk-on:not(.fx-inner) .top nav{display:none!important}'
    + 'html.dk-on:not(.fx-inner) main>*:not(#fxDark):not(.owner){display:none!important}'
    + 'html.dk-on .owner{background:linear-gradient(160deg,#111f31,#0b1420)!important;color:#dfe9f3!important;border-bottom:1.5px solid #27c07a!important;box-shadow:0 10px 26px rgba(0,0,0,.45)!important;margin-top:16px!important}'
    + 'html.dk-on .owner h2{color:#eaf3fb!important}'
    + 'html.dk-on .owner p,html.dk-on .owner small{color:#a9c0d4!important;opacity:1!important}'
    + 'html.dk-on .owner .av{border-color:#27c07a!important;background:#0b1420!important}'
    + 'html.dk-on .owner .comp img{background:#fff;border-radius:6px;padding:2px}'
    + 'html.dk-on .owner .ubtn{background:#1a8f4c!important;color:#fff!important;border:1.5px solid #27c07a!important}'
    + 'html.dk-on #fxDark{display:block}'
    + 'html.dk-on footer{background:#0b1420!important;color:#5b7386!important;border-color:#16283a!important}'
    + '#fxDark{display:none;padding:0 0 8px}'
    + '#fxDark .dk-bar{display:flex;align-items:center;gap:8px;padding:9px 14px;font-size:11.5px;color:#7d93a8;border-bottom:1px solid #16283a}'
    + '#fxDark .dkdot{width:7px;height:7px;border-radius:50%;background:#27c07a;display:inline-block;margin-inline-end:5px}'
    + '#fxDark .dkc{margin-inline-start:auto}'
    + '#fxDark .dk-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;padding:12px 14px 4px}'
    + '#fxDark .dk-t{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:104px;padding:16px 6px 10px;border-radius:12px;background:#111f31;border:1px solid #1e3a55;color:#cfe1f2!important;text-decoration:none;box-sizing:border-box}'
    + '#fxDark .dk-t.on{border-color:#27c07a;box-shadow:0 0 0 1px #27c07a inset}'
    + '#fxDark .dkno{position:absolute;top:5px;left:7px;font-size:10px;color:#4d6b86;font-weight:800;line-height:1}'
    + '#fxDark .dkic{font-size:22px;line-height:1}'
    + '#fxDark .dkic svg,html.dk-bot #fxBot .dkic svg{width:22px;height:22px;display:block;filter:brightness(0) invert(1)}'
    + '#fxDark .dknm{font-size:11.5px;font-weight:700;line-height:1.25;text-align:center;white-space:normal;overflow-wrap:anywhere;word-break:break-word}'
    + 'html.fx-inner #fxShelf,html.fx-inner #fxBoard,html.fx-inner .top nav{display:none!important}'
    + 'html:not(.fx-inner) main{padding-top:8px!important}'
    + 'html:not(.fx-inner) main .owner{margin-top:10px!important}'
    + 'html:not(.fx-inner) #fxShelf{margin-bottom:10px!important}'
    + 'html:not(.fx-inner) #fxBoard{margin-bottom:10px!important}'
    + 'html.fx-inner .bkbar{max-width:100%;padding:8px 14px 0;display:flex;justify-content:flex-start}'
    + 'html.fx-inner .bkbar .bk{background:#b3141c!important;color:#fff!important;border:0!important;border-radius:10px!important;padding:8px 14px!important;font:800 13px/1 inherit!important;display:inline-flex;align-items:center;gap:6px}'
    + '@media (max-width:340px){#fxback{top:42px!important}}'
    + '#fxbackSp{display:block!important;height:46px!important;margin:0!important;padding:0!important;border:0!important}'
    + 'html.fx-frame .bkbar{display:none!important}'
    + '#fxTheme{align-items:center}'
    + '#fxTheme .fxt-b{line-height:26px;height:26px;padding-top:0;padding-bottom:0;display:inline-flex;align-items:center;justify-content:center}'
    + 'html.navbottom #fxRow{flex-wrap:nowrap!important}'
    + 'html.navbottom #fxRow>*{flex:0 0 auto!important}'
    + '#fxtog{height:34px;border-radius:999px;border:1.5px solid #1a8f4c;box-sizing:border-box;padding:0 12px;font-size:11.5px;line-height:1;display:inline-flex;align-items:center;justify-content:center;gap:4px;margin:0!important}'
    /* لوحة التابات في «الليلي» بتاخد نفس الشكل الغامق بدل شكل الكلاسيك */
    + 'html.dk-on #fxbottomnav{background:#0b1420!important;border-top:1.5px solid #1e3a55!important;box-shadow:0 -6px 18px rgba(0,0,0,.4)!important}'
    + 'html.dk-on #fxbottomnav .fxlinks a{background:#111f31!important;border:1px solid #1e3a55!important;color:#cfe1f2!important}'
    + 'html.dk-on #fxbottomnav .fxlinks a.on{background:#27c07a!important;border-color:#27c07a!important;color:#062012!important}'
    + '#fxtog span{display:inline-block;transition:transform .18s}'
    + '#fxtog span{transform:none!important}'
    + '@media (max-width:345px){.top a.btn{padding:0 7px;font-size:10.5px}#fxTheme .fxt-b{padding:0 3px;font-size:9.5px}#fxtog{padding:0 8px;font-size:10.5px}}'
    + '@media (max-width:380px){html.fx-inner .top a.btn{padding:0 7px;font-size:10.5px}html.fx-inner #fxTheme .fxt-b{padding:0 3px;font-size:9.5px}html.fx-inner #fxtog{padding:0 8px;font-size:10.5px}}'
    + '#fxRow a.btn{order:3}'
    + '#fxctl #fxtog{order:1}'
    + '#fxctl #fxback{order:2}'
    + '#fxctl #fxTheme{order:3}'
    + '.top a.btn{order:4;display:inline-flex;align-items:center;justify-content:center;height:34px;padding:0 10px;font-size:11.5px;line-height:1;border-radius:999px;border:1.5px solid #b3141c;box-sizing:border-box;align-self:center;margin:0;white-space:nowrap;max-width:none}'
    + '.top nav{order:5;flex:1 1 100%}'
    + 'html:not(.sh-on):not(.bd-on) .top nav{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;width:100%;overflow:visible}'
    + 'html:not(.sh-on):not(.bd-on) .top nav a{display:flex;align-items:center;justify-content:center;text-align:center;width:auto;min-height:44px;padding:6px 6px;border-radius:10px;font-size:12.5px;line-height:1.2;white-space:normal;box-sizing:border-box}'
    + '#fxTheme{display:inline-flex;align-items:center;height:42px;padding:3px;gap:0;background:#fff;border:1.5px solid #e6a52b;border-radius:999px;box-sizing:border-box;order:0;flex:0 0 auto}'
    + '#fxTheme .fxt-b{appearance:none;-webkit-appearance:none;margin:0!important;border:0;background:transparent;color:#0f2a47;font:inherit;font-size:13px;font-weight:800;height:34px;line-height:34px;padding:0 9px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;text-align:center;white-space:nowrap;flex:0 0 auto;min-width:max-content;cursor:pointer}'
    + '#fxTheme .fxt-b.on{background:#1a8f4c;color:#fff}'
    + '#fxTheme .fxt-b:focus-visible{outline:2px solid #e6a52b;outline-offset:1px}html.dk-on #fxTheme{background:#243140!important;border-color:#54677a!important}html.dk-on #fxTheme .fxt-b{color:#dfe9f3}html.dk-on #fxTheme .fxt-b.on{background:#146b39;color:#fff}'
    /* ---------- الديسكتوب: عرض واحد موحّد للأشكال الأربعة ---------- */
    + '@media (min-width:900px){html.sh-on main,html.bd-on main{max-width:560px;margin-left:auto;margin-right:auto}'
    + 'html.sh-on .top nav,html.bd-on .top nav{max-width:560px;margin-left:auto;margin-right:auto}'
    + 'html:not(.sh-on):not(.bd-on) main{max-width:1060px;margin-left:auto;margin-right:auto}'
    + 'html:not(.sh-on):not(.bd-on) .top nav{max-width:1060px;margin-left:auto;margin-right:auto}'
    + '#fxDark{max-width:560px;margin-left:auto;margin-right:auto}'
    + '#fxShelf{max-width:560px;margin-left:auto;margin-right:auto}'
    + '.sh-case{max-width:560px}.bd-wrap{max-width:560px}'
    + '#fxTheme{padding:3px}#fxTheme .fxt-b{font-size:13px;height:28px;line-height:28px;padding:0 12px}'
    + '#fxtog{font-size:13px;padding:0 14px}}'
    + '.fx-dtw{position:relative;display:block}'
    + '.fx-dph{position:absolute;inset:0;display:flex;align-items:center;padding:0 10px;padding-inline-start:32px;color:#93a0ac;font-size:14px;pointer-events:none;line-height:1}'
    + 'input[type="date"]:not(.has):not(:focus){color:transparent}'
    + '.fx-dtw input[type="date"]:focus + .fx-dph,.fx-dtw input[type="date"].has + .fx-dph{display:none}'
    /* ---------- القائمة الجانبية (drawer) ---------- */
    + '.fxmenu{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:34px;height:30px;'
    + 'border:1.5px solid #c9d3e0;border-radius:9px;background:#fff;color:#0f2a47;font-size:16px;line-height:1;'
    + 'font-weight:900;padding:0;cursor:pointer}'
    + '.fxmenu:active{opacity:.8}.fxmenu:focus-visible{outline:2px solid #e6a52b;outline-offset:1px}'
    + '#fxDw{position:fixed;inset:0;z-index:100500;display:none}'
    + '#fxDw.fxopen{display:block}'
    + '#fxDw .fxdw-scrim{position:absolute;inset:0;background:rgba(8,20,34,.55)}'
    + '#fxDw .fxdw-panel{position:absolute;top:0;bottom:0;right:0;width:min(86vw,330px);max-width:330px;'
    + 'background:#fff;box-shadow:-10px 0 28px rgba(8,20,34,.28);display:flex;flex-direction:column;'
    + 'transform:translateX(101%);transition:transform .22s ease;outline:none}'
    + '#fxDw.fxopen .fxdw-panel{transform:translateX(0)}'
    /* عرض القائمة جانبية ربع الشاشة تقريباً، والصفحة تفضل باينة وراها */
    + '#fxDw .fxdw-panel{width:27vw!important;min-width:104px!important;max-width:360px!important}'
    + '#fxDw .fxdw-hd{padding:9px 8px!important;gap:6px!important}'
    + '#fxDw .fxdw-hd b{font-size:12px!important;line-height:1.2}'
    + '#fxDw .fxdw-x{width:26px!important;height:26px!important;font-size:13px!important}'
    + '#fxDw .fxdw-it{padding:8px 5px!important;gap:6px!important;font-size:11.5px!important;line-height:1.25!important}'
    + '#fxDw .fxdw-it svg{width:18px!important;height:18px!important}'
    + '#fxDw .fxdw-it span{white-space:normal!important;overflow-wrap:anywhere!important;word-break:break-word!important}'
    + '#fxDw .fxdw-it.on::after{display:none!important}'
    + '#fxDw .fxdw-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 14px;'
    + 'background:#0f2a47;color:#fff;border-bottom:2px solid #e6a52b}'
    + '#fxDw .fxdw-hd b{font-size:15px}'
    /* سهم حرف القائمة الجانبية: بره لما القائمة مقفولة، وعلى حرفها لما مفتوحة */
    + '#fxDwTab{position:fixed;right:0;top:52%;transform:translateY(-50%);width:22px;height:52px;border:1.5px solid #0f2a47;'
    + 'border-right:0;border-radius:11px 0 0 11px;background:#fff;color:#0f2a47;z-index:100400;display:flex;align-items:center;'
    + 'justify-content:center;padding:0;cursor:pointer;box-shadow:-2px 0 8px rgba(8,20,34,.18)}'
    + '#fxDwTab:active{opacity:.85}'
    + 'html.fxdw-on #fxDwTab{display:none!important}'
    + '#fxDwTab svg,#fxDw .fxdw-tab svg{width:15px;height:15px;display:block;stroke:currentColor;stroke-width:2.6;fill:none;stroke-linecap:round;stroke-linejoin:round}'
    + '#fxDw .fxdw-tab{position:absolute;left:-22px;top:52%;transform:translateY(-50%);width:22px;height:52px;border:1.5px solid #0f2a47;'
    + 'border-left:0;border-radius:0 11px 11px 0;background:#fff;color:#0f2a47;z-index:2;display:flex;align-items:center;'
    + 'justify-content:center;padding:0;cursor:pointer;box-shadow:-2px 0 8px rgba(8,20,34,.18)}'
    + '#fxDw .fxdw-x{background:#ffffff1f;color:#fff;border:1px solid #ffffff3d;border-radius:8px;width:30px;height:30px;'
    + 'font:inherit;font-size:15px;line-height:1;padding:0;cursor:pointer}'
    + '#fxDw .fxdw-list{flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;'
    + 'padding:6px 8px calc(10px + env(safe-area-inset-bottom))}'
    + '#fxDw .fxdw-it{display:flex;align-items:center;gap:10px;padding:10px 8px;border-radius:10px;'
    + 'color:#16283d;text-decoration:none;font-size:14px;font-weight:700;line-height:1.25;border-bottom:1px solid #eef2f7}'
    + '#fxDw .fxdw-it:last-child{border-bottom:0}'
    + '#fxDw .fxdw-it svg{flex:0 0 auto;width:23px;height:23px}'
    + '#fxDw .fxdw-it span{flex:1 1 auto;min-width:0}'
    + '#fxDw .fxdw-it.on{background:#eef3fa;color:#0f2a47}'
    + '#fxDw .fxdw-it.on::after{content:"أنت هنا";flex:0 0 auto;font-size:10.5px;font-weight:800;color:#1a8f4c;'
    + 'background:#e8f5ec;border:1px solid #bfe3cb;border-radius:999px;padding:2px 7px}'
    + '@media print{#fxDw{display:none!important}}'
    + BDCSS;

  function get() {
    try {
      var v = localStorage.getItem(KEY);
      return (v === 'shelf' || v === 'board' || v === 'dark') ? v : 'classic';
    } catch (e) { return 'classic'; }
  }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function nameOf(id) { for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i].name; return THEMES[0].name; }

  function navHref(match) {
    if (!match) return null;
    var nav = document.querySelector('nav');
    if (!nav) return null;
    var as = nav.querySelectorAll('a');
    for (var i = 0; i < as.length; i++) {
      if ((as[i].textContent || '').indexOf(match) >= 0) return as[i].getAttribute('href');
    }
    return null;
  }

  function plaque(it, n) {
    var href = navHref(it.m) || it.h;
    var ext = /^https?:/i.test(href);
    return '<a class="sh-plq" href="' + href + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>'
      + '<i class="sh-no">' + n + '</i>'
      + '<span class="sh-bd"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">' + (ICONS[it.i] || '') + '</svg></span>'
      + '<span class="sh-nm">' + it.n + '</span></a>';
  }

  function buildShelf() {
    if (document.getElementById('fxShelf')) return;
    var wrap = document.createElement('div');
    wrap.id = 'fxShelf';
    var html = '<div class="sh-case">';
    for (var r = 0; r < Math.ceil(ITEMS.length / 3); r++) {
      html += '<div class="sh-row" style="grid-row:' + (r + 1) + '">';
      for (var c = 0; c < 3; c++) {
        var it = ITEMS[r * 3 + c];
        if (it) html += plaque(it, r * 3 + c + 1);
      }
      html += '</div>';
    }
    html += '</div>';
    wrap.innerHTML = html;
    var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    var links = wrap.querySelectorAll('a.sh-plq');
    for (var i = 0; i < links.length; i++) {
      var f = (links[i].getAttribute('href') || '').split('#')[0].split('?')[0].split('/').pop().toLowerCase();
      if (f && f === here) links[i].classList.add('sh-cur');
    }
    var main = document.querySelector('main');
    if (main) main.insertBefore(wrap, main.firstChild); else document.body.appendChild(wrap);
  }

  /* ---------- ثيم «لوحة العمل» ---------- */
  var KPI_KEY = 'fx.bd.kpi';

  function bdCard(it, n) {
    var ext = /^https?:/i.test(it.h);
    return '<a class="bd-card" href="' + it.h + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>'
      + '<i class="bd-no">' + n + '</i>'
      + '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[it.i] || '') + '</svg>'
      + '<span>' + it.n + '</span></a>';
  }

  function csvRows(t) {
    var rows = [], r = [], f = '', q = false, i = 0, c;
    for (; i < t.length; i++) {
      c = t[i];
      if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ',') { r.push(f); f = ''; }
      else if (c === '\n') { r.push(f); rows.push(r); r = []; f = ''; }
      else if (c !== '\r') f += c;
    }
    if (f !== '' || r.length) { r.push(f); rows.push(r); }
    return rows;
  }

  function kpiGet() {
    try {
      var o = JSON.parse(sessionStorage.getItem(KPI_KEY) || 'null');
      if (!o || !o.at || Date.now() - o.at > 20 * 60 * 1000) return null;
      return o;
    } catch (e) { return null; }
  }
  function kpiSet(k, v) {
    try {
      var o = kpiGet() || {};
      o[k] = v; o.at = Date.now();
      sessionStorage.setItem(KPI_KEY, JSON.stringify(o));
    } catch (e) {}
  }

  /* الأرقام من سجلاته: طفايات لسه ما اتعملهاش فحص هذا الشهر، والملاحظات المفتوحة
     في شيت الملاحظات للسنة الحالية. لو الاتصال وقع الرقم يفضل «—» ومش بنخترع رقم. */
  function loadKpi() {
    var dueEl = document.getElementById('bdDue'), openEl = document.getElementById('bdOpen');
    if (!dueEl || !openEl) return;
    var c = kpiGet();
    if (c) {
      if (typeof c.due === 'number') dueEl.textContent = c.due;
      if (typeof c.open === 'number') openEl.textContent = c.open;
    }
    var d = new Date(), m = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2), yr = String(d.getFullYear());
    var yEl = document.getElementById('bdOpenYr');
    if (yEl) yEl.textContent = 'سجل ' + yr;
    fetch('fxapi/ext', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (master) {
      var ids = (master.extinguishers || []).map(function (e) { return String(e.id); });
      return fetch('fxapi/rec?m=' + m + '&t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
        var done = {};
        (j.records || []).forEach(function (x) { done[String(x.ext)] = 1; });
        var due = ids.filter(function (i) { return !done[i]; }).length;
        dueEl.textContent = due;
        kpiSet('due', due);
      });
    }).catch(function () {});
    fetch('https://docs.google.com/spreadsheets/d/1lCiSnVBOOq08eFv3wnD0mHPfey7vR47IP7iorDI5igw/gviz/tq?tqx=out:csv&sheet=obs', { cache: 'no-store' })
      .then(function (r) { return r.text(); }).then(function (t) {
        var rows = csvRows(t);
        var h = rows.shift() || [];
        var yi = h.indexOf('year'), si = h.indexOf('status'), ci = h.indexOf('count');
        if (yi < 0 || si < 0 || ci < 0) return;
        var open = 0;
        rows.forEach(function (r) {
          if (String(r[yi] || '').trim() === yr && String(r[si] || '').trim() === 'Open') open += Number(r[ci] || 0) || 0;
        });
        openEl.textContent = open;
        kpiSet('open', open);
      }).catch(function () {});
  }

  function buildBoard() {
    if (document.getElementById('fxBoard')) return;
    var wrap = document.createElement('div');
    wrap.id = 'fxBoard';
    wrap.className = 'bd-wrap';
    /* الصفحة كلها أدوات: مفيش شريط أرقام، مفيش زر تسجيل ملاحظة، مفيش «كل الأدوات» */
    var h = '<div class="bd-grid bd-grid-all">';
    ORDER.forEach(function (it, n) { h += bdCard(it, n + 1); });
    h += '</div>';
    wrap.innerHTML = h;
    var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    var links = wrap.querySelectorAll('a.bd-card');
    for (var i = 0; i < links.length; i++) {
      var f = (links[i].getAttribute('href') || '').split('#')[0].split('?')[0].split('/').pop().toLowerCase();
      if (f && f === here) links[i].classList.add('bd-cur');
    }
    var main = document.querySelector('main');
    if (main) main.insertBefore(wrap, main.firstChild); else document.body.appendChild(wrap);
  }

  /* ترتيب القائمة (الشكل الحالي) على نفس ترتيب الأدوات الموحّد */
  var NAV_EXTRA = [{ m: 'شاشة الشهر', after: 'الطفايات' }];
  function navKey(a) {
    var t = (a.textContent || '').trim(), h = (a.getAttribute('href') || '');
    for (var j = 0; j < NAV_EXTRA.length; j++) {
      if (t.indexOf(NAV_EXTRA[j].m) >= 0) {
        for (var i = 0; i < ORDER.length; i++) if (ORDER[i].m === NAV_EXTRA[j].after) return i + 0.5;
      }
    }
    for (var i = 0; i < ORDER.length; i++) {
      if (ORDER[i].h && ORDER[i].h === h) return i;
      if (ORDER[i].m && t.indexOf(ORDER[i].m) >= 0) return i;
    }
    return 999;
  }
  function orderNav() {
    var nav = document.querySelector('nav');
    if (!nav) return;
    var as = [].slice.call(nav.querySelectorAll('a'));
    if (!as.length) return;
    as.map(function (a, i) { return { a: a, k: navKey(a), i: i }; })
      .sort(function (x, y) { return x.k - y.k || x.i - y.i; })
      .forEach(function (o) { nav.appendChild(o.a); });
  }

  function markCurrent(id) {
    var box = document.getElementById('fxTheme');
    if (!box) return;
    var bs = box.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) {
      var on = bs[i].getAttribute('data-t') === id;
      bs[i].className = on ? 'fxt-b on' : 'fxt-b';
      bs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function apply(id) {
    orderNav();
    if (id === 'shelf') buildShelf();
    if (id === 'board') buildBoard();
    document.documentElement.classList.remove('sh-bot', 'bd-bot');
    if (panelOpen()) setTimeout(applyPanelState, 0);
    document.documentElement.classList.toggle('sh-on', id === 'shelf');
    document.documentElement.classList.toggle('bd-on', id === 'board');
    document.documentElement.classList.toggle('dk-on', id === 'dark');
    if (id === 'dark') buildDark();
    markCurrent(id);
  }

  /* مبدّل الأشكال: التلاتة بأسمائهم ظاهرين مع بعض، واللي شغال عليه علامة،
     وكل واحد بتدوسة واحدة. الاختيار بيتحفظ على نفس الجهاز. */
  function fxDatePh() {
    var ins = document.querySelectorAll('input[type="date"]');
    for (var i = 0; i < ins.length; i++) (function (el) {
      if (el.__fxph) return; el.__fxph = 1;
      var w = document.createElement('span'); w.className = 'fx-dtw';
      el.parentNode.insertBefore(w, el); w.appendChild(el);
      var ph = document.createElement('span'); ph.className = 'fx-dph';
      ph.textContent = '\u064a\u0648\u0645/\u0634\u0647\u0631/\u0633\u0646\u0629';
      w.appendChild(ph);
      function upd() { el.classList.toggle('has', !!el.value); }
      el.addEventListener('change', upd); el.addEventListener('input', upd);
      el.addEventListener('focus', function () { w.classList.add('f'); });
      el.addEventListener('blur', function () { w.classList.remove('f'); upd(); });
      upd();
    })(ins[i]);
  }
  function placeButton() {
    var box = document.getElementById('fxTheme');
    if (!box) {
      box = document.createElement('div');
      box.id = 'fxTheme';
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', 'شكل الموقع');
      for (var i = 0; i < THEMES.length; i++) {
        (function (t) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'fxt-b';
          b.setAttribute('data-t', t.id);
          b.textContent = t.name;
          b.addEventListener('click', function () { set(t.id); apply(t.id); });
          box.appendChild(b);
        })(THEMES[i]);
      }
    }
    var mk = document.getElementById('fxMenu');
    if (!mk) {
      mk = document.createElement('button');
      mk.id = 'fxMenu';
      mk.type = 'button';
      mk.className = 'fxmenu';
      mk.setAttribute('aria-label', 'قائمة الأدوات');
      mk.setAttribute('aria-expanded', 'false');
      mk.textContent = '\u2630';
      mk.addEventListener('click', function () { if (dwOpen()) dwHide(); else dwShow(); });
    }
    var host = document.querySelector('.top') || document.querySelector('header');
    if (!host) return;
    /* زر ☰ دايمًا في صف الهيدر الأول جنب العنوان، مش جوه صف المبدّل */
    var brand = host.querySelector('.brand');
    if (brand && mk.previousSibling !== brand) host.insertBefore(mk, brand.nextSibling);
    else if (!brand && mk.parentNode !== host) host.appendChild(mk);
    var ctl = document.getElementById('fxctl');
    if (ctl && ctl.parentNode === host) {
      if (box.parentNode !== ctl) ctl.appendChild(box);
    } else {
      if (brand && box.previousSibling !== mk) host.insertBefore(box, mk.nextSibling);
      else if (!brand && box.parentNode !== host) host.appendChild(box);
    }
    /* صف واحد تحت العنوان في كل الأشكال: Tabs يمين، المفتاح في النص، «سجل مشاركة» شمال */
    var row = document.getElementById('fxRow');
    if (!row) {
      row = document.createElement('div');
      row.id = 'fxRow';
    }
    if (brand && brand.parentNode === host) {
      if (row.previousSibling !== brand) host.insertBefore(row, brand.nextSibling);
    } else if (row.parentNode !== host) {
      host.insertBefore(row, host.firstChild);
    }
    var bkEl = document.getElementById('fxback');
    if (bkEl) {
      var bkHome = host;
      try {
        if (document.documentElement.classList.contains('fx-hub') && innerWidth >= 601) {
          bkHome = document.getElementById('fxctl') || row || host;
        }
      } catch (e) {}
      if (bkEl.parentNode !== bkHome) bkHome.appendChild(bkEl);
      bkEl.style.position = 'absolute';
      bkEl.style.left = '8px';
      bkEl.style.top = '46px';
      bkEl.style.zIndex = '6';
      bkEl.style.margin = '0';
    }
    var ctlEl = document.getElementById('fxctl');
    if (ctlEl && ctlEl.parentNode !== row && innerWidth > 600) row.appendChild(ctlEl);
    var btnEl = host.querySelector('a.btn');
    if (btnEl && btnEl.parentNode !== row && innerWidth > 600) row.appendChild(btnEl);
    if (box.parentNode !== row) row.appendChild(box);
    var tog = document.getElementById('fxtog');
    if (tog) tog.style.setProperty('display', 'inline-flex', 'important');
    if (tog && !tog.__fxbot) {
      tog.__fxbot = 1;
      tog.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        setPanelOpen(!panelOpen());
        applyPanelState();
        setTimeout(syncPanel, 40);
        setTimeout(syncPanel, 260);
        setTimeout(syncPanel, 700);
      }, true);
    }
    apply(get());
  }

  function buildBot() {
    var b = document.getElementById('fxBot');
    if (!b) { b = document.createElement('div'); b.id = 'fxBot'; document.body.appendChild(b); }
    /* اللوحة بتاخد كروت الشكل اللي انت فيه بس، مش كروت شكل تاني */
    var src = [];
    if (get() === 'board') src = document.querySelectorAll('#fxBoard .bd-card');
    else if (get() === 'shelf') src = document.querySelectorAll('#fxShelf a.sh-plq');
    else if (get() === 'dark') src = document.querySelectorAll('#fxDark .dk-t');
    if (!src.length && get() === 'board') src = document.querySelectorAll('#fxShelf a.sh-plq');
    if (!src.length && get() === 'shelf') src = document.querySelectorAll('#fxBoard .bd-card');
    if (!src.length) return;
    b.innerHTML = '';
    for (var i = 0; i < src.length; i++) b.appendChild(src[i].cloneNode(true));
  }
  function toggleBot() {
    var root = document.documentElement;
    var sh = root.classList.contains('sh-on'), bd = root.classList.contains('bd-on');
    if (!sh && !bd) return false;
    buildBot();
    if (sh) root.classList.toggle('sh-bot');
    if (bd) root.classList.toggle('bd-bot');
    return true;
  }

  /* ---------- القائمة الجانبية: كل الأدوات في درج بينفتح من اليمين ---------- */
  var DW_ICON = {
    'index.html': 'house', 'tools.html': 'tools', 'hazards.html': 'hazard', 'incident.html': 'helmet',
    'dashboard.html': 'gauge', 'forms.html': 'doc', 'training.html': 'cap', 'firecheck.html': 'extinguisher', 'fxmonth.html': 'cal',
    'records.html': 'folder', 'proc-forms.html': 'flow', 'whatsapp.html': 'chat', 'tasks.html': 'tasks',
    'audit.html': 'login', 'la7a.html': 'gavel', 'emergency.html': 'siren', 'checklist.html': 'scales', 'risk.html': 'hazard',
    'injury.html': 'helmet', 'noise.html': 'gauge', 'heat.html': 'gauge', 'confined.html': 'helmet',
    'instructions.html': 'note', 'observations.html': 'note', 'obs-analysis.html': 'gauge',
    'team.html': 'tasks', 'dashboard-old.html': 'gauge'
  };
  function dwFile(h) { return (h || '').split('#')[0].split('?')[0].split('/').pop().toLowerCase(); }
  function dwIcon(h) { return /^https?:/i.test(h) ? 'note' : (DW_ICON[dwFile(h)] || 'tools'); }
  function dwOpen() { return document.documentElement.classList.contains('fxdw-on'); }
  var dwPushed = false;

  function dwShow() {
    var d = document.getElementById('fxDw');
    if (!d || dwOpen()) return;
    document.documentElement.classList.add('fxdw-on');
    d.classList.add('fxopen');
    d.setAttribute('aria-hidden', 'false');
    var m = document.getElementById('fxMenu');
    if (m) m.setAttribute('aria-expanded', 'true');
    try { document.body.setAttribute('data-fxdw-ov', document.body.style.overflow || ''); document.body.style.overflow = 'hidden'; } catch (e) {}
    try { history.pushState({ fxDw: 1 }, ''); dwPushed = true; } catch (e) { dwPushed = false; }
    var panel = d.querySelector('.fxdw-panel');
    if (panel) { try { panel.focus({ preventScroll: true }); } catch (e) {} }
  }

  function dwHide(noHistory) {
    var d = document.getElementById('fxDw');
    if (!d || !dwOpen()) return;
    document.documentElement.classList.remove('fxdw-on');
    d.classList.remove('fxopen');
    d.setAttribute('aria-hidden', 'true');
    var m = document.getElementById('fxMenu');
    if (m) m.setAttribute('aria-expanded', 'false');
    try { document.body.style.overflow = document.body.getAttribute('data-fxdw-ov') || ''; } catch (e) {}
    var was = dwPushed;
    dwPushed = false;
    if (!noHistory && was) { try { history.back(); } catch (e) {} }
  }

  function dwBuild() {
    if (document.getElementById('fxDw')) return;
    var nav = document.querySelector('.top nav') || document.querySelector('nav');
    if (!nav) return;
    var as = nav.querySelectorAll('a'), here = dwFile(location.pathname), html = '', n = 0;
    for (var i = 0; i < as.length; i++) {
      var a = as[i], h = a.getAttribute('href') || '', nm = (a.textContent || '').replace(/\s+/g, ' ').trim();
      if (!h || !nm) continue;
      var ext = /^https?:/i.test(h);
      var on = !ext && dwFile(h) && dwFile(h) === here;
      html += '<a class="fxdw-it' + (on ? ' on' : '') + '" href="' + h + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>'
        + '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[dwIcon(h)] || ICONS.tools || '') + '</svg>'
        + '<span>' + nm + '</span></a>';
      n++;
    }
    if (!n) return;
    var d = document.createElement('div');
    d.id = 'fxDw';
    d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<div class="fxdw-scrim"></div>'
      + '<aside class="fxdw-panel" tabindex="-1" role="dialog" aria-modal="true" aria-label="قائمة الأدوات">'
      + '<button type="button" class="fxdw-tab" aria-label="إغلاق القائمة"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>'
      + '<div class="fxdw-hd"><b>كل الأدوات</b>'
      + '<button type="button" class="fxdw-x" aria-label="إغلاق القائمة">✕</button></div>'
      + '<div class="fxdw-list">' + html + '</div></aside>';
    document.body.appendChild(d);
    d.querySelector('.fxdw-tab').addEventListener('click', function () { dwHide(); });
    var tab = document.getElementById('fxDwTab');
    if (!tab) {
      tab = document.createElement('button');
      tab.id = 'fxDwTab';
      tab.type = 'button';
      tab.setAttribute('aria-label', 'فتح قائمة الأدوات');
      tab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
      tab.addEventListener('click', function () { dwShow(); });
      document.body.appendChild(tab);
    }
    d.querySelector('.fxdw-scrim').addEventListener('click', function () { dwHide(); });
    d.querySelector('.fxdw-x').addEventListener('click', function () { dwHide(); });
    var its = d.querySelectorAll('.fxdw-it');
    for (var j = 0; j < its.length; j++) its[j].addEventListener('click', function () { dwHide(true); });
    document.addEventListener('keydown', function (e) { if ((e.key === 'Escape' || e.key === 'Esc') && dwOpen()) dwHide(); });
    window.addEventListener('popstate', function () { if (dwOpen()) dwHide(true); });
  }

  /* سحب من حرف الشاشة اليمين يفتح، وسحب لليمين جوه الدرج يقفل */
  function dwSwipe() {
    if (dwSwipe.on) return;
    dwSwipe.on = true;
    var sx = 0, sy = 0, track = false, dir = 0;
    document.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { track = false; return; }
      var t = e.touches[0], w = window.innerWidth;
      if (dwOpen()) { track = t.clientX > w - 360; dir = 1; }
      else { track = t.clientX >= w - 30; dir = -1; }
      sx = t.clientX; sy = t.clientY;
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (!track || e.touches.length !== 1) return;
      var t = e.touches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { if (e.cancelable) e.preventDefault(); }
    }, { passive: false });
    document.addEventListener('touchend', function (e) {
      if (!track) return;
      track = false;
      var t = e.changedTouches && e.changedTouches[0];
      if (!t) return;
      var dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dy) > 60 || Math.abs(dx) < 45) return;
      if (dir === -1 && dx < -45) dwShow();
      else if (dir === 1 && dx > 45) dwHide();
    }, { passive: true });
  }

  /* سحب يمين/شمال في نص الصفحة يبدّل بين الأشكال — مش من الأزرار ولا الشريط */
  function swipeSkip(el) {
    while (el && el !== document.body) {
      if (el.id === 'fxBot' || el.id === 'fxbottomnav' || el.id === 'fxtog' ||
          el.id === 'fxMenu' || el.id === 'fxDw') return true;
      if (el.classList && (el.classList.contains('ai-fab') || el.classList.contains('btn'))) return true;
      el = el.parentNode;
    }
    return false;
  }
  function killNextClick() {
    var armed = true;
    var h = function (ev) {
      if (!armed) return;
      armed = false;
      ev.preventDefault();
      ev.stopImmediatePropagation();
      document.removeEventListener('click', h, true);
    };
    document.addEventListener('click', h, true);
    setTimeout(function () { armed = false; document.removeEventListener('click', h, true); }, 600);
  }

  function swipeStart() {
    var sx = 0, sy = 0, on = false;
    document.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1 || swipeSkip(e.target)) { on = false; return; }
      on = true; sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    }, { passive: true });
    document.addEventListener('touchend', function (e) {
      if (!on) return; on = false;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) < 80 || Math.abs(dx) < Math.abs(dy) * 1.8) return;
      var order = ['classic', 'shelf', 'board', 'dark'], i = order.indexOf(get());
      if (i < 0) i = 0;
      var ni = dx < 0 ? (i + 1) % 4 : (i + 3) % 4;
      killNextClick();
      set(order[ni]);
      apply(order[ni]);
      try { document.documentElement.classList.remove('sh-bot', 'bd-bot'); } catch (err) {}
    }, { passive: true });
  }

  /* حالة لوحة التابات: محفوظة على الجهاز، وبتفضل زي ما هي مع أي شكل */
  var PANEL_KEY = 'fx.panel';
  function panelOpen() { try { return localStorage.getItem(PANEL_KEY) === 'open'; } catch (e) { return false; } }
  function setPanelOpen(v) {
    try {
      localStorage.setItem(PANEL_KEY, v ? 'open' : 'closed');
      localStorage.setItem('fx.navpos', v ? 'bottom' : 'top');
    } catch (e) {}
  }
  function applyPanelState() {
    var root = document.documentElement, id = get();
    root.classList.remove('navbottom', 'sh-bot', 'bd-bot', 'dk-bot');
    if (!panelOpen()) { syncPanel(); return; }
    if (id === 'shelf' || id === 'board' || id === 'dark') {
      buildBot();
      root.classList.add(id === 'shelf' ? 'sh-bot' : (id === 'board' ? 'bd-bot' : 'dk-bot'));
    } else {
      root.classList.add('navbottom');
    }
    setTimeout(syncPanel, 30);
    setTimeout(syncPanel, 220);
  }
  function syncPanel() {
    var root = document.documentElement;
    var navb = root.classList.contains('navbottom');
    var bot = root.classList.contains('sh-bot') || root.classList.contains('bd-bot') || root.classList.contains('dk-bot');
    var p = navb ? document.getElementById('fxbottomnav') : (bot ? document.getElementById('fxBot') : null);
    var tg = document.getElementById('fxtog');
    var sp = tg ? tg.querySelector('span') : null;
    var fab = document.querySelector('.ai-fab');
    if (!p || !p.offsetHeight) {
      if (sp) sp.textContent = '\u2193';
      if (fab) fab.style.removeProperty('bottom');
      root.classList.remove('fxp-on');
      return;
    }
    if (sp) sp.textContent = '\u2191';
    var ph = Math.round(p.getBoundingClientRect().height);
    if (fab) fab.style.setProperty('bottom', (ph + 12) + 'px', 'important');
    root.classList.add('fxp-on');
    setTimeout(fabGuard, 60);
  }

  /* أسماء وأيقونات الشكل «الليلي» — زي المعاينة: أسماء قصيرة وأيقونة فوق الاسم */
  var DK_NAME = {
    'index.html': '\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629', 'tools.html': '\u0627\u0644\u0623\u062f\u0648\u0627\u062a',
    'hazards.html': '\u062a\u062d\u0644\u064a\u0644 \u0627\u0644\u0623\u062e\u0637\u0627\u0631', 'incident.html': '\u0627\u0644\u062d\u0648\u0627\u062f\u062b',
    'dashboard.html': '\u0627\u0644\u0645\u0624\u0634\u0631\u0627\u062a', 'forms.html': '\u0627\u0644\u0646\u0645\u0627\u0630\u062c',
    'training.html': '\u0627\u0644\u062a\u062f\u0631\u064a\u0628', 'firecheck.html': '\u0627\u0644\u0637\u0641\u0627\u064a\u0627\u062a',
    'records.html': '\u0627\u0644\u0633\u062c\u0644\u0627\u062a', 'proc-forms.html': '\u0627\u0644\u0625\u062c\u0631\u0627\u0621\u0627\u062a',
    'la7a.html': '\u0644\u0627\u0626\u062d\u0629 \u0627\u0644\u062c\u0632\u0627\u0621\u0627\u062a', 'whatsapp.html': '\u0648\u0627\u062a\u0633\u0627\u0628',
    'tasks.html': '\u0645\u0647\u0627\u0645\u064a', 'audit.html': '\u0633\u062c\u0644 \u0627\u0644\u062f\u062e\u0648\u0644',
    'checklist.html': '\u0627\u0644\u0642\u0627\u0646\u0648\u0646', 'emergency.html': '\u062e\u0637\u0629 \u0627\u0644\u0637\u0648\u0627\u0631\u0626'
  };
  var DK_ICON = {
    'index.html': '\ud83c\udfe0', 'tools.html': '\ud83d\udee0\ufe0f', 'hazards.html': '\u26a0\ufe0f', 'incident.html': '\ud83e\ude96',
    'dashboard.html': '\u25d4', 'forms.html': '\u25a4', 'training.html': '\ud83c\udf93', 'firecheck.html': '\ud83e\uddef',
    'records.html': '\ud83d\uddc2\ufe0f', 'proc-forms.html': '\u21c4', 'la7a.html': '\u2696\ufe0f', 'whatsapp.html': '\ud83d\udcac',
    'tasks.html': '\u2611\ufe0f', 'audit.html': '\u21e5', 'checklist.html': '\u2696\ufe0f', 'notes.html': '\ud83d\udccb', 'emergency.html': '\ud83d\udea8'
  };
  /* الحروف دي بتطلع مربع فاضي على الأجهزة، فبترسم SVG بدالها */
  var DK_SVG = { 'dashboard.html': 1, 'forms.html': 1, 'firecheck.html': 1, 'proc-forms.html': 1, 'whatsapp.html': 1, 'audit.html': 1, 'emergency.html': 1 };
  function buildDark() {
    if (isInner()) return;
    var host = document.querySelector('main') || document.body;
    var box = document.getElementById('fxDark');
    if (!box) {
      box = document.createElement('div');
      box.id = 'fxDark';
      host.insertBefore(box, host.firstChild);
    }
    var as = document.querySelectorAll('.top nav a');
    var out = '<div class="dk-bar"><span><i class="dkdot"></i>\u0643\u0644 \u0627\u0644\u0623\u0646\u0638\u0645\u0629 \u062a\u0639\u0645\u0644</span><span class="dkc">' + as.length + ' \u0623\u062f\u0627\u0629</span></div><div class="dk-grid">';
    for (var i = 0; i < as.length; i++) {
      var h = as[i].getAttribute('href') || '';
      var f = dwFile(h);
      var ext = /^https?:/i.test(h);
      var nm = DK_NAME[f] || as[i].textContent.replace(/^\s*\d\d\s*/, '').trim();
      var icName = DW_ICON[f] || (ext ? 'note' : 'tools');
      var ic = (DK_SVG[f] && ICONS[icName]) ? ('<svg viewBox="0 0 24 24" width="22" height="22">' + ICONS[icName] + '</svg>') : (DK_ICON[f] || (ext ? '\ud83d\udccb' : '\u2699'));
      var on = as[i].classList.contains('on') ? ' on' : '';
      out += '<a class="dk-t' + on + '" href="' + h + '"' + (ext ? ' target="_blank" rel="noopener"' : '') +
        '><span class="dkno">' + ('0' + (i + 1)).slice(-2) + '</span><span class="dkic">' + ic +
        '</span><span class="dknm">' + nm + '</span></a>';
    }
    out += '</div>';
    box.innerHTML = out;
  }

  function numberNav() {
    var as = document.querySelectorAll('.top nav a');
    for (var i = 0; i < as.length; i++) {
      if (as[i].querySelector('.dkno')) continue;
      var sp = document.createElement('span');
      sp.className = 'dkno';
      sp.textContent = ('0' + (i + 1)).slice(-2);
      as[i].insertBefore(sp, as[i].firstChild);
    }
  }

  /* زرار «اسأل المساعد» ميتغطاش على كلام الفوتر: بيختفي لما يبقى فوقه بالظبط */
  function fabGuard() {
    var fab = document.querySelector('.ai-fab');
    var f = document.querySelector('footer');
    if (!fab || !f) return;
    var fr = f.getBoundingClientRect(), br = fab.getBoundingClientRect();
    var hit = !(fr.bottom < br.top + 2 || fr.top > br.bottom - 2);
    fab.style.transition = 'opacity .18s';
    fab.style.opacity = hit ? '0' : '';
    fab.style.pointerEvents = hit ? 'none' : '';
  }

  function isInner() {
    var p = (location.pathname || '/').toLowerCase();
    return !(p === '/' || p === '' || /\/index\.html$/.test(p) || /\/$/.test(p));
  }

  function ensureChrome() {
    /* جوه الهَب: مفيش هيدر مكرر، بس زرار الرجوع بيفضل موجود ويرجّع للهَب */
    var inFrame = !!(window.parent && window.parent !== window);
    /* صفحة الطفايات اللي بتتفتح من كارت QR: من غير مبدّل الأشكال ولا زرار التابات */
    var isQR = /fxreg\.html$/i.test(location.pathname) && /[?&]c=/.test(location.search);
    if (isQR) document.documentElement.classList.add('fx-qr');
    if (inFrame) document.documentElement.classList.add('fx-frame');
    var SUB = '\u0625\u0639\u062f\u0627\u062f \u0625\u062a\u0634 \u0625\u0633 \u0625\u064a \u0645\u062d\u0645\u062f \u0646\u062c\u064a\u0628 \u00b7 \u0625\u062a\u0634 \u0625\u0633 \u0625\u064a \u0645\u0627\u0646\u062c\u0631';
    var top = document.querySelector('.top');
    if (!top && !inFrame) {
      top = document.createElement('div');
      top.className = 'top';
      top.innerHTML = '<a class="brand" href="index.html"><span class="logo pimg"><img src="photo.jpg" alt="\u0645\u062d\u0645\u062f \u0646\u062c\u064a\u0628"></span>'
        + '<span><b>\u0623\u062f\u0648\u0627\u062a \u0627\u0644\u0633\u0644\u0627\u0645\u0629 \u0648\u0627\u0644\u0635\u062d\u0629 \u0627\u0644\u0645\u0647\u0646\u064a\u0629</b><small>' + SUB + '</small></span></a>';
      document.body.insertBefore(top, document.body.firstChild);
    }
    var exBack = document.getElementById('fxback');
    if (exBack) exBack.textContent = '\u2192 \u0631\u062c\u0648\u0639';
    var sm = document.querySelector('.brand small');
    if (sm && !sm.textContent.trim()) sm.textContent = SUB;
    function placeBack() {
      var b = document.getElementById('fxback'), t = document.querySelector('.top');
      if (!b) return;
      if (document.documentElement.classList.contains('fx-hub')) return;
      if (isQR) { b.style.top = '13px'; b.style.left = '52px'; return; }
      if (!t) { b.style.top = '8px'; return; }
      b.style.top = Math.round(t.getBoundingClientRect().bottom + 8) + 'px';
    }
    placeBack();
    [60, 150, 300, 600, 1000, 1600, 2400, 3500].forEach(function (ms) { setTimeout(placeBack, ms); });
    addEventListener('resize', placeBack);
    try { if (window.ResizeObserver) { new ResizeObserver(placeBack).observe(document.querySelector('.top')); } } catch (e) {}
    addEventListener('load', placeBack);
    addEventListener('scroll', function () { /* stays fixed; header height may change on theme switch */ }, { passive: true });

    if (!document.getElementById('fxbackSp')) {
      var sp = document.createElement('div'); sp.id = 'fxbackSp'; sp.setAttribute('aria-hidden','true');
      if (inFrame && document.body) document.body.insertBefore(sp, document.body.firstChild);
      else if (top && top.parentNode) top.parentNode.insertBefore(sp, top.nextSibling);
      else if (document.body) document.body.insertBefore(sp, document.body.firstChild);
    }
    /* زرار رجوع واحد بس في الصفحة: نشيل أي زرار قديم مكتوب عليه «→ رجوع» */
    try {
      [].slice.call(document.querySelectorAll('.bkbar .bk')).forEach(function (b) {
        if (/^\s*\u2192/.test(b.textContent || '')) { b.parentNode.style.display = 'none'; }
      });
    } catch (e) {}
    if (!document.getElementById('fxback')) {
      var a = document.createElement('button');
      a.type = 'button'; a.id = 'fxback'; a.className = 'bk fx-bk-hdr';
      a.setAttribute('aria-label', '\u0631\u062c\u0648\u0639');
      a.textContent = '\u2192 \u0631\u062c\u0648\u0639';
      a.addEventListener('click', function () { if (window.parent && window.parent !== window) { try { window.parent.postMessage({fxAppBack:true},'*'); } catch(e) {} return; } if (history.length > 1) history.back(); else location.href = 'index.html'; });
      (top || document.body).appendChild(a);

    }
  }
  function start() {
    ensureChrome();
    fxDatePh();
    [300,900,1800,3000].forEach(function(ms){setTimeout(fxDatePh,ms)});
    document.addEventListener('hashchange',function(){setTimeout(fxDatePh,120)});
    if (isInner()) {
      document.documentElement.classList.add('fx-inner');
      var bk = document.querySelector('.bkbar .bk');
      if (!bk) {
        var bar = document.createElement('div');
        bar.className = 'bkbar';
        bar.innerHTML = '<button type="button" class="bk">\u2302 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629</button>';
        var host0 = document.querySelector('main') || document.body;
        host0.insertBefore(bar, host0.firstChild);
        bk = bar.querySelector('.bk');
      }
      if (bk && !bk.__fxhome) {
        bk.__fxhome = 1;
        bk.textContent = '\u2302 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629';
        bk.addEventListener('click', function (e) {
          e.preventDefault(); e.stopImmediatePropagation();
          location.href = 'index.html';
        }, true);
      }
    }
    try {
      if (document.querySelector('main .owner')) {
        document.documentElement.classList.add('fx-hub');
        var ctlHub = document.getElementById('fxctl'), bkHub = document.getElementById('fxback');
        if (innerWidth >= 601 && ctlHub && bkHub && bkHub.parentNode !== ctlHub) ctlHub.appendChild(bkHub);
      }
    } catch (e) {}
    /* زرار «⌂ الرئيسية» بيتحط جوه الهيدر جنب «رجوع»، مش شريط فوق الهيدر */
    try {
      var homeBk = document.querySelector('.bkbar .bk'), backBk = document.getElementById('fxback');
      if (homeBk && backBk && backBk.parentNode) {
        homeBk.classList.add('fx-home-bk');
        if (homeBk.parentNode !== backBk.parentNode || homeBk.previousSibling !== backBk) {
          backBk.parentNode.insertBefore(homeBk, backBk.nextSibling);
        }
        var emptyBar = document.querySelector('.bkbar');
        if (emptyBar) emptyBar.style.setProperty('display', 'none', 'important');
      }
    } catch (e) {}
    var BKCSS = '#fxback.fx-bk-hdr#fxback.fx-bk-hdr{position:static!important;left:auto!important;right:auto!important;top:auto!important;'
      + 'margin:2px auto 0 0!important;align-self:flex-start!important;box-shadow:none!important;'
      + 'width:auto!important;min-width:0!important;height:36px!important;font-size:13.5px!important;line-height:1!important;'
      + 'padding:0 14px!important;border-radius:999px!important;overflow:visible!important;white-space:nowrap!important}'
      + '#fxback.fx-bk-hdr#fxback.fx-bk-hdr::before{content:none!important;display:none!important}'
      + '#fxbackSp{display:none!important;height:0!important;margin:0!important;padding:0!important}'
      + '@media print{#fxback{display:none!important}}'
      /* الرئيسية: شبكة التابات تبقى على نفس محور الكروت */
      + 'html.fx-hub .top{position:relative!important}'
      + 'html.fx-hub .top nav{margin-left:auto!important;margin-right:auto!important;max-width:1060px!important}'
      + 'html.fx-hub #fxctl{max-width:none!important}'
      + '.fx-home-bk{background:#b3141c!important;color:#fff!important;border:0!important;border-radius:10px!important;'
      + 'padding:0 14px!important;font:800 13px/1 inherit!important;height:36px!important;display:inline-flex!important;'
      + 'align-items:center!important;gap:6px!important;white-space:nowrap!important;cursor:pointer!important;margin:0!important}';
    var st = document.createElement('style');
    st.id = 'fxThemeCss';
    st.textContent = CSS + BKCSS;
    document.head.appendChild(st);
    orderNav();
    if (get() === 'shelf') buildShelf();
    if (get() === 'board') buildBoard();
    placeButton();
    dwBuild();
    dwSwipe();
    swipeStart();
    [200, 800, 1600].forEach(function (ms) { setTimeout(placeButton, ms); });
    [300, 1000, 2200].forEach(function (ms) { setTimeout(syncPanel, ms); });
    [400, 1200, 2600].forEach(function (ms) { setTimeout(fabGuard, ms); });
    window.addEventListener('scroll', fabGuard, { passive: true });
    window.addEventListener('resize', fabGuard);
    setTimeout(applyPanelState, 250);
    window.addEventListener('resize', syncPanel);
    window.addEventListener('orientationchange', function () { setTimeout(syncPanel, 250); });
    [400, 1200].forEach(function (ms) { setTimeout(dwBuild, ms); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
