(function(){
var KEY='chk248v1';
var st=JSON.parse(localStorage.getItem(KEY)||'{}');
st.items=st.items||{};st.fac=st.fac||{};st.sig=st.sig||{};
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}}
var TOTAL=0;CHK.sections.forEach(function(s){s.groups.forEach(function(g){TOTAL+=g.items.length;});});

var fac=document.getElementById('fac'),fh='';
CHK.facility.forEach(function(f,i){fh+='<div><label>'+esc(f)+'</label><input data-f="'+i+'" value="'+esc(st.fac[i]||'')+'"></div>';});
fac.innerHTML=fh;
fac.addEventListener('input',function(e){var i=e.target.dataset.f;if(i!=null){st.fac[i]=e.target.value;save();}});

var rk=document.getElementById('risk'),rh='<b>درجة خطورة المنشأة:</b> ';
CHK.risk.forEach(function(r,i){rh+='<label class="rdo"><input type="radio" name="risk" '+(st.risk===i?'checked':'')+' data-r="'+i+'"> '+esc(r)+'</label>';});
rk.innerHTML=rh;
rk.addEventListener('change',function(e){if(e.target.dataset.r!=null){st.risk=+e.target.dataset.r;save();}});

var tabs=document.getElementById('tabs'),secs=document.getElementById('secs');
CHK.sections.forEach(function(s,si){
  var t=s.title.replace(/^\d+\.\s*/,'').replace(/^جدول\s*/,'');
  var b=document.createElement('button');b.className='chip'+(si===0?' on':'');b.textContent=(si+1)+' · '+t;
  b.onclick=function(){
    tabs.querySelectorAll('.chip').forEach(function(c){c.classList.remove('on');});b.classList.add('on');
    secs.querySelectorAll('.chsec').forEach(function(d){d.classList.remove('on');});
    secs.children[si].classList.add('on');
  };
  tabs.appendChild(b);
  var h='<h2>'+esc(s.title)+'</h2>';
  s.groups.forEach(function(g){
    if(g.name)h+='<div class="grp">'+esc(g.name)+'</div>';
    g.items.forEach(function(it){
      var sv=st.items[it.n]||{};
      h+='<div class="it" data-id="'+it.n+'"><div class="itx"><b>'+it.n+'</b> '+esc(it.req)+(it.ref&&it.ref!=='—'?'<span class="ref">'+esc(it.ref)+'</span>':'')+'</div>'
      +'<div class="its"><button type="button" data-v="y">مطابق</button><button type="button" data-v="n">غير مطابق</button><button type="button" data-v="z">لا ينطبق</button>'
      +'<input placeholder="الدليل / الملاحظات" value="'+esc(sv.note||'')+'"></div></div>';
    });
  });
  var d=document.createElement('div');d.className='chsec'+(si===0?' on':'');d.innerHTML=h;secs.appendChild(d);
});
function mark(el,v){el.querySelectorAll('button[data-v]').forEach(function(b){b.className=b.dataset.v===v?('s'+v):'';});}
Object.keys(st.items).forEach(function(id){var el=secs.querySelector('[data-id="'+id+'"]');if(el&&st.items[id].v)mark(el,st.items[id].v);});
secs.addEventListener('click',function(e){var b=e.target.closest('button[data-v]');if(!b)return;var it=b.closest('.it'),id=it.dataset.id;st.items[id]=st.items[id]||{};st.items[id].v=b.dataset.v;mark(it,b.dataset.v);save();sum();});
secs.addEventListener('input',function(e){var inp=e.target.closest('.its input');if(!inp)return;var id=inp.closest('.it').dataset.id;st.items[id]=st.items[id]||{};st.items[id].note=inp.value;save();});

function sum(){
  var y=0,n=0,z=0;Object.keys(st.items).forEach(function(k){var v=st.items[k].v;if(v=='y')y++;else if(v=='n')n++;else if(v=='z')z++;});
  var u=TOTAL-y-n-z,den=TOTAL-z,pct=den?Math.round(y/den*100):0,per='';
  CHK.sections.forEach(function(s,si){
    var sy=0,sz=0,st2=0;
    s.groups.forEach(function(g){g.items.forEach(function(it){st2++;var v=(st.items[it.n]||{}).v;if(v=='y')sy++;else if(v=='z')sz++;});});
    var sd=st2-sz;per+='<span class="chip">'+(si+1)+': '+(sd?Math.round(sy/sd*100):0)+'%</span>';
  });
  document.getElementById('sum').innerHTML='مطابق: <b class="cy">'+y+'</b> · غير مطابق: <b class="cn">'+n+'</b> · لا ينطبق: <b>'+z+'</b> · لم يُقيَّم: <b>'+u+'</b> من '+TOTAL
    +'<br>نسبة المطابقة الكلية: <b class="pct">'+pct+'%</b><div class="per">'+per+'</div>';
}
document.getElementById('calc').textContent=CHK.calc;

function tbl(head,rows){var h='<table class="tbl"><thead><tr>';head.forEach(function(c){h+='<th>'+esc(c)+'</th>';});h+='</tr></thead><tbody>';rows.forEach(function(r){h+='<tr>';r.forEach(function(c){h+='<td>'+esc(c)+'</td>';});h+='</tr>';});return h+'</tbody></table>';}
document.getElementById('annex').innerHTML='<h3>ملحق 1: التشكيل المطلوب لجهاز السلامة (القرار 249 - جدول 2)</h3>'+tbl(CHK.a1.head,CHK.a1.rows)+'<p class="note">'+esc(CHK.a1.note)+'</p>'
+'<h3>ملحق 2: فهرس النماذج الملحقة بالقرار 248</h3>'+tbl(['النموذج','اسم النموذج الرسمي','التوقيت الإلزامي'],CHK.a2)
+'<h3>ملحق 3: الأنشطة التي تتطلب الرصد المستمر للملوثات (القرار 249 - جدول 3)</h3>'+tbl(['م','النشاط الصناعي','الملوث / الخطر الواجب رصده'],CHK.a3.rows)+'<p class="note">'+esc(CHK.a3.note)+'</p>'
+'<h3>ملحق 4: ملخص المواعيد والمدد القانونية والإدارية</h3>'+tbl(['الإجراء القانوني','المدة المقررة / التكرار الإلزامي'],CHK.a4);

var tb=document.querySelector('#plan tbody');
if(!st.plan)st.plan=[['','','','','',''],['','','','','',''],['','','','','','']];
function drawPlan(){tb.innerHTML='';st.plan.forEach(function(r,i){
  var d=document.createElement('tr');
  d.innerHTML=r.map(function(c,j){return '<td><input data-i="'+i+'" data-j="'+j+'" value="'+esc(c)+'"></td>';}).join('')+'<td class="noprint"><button type="button" class="alt" data-del="'+i+'">×</button></td>';
  tb.appendChild(d);
});}
drawPlan();
tb.addEventListener('input',function(e){var i=e.target.dataset.i,j=e.target.dataset.j;if(i==null)return;st.plan[+i][+j]=e.target.value;save();});
tb.addEventListener('click',function(e){var d=e.target.dataset?e.target.dataset.del:null;if(d!=null){st.plan.splice(+d,1);save();drawPlan();}});
window.planAdd=function(){st.plan.push(['','','','','','']);save();drawPlan();};

var SIG=['مسؤول إعداد وتجهيز القائمة','رئيس جهاز السلامة والصحة المهنية','صاحب العمل / المدير المسؤول للمنشأة'];
var sg=document.getElementById('sigs'),sh='';
SIG.forEach(function(t,i){var sv=st.sig[i]||{};
  sh+='<div class="sig box"><b>'+t+'</b><label>الاسم</label><input data-s="'+i+'" data-k="name" value="'+esc(sv.name||'')+'"><label>التوقيع</label><input data-s="'+i+'" data-k="sig" value="'+esc(sv.sig||'')+'"><label>التاريخ</label><input data-s="'+i+'" data-k="date" value="'+esc(sv.date||'')+'"></div>';});
sg.innerHTML=sh;
sg.addEventListener('input',function(e){var i=e.target.dataset.s,k=e.target.dataset.k;if(i==null)return;st.sig[i]=st.sig[i]||{};st.sig[i][k]=e.target.value;save();});

window.chkClear=function(){if(confirm('مسح كل الإجابات والبيانات المحفوظة؟')){localStorage.removeItem(KEY);location.reload();}};
sum();
})();
/* v45 */
