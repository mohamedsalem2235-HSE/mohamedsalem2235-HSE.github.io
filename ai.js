(function(){
var API='https://hse-chat.mohamed-salem2235.workers.dev/chat';
var st=document.createElement('style');
st.textContent='.ai-fab{position:fixed;left:12px;bottom:14px;z-index:60;display:flex;align-items:center;gap:7px;padding:9px 15px;border:0;border-radius:24px;background:#b3141c;color:#fff;font:700 14px/1.2 inherit;font-family:inherit;box-shadow:0 3px 12px rgba(0,0,0,.3);cursor:pointer;direction:rtl}.ai-fab svg{width:17px;height:17px;fill:#fff}body{padding-bottom:84px}'
+'.askb{display:inline-flex;align-items:center;gap:4px;margin:0 8px;padding:2px 9px;border:1px solid #b3141c;border-radius:14px;background:#fff;color:#b3141c;font:700 12px/1.5 inherit;font-family:inherit;cursor:pointer;vertical-align:middle;white-space:nowrap}.askb:hover{background:#fdecec}'
+'.ai-ov{position:fixed;inset:0;background:rgba(15,42,71,.45);z-index:90;display:none}.ai-ov.on{display:block}'
+'.ai-sh{position:fixed;left:0;right:0;bottom:0;z-index:91;margin:0 auto;width:100%;max-width:640px;height:78vh;max-height:680px;background:#fff;border-radius:18px 18px 0 0;box-shadow:0 -6px 30px rgba(0,0,0,.3);display:none;flex-direction:column;direction:rtl;font-family:inherit}.ai-sh.on{display:flex}'
+'.ai-hd{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;background:linear-gradient(90deg,#b3141c,#8f1016);color:#fff;border-radius:18px 18px 0 0}.ai-hd b{font-size:16px}.ai-hd small{display:block;opacity:.85;font-size:11px;font-weight:400;max-width:480px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ai-x{border:0;background:rgba(255,255,255,.2);color:#fff;width:32px;height:32px;border-radius:50%;font-size:18px;cursor:pointer}'
+'.ai-ms{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:#f6f8fa}.ai-m{max-width:88%;padding:9px 13px;border-radius:14px;font-size:14.5px;line-height:1.8;white-space:pre-wrap;word-wrap:break-word}.ai-m.u{align-self:flex-start;background:#0f2a47;color:#fff;border-bottom-right-radius:4px}.ai-m.a{align-self:flex-end;background:#fff;border:1px solid #dfe6ec;border-bottom-left-radius:4px}.ai-m.w{color:#6b7a88;background:transparent;border:0}'
+'.ai-sg{display:flex;flex-wrap:wrap;gap:6px}.ai-sg button{border:1px solid #b3141c;background:#fff;color:#b3141c;border-radius:14px;padding:4px 11px;font:600 12.5px inherit;font-family:inherit;cursor:pointer}'
+'.ai-in{display:flex;gap:8px;padding:10px 12px;border-top:1px solid #dfe6ec;background:#fff}.ai-in textarea{flex:1;resize:none;height:44px;border:1px solid #cfd8e0;border-radius:12px;padding:9px 12px;font:15px inherit;font-family:inherit;direction:rtl}.ai-in button{width:48px;border:0;border-radius:12px;background:#b3141c;color:#fff;font-size:20px;cursor:pointer}.ai-in button:disabled{opacity:.5}'
+'.ai-ds{padding:6px 14px 10px;font-size:11px;color:#6b7a88;text-align:center;background:#fff}'
+'.ai-in{align-items:flex-end}.ai-in #ais{height:44px}.ai-in .ai-mic{width:44px;height:44px;flex:none;padding:0;border:1px solid #cfd8e0;border-radius:12px;background:#fff;color:#0f2a47;font-size:19px;line-height:1;cursor:pointer;font-family:inherit}.ai-in .ai-mic.on{background:#b3141c;color:#fff;border-color:#b3141c;animation:aimp 1.1s ease-in-out infinite}.ai-in .ai-mic:disabled{opacity:.5}.ai-in .ai-mic svg{width:20px;height:20px;fill:currentColor;display:block;margin:0 auto}.ai-mst{font-size:11.5px;color:#6b7a88;padding:0 14px 8px;background:#fff;text-align:center}.ai-mst.warn{color:#8f1016}.ai-mst.ok{color:#14532d}.ai-mst.bad{color:#8f1016;font-weight:700}@keyframes aimp{0%,100%{box-shadow:0 0 0 0 rgba(179,20,28,.45)}50%{box-shadow:0 0 0 8px rgba(179,20,28,0)}}'
+'.ai-hb{margin:0 6px 0 0;border:1px solid rgba(255,255,255,.45);background:rgba(255,255,255,.15);color:#fff;border-radius:12px;padding:7px 10px;font:700 12.5px inherit;font-family:inherit;cursor:pointer;white-space:nowrap}'+'.ai-hv{position:absolute;inset:0;background:#f6f8fa;display:none;flex-direction:column;border-radius:18px 18px 0 0;overflow:hidden;z-index:3}.ai-hv.on{display:flex}'+'.ai-hvh{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#0f2a47;color:#fff}.ai-hvh b{flex:1;font-size:14.5px;text-align:center}'+'.ai-hvh button{border:0;border-radius:10px;padding:7px 10px;font:700 12px inherit;font-family:inherit;cursor:pointer;background:rgba(255,255,255,.16);color:#fff;white-space:nowrap}'+'.ai-hvh button.cl{background:rgba(255,255,255,.1);color:#ffd9da}'+'.ai-hvl{flex:1;overflow:auto;padding:10px}'+'.ai-hi{display:block;width:100%;text-align:right;background:#fff;border:1px solid #dfe6ec;border-radius:12px;padding:10px 12px;margin:0 0 8px;font:inherit;cursor:pointer;color:#0b1622}'+'.ai-hi .q{display:block;font-size:13.5px;line-height:1.65;color:#0b1622;overflow:hidden}'+'.ai-hi .d{display:block;font-size:11px;color:#6b7a88;margin-top:6px}'+'.ai-hq{background:#0f2a47;color:#fff;border-radius:12px;padding:9px 12px;font-size:14px;line-height:1.85;margin:0 0 10px;white-space:pre-wrap}'+'.ai-ha{background:#fff;border:1px solid #dfe6ec;border-radius:12px;padding:10px 12px;font-size:14px;line-height:1.85;white-space:pre-wrap;margin:0 0 8px}'+'.ai-hsrc .ln{unicode-bidi:plaintext;margin-top:4px}.ai-hsrc b{font-size:11.5px;color:#5b6b73}.ai-hsrc{font-size:11.5px;color:#0f2a47;background:#eef3f7;border:1px solid #dfe6ec;border-radius:10px;padding:8px 10px;line-height:1.75;margin:0 0 10px;word-break:break-word}'+'.ai-hem{font-size:13px;color:#6b7a88;text-align:center;padding:24px 12px;line-height:1.9}'+'.ai-hdt{display:flex;justify-content:space-between;align-items:center;padding:0 2px 8px;font-size:11.5px;color:#6b7a88}'
+'@media print{.ai-fab,.ai-ov,.ai-sh,.askb{display:none!important}body{padding-bottom:0}}';
document.head.appendChild(st);
var pageT=(document.title||'').split('|')[0].trim(),ctx='',hist=[],busy=false;
var ov=document.createElement('div');ov.className='ai-ov';
var sh=document.createElement('div');sh.className='ai-sh';
sh.innerHTML='<div class="ai-hd"><div><b>مساعد السلامة</b><small id="aic"></small></div><button class="ai-hb" id="aihb" type="button" aria-label="أسئلتي السابقة">السجل</button><button class="ai-x" aria-label="إغلاق">✕</button></div><div class="ai-ms" id="aim"></div><div class="ai-in"><textarea id="aiq" maxlength="500" placeholder="اكتب سؤالك هنا..."></textarea><button id="aimic" class="ai-mic" type="button" aria-label="اسأل بصوتك" aria-pressed="false" title="اسأل بصوتك" hidden></button><button id="ais" aria-label="إرسال">➤</button></div><div class="ai-mst" id="aimst" role="status" aria-live="polite"></div><div class="ai-ds">الإجابات للاسترشاد فقط ولا تغني عن التدريب المعتمد ولا عن إجراءات الشركة. لا تُرسل بياناتك المدخلة في النماذج، فقط سؤالك واسم الصفحة.</div>';
document.body.appendChild(ov);document.body.appendChild(sh);
var M=sh.querySelector('#aim'),Q=sh.querySelector('#aiq'),S=sh.querySelector('#ais'),C=sh.querySelector('#aic');
var MIC=sh.querySelector('#aimic'),MST=sh.querySelector('#aimst');
var ICON_MIC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V22h2v-3.08A7 7 0 0 0 19 12h-2z"/></svg>';
var ICON_STOP='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>';
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
var rec=null,recOn=false,listening=false,userStopped=false,settled=true;
var baseTxt='',finalTxt='',interimTxt='',heard=false,langTried=false,emptyRuns=0,settleTimer=null;
function mst(t,c){if(MST){MST.textContent=t||'';MST.className='ai-mst'+(c?' '+c:'');}}
function fitQ(){try{Q.style.height='auto';Q.style.height=Math.min(Math.max(44,Q.scrollHeight),132)+'px';}catch(e){}}
function renderBox(){Q.value=(baseTxt.trim()?baseTxt.trim()+' ':'')+(finalTxt+(interimTxt?' '+interimTxt:'')).trim();fitQ();Q.scrollTop=0;}
function micIdle(){recOn=false;if(!MIC)return;MIC.classList.remove('on');MIC.innerHTML=ICON_MIC;MIC.setAttribute('aria-pressed','false');MIC.setAttribute('aria-label','اسأل بصوتك');}
function micLive(){recOn=true;if(!MIC)return;MIC.classList.add('on');MIC.innerHTML=ICON_STOP;MIC.setAttribute('aria-pressed','true');MIC.setAttribute('aria-label','إيقاف الاستماع');mst('بيسمع… هيفضل سامع لحد ما تدوس الزرار الأحمر');}
function clearSettle(){if(settleTimer){clearTimeout(settleTimer);settleTimer=null;}}
function settle(){
  if(settled)return;settled=true;listening=false;clearSettle();micIdle();
  if(heard||finalTxt){renderBox();mst('اتكتب فوق، راجعه وعدّله قبل ما تبعته','ok');}
  else{Q.value=baseTxt;mst('مسمعتش حاجة، جرّب تاني','warn');}
}
function stopRec(){userStopped=true;listening=false;settled=true;clearSettle();if(rec&&recOn){try{rec.abort();}catch(e){}}micIdle();}
function beginSession(){
  try{rec=new SR();}catch(e){listening=false;settled=true;micIdle();mst('التعرّف على الصوت مش متاح في المتصفح ده','bad');return;}
  rec.lang=langTried?'ar':'ar-EG';
  rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=1;
  rec.onstart=function(){if(userStopped)return;micLive();};
  rec.onresult=function(ev){
    var i,r;interimTxt='';
    for(i=ev.resultIndex;i<ev.results.length;i++){
      r=ev.results[i];
      if(r.isFinal){finalTxt+=(finalTxt?' ':'')+String(r[0].transcript||'').trim();heard=true;}
      else{interimTxt+=String(r[0].transcript||'');}
    }
    renderBox();
    if(interimTxt)mst('بيسمع… هيفضل سامع لحد ما تدوس الزرار الأحمر');
  };
  rec.onerror=function(e){
    var m=(e&&e.error)||'';
    if(m==='language-not-supported'&&!langTried){langTried=true;return;}
    if(m==='no-speech'||m==='aborted')return;
    userStopped=true;listening=false;settled=true;clearSettle();micIdle();
    if(m==='not-allowed'||m==='service-not-allowed')mst('محتاج إذن الميكروفون من المتصفح','bad');
    else if(m==='network')mst('التعرّف على الصوت مش متاح دلوقتي','bad');
    else mst('حصلت مشكلة في الاستماع، جرّب تاني','bad');
    Q.value=baseTxt;
  };
  rec.onend=function(){
    recOn=false;
    if(userStopped){settle();return;}
    if(heard||finalTxt||interimTxt){emptyRuns=0;}else{emptyRuns++;}
    if(emptyRuns>=4){userStopped=true;settle();return;}
    if(!listening){settle();return;}
    setTimeout(function(){if(!userStopped&&listening&&!settled)beginSession();},250);
  };
  try{rec.start();}catch(e){userStopped=true;listening=false;settled=true;micIdle();mst('التعرّف على الصوت مش متاح دلوقتي','bad');Q.value=baseTxt;}
}
function voiceStart(){
  if(!SR||listening)return;
  baseTxt=Q.value;finalTxt='';interimTxt='';heard=false;userStopped=false;emptyRuns=0;settled=false;
  listening=true;mst('');beginSession();
}
function voiceStop(){
  if(!listening||settled)return;
  userStopped=true;
  if(rec&&recOn){try{rec.stop();}catch(e){try{rec.abort();}catch(x){}}}
  clearSettle();
  settleTimer=setTimeout(function(){if(recOn){try{rec.abort();}catch(e){}}settle();},1500);
}
if(MIC&&SR){MIC.innerHTML=ICON_MIC;MIC.hidden=false;MIC.onclick=function(){if(listening&&!settled){voiceStop();}else{langTried=false;voiceStart();}};}
var HKEY='ai.hist.v1',HMAX=100,HB=sh.querySelector('#aihb');
var hv=document.createElement('div');hv.className='ai-hv';hv.id='aihv';
hv.innerHTML='<div class="ai-hvh"><button id="aihback" type="button">→ رجوع</button><b id="aiht">أسئلتي السابقة</b><button id="aihclr" class="cl" type="button">مسح السجل</button></div><div class="ai-hvl" id="aihvl"></div>';
sh.appendChild(hv);
var HVL=hv.querySelector('#aihvl'),HVT=hv.querySelector('#aiht'),HBK=hv.querySelector('#aihback'),HCL=hv.querySelector('#aihclr');
function hLoad(){try{var r=JSON.parse(localStorage.getItem(HKEY)||'[]');return Array.isArray(r)?r.slice(-HMAX):[];}catch(e){return [];}}
function hStore(a){
  a=a.slice(-HMAX);
  var i,try_=a;
  for(i=0;i<4;i++){
    try{localStorage.setItem(HKEY,JSON.stringify(try_));return true;}catch(e){ if(!try_.length)break; try_=try_.slice(Math.floor(try_.length/2)); }
  }
  return false;
}
function hAdd(q,a,s){try{if(!q||!a)return;var arr=hLoad();arr.push({t:Date.now(),q:String(q),a:String(a),s:Array.isArray(s)?s:[]});hStore(arr);}catch(e){}}
function hFmt(t){try{var d=new Date(t);return d.toLocaleDateString('ar-EG',{day:'numeric',month:'long'})+'، '+d.toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'});}catch(e){return '';}}
function hClean(t){return String(t||'').replace(/\*\*/g,'').replace(/^\s*\*\s/gm,'• ').replace(/^#+\s*/gm,'');}
var hView='list';
function hList(){
  hView='list';HVT.textContent='أسئلتي السابقة';HCL.style.display='';HBK.style.display='';HBK.textContent='→ رجوع';
  var arr=hLoad();HVL.innerHTML='';
  if(!arr.length){HVL.innerHTML='<div class="ai-hem">لسه ما سألتش حاجة.<br>أي سؤال وجوابه بيتحفظوا هنا على الجهاز ده، وتقدر ترجع لهم في أي وقت.</div>';return;}
  for(var i=arr.length-1;i>=0;i--)(function(it){
    var b=document.createElement('button');b.type='button';b.className='ai-hi';
    var q=document.createElement('span');q.className='q';q.textContent=String(it.q||'');
    var d=document.createElement('span');d.className='d';d.textContent=hFmt(it.t);
    b.appendChild(q);b.appendChild(d);
    b.onclick=function(){hDetail(it);};
    HVL.appendChild(b);
  })(arr[i]);
}
function hDetail(it){
  hView='detail';HVT.textContent='السؤال والجواب';HCL.style.display='none';HBK.style.display='';HBK.textContent='→ السجل';
  HVL.innerHTML='';
  var d=document.createElement('div');d.className='ai-hdt';d.textContent=hFmt(it.t);HVL.appendChild(d);
  var q=document.createElement('div');q.className='ai-hq';q.textContent=String(it.q||'');HVL.appendChild(q);
  var a=document.createElement('div');a.className='ai-ha';a.textContent=hClean(it.a);HVL.appendChild(a);
  var src=(it.s||[]).filter(function(x){return !!x;});
  if(src.length){
    var sl=document.createElement('div');sl.className='ai-hsrc';
    var lb=document.createElement('b');lb.textContent='المصدر';sl.appendChild(lb);
    src.forEach(function(x){var ln=document.createElement('div');ln.className='ln';ln.textContent=String(x);sl.appendChild(ln);});
    HVL.appendChild(sl);
  }
  var bk=document.createElement('button');bk.type='button';bk.className='ai-hi';bk.textContent='→ رجوع للسجل';bk.onclick=function(){hList();};HVL.appendChild(bk);
  HVL.scrollTop=0;
}
function hOpen(){hList();hv.classList.add('on');}
function hClose(){hv.classList.remove('on');}
if(HB)HB.onclick=function(){hOpen();};
HBK.onclick=function(){if(hView==='detail'){hList();}else{hClose();}};
HCL.onclick=function(){
  var n=hLoad().length;
  if(!n){HVL.innerHTML='<div class="ai-hem">مفيش حاجة تتمسح.</div>';return;}
  if(!window.confirm('تمسح '+n+' سؤال وجواب محفوظين على الجهاز ده؟ مش هينفع ترجّعهم تاني.'))return;
  try{localStorage.removeItem(HKEY);}catch(e){}
  hList();
};


function add(c,t){var d=document.createElement('div');d.className='ai-m '+c;var tx=(c==='a'?String(t).replace(/\*\*/g,'').replace(/^\s*\*\s/gm,'• ').replace(/^#+\s*/gm,''):t);if(c==='a'){var re=/https:\/\/www\.osha\.gov\/laws-regs\/regulations\/standardnumber\/[0-9]+\/[0-9.]+/g,m,li=0;while((m=re.exec(tx))){d.appendChild(document.createTextNode(tx.slice(li,m.index)));var a=document.createElement('a');a.href=m[0];a.target='_blank';a.rel='noopener';a.textContent=m[0];a.style.cssText='color:#0f2a47;text-decoration:underline;word-break:break-all;direction:ltr;unicode-bidi:embed';d.appendChild(a);li=m.index+m[0].length}d.appendChild(document.createTextNode(tx.slice(li)))}else d.textContent=tx;M.appendChild(d);M.scrollTop=M.scrollHeight;return d}
function sugg(list){var g=document.createElement('div');g.className='ai-sg';list.forEach(function(s){var b=document.createElement('button');b.textContent=s;b.onclick=function(){g.remove();send(s)};g.appendChild(b)});M.appendChild(g)}
function open(c,first){stopRec();mst('');hClose();Q.style.height='44px';ctx=c||pageT;hist=[];M.innerHTML='';C.textContent='عن: '+ctx;add('a','أهلاً، أنا مساعد السلامة والصحة المهنية. اسألني عن «'+ctx+'» أو أي موضوع سلامة.');sugg(first?[first]:['اشرح لي ده ببساطة','إيه الأخطاء الشائعة؟','إمتى أستخدمه؟']);ov.classList.add('on');sh.classList.add('on');setTimeout(function(){Q.focus()},50)}
function close(){stopRec();hClose();ov.classList.remove('on');sh.classList.remove('on')}
ov.onclick=sh.querySelector('.ai-x').onclick=close;
function send(q){if(recOn){try{rec.abort();}catch(e){}micIdle();}q=(q||Q.value).trim();if(!q||busy)return;Q.value='';busy=true;S.disabled=true;add('u',q);var w=add('w','جارٍ الكتابة...');
fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q:q,ctx:ctx.slice(0,200),h:hist.slice(-6)})}).then(function(r){return r.json().then(function(j){return {s:r.status,j:j}})}).then(function(o){w.remove();if(o.j&&o.j.a){add('a',o.j.a);hAdd(q,o.j.a,o.j.src);hist.push({r:'u',t:q},{r:'a',t:o.j.a})}else add('a',(o.j&&o.j.e)||'تعذّر الحصول على إجابة الآن.')}).catch(function(){w.remove();add('a','المساعد غير متاح حالياً. جرّب بعد قليل.')}).then(function(){busy=false;S.disabled=false})}
S.onclick=function(){send()};Q.onkeydown=function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}};
var fab=document.createElement('button');fab.className='ai-fab';fab.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 2l2.2 6.3L21 10l-6.8 1.7L12 18l-2.2-6.3L3 10l6.8-1.7zM19 15l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z"/></svg>اسأل المساعد';
fab.onclick=function(){var b=document.querySelector('#formcol .box b');open(b?b.textContent+' ('+pageT+')':pageT)};
document.body.appendChild(fab);
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.askb');if(b){e.preventDefault();open(b.getAttribute('data-ask'))}});
function dec(){
document.querySelectorAll('#tb tr').forEach(function(tr){if(tr.querySelector('.askb'))return;var td=tr.querySelectorAll('td');if(td.length<5)return;var b=document.createElement('button');b.className='askb';b.textContent='اسأل';b.setAttribute('data-ask','نموذج: '+td[1].textContent+' (إجراء: '+td[2].textContent+')');td[4].appendChild(b)});
document.querySelectorAll('.it .itx').forEach(function(x){if(x.querySelector('.askb'))return;var b=document.createElement('button');b.className='askb';b.textContent='اسأل';var t=x.cloneNode(true);t.querySelectorAll('.askb').forEach(function(n){n.remove()});b.setAttribute('data-ask','بند من قرار 248: '+t.textContent.trim().slice(0,150));x.appendChild(b)})}
dec();new MutationObserver(dec).observe(document.body,{childList:true,subtree:true});
})();
/* v48 - voice input (keeps listening until stop) + saved history */
