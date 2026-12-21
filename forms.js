var SEC=['حكومي','أعمال عام','خاص','استثماري'];
var P=function(k,l,t,o){return {k:k,l:l,t:t||'text',o:o}};
var ORG=[P('gov','المحافظة'),P('dir','مديرية العمل بـ'),P('off','مكتب السلامة والصحة المهنية بـ'),P('co','اسم المنشأة / الفرع'),P('ins','الرقم التأميني للمنشأة'),P('addr','العنوان'),P('mgr','اسم صاحب العمل / المدير المسئول'),P('nid','الرقم القومي لصاحب المنشأة / المدير المسئول'),P('sec','نوع القطاع','select',SEC),P('act','النشاط الاقتصادي'),P('hso','اسم مسئول السلامة والصحة المهنية'),P('shifts','عدد الورديات','number'),P('tel','أرقام التليفون'),P('mail','البريد الإلكتروني')];
var PER=[P('from','عن الفترة من','date'),P('to','إلى','date')];
var WK=[P('wm','عدد العمال: ذكور','number'),P('wf','إناث','number'),P('wc','أطفال','number')];
function tb(id,title,cols,rows,opt){return {id:id,title:title,cols:cols,rows:rows,opt:opt||{}}}
var AKN=['صحيحة'];
var FORMS=[
{id:1,t:'إخطار حادث جسيم',n:'نموذج رقم 1',sub:'يُبلَّغ خلال 24 ساعة من وقوع الحادث داخل المنشأة، وخلال 48 ساعة إذا وقع خارج حدودها.',
 f:[P('gov','المحافظة'),P('co','اسم المنشأة'),P('addr','العنوان'),P('sec','نوع القطاع','select',SEC),P('act','النشاط الاقتصادي'),P('shifts','عدد الورديات','number'),P('tel','أرقام التليفون'),P('ins','الرقم التأميني للمنشأة'),P('mail','البريد الإلكتروني'),P('mgr','اسم صاحب المنشأة / المدير المسئول'),P('nid','الرقم القومي لصاحب المنشأة / المدير المسئول'),P('hso','اسم مسئول السلامة في المنشأة / الفرع')].concat(WK),
 g:[{h:'بيانات عن الحادث الجسيم',f:[P('place','مكان وقوع الحادث','select',['داخل المنشأة','خارج المنشأة']),P('placed','تفاصيل المكان'),P('kind','نوع الحادث','select',['حريق','صعق','انهيار','انفجار','تسرب مواد خطرة','نقل العاملين أو المترددين','حوادث أخرى']),P('date','تاريخ وقوع الحادث','date'),P('hour','ساعة وقوع الحادث','time'),P('dead','عدد المتوفين (إن وجد)','number'),P('inj','عدد المصابين (إن وجد)','number'),P('desc','وصف موجز للحادث','area'),P('loss','التقدير المبدئي للخسائر المادية'),P('stop','حدث تعطل لوردية عمل أو أكثر','select',['لا','نعم'])]}]},
{id:2,t:'إخطار بثبوت المرض المهني من عدمه',n:'نموذج رقم 2',sub:'يُبلَّغ خلال 24 ساعة من ورود تقرير الهيئة المعنية بالتأمين الصحي.',
 f:[P('gov','المحافظة'),P('co','اسم المنشأة'),P('addr','العنوان'),P('sec','نوع القطاع','select',SEC),P('act','النشاط الاقتصادي'),P('shifts','عدد الورديات','number'),P('tel','أرقام التليفون'),P('ins','الرقم التأميني للمنشأة'),P('mail','البريد الإلكتروني'),P('mgr','اسم صاحب المنشأة / المدير المسئول'),P('nid','الرقم القومي لصاحب المنشأة / المدير المسئول'),P('hso','اسم مسئول السلامة في المنشأة / الفرع')].concat(WK),
 g:[{h:'تقرير الهيئة المعنية بالتأمين الصحي',f:[P('rep','القرار','select',['ثبوت مرض مهني','عدم ثبوت مرض مهني']),P('names','أسماء المصابين','area'),P('dis','المرض المهني'),P('exp','نوع التعرض'),P('occ','المهنة الحالية'),P('dur','مدة مزاولة المهنة'),P('d1','تاريخ ثبوت المرض المهني بمعرفة الهيئة','date'),P('d2','تاريخ ورود الإخطار بثبوت المرض المهني للمنشأة','date')]}]},
{id:3,t:'إحصائية الأمراض العادية',n:'نموذج رقم 3',sub:'إحصائية نصف سنوية للمنشآت (30 عاملاً فأكثر).',
 f:ORG.slice(0,10).concat(PER).concat(WK),
 tables:[tb('t3','الأمراض العادية',['البيان','الهضمي','الدوري','التنفسي','البولي والتناسلي','جلدية','ضعف عام وفقر دم وسوء تغذية','عصبية','العظام والمفاصل','طفيليات','أنف وأذن وحنجرة','أسنان','عيون','غيرها','حالات الجراحة'],2,{fixed:[['عدد الحالات'],['أيام الانقطاع']],total:true,grp:[['البيان',1],['الأمراض العادية',13],['حالات الجراحة',1]]})]},
{id:4,t:'إحصائية الأمراض العادية والمزمنة',n:'نموذج رقم 4',sub:'الأمراض المزمنة وفق قرار وزير الصحة رقم 259 لسنة 1995.',
 f:ORG.slice(0,10).concat(PER).concat(WK),
 tables:[tb('t4','الأمراض المزمنة (*)',['نوع الحالة (*)','عدد الحالات','أيام الانقطاع'],7,{sum:[1,2]})],foot:'(*) يذكر أحد الأمراض الواردة بقرار وزير الصحة رقم 259 لسنة 1995.'},
{id:5,t:'إحصائيات الأمراض المهنية',n:'نموذج رقم 5',sub:'حصر أنواع التعرض وسجل المصابين بالأمراض المهنية.',
 f:ORG.slice(0,10).concat(PER).concat(WK),
 tables:[tb('t5a','العمال المعرضون حسب نوع التعرض',['نوع التعرض','عدد العمال'],6,{pre:[['ضوضاء',''],['أمونيا',''],['أتربة']]}),tb('t5b','سجل المصابين بالأمراض المهنية',['الفترة','اسم العامل','الرقم التأميني','النوع','السن','المهنة الحالية','مدة مزاولة المهنة','نوع التعرض المهني','مدة الانقطاع عن العمل','النتيجة','ملاحظات (*)'],5,{grp:[['بيانات العامل',5],['المهنة',2],['التعرض والنتيجة',4]],sel:{0:['أ: خلال فترة الإحصائية','ب: من مدد سابقة ولا يزالون تحت العلاج'],9:['تحت العلاج','شفاء بدون عجز','شفاء بعجز','وفاة']}})],foot:'(*) يذكر في خانة الملاحظات المهنة السابقة إذا كانت متعلقة بالمرض المهني.'},
{id:6,t:'إحصائية الحوادث الجسيمة',n:'نموذج رقم 6',sub:'سجل الحوادث الجسيمة والخسائر البشرية والمالية.',
 f:ORG.slice(0,10).concat(PER).concat(WK),
 tables:[tb('t6','الحوادث الجسيمة',['تاريخ الوقوع','وقت الوقوع','نوع الحادث','إصابة ذكر','إصابة أنثى','إصابة طفل','عجز ذكر','عجز أنثى','عجز طفل','وفاة ذكر','وفاة أنثى','وفاة طفل','خسائر مباشرة: مباني','آلات','مواد إنتاج','البيئة الداخلية','البيئة الخارجية','جملة الخسائر المالية','ملاحظات'],7)],wide:true},
{id:7,t:'إحصائيات إصابات العمل',n:'نموذج رقم 7',sub:'معدلا التكرار والشدة بمعامل 200,000 ساعة.',
 f:ORG.slice(0,10).concat([P('avg','متوسط ساعات العمل الفعلية للعامل الواحد','number'),P('s1','الورديات: من'),P('s2','إلى')]).concat(PER).concat(WK),
 tables:[tb('t7','المصابون',['الفترة','اسم المصاب','الرقم التأميني','النوع','السن','المهنة الحالية','مدة مزاولة المهنة','تاريخ الحادث','ساعة الحادث','نوع الحادث','مكان وقوع الحادث','كيفية الإصابة','وسيلة الإصابة','العضو المصاب','طبيعة الإصابة','تاريخ انتهاء العلاج','مدة الانقطاع باليوم','النتيجة'],6,{grp:[['بيانات المصاب',7],['بيانات الحادث',4],['الإصابة',4],['العلاج والنتيجة',3]],sel:{0:['أ: مصابون خلال الفترة','ب: مصابون خلال الفترة السابقة'],17:['تحت العلاج','شفاء بدون عجز','وفاة']}})],wide:true,calc:true}
];
var LSOK=(function(){try{localStorage.setItem('__ls_t','1');localStorage.removeItem('__ls_t');return true}catch(e){return false}})(),MEM={},CORRUPT=null;
function lget(k){if(LSOK){try{return localStorage.getItem(k)}catch(e){LSOK=false}}return MEM[k]==null?null:MEM[k]}
function lset(k,v){v=String(v);MEM[k]=v;if(!LSOK)return;try{localStorage.setItem(k,v)}catch(e){LSOK=false}}
function ldel(k){delete MEM[k];if(!LSOK)return;try{localStorage.removeItem(k)}catch(e){LSOK=false}}
var _c=parseInt(lget('f_cur'),10),cur=(_c>=1&&_c<=8)?_c:1,ALL={},S={};
(function(){var raw=lget('f_data');if(raw==null||raw==='')return;var v=null;
try{v=JSON.parse(raw)}catch(e){v=null}
if(v&&typeof v==='object'&&!Array.isArray(v)){ALL=v;return}
CORRUPT=String(raw);
try{var d=new Date(),p=function(x){return (x<10?'0':'')+x};
var bk='f_data_corrupt_'+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes())+p(d.getSeconds());
lset(bk,CORRUPT)}catch(e){}
ldel('f_data');ALL={}})();
function corruptNotice(){if(!CORRUPT)return;
var host=document.querySelector('main')||document.body,old=document.getElementById('corruptNote');
if(old)old.remove();
var d=document.createElement('div');
d.id='corruptNote';d.setAttribute('role','status');
d.style.cssText='background:#fff7e6;border:1px solid #f0c9a8;color:#7a4a12;border-radius:12px;padding:10px 12px;margin:0 0 10px;font-size:14px;line-height:1.7;display:flex;gap:10px;align-items:flex-start';
d.innerHTML='<span style="flex:1">البيانات المحفوظة على الجهاز كانت تالفة، فتحنا الصفحة من جديد. النسخة القديمة محفوظة على الجهاز.</span><button type="button" aria-label="إغلاق التنبيه" style="background:none;border:0;font-size:18px;line-height:1;color:#7a4a12;cursor:pointer;padding:0 2px">✕</button>';
d.querySelector('button').onclick=function(){d.remove()};
host.insertBefore(d,host.firstChild)}
var TK=/^t\w+_\d+_\d+$/;
function fkeys(F){var ks=F.f.map(function(x){return x.k});(F.g||[]).forEach(function(g){g.f.forEach(function(x){ks.push(x.k)})});if(F.calc)ks=ks.concat(['c_n','c_d','c_w','c_h','c_x']);return ks}
(function(){var ch=false;Object.keys(ALL).forEach(function(k){if(k.indexOf('@')<0&&!TK.test(k)){FORMS.forEach(function(F){if(fkeys(F).indexOf(k)>-1&&ALL[k+'@'+F.id]==null)ALL[k+'@'+F.id]=ALL[k]});delete ALL[k];ch=true}});if(ch)lset('f_data',JSON.stringify(ALL))})();
function loadView(){S={};Object.keys(ALL).forEach(function(k){var i=k.indexOf('@');if(i<0)S[k]=ALL[k];else if(k.slice(i+1)==cur)S[k.slice(0,i)]=ALL[k]})}
function commit(){Object.keys(ALL).forEach(function(k){var i=k.indexOf('@');if(i<0||k.slice(i+1)==cur)delete ALL[k]});Object.keys(S).forEach(function(k){if(S[k]==null)return;if(TK.test(k))ALL[k]=S[k];else ALL[k+'@'+cur]=S[k]});lset('f_data',JSON.stringify(ALL))}
function propagate(k,old,v){FORMS.forEach(function(F){if(F.id==cur||fkeys(F).indexOf(k)<0)return;var sk=k+'@'+F.id,c=ALL[sk];if(c==null||c===''||c===old){if(v===''||v==null)delete ALL[sk];else ALL[sk]=v}});lset('f_data',JSON.stringify(ALL))}
loadView();
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function toAr(s){return String(s==null?'':s).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d]})}
function fromAr(s){return String(s==null?'':s).replace(/[٠-٩]/g,function(d){return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))}).replace(/[٫،]/g,'.')}

function sv(){commit();paper()}
function fld(f){var v=S[f.k]||'';var a=' data-k="'+f.k+'"',w='<div class="fd'+(f.t=='area'?' wide':'')+'">',x;
if(f.t=='select')x='<label>'+f.l+'</label><select'+a+'><option value="">—</option>'+f.o.map(function(o){return '<option'+(v==o?' selected':'')+'>'+E(o)+'</option>'}).join('')+'</select>';
else if(f.t=='area')x='<label>'+f.l+'</label><textarea rows="3"'+a+'>'+E(v)+'</textarea>';
else x='<label>'+f.l+'</label><input type="'+f.t+'"'+a+' value="'+E(v)+'">';
return w+x+'</div>'}
function tbl(T,F){var rows='';var id=T.id,o=T.opt;
var h='<tr>'+T.cols.map(function(c){return '<th>'+E(c)+'</th>'}).join('')+'</tr>';
if(o.fixed){return {inp:T.id,html:'<table>'+h+o.fixed.map(function(r,ri){return '<tr><td>'+r[0]+'</td>'+T.cols.slice(1).map(function(_,ci){var k=id+'_'+ri+'_'+ci;return '<td><input type="number" data-k="'+k+'" value="'+E(S[k]||'')+'" style="min-width:48px"></td>'}).join('')+'</tr>'}).join('')+'</table>'}}
var body='';for(var r=0;r<T.rows;r++){body+='<tr>'+T.cols.map(function(c,ci){var k=id+'_'+r+'_'+ci,v=S[k];if(v==null&&o.pre&&o.pre[r]&&o.pre[r][ci]!=null)v=o.pre[r][ci];v=v||'';
if(o.sel&&o.sel[ci])return '<td><select data-k="'+k+'" style="min-width:90px"><option value=""></option>'+o.sel[ci].map(function(x){return '<option'+(v==x?' selected':'')+'>'+E(x)+'</option>'}).join('')+'</select></td>';
return '<td><input data-k="'+k+'" value="'+E(v)+'" style="min-width:'+(T.cols.length>8?70:90)+'px"></td>'}).join('')+'</tr>'}
return {html:'<div style="overflow-x:auto"><table>'+h+body+'</table></div>'}}
var BTN='<div class="noprint ftb"><button onclick="openPrev()">طباعة</button><button class="alt danger" onclick="clrForm()">مسح بيانات هذا النموذج</button></div>';
function curForm(){var F=FORMS.filter(function(x){return x.id==cur})[0];if(!F){F=FORMS[0];if(F){cur=F.id;lset('f_cur',cur)}}return F}
function build(){var F=curForm(),h='';
h+='<div class="sec"><h4>بيانات المنشأة</h4><div class="in"><div class="row">'+F.f.map(fld).join('')+'</div></div></div>';
(F.g||[]).forEach(function(g){h+='<div class="sec"><h4>'+g.h+'</h4><div class="in"><div class="row">'+g.f.map(fld).join('')+'</div></div></div>'});
(F.tables||[]).forEach(function(T){h+='<div class="sec"><h4>'+T.title+'</h4><div class="in">'+tbl(T).html+'</div></div>'});
if(F.calc)h+='<div class="sec"><h4>حساب المعدلات (قرار 248، معامل 200,000)</h4><div class="in"><div class="row">'+[P('c_n','عدد الإصابات (انقطاع يوم/وردية فأكثر)','number'),P('c_d','إجمالي أيام الانقطاع','number'),P('c_w','عدد العاملين','number'),P('c_h','ساعات العمل اليومي','number'),P('c_x','أيام العمل الفعلية للفترة','number')].map(fld).join('')+'</div></div></div>';
document.getElementById('formcol').innerHTML='<div class="box" style="background:var(--bg)"><b>'+F.t+'</b> <small style="color:var(--teal)">'+F.n+'</small><p style="margin:4px 0;color:var(--mut);font-size:13px">'+F.sub+'</p></div>'+BTN+h+BTN;
document.getElementById('formcol').querySelectorAll('[data-k]').forEach(function(e){e.oninput=e.onchange=function(){var k=e.dataset.k,old=S[k];S[k]=e.value;sv();if(!TK.test(k))propagate(k,old,e.value)}});
document.getElementById('menu').innerHTML=FORMS.map(function(x){return '<button class="'+(x.id==cur?'on':'')+'" onclick="pick('+x.id+')"><span>0'+x.id+'</span>'+x.t+'</button>'}).join('');paper()}
function pick(i){cur=i;lset('f_cur',i);loadView();build()}
function clrForm(){var F=curForm();if(!confirm('مسح كل البيانات المدخلة في نموذج «'+F.t+'» فقط؟ (باقي النماذج لن تتأثر)'))return;
fkeys(F).forEach(function(k){delete S[k]});
(F.tables||[]).forEach(function(T){Object.keys(S).forEach(function(k){if(k.indexOf(T.id+'_')==0)delete S[k]})});
sv();build()}
function openPrev(){paper();document.getElementById('pv').classList.add('on');document.body.classList.add('pvopen')}
function closePrev(){document.getElementById('pv').classList.remove('on');document.body.classList.remove('pvopen')}
addEventListener('keydown',function(e){if(e.key==='Escape')closePrev()});
function clr(){if(confirm('مسح كل البيانات المحفوظة في كل النماذج على هذا الجهاز؟')){S={};ALL={};ldel('f_data');build()}}
function V(k){return E(S[k]||'')}
function paper(){var F=curForm(),wide=!!F.wide;
var pg=document.getElementById('pgst');if(!pg){pg=document.createElement('style');pg.id='pgst';document.head.appendChild(pg)}
pg.textContent='@media print{@page{size:A4 '+(wide?'landscape':'portrait')+';margin:0}}';
var P=document.getElementById('paper');P.className='pp'+(wide?' land':'');
var o='<div class="ph"><span>نموذج رقم ( '+F.id+' )</span><h2>'+F.t+'</h2><span></span></div>';
var has=function(k){return F.f.some(function(x){return x.k==k})};
if(has('from')){o+='<div class="per">عن الفترة من <b>'+(V('from')||'&nbsp;&nbsp;/&nbsp;&nbsp;/&nbsp;&nbsp;20&nbsp;&nbsp;م')+'</b> &nbsp; إلى <b>'+(V('to')||'&nbsp;&nbsp;/&nbsp;&nbsp;/&nbsp;&nbsp;20&nbsp;&nbsp;م')+'</b></div>'}
var base=F.f.filter(function(x){return !/^w[mfc]$/.test(x.k)&&x.k!='from'&&x.k!='to'});
var m=+S.wm||0,f=+S.wf||0,c=+S.wc||0;
var wb='<table class="wbox"><tr><th rowspan="2">عدد العمال</th><th>ذكور</th><th>إناث</th><th>أطفال</th><th>الجملة</th></tr><tr><td>'+V('wm')+'</td><td>'+V('wf')+'</td><td>'+V('wc')+'</td><td>'+((m+f+c)||'')+'</td></tr></table>';
o+='<div class="hg">'+base.map(function(x){return '<div class="hf"><span>'+x.l+'</span><i>'+V(x.k)+'</i></div>'}).join('')+'</div>';
o+='<div class="hw">'+wb+'</div>';
(F.g||[]).forEach(function(g){o+='<div class="gt">'+g.h+'</div><div class="hg">'+g.f.map(function(x){return '<div class="hf'+(x.t=='area'?' full':'')+'"><span>'+x.l+'</span><i>'+V(x.k)+'</i></div>'}).join('')+'</div>'});
var cell=function(T,r,ci){var k=T.id+'_'+r+'_'+ci,v=S[k];if(v==null&&T.opt.pre&&T.opt.pre[r]&&T.opt.pre[r][ci]!=null)v=T.opt.pre[r][ci];return v};
(F.tables||[]).forEach(function(T){
var minR=wide?12:Math.max(T.rows,8),n=Math.max(T.rows,minR);
o+=(F.id==6?'':'<div class="gt">'+T.title+'</div>')+'<table class="mt"><thead>';
if(F.id==6){o+='<tr><th rowspan="3">م</th><th rowspan="3">تاريخ وقوع الحادث</th><th rowspan="3">وقت وقوع الحادث</th><th rowspan="3">نوع الحادث</th><th colspan="9">الخسائر البشرية</th><th colspan="6">الخسائر المالية</th><th rowspan="3">الملاحظات</th></tr><tr><th colspan="3">إصابة</th><th colspan="3">عجز</th><th colspan="3">وفاة</th><th colspan="3">الخسائر المباشرة</th><th colspan="2">الخسائر غير المباشرة</th><th rowspan="2">جملة الخسائر المالية</th></tr><tr><th>ذكور</th><th>إناث</th><th>أطفال</th><th>ذكور</th><th>إناث</th><th>أطفال</th><th>ذكور</th><th>إناث</th><th>أطفال</th><th>مباني</th><th>آلات</th><th>مواد خام</th><th>البيئة الداخلية</th><th>البيئة الخارجية</th></tr>'}
else if(T.opt.grp){var r1='<tr>',r2='<tr>',ix=0;T.opt.grp.forEach(function(g){if(g[1]==1){r1+='<th rowspan="2">'+E(T.cols[ix])+'</th>'}else{r1+='<th colspan="'+g[1]+'">'+g[0]+'</th>';for(var q=0;q<g[1];q++)r2+='<th>'+E(T.cols[ix+q])+'</th>'}ix+=g[1]});o+=r1+'</tr>'+r2+'</tr>'}
else{o+='<tr>'+T.cols.map(function(c){return '<th>'+E(c)+'</th>'}).join('')+'</tr>'}
o+='</thead><tbody>';
if(T.opt.fixed){T.opt.fixed.forEach(function(r,ri){o+='<tr><td>'+r[0]+'</td>'+T.cols.slice(1).map(function(_,ci){return '<td>'+E(S[T.id+'_'+ri+'_'+ci])+'</td>'}).join('')+'</tr>'})}
else{var sums=[0,0],rowH=[],rowF=[];for(var r=0;r<n;r++){var t='<tr>'+(F.id==6?'<td>'+(r+1)+'</td>':''),hv=false;T.cols.forEach(function(_,ci){var v=r<T.rows?cell(T,r,ci):'';if(String(v==null?'':v).trim()!=='')hv=true;if(r<T.rows&&T.opt.sum&&T.opt.sum.indexOf(ci)>-1)sums[T.opt.sum.indexOf(ci)]+=+v||0;t+='<td>'+E(v)+'</td>'});rowH.push(t+'</tr>');rowF.push(hv)}var anyF=rowF.some(function(x){return x});for(var r2=0;r2<rowH.length;r2++){o+=(anyF&&!rowF[r2])?rowH[r2].replace('<tr>','<tr class="er">'):rowH[r2]}
if(T.opt.sum)o+='<tr><td><b>الإجمالي</b></td><td>'+(sums[0]||'')+'</td><td>'+(sums[1]||'')+'</td></tr>'}
o+='</tbody></table>'});
if(F.calc){var nn=+S.c_n||0,d=+S.c_d||0,h=(+S.c_w||0)*(+S.c_h||0)*(+S.c_x||0);o+='<p class="cl2">(١) معدل تكرار الإصابة = (عدد الإصابات التي أدت إلى الانقطاع لمدة يوم واحد أو وردية × ٢٠٠٠٠٠) ÷ (عدد العاملين × عدد ساعات العمل اليومي × متوسط أيام العمل الفعلية للعامل الواحد) = <b>'+(h?toAr((nn*200000/h).toFixed(2)):'')+'</b></p>'+'<p class="cl2">(٢) معدل شدة الإصابة = (عدد أيام الانقطاع عن العمل بسبب الإصابات (الأيام الضائعة) × ٢٠٠٠٠٠) ÷ (عدد العاملين × عدد ساعات العمل اليومي × متوسط أيام العمل الفعلية للعامل الواحد) = <b>'+(h?toAr((d*200000/h).toFixed(2)):'')+'</b></p>'}
if(F.foot)o+='<p class="cl2">'+F.foot+'</p>';
o+='<p class="pl2"><b>أتعهد أنا الموقع أدناه بأن جميع البيانات المذكورة في هذا النموذج صحيحة</b></p><div class="sg"><span>'+(F.id>=7?'يعتمد صاحب العمل أو المدير المسئول':'يعتمد صاحب العمل / المدير المسئول')+'</span><span>ختم المنشأة</span></div>';
P.innerHTML=o}
/* build() الأول اتشال: كان بيبني بقائمة FORMS الناقصة (1..7) قبل ما بلوك النماذج 3-8 يضيف 8،
   فلو f_cur=8 كان بيقع. البلوك تحت بينادي build() بعد ما القائمة تبقى كاملة. */
/* v45 */

/* ==== النماذج الرسمية 3-8: تستبدل 3-7 وتضيف 8 ==== */
(function () {
  var F3HDR = [
    P('gov', 'محافظة'),
    P('dir', 'مديرية العمل ب'),
    P('off', 'مكتب السلامة والصحة المهنية ب'),
    P('co', 'اسم المنشأة / الفرع'),
    P('ins', 'الرقم التأميني'),
    P('addr', 'العنوان'),
    P('mgr', 'اسم صاحب العمل / المدير المسئول'),
    P('nid', 'الرقم القومي لصاحب المنشأة / المدير المسئول'),
    P('sec', 'نوع القطاع', 'select', SEC),
    P('act', 'النشاط الاقتصادي'),
    P('hso', 'مسئول السلامة والصحة المهنية')
  ];

  var F78HDR = [
    P('gov', 'محافظة'),
    P('dir', 'مديرية العمل ب'),
    P('off', 'مكتب السلامة والصحة المهنية ب'),
    P('co', 'اسم المنشأة'),
    P('ins', 'الرقم التأميني'),
    P('addr', 'العنوان'),
    P('tel', 'رقم التليفون'),
    P('mgr', 'اسم صاحب العمل أو المدير المسؤول'),
    P('nid', 'الرقم القومي لصاحب العمل أو المدير المسؤول'),
    P('sec', 'نوع القطاع', 'select', SEC),
    P('act', 'النشاط الاقتصادي')
  ];

  var OF = [
    {
      id: 3,
      t: 'إحصائية الأمراض العادية',
      n: 'نموذج رقم 3',
      sub: 'إحصائية نصف سنوية للمنشآت (30 عاملاً فأكثر) — مطابقة لنموذج وزارة القوى العاملة.',
      f: F3HDR.concat(PER).concat(WK),
      tables: [tb('t3', 'الأمراض العادية', ['البيان', 'أمراض الجهاز الهضمي', 'أمراض الجهاز الدوري', 'أمراض الجهاز التنفسي', 'أمراض الجهاز البولي والتناسلي', 'أمراض جلدية', 'ضعف عام فقر دم سوء تغذية نقص فيتامينات', 'أمراض عصبية', 'أمراض المفاصل والعظام', 'طفيليات', 'أمراض الأنف والأذن والحنجرة', 'أمراض الأسنان', 'أمراض العيون', 'غيرها', 'حالات الجراحة', 'الجملة'], 2, { fixed: [['عدد الحالات'], ['أيام الانقطاع']] })]
    },
    {
      id: 4,
      t: 'إحصائية الأمراض المزمنة',
      n: 'نموذج رقم 4',
      sub: 'الأمراض المزمنة وفق قرار وزير الصحة رقم 259 لسنة 1995.',
      f: F3HDR.concat(PER).concat(WK),
      tables: [tb('t4', 'الأمراض المزمنة (*)', ['نوع الحالة (*)', 'عدد الحالات', 'أيام الانقطاع'], 7, { sum: [1, 2] })],
      foot: '(*) يذكر أحد الأمراض الواردة بقرار وزير الصحة رقم ٢٥٩ لسنة ١٩٩٥م.'
    },
    {
      id: 5,
      t: 'إحصائيات الأمراض المهنية',
      n: 'نموذج رقم 5',
      sub: 'حصر أنواع التعرض وسجل المصابين بالأمراض المهنية.',
      f: F3HDR.concat(PER).concat(WK),
      tables: [
        tb('t5a', 'العمال المعرضون حسب نوع التعرض', ['م', 'نوع التعرض', 'عدد العمال المعرضين'], 12, { pre: [['1'], ['2'], ['3'], ['4'], ['5'], ['6'], ['7'], ['8'], ['9'], ['10'], ['11'], ['12']] }),
        tb('t5b', 'سجل المصابين بالأمراض المهنية', ['م', 'اسم العامل', 'الرقم التأميني', 'النوع', 'السن', 'المهنة الحالية', 'مدة مزاولة المهنة', 'نوع التعرض المهني', 'نوع المرض المهني', 'مدة الانقطاع عن العمل باليوم', 'تحت العلاج', 'شفاء بدون عجز', 'عجز بنسبة', 'وفاة', 'ملاحظات (*)'], 2, {
          pre: [['', 'خلال فترة الإحصائية'], ['', 'من مدد سابقة ومازالوا تحت العلاج أو المغيبين عن العمل.']],
          grp: [['م', 1], ['اسم العامل', 1], ['الرقم التأميني', 1], ['النوع', 1], ['السن', 1], ['المهنة الحالية', 1], ['مدة مزاولة المهنة', 1], ['نوع التعرض المهني', 1], ['نوع المرض المهني', 1], ['مدة الانقطاع عن العمل باليوم', 1], ['النتيجة', 4], ['ملاحظات (*)', 1]]
        })
      ],
      foot: '(*) يُذكر في هذه الخانة المهنية السابقة إذا كانت متعلقة بالمرض المهني'
    },
    {
      id: 6,
      t: 'إحصائية الحوادث الجسيمة',
      n: 'نموذج رقم 6',
      sub: 'سجل الحوادث الجسيمة والخسائر البشرية والمالية.',
      f: F3HDR.concat(PER).concat(WK),
      tables: [tb('t6', 'الحوادث الجسيمة', ['تاريخ وقوع الحادث', 'وقت وقوع الحادث', 'نوع الحادث', 'إصابة ذكور', 'إصابة إناث', 'إصابة أطفال', 'عجز ذكور', 'عجز إناث', 'عجز أطفال', 'وفاة ذكور', 'وفاة إناث', 'وفاة أطفال', 'مباني', 'آلات', 'مواد خام', 'البيئة الداخلية', 'البيئة الخارجية', 'جملة الخسائر المالية', 'الملاحظات'], 7)],
      wide: true
    },
    {
      id: 7,
      t: 'إحصائيات إصابات العمل',
      n: 'نموذج رقم 7',
      sub: 'سجل المصابين ومعدلا التكرار والشدة بمعامل 200,000 ساعة.',
      f: F78HDR.concat([
        P('avgd', 'متوسط أيام العمل الفعلية للعامل الواحد', 'text'),
        P('avg', 'متوسط ساعات العمل الفعلية للعامل الواحد', 'text'),
        P('s1', 'الورديات من'),
        P('s2', 'الورديات إلى'),
        P('s3', 'من'),
        P('s4', 'إلي')
      ]).concat(WK),
      tables: [tb('t7', 'المصابون', ['م', 'اسم المصاب', 'الرقم التأميني', 'النوع', 'السن', 'المهنة الحالية', 'مدة مزاولة المهنة', 'التاريخ', 'الساعة', 'مكان وقوع الحادث', 'كيفية الإصابة', 'وسيلة الإصابة', 'الجزء الرئيسي من الجسم', 'العضو', 'طبيعة الإصابة', 'تاريخ انتهاء العلاج', 'مدة الانقطاع عن العمل باليوم', 'تحت العلاج', 'شفاء بعجز', 'شفاء بدون عجز', 'وفاة'], 2, {
        pre: [['أ', 'مصابين خلال فترة الإحصائية'], ['ب', 'مصابين خلال فترة سابقة']],
        grp: [['م', 1], ['اسم المصاب', 1], ['الرقم التأميني', 1], ['النوع', 1], ['السن', 1], ['المهنة الحالية', 1], ['مدة مزاولة المهنة', 1], ['وقت وقوع الحادث', 2], ['مكان وقوع الحادث', 1], ['كيفية الإصابة', 1], ['وسيلة الإصابة', 1], ['العضو المصاب', 2], ['طبيعة الإصابة', 1], ['تاريخ انتهاء العلاج', 1], ['مدة الانقطاع عن العمل باليوم', 1], ['النتيجة', 4]]
      })],
      wide: true,
      calc: true
    },
    {
      id: 8,
      t: 'إحصائيات إصابات العمل والحوادث الجسيمة والأمراض المهنية والعادية والمزمنة للمنشآت من 15 إلى 29 عامل',
      n: 'نموذج رقم 8',
      sub: '',
      f: F78HDR.concat([P('hso', 'اسم مسؤول السلامة والصحة المهنية')]).concat(WK),
      tables: [tb('t8', 'ملخص الحالات', ['البيان', 'عدد الحالات', 'أيام الانقطاع', 'شفاء بدون عجز', 'شفاء بنسبة عجز', 'وفاة', 'الخسائر المادية في حالة الحوادث الجسيمة'], 5, {
        pre: [['الأمراض العادية'], ['الأمراض المزمنة'], ['الأمراض المهنية'], ['الحوادث الجسيمة'], ['إصابات العمل']],
        grp: [['البيان', 1], ['عدد الحالات', 1], ['أيام الانقطاع', 1], ['النتيجة', 4]]
      })],
      foot: 'في حالة وجود حالات يتم الالتزام بإرفاق النموذج الخاص بها (7/6/5/4/3)'
    }
  ];

  FORMS = FORMS.filter(function (f) { return f.id <= 2; }).concat(OF);
  if (cur > 8) cur = 3;
  /* cur لازم يكون من ضمن النماذج الموجودة فعلاً، وإلا الصفحة تقع في أول build */
  var _ids = FORMS.map(function (f) { return f.id; });
  if (_ids.indexOf(cur) < 0) { cur = _ids[0]; lset('f_cur', cur); }
  build();
  corruptNotice();
})();

/* ==== تنبيه التعليمات عند فتح أي نموذج إحصائي (3-8) ==== */
(function () {
  var KEY = 'sinco_ins_skip';
  function skipped() { try { return lget(KEY) === '1'; } catch (e) { return false; } }
  function remember(cb) { if (cb && cb.checked) { try { lset(KEY, '1'); } catch (e) {} } }

  var m = document.createElement('div');
  m.className = 'insm';
  m.innerHTML = '<div class="insbox" role="dialog" aria-modal="true" aria-labelledby="insttl">'
    + '<button class="insx" type="button" aria-label="إغلاق">✕</button>'
    + '<h3 id="insttl">راجع التعليمات الأول؟</h3>'
    + '<p>قبل ما تعبّي النموذج: التعليمات فيها التعريفات الرسمية لـ نوع الحادث، كيفية الإصابة، وسيلة الإصابة، العضو المصاب، وطبيعة الإصابة.</p>'
    + '<div class="insbtns"><a class="insgo" href="instructions.html">افتح التعليمات</a><button class="insok" type="button">متابعة التعبئة</button></div>'
    + '<label class="inschk"><input type="checkbox" class="insdont"> لا تعرض هذا التنبيه مرة أخرى على هذا الجهاز</label>'
    + '</div>';
  document.body.appendChild(m);
  var cb = m.querySelector('.insdont');
  function close() { m.classList.remove('on'); }
  m.querySelector('.insx').onclick = close;
  m.querySelector('.insok').onclick = function () { remember(cb); close(); };
  m.querySelector('.insgo').onclick = function () { remember(cb); };
  m.onclick = function (e) { if (e.target === m) close(); };
  addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  var _build = build;
  build = function () {
    _build.apply(this, arguments);
    if (cur < 3) return;
    var col = document.getElementById('formcol');
    if (col && !col.querySelector('.inslnk')) {
      var a = document.createElement('a');
      a.className = 'inslnk';
      a.href = 'instructions.html';
      a.innerHTML = '📘 تعليمات النماذج';
      col.insertBefore(a, col.firstChild);
    }
    if (!skipped()) m.classList.add('on');
  };
})();

/* ============================================================
   HSE STAT CALCULATOR — نموذج ٧ — بداية البلوك
   حاسبة الإحصائية السنوية (طريقة الدليل الرسمي)
   البلوك ده مستقل: ينفع يتشال كامل ويتحول صفحة لوحده.
   ============================================================ */
(function () {
  var IN = [
    ['hsc_days', 'أيام فترة الإحصائية'],
    ['hsc_fri', 'أيام الجمع'],
    ['hsc_hol', 'أيام العطلات الرسمية'],
    ['hsc_wk', 'عدد العاملين'],
    ['hsc_hpd', 'ساعات العمل اليومي'],
    ['hsc_leave', 'إجمالي الإجازات لكل العاملين'],
    ['hsc_inj', 'عدد الإصابات خلال الفترة'],
    ['hsc_lost', 'عدد أيام الانقطاع عن العمل']
  ];
  var OUT = [
    ['net', 'صافي أيام العمل خلال الفترة', 'يوم'],
    ['twd', 'أيام العمل لكل العاملين', 'يوم'],
    ['atd', 'إجمالي أيام العمل الفعلية للعاملين', 'يوم'],
    ['adp', 'متوسط أيام العمل الفعلية للعامل الواحد', 'يوم'],
    ['th', 'إجمالي ساعات العمل الفعلية للعاملين', 'ساعة'],
    ['ahp', 'متوسط ساعات العمل الفعلية للعامل الواحد', 'ساعة'],
    ['fr', 'معدل التكرار', ''],
    ['sr', 'معدل الشدة', '']
  ];
  var CSS = ''
    + '#hsc{margin:0 0 12px;border:1px solid #d5dee3;border-radius:14px;background:#fff;overflow:hidden}'
    + '#hsc .hsc-h{display:flex;gap:8px;align-items:center;width:100%;text-align:right;background:#f2f7f9;border:0;padding:10px 14px;font-family:inherit;font-size:15px;font-weight:700;color:#0f2a47;cursor:pointer}'
    + '#hsc .hsc-h small{font-weight:400;color:#5b6b73;font-size:12.5px}'
    + '#hsc .hsc-ic{color:#b3141c;transition:transform .15s}'
    + '#hsc[data-open="1"] .hsc-ic{transform:rotate(90deg)}'
    + '#hsc .hsc-b{padding:12px 14px;border-top:1px solid #eef2f4}'
    + '#hsc .hsc-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px 12px}'
    + '#hsc .hsc-g label{display:flex;flex-direction:column;gap:4px;font-size:12.5px;color:#5b6b73}'
    + '#hsc .hsc-g input{font-family:inherit;font-size:14px;padding:7px 9px;border:1px solid #d5dee3;border-radius:9px;background:#fff;color:#0b1622}'
    + '#hsc .hsc-o{margin-top:10px;border-top:1px dashed #d5dee3;padding-top:8px;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:2px 18px}'
    + '#hsc .hsc-r{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;padding:3px 0;border-bottom:1px dotted #eef2f4}'
    + '#hsc .hsc-r span{color:#22303a}'
    + '#hsc .hsc-r b{color:#8f1016;font-variant-numeric:tabular-nums}'
    + '#hsc .hsc-r i{color:#5b6b73;font-style:normal;font-size:12px;min-width:34px;text-align:left}'
    + '#hsc .hsc-n{margin:8px 0 0;font-size:12.5px;color:#5b6b73;line-height:1.7}'
    + '#hsc .hsc-n.warn{color:#b3141c}'
    + '@media print{#hsc{display:none!important}}';

  function num(k) {
    var v = S[k];
    if (v === '' || v == null) return NaN;
    var x = parseFloat(fromAr(v));
    return isFinite(x) ? x : NaN;
  }
  function zero(k) { var x = num(k); return isFinite(x) ? x : 0; }
  function f2(x) { return isFinite(x) ? String(Math.round(x * 100) / 100) : ''; }

  /* سلسلة الحساب: كل خطوة متسقة رياضياً مع اللي بعدها */
  function calc() {
    var days = num('hsc_days'), wk = num('hsc_wk'), hpd = num('hsc_hpd');
    var fri = zero('hsc_fri'), hol = zero('hsc_hol'), lv = zero('hsc_leave');
    var inj = zero('hsc_inj'), lost = zero('hsc_lost');
    var net = days - (fri + hol);            /* صافي أيام العمل خلال الفترة */
    var twd = net * wk;                      /* أيام العمل لكل العاملين */
    var atd = twd - lv;                      /* إجمالي أيام العمل الفعلية للعاملين */
    var adp = wk ? atd / wk : NaN;           /* متوسط أيام العمل الفعلية للعامل الواحد */
    var th = atd * hpd;                      /* إجمالي ساعات العمل الفعلية للعاملين */
    var ahp = adp * hpd;                     /* متوسط ساعات العمل الفعلية للعامل الواحد */
    var den = wk * hpd * adp;                /* = إجمالي ساعات العمل الفعلية */
    return {
      net: net, twd: twd, atd: atd, adp: adp, th: th, ahp: ahp,
      fr: den ? inj * 200000 / den : NaN,
      sr: den ? lost * 200000 / den : NaN,
      den: den,
      warn: (isFinite(net) && net <= 0) ? 'أيام الجمع والعطلات أكبر من أيام الفترة — راجع الأرقام.'
        : (isFinite(atd) && atd < 0) ? 'إجمالي الإجازات أكبر من أيام العمل الكلية — راجع الأرقام.'
        : ''
    };
  }

  var changed = false;
  function setFormField(k, v) {
    if (v === '' || S[k] === v) return;
    S[k] = v; changed = true;
    var el = document.querySelector('[data-k="' + k + '"]');
    if (el && el.value !== v) el.value = v;
  }

  function panelHtml() {
    var h = '<div id="hsc" data-open="0">'
      + '<button type="button" class="hsc-h"><span class="hsc-ic">▸</span> حاسبة الإحصائية السنوية '
      + '<small>الطريقة الرسمية — تملأ خانات النموذج والمعدلات تلقائيًا</small></button>'
      + '<div class="hsc-b" hidden><div class="hsc-g">';
    IN.forEach(function (p) {
      h += '<label>' + p[1] + '<input type="text" inputmode="decimal" autocomplete="off" data-hsc="' + p[0] + '" value="'
        + toAr(S[p[0]] == null ? '' : S[p[0]]) + '"></label>';
    });
    h += '</div><div class="hsc-o">';
    OUT.forEach(function (o) {
      h += '<div class="hsc-r"><span>' + o[1] + '</span><b data-out="' + o[0] + '">—</b><i>' + o[2] + '</i></div>';
    });
    h += '</div><p class="hsc-n"></p></div></div>';
    return h;
  }

  function update() {
    var r = calc();
    var map = { net: r.net, twd: r.twd, atd: r.atd, adp: r.adp, th: r.th, ahp: r.ahp, fr: r.fr, sr: r.sr };
    OUT.forEach(function (o) {
      var el = document.querySelector('#hsc [data-out="' + o[0] + '"]');
      if (!el) return;
      var v = f2(map[o[0]]);
      el.textContent = v === '' ? '—' : toAr(v);
    });
    var note = document.querySelector('#hsc .hsc-n');
    if (note) {
      note.textContent = r.warn ? r.warn
        : (r.den ? 'المقام في المعدلين = إجمالي ساعات العمل الفعلية = عدد العاملين × ساعات العمل اليومي × متوسط أيام العمل الفعلية للعامل الواحد = ' + toAr(f2(r.den)) + ' ساعة.'
          : 'املأ الخانات كلها ليظهر الحساب.');
      note.className = r.warn ? 'hsc-n warn' : 'hsc-n';
    }
    /* الخانتان في رأس النموذج: تتكتب بس لما الحساب يبقى كامل */
    changed = false;
    if (isFinite(r.adp)) setFormField('avgd', toAr(f2(r.adp)));
    if (isFinite(r.ahp)) setFormField('avg', toAr(f2(r.ahp)));
    /* أرقام المعدلات المطبوعة في الورقة */
    if (isFinite(num('hsc_inj'))) setFormField('c_n', f2(num('hsc_inj')));
    if (isFinite(num('hsc_lost'))) setFormField('c_d', f2(num('hsc_lost')));
    if (isFinite(num('hsc_wk'))) setFormField('c_w', f2(num('hsc_wk')));
    if (isFinite(num('hsc_hpd'))) setFormField('c_h', f2(num('hsc_hpd')));
    if (isFinite(r.adp)) setFormField('c_x', f2(r.adp));
    if (changed) { commit(); paper(); }
  }

  function mount() {
    if (cur != 7) return;
    var col = document.getElementById('formcol');
    if (!col || col.querySelector('#hsc')) return;
    if (!document.getElementById('hsc-css')) {
      var st = document.createElement('style');
      st.id = 'hsc-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    var anchor = col.querySelector('.box') || col.firstChild;
    if (anchor && anchor.insertAdjacentHTML) anchor.insertAdjacentHTML('afterend', panelHtml());
    else col.insertAdjacentHTML('afterbegin', panelHtml());
    var box = col.querySelector('#hsc');
    if (!box) return;
    var head = box.querySelector('.hsc-h');
    var body = box.querySelector('.hsc-b');
    head.onclick = function () {
      var open = box.getAttribute('data-open') === '1';
      box.setAttribute('data-open', open ? '0' : '1');
      body.hidden = open;
      head.querySelector('.hsc-ic').textContent = open ? '▸' : '▾';
    };
    ['avgd', 'avg'].forEach(function (k) {
      var el = col.querySelector('[data-k="' + k + '"]');
      if (el) el.setAttribute('inputmode', 'decimal');
    });
    box.querySelectorAll('[data-hsc]').forEach(function (inp) {
      inp.oninput = inp.onchange = function () { S[inp.dataset.hsc] = inp.value; update(); };
    });
    update();
  }

  var _b = build;
  build = function () { _b.apply(this, arguments); mount(); };
  if (cur == 7) mount();
})();
/* ============================================================
   HSE STAT CALCULATOR — نهاية البلوك
   ============================================================ */
