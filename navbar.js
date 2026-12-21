/* شريط تنقل سفلي + زرار تبديل بين التابات فوق وتحت — محمد نجيب
   الشريط بياخد التابات من <nav> الموجود في الصفحة، فأي تاب يتغيّر بيظهر معاه. */
(function () {
  var K = 'fx.navpos';
  function mode() { try { return localStorage.getItem(K) === 'bottom' ? 'bottom' : 'top'; } catch (e) { return 'top'; } }
  function setMode(m) { try { localStorage.setItem(K, m); } catch (e) {} }

  function build() {
    var nav = document.querySelector('nav');
    if (!nav) return;
    var links = [].slice.call(nav.querySelectorAll('a'));
    if (!links.length) return;

    var bar = document.createElement('div');
    bar.id = 'fxbottomnav';

    var tgl = document.createElement('button');
    tgl.id = 'fxtog';
    tgl.type = 'button';
    tgl.setAttribute('aria-label', 'Tabs position');

    var bak = document.createElement('button');
    bak.id = 'fxnavback';
    bak.type = 'button';
    bak.innerHTML = '\u2192';
    bak.title = '\u0631\u062C\u0648\u0639';
    bak.setAttribute('aria-label', '\u0631\u062C\u0648\u0639');
    bak.addEventListener('click', function () { goBack(); });

    var wrap = document.createElement('div');
    wrap.className = 'fxlinks';
    var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    wrap.innerHTML = links.map(function (a) {
      var h = a.getAttribute('href') || '';
      var file = h.split('#')[0].split('?')[0].split('/').pop().toLowerCase();
      var on = file && file === here;
      var ext = /^https?:/i.test(h);
      return '<a href="' + h + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + (on ? ' class="on"' : '') + '>' + a.innerHTML + '</a>';
    }).join('');
    bar.appendChild(wrap);

    document.body.appendChild(bar);
    var ctl = document.createElement('div');
    ctl.id = 'fxctl';
    ctl.appendChild(tgl);
    ctl.appendChild(bak);

    function here_file() { return (location.pathname.split('/').pop() || 'index.html').toLowerCase(); }
    function goBack() {
      try {
        if (typeof window.FX_BACK === 'function') {
          if (window.FX_BACK() !== false) return;
        }
      } catch (e) {}
      if (location.hash) { history.back(); return; }
      var ref = document.referrer || '';
      var refBase = ref.split('#')[0].split('?')[0];
      var curBase = location.href.split('#')[0].split('?')[0];
      if (ref && refBase !== curBase && ref.indexOf(location.origin) === 0 && history.length > 1) { history.back(); return; }
      if (here_file() !== 'index.html') { location.href = 'index.html'; return; }
      try { history.back(); } catch (e) {}
    }

    function paint() {
      var m = mode();
      document.documentElement.classList.toggle('navbottom', m === 'bottom');
      var host = document.querySelector('.top') || document.querySelector('header');
      var brand = host && host.querySelector('.brand');
      if (host && brand) {
        if (ctl.parentNode !== host) host.insertBefore(ctl, brand.nextSibling);
        else if (ctl.previousSibling !== brand) host.insertBefore(ctl, brand.nextSibling);
      } else if (ctl.parentNode !== document.body) {
        document.body.appendChild(ctl);
      }
      var ar = m === 'bottom' ? '\u2191' : '\u2193';
      tgl.innerHTML = 'Tabs <span style="font-size:18px;line-height:1;color:#ffd54a;font-weight:900;vertical-align:-3px">' + ar + '</span>';
      tgl.title = m === 'bottom' ? '\u0631\u062C\u0651\u0639 \u0627\u0644\u062A\u0627\u0628\u0627\u062A \u0641\u0648\u0642' : '\u0646\u0632\u0651\u0644 \u0627\u0644\u062A\u0627\u0628\u0627\u062A \u062A\u062D\u062A';
      bak.style.display = (here_file() === 'index.html' && !location.hash) ? 'none' : '';
      place();
    }
    function place() {
      /* الموضع بقى من تخطيط الهيدر نفسه (flex)، فمفيش حسابات مواضع هنا */
      tgl.style.left = ''; tgl.style.top = '';
      bak.style.left = ''; bak.style.top = '';
      var brand = document.querySelector('.top .brand');
      if (brand) brand.style.paddingInlineEnd = '';
    }
    [60, 300, 600, 1000, 1600, 2400, 3500].forEach(function (ms) { setTimeout(place, ms); });
    try { if (window.ResizeObserver) { var ro = new ResizeObserver(function () { place(); }); ro.observe(document.querySelector('.top .brand') || document.body); } } catch (e) {}
    place();
    tgl.addEventListener('click', function () { setMode(mode() === 'bottom' ? 'top' : 'bottom'); paint(); });
    paint();
  }

  var css = ''
    + '#fxbottomnav{display:none;position:fixed;left:0;right:0;bottom:0;z-index:9998;align-items:center;gap:8px;'
    + 'background:#0f2a47;border-top:2px solid #e6a52b;padding:6px 10px calc(6px + env(safe-area-inset-bottom));'
    + 'box-shadow:0 -6px 18px rgba(15,42,71,.18)}'
    + 'html.navbottom #fxbottomnav{display:flex}'
    + 'html.navbottom nav{display:none!important}'
    + 'html.navbottom body{padding-bottom:70px}'
    + '#fxbottomnav .fxlinks{flex:1 1 auto;min-width:0;display:flex;align-items:center;gap:8px;'
    + 'overflow-x:auto;overflow-y:hidden;white-space:nowrap;-webkit-overflow-scrolling:touch;padding-inline:6px;scroll-padding-inline:8px}'
    + '#fxbottomnav .fxlinks::-webkit-scrollbar{height:0}'
    + '#fxbottomnav .fxlinks a{display:inline-block;flex:0 0 auto;color:#fff;text-decoration:none;font-size:13px;font-weight:700;'
    + 'background:#ffffff1a;border:1px solid #ffffff2e;border-radius:999px;padding:8px 13px;line-height:1.2}'
    + '#fxbottomnav .fxlinks a.on{background:#e6a52b;color:#0f2a47;border-color:#e6a52b}'
    /* الزرار في وضع «فوق»: عايم فوق زرار «أسأل» مباشرة عشان ما يغطيهوش */
    + '#fxtog{position:static;background:#1a8f4c;color:#fff;border:1.5px solid #1a8f4c;'
    + 'border-radius:999px;padding:3px 8px;font:inherit;font-size:10.5px;font-weight:800;cursor:pointer;white-space:nowrap;line-height:1.15}'
    + 'body>#fxtog{position:fixed;top:auto;bottom:62px;left:12px;padding:8px 14px;font-size:12.5px}'
    + '#fxctl{display:flex;align-items:center;gap:6px;position:relative;z-index:3}'
    + '@media (max-width:900px){#fxctl{order:7;margin-top:0;justify-content:flex-start}}'
    + '#fxnavback{position:static;background:#fff;color:#0f2a47;border:1.5px solid #1a8f4c;border-radius:999px;width:26px;height:26px;'
    + 'font:inherit;font-size:15px;font-weight:900;line-height:1;padding:0;cursor:pointer;white-space:nowrap}'
    + 'html.navbottom #fxnavback{background:#fff;color:#0f2a47}'
    + '#fxnavback:focus{outline:2px solid #e6a52b;outline-offset:2px}'
    /* زرار الرجوع بقى واحد بس (البيل الكحلي). الزرار ده بيتخفي بدل ما يتشال،
       عشان ميبقاش في الصفحة زرارين رجوع. */
    + '#fxctl #fxnavback{display:none!important}'
    + '#fxtog:focus{outline:2px solid #e6a52b;outline-offset:2px}'
    + '#fxtog:active{opacity:.85}'
    /* الزرار في وضع «تحت»: جوه الشريط نفسه، ملزوق فيه ومش عايم على المحتوى */
    + 'html.navbottom #fxtog{background:#1a8f4c;color:#fff;border-color:#1a8f4c}'
    /* زرار «أسأل» بتاع الموقع يطلع فوق الشريط بدل ما يستخبى تحته */
    + 'html.navbottom .ai-fab{bottom:calc(74px + env(safe-area-inset-bottom))!important}';

  function start() {
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
    build();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* ===== بوابة السلامة: افتتاحية قصيرة — مرة واحدة في الجلسة (2026-12-17) ===== */
(function () {
  var KEY = 'hse.intro.v1';
  var HOLD = /[?&]intro=hold\b/.test(location.search);
  try { if (window.top !== window.self) return; } catch (e) { return; }      /* never inside an iframe */
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var seen = false;
  try { seen = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
  if ((seen || reduce) && !HOLD) return;
  try { sessionStorage.setItem(KEY, '1'); } catch (e) {}

  var css = '#hseIntro{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;overflow:hidden;'
    + 'background:linear-gradient(115deg,#fdf6e3 0%,#f9e3b0 55%,#dcf0d6 100%)}'
    + '#hseIntro.out{animation:hseOut .4s .1s ease-in both}'
    + '#hseIntro .w{position:relative;width:min(72vw,320px);height:min(56vh,340px);animation:hseIn .55s cubic-bezier(.2,.8,.2,1) both}'
    + '#hseIntro .a{position:absolute;inset:0;border:10px solid #e6a52b;border-bottom:0;border-radius:50% 50% 0 0/38% 38% 0 0;'
    + 'box-shadow:0 0 0 4px #0f2a47 inset,0 18px 50px rgba(15,42,71,.25)}'
    + '#hseIntro .d{position:absolute;inset:10px 10px 0 10px;border-radius:50% 50% 0 0/38% 38% 0 0;overflow:hidden;display:flex}'
    + '#hseIntro .d i{flex:1;background:linear-gradient(100deg,#b3141c,#9d1119 45%,#7d0e14);'
    + 'box-shadow:inset 0 0 0 2px rgba(255,255,255,.14),inset 0 0 34px rgba(0,0,0,.35)}'
    + '#hseIntro .d .r{animation:hseR .72s .24s cubic-bezier(.22,.9,.24,1) both;border-left:2px solid rgba(230,165,43,.55)}'
    + '#hseIntro .d .l{animation:hseL .72s .24s cubic-bezier(.22,.9,.24,1) both;border-right:2px solid rgba(230,165,43,.55)}'
    + '#hseIntro .c{position:absolute;inset:10px 10px 0 10px;display:flex;flex-direction:column;align-items:center;justify-content:center;'
    + 'text-align:center;gap:4px;padding:16px}'
    + '#hseIntro .c b{font-size:clamp(16px,4.4vw,22px);font-weight:900;color:#0f2a47;animation:hsePop .42s .5s ease-out both}'
    + '#hseIntro .c span{font-size:12px;color:#5b6b73;font-weight:700;animation:hsePop .42s .64s ease-out both}'
    + '#hseIntro .c em{font-size:clamp(12px,3.4vw,15px);color:#8f1016;font-weight:900;font-style:normal;animation:hsePop .42s .78s ease-out both}'
    + '@keyframes hseIn{from{transform:scale(.72);opacity:0}to{transform:none;opacity:1}}'
    + '@keyframes hseR{from{transform:translateX(0)}to{transform:translateX(102%)}}'
    + '@keyframes hseL{from{transform:translateX(0)}to{transform:translateX(-102%)}}'
    + '@keyframes hsePop{from{opacity:0;transform:translateY(8px) scale(.96)}to{opacity:1;transform:none}}'
    + '@keyframes hseOut{to{opacity:0;transform:scale(1.03)}}';

  function build() {
    var st = document.createElement('style');
    st.id = 'hseIntroCss';
    st.textContent = css;
    document.head.appendChild(st);
    var d = document.createElement('div');
    d.id = 'hseIntro';
    d.setAttribute('role', 'presentation');
    d.innerHTML = '<div class="w"><div class="a"></div><div class="d"><i class="r"></i><i class="l"></i></div>'
      + '<div class="c"><b>أدوات السلامة والصحة المهنية</b><span>إعداد</span><em>Mohamed Nagib · HSE Manager</em></div></div>';
    document.body.appendChild(d);
    function kill() { if (d.parentNode) d.parentNode.removeChild(d); }
    var t1 = setTimeout(function () { d.classList.add('out'); }, 1050);
    var t2 = setTimeout(kill, 1450);
    function skip() { clearTimeout(t1); clearTimeout(t2); kill(); }
    d.addEventListener('click', skip);
    window.addEventListener('keydown', skip, { once: true });
    if (HOLD) { clearTimeout(t1); clearTimeout(t2); }
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
