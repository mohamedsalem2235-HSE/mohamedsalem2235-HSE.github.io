(function(){
var B='https://docs.google.com/spreadsheets/d/1lCiSnVBOOq08eFv3wnD0mHPfey7vR47IP7iorDI5igw/gviz/tq?tqx=out:csv&sheet=';
var MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
var MA=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
var RD='#ff0000',GR='#00b050',NV='#4472c4',G2='#70ad47',G3='#63be7b';
function $(i){return document.getElementById(i)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function nf(n){n=Math.round(n*10)/10;return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
var LH,MH='';
var TG={fat:0,ltiDays:50,train:755,fac:5,closure:95,env:100,nc:5,gas:2,beam:100};
try{var _tg=JSON.parse(localStorage.getItem('hse_tg')||'null');if(_tg)Object.keys(TG).forEach(function(k){if(typeof _tg[k]=='number')TG[k]=_tg[k]})}catch(e){}
function csv(t){var rows=[],r=[],f='',q=false,i=0,c;for(;i<t.length;i++){c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}else if(c=='"')q=true;else if(c==','){r.push(f);f=''}else if(c=='\n'){r.push(f);rows.push(r);r=[];f=''}else if(c!='\r')f+=c}if(f!==''||r.length){r.push(f);rows.push(r)}var h=rows.shift();LH=h;return rows.filter(function(x){return x.length>=h.length}).map(function(x){var o={};h.forEach(function(k,j){o[k]=x[j]});return o})}
function get(t){return (window.OFF?OFF.text(B+t,'sheet.'+t):fetch(B+t,{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(x){return {text:x}})).then(function(r){var d=csv(r.text);if(t=='meta'){var m0=d[0]||{};MH=m0.updated||m0[Object.keys(m0)[0]]||''};return d})}
function getLTI(){return fetch('lti.csv',{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(x){return csv(x)}).catch(function(){return get('lti').catch(function(){return []})})}
function sum(a,k){return a.reduce(function(s,x){return s+x[k]},0)}
function group(a,k){var m={};a.forEach(function(x){(m[x[k]]=m[x[k]]||[]).push(x)});return m}
function sel(id,lab,opts,val){return '<label>'+lab+'<select id="'+id+'">'+opts.map(function(o){return '<option value="'+esc(o[0])+'"'+(String(o[0])===String(val)?' selected':'')+'>'+esc(o[1])+'</option>'}).join('')+'</select></label>'}
function card(t,b,sub){return '<div class="cc"><h3>'+t+'</h3>'+(sub?'<div class="sub">'+sub+'</div>':'')+b+'</div>'}
function lg(a){return '<div class="lg">'+a.map(function(x){return '<span><i style="background:'+x[1]+'"></i>'+x[0]+'</span>'}).join('')+'</div>'}
// clustered horizontal bars: rows [{l,v:[..]}]
function cbars(rows,cols,names){if(!rows.length||!rows.some(function(r){return r.v.some(Boolean)}))return '<div class="empty">لا توجد بيانات لهذا الاختيار</div>';var mx=Math.max.apply(null,rows.map(function(r){return Math.max.apply(null,r.v)}))||1;return lg(names.map(function(n,i){return[n,cols[i]]}))+rows.map(function(r){return '<div class="cl"><span>'+esc(r.l)+'</span><div class="cbs">'+r.v.map(function(x,i){return '<div class="cb"><i style="--c:'+cols[i]+';width:'+Math.max(x/mx*78,x?1:0)+'%"></i><em>'+nf(x)+'</em></div>'}).join('')+'</div></div>'}).join('')}
function sbars(rows,cols,names){if(!rows.length||!rows.some(function(r){return r.v.some(Boolean)}))return '<div class="empty">لا توجد بيانات لهذا الاختيار</div>';var mx=Math.max.apply(null,rows.map(function(r){return r.v.reduce(function(a,b){return a+b},0)}))||1;return lg(names.map(function(n,i){return[n,cols[i]]}))+rows.map(function(r){var t=r.v.reduce(function(a,b){return a+b},0);return '<div class="cl"><span>'+esc(r.l)+'</span><div class="cbs"><div class="cb"><div class="sk" style="width:'+(t/mx*78)+'%">'+r.v.map(function(x,i){return x?'<i style="--c:'+cols[i]+';width:'+(x/t*100)+'%"></i>':''}).join('')+'</div><em>'+nf(t)+'</em></div></div></div>'}).join('')}
// 3D-style pie
function pie(parts){var tot=parts.reduce(function(a,p){return a+p.v},0);if(!tot)return '<div class="empty">لا توجد بيانات لهذا الاختيار</div>';var cx=150,cy=82,rx=110,ry=62,D=16,a0=-Math.PI/2,out='',tops='',sides='';
function pt(a,dy){return[(cx+rx*Math.cos(a)).toFixed(1),(cy+dy+ry*Math.sin(a)).toFixed(1)]}
function sl(p,s,e,dy,fill){var f=e-s;if(p.v==tot)return '<ellipse cx="'+cx+'" cy="'+(cy+dy)+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>';var A=pt(s,dy),Bp=pt(e,dy);return '<path d="M'+cx+','+(cy+dy)+' L'+A[0]+','+A[1]+' A'+rx+','+ry+' 0 '+(f>Math.PI?1:0)+' 1 '+Bp[0]+','+Bp[1]+' Z" fill="'+fill+'"/>'}
var ang=[],a=a0;parts.forEach(function(p){var f=p.v/tot*2*Math.PI;ang.push([a,a+f]);a+=f});
for(var d=D;d>=1;d-=1)parts.forEach(function(p,i){if(p.v)sides+=sl(p,ang[i][0],ang[i][1],d,p.dk)});
parts.forEach(function(p,i){if(p.v)tops+=sl(p,ang[i][0],ang[i][1],0,p.c)});
var lb='';parts.forEach(function(p,i){if(!p.v)return;var m=(ang[i][0]+ang[i][1])/2,x=cx+rx*.58*Math.cos(m),y=cy+ry*.58*Math.sin(m)+4;lb+='<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" font-size="'+(p.t?12:15)+'" font-weight="700" fill="'+(p.lc||'#000')+'" text-anchor="middle">'+(p.t||p.v)+'</text>'});
return '<div class="pw"><svg viewBox="0 0 300 175">'+sides+tops+'<ellipse cx="'+cx+'" cy="'+(cy-ry*.35)+'" rx="'+(rx*.8)+'" ry="'+(ry*.35)+'" fill="#fff" opacity=".12"/>'+lb+'</svg><div class="pl">'+parts.map(function(p){return '<span><i style="background:'+p.c+'"></i>'+p.n+'</span>'}).join('')+'</div></div>'}
// green columns with value labels, rotated labels
function cols(labels,vals,color,rot,wd,wr){if(wr){wd=true;rot=false}else{wd=wd&&window.innerWidth>=700}var k=wd?1.25:1,n=vals.length,W=wd?640:340,pl=rot?40:8,pr=rot?6:8,bw=(W-pl-pr)/n,cpl=wr?Math.max(5,Math.floor(bw/(5.2*k)*1.0)):0,WL=wr?labels.map(function(t){var ws=String(t).split(/\s+/),L=[],c='';ws.forEach(function(w){while(w.length>cpl){if(c){L.push(c);c=''}L.push(w.slice(0,cpl-1)+'-');w=w.slice(cpl-1)}if((c+' '+w).trim().length>cpl){L.push(c);c=w}else c=(c+' '+w).trim()});if(c)L.push(c);return L}):null,ml=wr?Math.max.apply(null,WL.map(function(l){return l.length})):0,H=wr?Math.round(190+ml*11*k+8):(rot?(wd?330:260):(wd?210:170)),mx=Math.max.apply(null,vals.concat([1])),base=wr?H-ml*11*k-8:(rot?H-(wd?135:120):H-(wd?30:26)),top=22,h='<svg class="cv'+(wd?' big':'')+'" viewBox="0 0 '+W+' '+H+'"><defs><linearGradient id="g'+color.slice(1)+'" x1="0" x2="1"><stop offset="0" stop-color="'+color+'" stop-opacity=".7"/><stop offset=".5" stop-color="'+color+'"/><stop offset="1" stop-color="'+color+'" stop-opacity=".6"/></linearGradient></defs>';
vals.forEach(function(v,i){var w=Math.min(bw*.6,70*k),x=pl+i*bw+(bw-w)/2,hh=v/mx*(base-top),y=base-hh;h+='<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+Math.max(hh,v?1.5:0).toFixed(1)+'" rx="3" fill="url(#g'+color.slice(1)+')" stroke="#0003"/>';if(v)h+='<text x="'+(x+w/2).toFixed(1)+'" y="'+(y-4).toFixed(1)+'" font-size="'+(10*k)+'" font-weight="700" fill="#222" text-anchor="middle">'+nf(v)+'</text>';var lx=(x+w/2).toFixed(1);var t=String(labels[i]);if(wr){h+='<text font-size="'+(8.5*k)+'" fill="#333" text-anchor="middle">'+WL[i].map(function(l,j){return '<tspan x="'+lx+'" y="'+(base+13*k+j*11*k)+'">'+esc(l)+'</tspan>'}).join('')+'</text>';return}if(rot&&t.length>21)t=t.slice(0,20)+'…';h+=rot?'<text transform="translate('+(+lx+3)+','+(base+8)+') rotate(-60)" font-size="'+(8.5*k)+'" fill="#333" text-anchor="start">'+esc(t)+'</text>':'<text x="'+lx+'" y="'+(base+13*k)+'" font-size="'+(8.5*k)+'" fill="#333" text-anchor="middle">'+esc(t)+'</text>'});
return wr?'<div class="wrs">'+h+'</svg></div>':h+'</svg>'}
function line(labels,vals){var W=320,H=140,p=26,n=vals.length,mx=Math.max.apply(null,vals.concat([1])),pts=vals.map(function(v,i){return[p+(n>1?i*(W-2*p)/(n-1):(W-2*p)/2),H-24-(v/mx)*(H-52)]});var d=pts.map(function(q){return q[0].toFixed(1)+','+q[1].toFixed(1)}).join(' ');return '<svg class="ln" viewBox="0 0 '+W+' '+H+'"><line x1="'+p+'" y1="'+(H-24)+'" x2="'+(W-p)+'" y2="'+(H-24)+'" stroke="#dfe6ec"/><polyline points="'+d+'" fill="none" stroke="'+NV+'" stroke-width="2.5" stroke-linejoin="round"/>'+pts.map(function(q,i){return '<circle cx="'+q[0]+'" cy="'+q[1]+'" r="4" fill="'+NV+'"/><text x="'+q[0]+'" y="'+(q[1]-9)+'" font-size="11" font-weight="700" fill="#222" text-anchor="middle">'+nf(vals[i])+'</text><text x="'+q[0]+'" y="'+(H-8)+'" font-size="11" fill="#3d4f5e" text-anchor="middle">'+labels[i]+'</text>'}).join('')+'</svg>'}

// ---- multi-series line chart ----
function line2(labels,ser,note){var W=340,H=152,pl=26,pr=12,pt=18,pb=24,n=labels.length,mx=0;
ser.forEach(function(s){s.vals.forEach(function(v){if(v>mx)mx=v})});mx=mx||1;
function X(i){return pl+(n>1?i*(W-pl-pr)/(n-1):(W-pl-pr)/2)}
function Y(v){return H-pb-(v/mx)*(H-pt-pb)}
var h='<svg class="cv wide" viewBox="0 0 '+W+' '+H+'" style="direction:ltr">';
[0,.5,1].forEach(function(k){h+='<line x1="'+pl+'" y1="'+Y(mx*k).toFixed(1)+'" x2="'+(W-pr)+'" y2="'+Y(mx*k).toFixed(1)+'" stroke="#e2e8ee"/>';
h+='<text x="'+(pl-4)+'" y="'+(Y(mx*k)+3).toFixed(1)+'" font-size="8" fill="#5b6b73" text-anchor="end">'+Math.round(mx*k)+'</text>'});
ser.forEach(function(s,si){h+='<polyline points="'+s.vals.map(function(v,i){return X(i).toFixed(1)+','+Y(v).toFixed(1)}).join(' ')+'" fill="none" stroke="'+s.c+'" stroke-width="2.5" stroke-linejoin="round"/>';
s.vals.forEach(function(v,i){h+='<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(v).toFixed(1)+'" r="2.6" fill="'+s.c+'"/>'});
});
labels.forEach(function(l,i){h+='<text x="'+X(i).toFixed(1)+'" y="'+(H-7)+'" font-size="8" fill="#3d4f5e" text-anchor="middle">'+esc(l)+'</text>'});
return h+'</svg>'+lg(ser.map(function(s){return[s.n+' · آخر قيمة '+nf(s.vals[s.vals.length-1]),s.c]}))}
// ---- bars with a target line ----
function barsT(labels,vals,color,target,tlab){var n=vals.length,W=340,H=170,pl=30,pr=10,pt=20,pb=30,bw=(W-pl-pr)/n,mx=Math.max.apply(null,vals.concat([target||0,1]));
function Y(v){return H-pb-(v/mx)*(H-pt-pb)}
var h='<svg class="cv wide" viewBox="0 0 '+W+' '+H+'" style="direction:ltr">';
[0,.5,1].forEach(function(k){h+='<line x1="'+pl+'" y1="'+Y(mx*k).toFixed(1)+'" x2="'+(W-pr)+'" y2="'+Y(mx*k).toFixed(1)+'" stroke="#e2e8ee"/><text x="'+(pl-4)+'" y="'+(Y(mx*k)+3).toFixed(1)+'" font-size="8" fill="#5b6b73" text-anchor="end">'+Math.round(mx*k)+'</text>'});
vals.forEach(function(v,i){var x=pl+i*bw+bw*.18,w=bw*.64,hh=Y(0)-Y(v);h+='<rect x="'+x.toFixed(1)+'" y="'+Y(v).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+Math.max(hh,v?1.5:0).toFixed(1)+'" rx="2" fill="'+color+'"/>';
if(v)h+='<text x="'+(x+w/2).toFixed(1)+'" y="'+(Y(v)-4).toFixed(1)+'" font-size="9" font-weight="700" fill="#222" text-anchor="middle">'+nf(v)+'</text>';
h+='<text x="'+(x+w/2).toFixed(1)+'" y="'+(H-10)+'" font-size="8.5" fill="#3d4f5e" text-anchor="middle">'+esc(labels[i])+'</text>'});
if(target!=null){h+='<line x1="'+pl+'" y1="'+Y(target).toFixed(1)+'" x2="'+(W-pr)+'" y2="'+Y(target).toFixed(1)+'" stroke="#b3141c" stroke-width="1.6" stroke-dasharray="5 3"/><text x="'+(W-pr)+'" y="'+(Y(target)-4).toFixed(1)+'" font-size="8.5" font-weight="700" fill="#b3141c" text-anchor="end">'+esc(tlab||('target '+target))+'</text>'}
return h+'</svg>'}
// ---- ranked bars (value + share) ----
function rbar(rows,tot){if(!rows.length)return '<div class="empty">لا توجد بيانات</div>';var mx=Math.max(rows[0].v||1,4);
return rows.slice(0,8).map(function(r,i){var p=tot?Math.round(r.v/tot*100):0;
return '<div class="cl"><span>'+esc(r.l)+'</span><div class="cbs"><div class="cb"><i style="--c:'+RD+';width:'+Math.max(r.v/mx*88,2).toFixed(1)+'%"></i><em>'+nf(r.v)+(p?' · '+p+'%':'')+'</em></div></div></div>'}).join('')}
// ---- KPI strip ----
function kcard(lab,val,txt,st,pct){return '<div class="kc '+st+'"><div class="kl">'+lab+'</div><div class="kv">'+val+'</div>'+(pct===null?'':'<div class="kg"><i style="width:'+Math.max(0,Math.min(100,pct)).toFixed(0)+'%"></i></div>')+'<div class="kt">'+txt+'</div></div>'}
function sw(st,hi){return st=='g'?(hi?'مطابق للهدف':'داخل الحد'):st=='a'?(hi?'قريب من الهدف':'قريب من الحد'):(hi?'أقل من الهدف':'تجاوز الحد')}
function stHi(v,t){return v>=t?'g':(v>=t*.9?'a':'r')}
function stLo(v,t){if(t<=0)return v>0?'r':'g';return v<=t?'g':(v<=t*1.2?'a':'r')}
function renderKB(){var y='2026';
var A=O.filter(function(x){return x.year==y}),tot=sum(A,'count'),op=sum(A.filter(isO),'count'),cl=tot-op,cr=tot?Math.round(cl/tot*100):0;
var ic=(X.inc||[]).filter(function(x){return x.year==y}),lt=sum(ic.filter(function(x){return x.type=='LTI'}),'count'),fac=sum(ic.filter(function(x){return x.type=='FAC'}),'count');
var th=sum((T||[]).filter(function(x){return x.year==y}),'hours');
var nd='لا توجد بيانات',h='';
var r=TG.train?th/TG.train:0,st=r>=1?'g':(r>=.9?'a':'r');
var s5=stHi(cr,TG.closure),s4=stLo(fac,TG.fac);
h+=kcard('الوفيات (FAT)','0','مطابق للهدف · الهدف صفر · لا يوجد سجل وفاة في شيت incidents','g',null);
var LWDY={2020:0,2021:0,2022:0,2023:0,2024:0,2025:16,2026:26};var ldv=(LWDY[y]!==undefined)?LWDY[y]:ic.reduce(function(a,x){var v=x.lwd;return a+((v===undefined||String(v).trim()==='')?0:(parseFloat(v)||0))},0);
var s6=stLo(ldv,TG.ltiDays);
h+=kcard('LTI · أيام العمل المفقودة',nf(ldv),sw(s6,0)+' · الهدف أقل من '+TG.ltiDays+' يوم فقد/سنة · عدد LTI في '+y+': '+nf(lt)+' · من ورقة AIR&LTIFR',s6,null);
h+=kcard('ساعات التدريب والتوعية',nf(th),sw(st,1)+' · الهدف '+TG.train+' ساعة · '+Math.round(r*100)+'% من الهدف',st,null);
h+=kcard('حالات الإسعافات الأولية (FAC)',nf(fac),sw(s4,0)+' · الهدف أقل من '+TG.fac+' حالات · من شيت incidents',s4,null);
h+=kcard('إغلاق ملاحظات HSE',cr+'%',sw(s5,1)+' · الهدف '+TG.closure+'% · '+nf(cl)+' من '+nf(tot),s5,cr);
h+=kcard('مطابقة القياسات البيئية','100%','مطابق · تقرير 741-AL-2026 · E2RC/TIMS · 34 قياس كلها داخل الحدود · <a href="env.html" style="color:inherit;font-weight:800;text-decoration:underline">التفاصيل</a>','g',100);
h+=kcard('إغلاق عدم مطابقات المراجعة في موعدها','<span style="font-size:16px">'+nd+'</span>','الهدف أقل من '+TG.nc+' حالات · يحتاج سجل عدم المطابقات','n',null);
h+=kcard('استهلاك الطاقة - الغاز الطبيعي','<span style="font-size:16px">'+nd+'</span>','الهدف أقل من '+TG.gas+' مليون BTU/طن · لا يوجد مصدر في الشيت','n',null);
h+=kcard('استكمال نظام إنذار الحريق (BEAM)','<span style="font-size:16px">'+nd+'</span>','الهدف '+TG.beam+'% · الشيت فيه حالة النظام فقط بدون نسبة إنجاز','n',null);
document.getElementById('kb').innerHTML=h}
// ---- target editor ----
function tgEdit(){var d=document.getElementById('tgm');
if(!d){d=document.createElement('div');d.id='tgm';d.className='fbm';
d.innerHTML='<div class="fbbox" style="text-align:right;max-width:400px"><button class="fbx" onclick="tgClose()" aria-label="إغلاق">✕</button><h3 style="margin:0 0 6px">تعديل الأهداف والحدود</h3><p style="font-size:12px">الأرقام تُحفظ على هذا الجهاز فقط، ولا تغيّر بيانات الشيت.</p>'+
[['fat','الوفيات (FAT)'],['ltiDays','هدف LTI (أقل من)'],['train','ساعات التدريب والتوعية'],['fac','حالات الإسعافات الأولية (أقل من)'],['closure','إغلاق ملاحظات HSE %'],['env','مطابقة القياسات البيئية %'],['nc','عدم مطابقات المراجعة (أقل من)'],['gas','الغاز الطبيعي مليون BTU/طن (أقل من)'],['beam','استكمال نظام BEAM %']].map(function(k){return '<label style="display:block;margin:8px 0 2px;font-size:13px">'+k[1]+'<input type="number" step="0.1" id="tg_'+k[0]+'" value="'+TG[k[0]]+'" style="width:100%;padding:8px;border:1px solid #cfd9e1;border-radius:8px;font:inherit"></label>'}).join('')+
'<button onclick="tgSave()" style="margin-top:12px">حفظ</button></div>';
d.onclick=function(e){if(e.target==d)tgClose()};document.body.appendChild(d)}
d.classList.add('on')}
function tgClose(){var d=document.getElementById('tgm');if(d)d.classList.remove('on')}
function tgSave(){Object.keys(TG).forEach(function(k){var el=document.getElementById('tg_'+k);if(el&&el.value!=='')TG[k]=parseFloat(el.value)||0});try{localStorage.setItem('hse_tg',JSON.stringify(TG))}catch(e){}tgClose();renderKB()}
window.tgEdit=tgEdit;window.tgClose=tgClose;window.tgSave=tgSave;
function yrs(a){return Object.keys(group(a,'year')).sort(function(x,y){return y-x})}
function mopts(){return [['','كل الشهور']].concat(MA.map(function(m,i){return[MN[i],m]}))}
function top(a,k,n){var g=group(a,k);return Object.keys(g).map(function(c){return{l:c,v:[sum(g[c],'count')]}}).sort(function(x,y){return y.v[0]-x.v[0]}).slice(0,n)}
var CM={};function CN(c){var n=CM[c];return n?c+' — '+n.split(' / ')[0]:c}
var S={o:{y:'2026',m:'',d:''},t:{y:'2026',m:''}},O,T,P;
function isO(x){return x.status=='Open'}
function renderO(){var s=S.o,ys=yrs(O),depts=Object.keys(group(O,'department')).sort();
if(ys.indexOf(s.y)<0&&s.y!=='')s.y=ys[0];
$('fo').innerHTML=sel('oy','Year / السنة',[['','كل السنوات']].concat(ys.map(function(y){return[y,y]})),s.y)+sel('om','Month / الشهر',mopts(),s.m)+sel('od','Corrected by / القسم',[['','كل الأقسام']].concat(depts.map(function(x){return[x,x]})),s.d);
var F=O.filter(function(x){return(!s.m||x.month==s.m)&&(!s.d||x.department==s.d)});
var Y=s.y?F.filter(function(x){return x.year==s.y}):F;
var op=sum(Y.filter(isO),'count'),cl=sum(Y.filter(function(x){return!isO(x)}),'count'),tt=op+cl;
$('ko').innerHTML='<div><b>'+nf(tt)+'</b><span>إجمالي الملاحظات '+(s.y||'')+'</span></div><div><b style="color:'+RD+'">'+nf(op)+'</b><span>مفتوحة</span></div><div><b style="color:'+GR+'">'+nf(cl)+'</b><span>مغلقة</span></div><div><b>'+(tt?Math.round(cl/tt*100):0)+'%</b><span>نسبة الإغلاق</span></div>';
var h='',gd=group(Y,'department');
h+=card('Observations',cbars(Object.keys(gd).map(function(d){var a=gd[d];return{l:d,v:[sum(a.filter(isO),'count'),sum(a.filter(function(x){return!isO(x)}),'count')]}}).sort(function(a,b){return b.v[0]+b.v[1]-a.v[0]-a.v[1]}),[RD,GR],['Open','Closed']));
h+=card('Observation',pie([{n:'Closed',v:cl,c:GR,dk:'#136b28'},{n:'Open',v:op,c:RD,dk:'#8e1010'}]));
var gs=group(Y,'severity'),sv=[['Medium','Medium'],['Low','LOW'],['High','High']];
h+=card('Observations Severity / open &amp; close',cbars(sv.map(function(k){var a=gs[k[0]]||[];return{l:k[1],v:[sum(a.filter(isO),'count'),sum(a.filter(function(x){return!isO(x)}),'count')]}}),[RD,G2],['Open','Closed']));
var Mo=O.filter(function(x){return !s.d||x.department==s.d});
var m26=group(Mo.filter(function(x){return x.year=='2026'}),'month'),m25=group(Mo.filter(function(x){return x.year=='2025'}),'month');
var cut=0;MN.forEach(function(m,i){if(m26[m])cut=i});
var mlab=MN.slice(0,cut+1);
h+=card('Monthly Observations 2026 vs 2025',line2(mlab.map(function(m){return m.slice(0,3)}),[{n:'2026',c:RD,vals:mlab.map(function(m){return m26[m]?sum(m26[m],'count'):0})},{n:'2025',c:NV,vals:mlab.map(function(m){return m25[m]?sum(m25[m],'count'):0})}]),'حتى '+mlab[mlab.length-1]+' (آخر شهر به بيانات في 2026) · حسب القسم المختار فقط');
$('co').innerHTML=h;
var Fa=O.filter(function(x){return(!s.m||x.month==s.m)&&(!s.d||x.department==s.d)}),gy=group(Fa,'year'),yl=Object.keys(gy).sort(),x='';
x+=card('Observation number benchmarking',cols(yl,yl.map(function(y){return sum(gy[y],'count')}),G2,false,true),'عدد الملاحظات لكل سنة');
var gcat=group(Fa,'category'),cr=Object.keys(gcat).map(function(c){var a=gcat[c];return{l:CN(c),v:[sum(a.filter(function(z){return z.classification=='Near Miss'}),'count'),sum(a.filter(function(z){return z.classification=='Unsafe Event'}),'count')]}}).sort(function(a,b){return b.v[0]+b.v[1]-a.v[0]-a.v[1]}).slice(0,5);
x+=card('Top 5 observation category benchmarking',sbars(cr,[NV,'#ed7d31'],['Near Miss','Unsafe Event']));
var mxy=Math.max.apply(null,Object.keys(group(O,'year')).map(Number)),Ob=O.filter(function(z){return z.year<mxy&&(!s.m||z.month==s.m)}),gb=group(Ob,'department'),br=Object.keys(gb).map(function(d){var a=gb[d];return{l:d,v:[sum(a.filter(isO),'count'),sum(a.filter(function(z){return!isO(z)}),'count')]}}).sort(function(a,b){return b.v[0]+b.v[1]-a.v[0]-a.v[1]}).slice(0,5);
x+=card('Top 5 total observations '+Object.keys(group(Ob,'year')).sort()[0]+'-'+(mxy-1)+' by department open &amp; close',sbars(br,[RD,NV],['Open','Closed']));
$('cx').innerHTML=x;
['y','m','d'].forEach(function(k){$('o'+k).onchange=function(){s[k]=this.value;renderO()}})}
function renderT(){var s=S.t,ys=yrs(T);if(ys.indexOf(s.y)<0&&s.y!=='')s.y=ys[0];
var F0=T.filter(function(x){return(!s.m||x.month==s.m)&&(!s.y||x.year==s.y)}),tn=Object.keys(group(F0,'topic')).filter(function(k){return k}).sort();if(s.n&&tn.indexOf(s.n)<0)s.n='';
$('ft').innerHTML=sel('ty','Year / السنة',[['','كل السنوات']].concat(ys.map(function(y){return[y,y]})),s.y)+sel('tm','Month / الشهر',mopts(),s.m)+sel('tn','Training / اسم التدريب',[['','كل التدريبات']].concat(tn.map(function(x){return[x,x]})),s.n||'');
var Fm=T.filter(function(x){return(!s.m||x.month==s.m)&&(!s.n||x.topic==s.n)}),Y=s.y?Fm.filter(function(x){return x.year==s.y}):Fm;
var pp=P.filter(function(x){return(!s.y||x.year==s.y)&&(!s.m||x.month==s.m)}),pc=sum(pp,'people');
var ptxt=s.m&&s.y?'<b>'+nf(pc)+'</b><span>أشخاص تم تدريبهم في الشهر</span>':'<b>'+nf(pc)+'</b><span>مشاركات (مجموع الشهور)</span>';
$('kt').innerHTML='<div><b>'+nf(sum(Y,'hours'))+'</b><span>ساعات التدريب</span></div><div><b>'+nf(sum(Y,'sessions'))+'</b><span>عدد الجلسات</span></div><div>'+ptxt+'</div>';
var h='',gt=group(Y,'topic'),tr=Object.keys(gt).map(function(k){return{l:k||'غير محدد',v:sum(gt[k],'hours')}}).sort(function(a,b){return b.v-a.v}).slice(0,10);
h+=card('Awareness Topics',tr.length?cols(tr.map(function(r){return r.l}),tr.map(function(r){return r.v}),GR,false,true,true):'<div class="empty">لا توجد بيانات لهذا الاختيار</div>');
var yy=(s.y?T.filter(function(x){return x.year==s.y}):T).filter(function(x){return!s.n||x.topic==s.n}),gm=group(yy,'month');
h+=card('Monthly Awareness Hours'+(s.y?' ('+s.y+')':''),cols(MN.map(function(m){return m.slice(0,3)}),MN.map(function(m){return gm[m]?sum(gm[m],'hours'):0}),G3,false,true));
var gy=group(Fm,'year'),yl=Object.keys(gy).sort();
h+=card('Training benchmarking (hours per year)',cbars(yl.map(function(y){return{l:y,v:[sum(gy[y],'hours')]}}),[NV],['Hours']));
$('ct').innerHTML=h;['y','m','n'].forEach(function(k){$('t'+k).onchange=function(){s[k]=this.value;renderT()}})}

function shade(c,f){var n=parseInt(c.slice(1),16),r=(n>>16)*f,g=((n>>8)&255)*f,b=(n&255)*f;return '#'+[r,g,b].map(function(v){return ('0'+Math.round(Math.min(255,v)).toString(16)).slice(-2)}).join('')}
function pcts(parts){var t=parts.reduce(function(a,p){return a+p.v},0);parts.forEach(function(p){p.dk=shade(p.c,.55);p.t=t?Math.round(p.v/t*100)+'%':'';p.lc='#fff'});return parts}
function radar(labels,vals){var n=labels.length;if(n<3)return cbars(labels.map(function(l,i){return{l:l,v:[vals[i]]}}),[RD],['Count']);var cx=160,cy=100,R=62,mx=Math.max.apply(null,vals.concat([1])),h='<svg class="cv" viewBox="0 0 320 205" style="direction:ltr">';
[1,.66,.33].forEach(function(k){h+='<polygon points="'+labels.map(function(_,i){var a=-Math.PI/2+i*2*Math.PI/n;return(cx+R*k*Math.cos(a)).toFixed(1)+','+(cy+R*k*Math.sin(a)).toFixed(1)}).join(' ')+'" fill="none" stroke="#cfd6dc"/>'});
labels.forEach(function(l,i){var a=-Math.PI/2+i*2*Math.PI/n;h+='<line x1="'+cx+'" y1="'+cy+'" x2="'+(cx+R*Math.cos(a)).toFixed(1)+'" y2="'+(cy+R*Math.sin(a)).toFixed(1)+'" stroke="#cfd6dc"/>';var x=cx+(R+10)*Math.cos(a)+(Math.cos(a)>.3?10:Math.cos(a)<-.3?-10:0),y=cy+(R+12)*Math.sin(a),an=Math.abs(Math.cos(a))<.3?'middle':(Math.cos(a)>0?'start':'end'),t=l.length>17?l.slice(0,16)+'…':l;h+='<text x="'+x.toFixed(1)+'" y="'+(y+3).toFixed(1)+'" font-size="8.5" fill="#444" text-anchor="'+an+'">'+esc(t)+'</text>'});
h+='<polygon points="'+vals.map(function(v,i){var a=-Math.PI/2+i*2*Math.PI/n;return(cx+R*v/mx*Math.cos(a)).toFixed(1)+','+(cy+R*v/mx*Math.sin(a)).toFixed(1)}).join(' ')+'" fill="#ff000033" stroke="'+RD+'" stroke-width="2.5"/>';
vals.forEach(function(v,i){var a=-Math.PI/2+i*2*Math.PI/n,x=cx+R*v/mx*Math.cos(a),y=cy+R*v/mx*Math.sin(a);h+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="3.5" fill="#fff" stroke="'+RD+'" stroke-width="2"/><text x="'+(x+6).toFixed(1)+'" y="'+(y-5).toFixed(1)+'" font-size="11" font-weight="700" fill="'+RD+'">'+v+'</text>'});
return h+'</svg>'}
var X={},XS={i:{y:'2026',l:''},p:{y:'2026',m:''},w:{y:'2026'},c:{y:'2026'}};
function xerr(id){$(id).innerHTML='<div class="cc"><div class="empty">تعذّر تحميل هذا القسم الآن.</div></div>'}
function num(a,ks){return a.map(function(x){ks.forEach(function(k){x[k]=parseFloat(x[k])||0});return x})}
function lastY(a){var y=yrs(a);return y.indexOf('2026')>=0?'2026':y[0]}
function ytab(id,a,k,labs){var ys=yrs(a);if(ys.indexOf(XS[k].y)<0)XS[k].y=ys[0]||'';return sel(id,'Year / السنة',ys.map(function(y){return[y,y]}),XS[k].y)}
function iconBox(ic,lab,n){return '<div class="ib'+(n?' on':'')+'"><span>'+ic+'</span><small>'+lab+'</small><b>'+n+'</b></div>'}
function rX3(){var s=XS.i,A=X.inc,ys=yrs(A);if(ys.indexOf(s.y)<0)s.y=ys[0];var locs=Object.keys(group(A.filter(function(x){return x.year==s.y}),'location')).sort();
$('f3').innerHTML=sel('i3y','Year / السنة',ys.map(function(y){return[y,y]}),s.y)+sel('i3l','Location / الموقع',[['','كل المواقع']].concat(locs.map(function(l){return[l,l||'غير محدد']})),s.l);
var Y=A.filter(function(x){return x.year==s.y&&(!s.l||x.location==s.l)}),PC=['#ed7d31','#ffc000','#70ad47','#9e480e','#5b9bd5','#a5a5a5','#7030a0','#c00000'];
var g=group(Y,'type');var parts=Object.keys(g).map(function(k,i){var cl=g[k][0].classification;return{n:(cl=='Near miss'?'Near miss ':cl=='Injury'?'Injury ':cl+' ')+(k||''),v:sum(g[k],'count'),c:PC[i%PC.length]}});
var gc=group(Y.filter(function(x){return x.type===''}),'classification');Object.keys(gc).forEach(function(k,i){parts.push({n:k,v:sum(gc[k],'count'),c:PC[(parts.length+i)%PC.length]})});
parts=parts.filter(function(p,i,a){return !(p.n.slice(-1)==' ')||true});pcts(parts);
var h=card('Incident Classification',parts.length?pie(parts):'<div class="empty">لا توجد حوادث في هذه السنة ✔</div>');
var gr=group(Y.filter(function(x){return x.root_cause}),'root_cause'),rr={},rtot=0;
Object.keys(gr).forEach(function(k){var kk=k.trim().toLowerCase(),c=sum(gr[k],'count');rtot+=c;if(!rr[kk])rr[kk]={l:k.trim(),v:0};rr[kk].v+=c});
var rl=Object.keys(rr).map(function(k){return rr[k]}).sort(function(a,b){return b.v-a.v});
var nblank=sum(Y.filter(function(x){return !x.root_cause}),'count');
h+=card('Incident Root Causes (ranked)',rl.length?rbar(rl,rtot):'<div class="empty">لا توجد بيانات</div>',(nblank?('عدد الحوادث بدون سبب مسجل: '+nf(nblank)+' · '):'')+'مرتبة حسب التكرار');
var oj=X.obj,oy=oj.filter(function(x){return x.year==s.y}),oyy=oy.length?oy:oj.filter(function(x){return x.year==lastY(oj)}),OC={'completed':'#0070c0','In Progress':'#00b050','In Pending':'#ff0000','Not Due Yet':'#a5a5a5'};
h+=card('HSE Objective Progress'+(oy.length?'':' ('+lastY(oj)+')'),pie(pcts(oyy.map(function(x){return{n:x.status,v:x.count,c:OC[x.status]||'#888'}}))),'حسب شيت objectives · الأهداف الرسمية وخطتها في البطاقتين التاليتين');
h+=card('خطة هدف 1 · إصلاح وتشغيل إنذار الحريق (BEAM) في مخزن المنتج النهائي',ptbl(['خطوات التنفيذ','تاريخ الانتهاء','المسؤول','مقياس النجاح'],[
['إنشاء طلب شراء على نظام ERP لشراء المواد وشركة التركيب','مايو 2026','HSE Section Head','أمر شراء على ERP'],
['اختيار الشركة المناسبة لتركيب النظام الجديد','يونيو 2026','HSE Section Head','أمر شراء على ERP'],
['تركيب واختبار النظام ومتابعة كفاءته','أغسطس 2026','HSE Section Head','النظام يعمل على اللوحة الرئيسية + checklist فحص'],
['متابعة النظام شهريًا بإضافته لجدول الفحص والصيانة','31 ديسمبر 2026','HSE Section Head','جداول الفحص والصيانة']]),
'المسؤول: HSE Section Head · الانتهاء: 31 ديسمبر 2026 · الموارد: ميزانية مواد + شركة خارجية');
h+=card('خطة هدف 2 · رفع ثقافة السلامة بزيادة ساعات التدريب والتوعية 10% عن 2025',ptbl(['خطوات التنفيذ','تاريخ الانتهاء','المسؤول','مقياس النجاح'],[
['حصر كل موضوعات التدريب والتوعية حسب المخاطر ودرجة التعرض','يناير 2026','HSE Specialist','قائمة موضوعات التدريب'],
['إعداد خطة تدريب وتوعية لكل الموضوعات','يناير 2026','HSE Specialist','خطة مكتوبة'],
['تجهيز مواد التدريب والتوعية','يناير 2026','HSE Specialist','مواد التوعية'],
['تنفيذ أول الموضوعات في خطة التدريب والتوعية','يناير 2026','HSE Specialist','سجل التوعية'],
['تكرار التدريب والتوعية شهريًا حسب الموضوع','خلال 2026','HSE Team','سجل التوعية']]),
'المسؤول: HSE Team · الانتهاء: 31 ديسمبر 2026 · الموارد: قاعة تدريب + مواد توعية');
var it=function(ks){return sum(Y.filter(function(x){return ks.indexOf(x.injury_type)>=0}),'count')};
h+='<div class="icons">'+iconBox('<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M7 12V5.5a1.5 1.5 0 013 0V11V4a1.5 1.5 0 013 0v7V5a1.5 1.5 0 013 0v8l1.2-2.4a1.5 1.5 0 012.5 1.6L18.5 18c-1 2.4-3.200 3.500-6 3.500-4 0-6.500-3-6.500-6.500V13a1.500 1.500 0 011-1.400z"/></svg>','Hand',it(['Hand','Finger']))+iconBox('<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><circle cx="12" cy="12" r="8"/><rect x="3" y="9" width="18" height="3.500" fill="#fff" opacity=".85"/></svg>','Head / Eye',it(['Head','Eye','Face']))+iconBox('<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><circle cx="12" cy="5" r="3"/><path d="M6 21V11a3 3 0 013-3h6a3 3 0 013 3v10z"/></svg>','Body',it(['Body','Back','Chest','Shoulder']))+iconBox('<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M4 20l7-9 3 2 4-8 3 1.500-5.500 12-3-2-3.500 5.500z"/></svg>','Arm',it(['Arm']))+iconBox('<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M8 3h5v9l7 3v6H5V9z"/></svg>','Leg / Foot',it(['Leg','Foot']))+'</div>';
$('c3').innerHTML=h;$('i3y').onchange=function(){s.y=this.value;s.l='';rX3()};$('i3l').onchange=function(){s.l=this.value;rX3()};try{renderKB()}catch(e){};if(!window.__x9){window.__x9=1;try{rX9()}catch(e){xerr('c9t')}}}
var PCO={'Cold':'#4472c4','Hot':'#ff0000','Confined space':'#a5a5a5','LOTO':'#ffc000','Excavation':'#5b9bd5','Radiation':'#70ad47'};
function rX4(){var s=XS.p,A=X.per,ys=yrs(A);if(ys.indexOf(s.y)<0)s.y=ys[0];
$('f4').innerHTML=sel('p4y','Year / السنة',ys.map(function(y){return[y,y]}),s.y)+sel('p4m','Month / الشهر',[['','كل الشهور']].concat(MN.map(function(m){return[m.slice(0,3),MA[MN.indexOf(m)]]})),s.m);
var Y=A.filter(function(x){return x.year==s.y}),Ym=s.m?Y.filter(function(x){return x.month==s.m}):Y,types=Object.keys(PCO).filter(function(t){return Y.some(function(x){return x.permit_type==t})});
var gt=group(Ym,'permit_type');
var h=card('work permit types',cols(types,types.map(function(t){return sum(gt[t]||[],'count')}),NV,false,true));
var gm=group(Y,'month'),rows=MN.map(function(m){var a=gm[m.slice(0,3)]||[];return{l:m.slice(0,3),v:types.map(function(t){return sum(a.filter(function(x){return x.permit_type==t}),'count')})}}).filter(function(r){return r.v.some(Boolean)});
h+=card('Permits per month',sbars(rows,types.map(function(t){return PCO[t]}),types));
$('c4').innerHTML=h;$('p4y').onchange=function(){s.y=this.value;rX4()};$('p4m').onchange=function(){s.m=this.value;rX4()}}
function rX5(){var s=XS.w,A=X.waste,ys=yrs(A);if(ys.indexOf(s.y)<0)s.y=ys[0];
$('f5').innerHTML=sel('w5y','Year / السنة',ys.map(function(y){return[y,y]}),s.y);
var Y=A.filter(function(x){return x.year==s.y}).sort(function(a,b){return a.unit==b.unit?b.amount-a.amount:(a.unit<b.unit?-1:1)});
$('c5').innerHTML=card('Hazardous Waste Disposed (Type&Amount)-'+s.y,Y.length?cols(Y.map(function(x){return x.waste_type+' ('+x.unit+')'}),Y.map(function(x){return x.amount}),'#e00000',false,true,true):'<div class="empty">لا توجد بيانات</div>','الوحدات مختلفة (لتر / عدد / كجم): لا تُجمع معًا');
$('w5y').onchange=function(){s.y=this.value;rX5()}}
function rX6(){var s=XS.c,A=X.com,ys=yrs(A);if(ys.indexOf(s.y)<0)s.y=ys[0];
$('f6').innerHTML=sel('c6y','Year / السنة',ys.map(function(y){return[y,y]}),s.y);
var Y=A.filter(function(x){return x.year==s.y}),M3=MN.map(function(m){return m.slice(0,3).toUpperCase()}),g=group(Y,'month');
var tv=M3.map(function(m){return g[m]?sum(g[m],'topics_discussed'):0}),av=M3.map(function(m){return g[m]?Math.round(sum(g[m],'attendance_pct')*100)/100:0});
$('c6').innerHTML=card('Number of discussed topics /month ('+s.y+')',cols(M3,tv,G3,false,true))+card('Safety Committee attendance percentage % /Month '+s.y,cols(M3,av,NV,false,true));
$('c6y').onchange=function(){s.y=this.value;rX6()}}
function ptbl(head,rows){return '<div class="tw"><table class="xt rtl"><colgroup><col style="width:44%"><col style="width:14%"><col style="width:18%"><col style="width:24%"></colgroup><thead><tr>'+head.map(function(h){return '<th>'+esc(h)+'</th>'}).join('')+'</tr></thead><tbody>'+rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+esc(c)+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>'}
function tbl(head,rows,cls){return '<div class="tw"><table class="xt '+(cls||'')+'"><thead><tr>'+head.map(function(h){return '<th>'+esc(h)+'</th>'}).join('')+'</tr></thead><tbody>'+rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+esc(c)+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>'}
function rX7(){var p=X.pest;if(!p.length){$('c7').innerHTML='<div class="cc"><div class="empty">لا توجد بيانات</div></div>';return}p=p[p.length-1];$('c7').innerHTML='<div class="cc">'+tbl(['TOTAL NUMBER OF planned VISITS '+p.year,'NUMBER OF ROUTEN VISITS IN '+p.year,'Special VISITS IN '+p.year],[[nf(p.planned_visits),nf(p.routine_visits),nf(p.special_visits)]],'gt big')+'</div>'}
function rX8(){var w=X.fw,g=X.fg,c=X.cc,h='';
h+=card('A- WATER Fire Fighting System Inspection And Status','<div class="tw"><table class="xt"><thead><tr><th></th>'+w.map(function(r){return '<th>'+esc(r.item)+'</th>'}).join('')+'</tr></thead><tbody><tr><th>STATUS</th>'+w.map(function(r){return '<td>'+esc(r.status)+'</td>'}).join('')+'</tr><tr><th>INSPECTION</th>'+w.map(function(r){return '<td>'+esc(r.inspection)+'</td>'}).join('')+'</tr><tr><th>OPERATION METHOD</th>'+w.map(function(r){return '<td>'+esc(r.operation_method)+'</td>'}).join('')+'</tr></tbody></table></div>');
if(g.length){var q=g[g.length-1];h+=card('A- GAS Fire Fighting System Inspection And Status ('+q.year+')',tbl(['NUMBER OF FIRE ALARM PANELS','NUMBER OF INSPECTION TIMES','NUMBER OF DETECTORS CHANGED','EVACUATION DRILLS','FIRE ALARM SYSTEM STATUS'],[[nf(q.fire_alarm_panels),nf(q.inspection_times),nf(q.detectors_changed),nf(q.evacuation_drills),q.alarm_status]],'big'))}
$('c8').innerHTML=h;
if(c.length){var k=c[c.length-1];$('c9').innerHTML=card('CCTV System ('+k.year+')',tbl(['TOTAL NUMBER OF CCTV CAMERA','NUMBER OF NEW ADDED CAMERA IN '+k.year,'CCTV CAMERA STATUS','Number of cameras out of service'],[[nf(k.total_cameras),nf(k.new_cameras_added),k.status_text,nf(k.out_of_service)]],'big'))}}

function rX9(){var A=X.inc||[];if(!A.length)return;
var MS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var ys=[],gt={},gl={},nm={},inj={},ld={},lwd={};
for(var y=2009;y<=2026;y++){ys.push(String(y));gt[y]=0;gl[y]=0;nm[y]=0;inj[y]=0;ld[y]=0;lwd[y]=0}
function val(x,k){var v=x[k];if(v===undefined||v===null||String(v).trim()==='')return null;var n=parseFloat(v);return isNaN(n)?null:n}
var lastLti=null,ldMissing=0;
A.forEach(function(x){var k=x.year;if(gt[k]===undefined)return;var c=x.count||0;
gt[k]+=c;if(x.type=='LTI')gl[k]+=c;
if(x.classification=='Near miss')nm[k]+=c;
if(x.classification=='Injury')inj[k]+=c;
var b=val(x,'lwd');
if(b===null)ldMissing+=c;else ld[k]+=b;
if(x.type=='LTI'){var mi=MS.indexOf(String(x.month||'').slice(0,3));if(mi>=0){var yy=+x.year;if(!lastLti||yy>lastLti.y||(yy==lastLti.y&&mi>lastLti.m))lastLti={y:yy,m:mi}}}
});
var h='';
// 1 monthly incidents 2026 vs 2025
var m26={},m25={};MS.forEach(function(m){m26[m]=0;m25[m]=0});
A.forEach(function(x){var mm=String(x.month||'').slice(0,3);if(!m26.hasOwnProperty(mm))return;if(x.year=='2026')m26[mm]+=x.count||0;else if(x.year=='2025')m25[mm]+=x.count||0});
var cut=0;MS.forEach(function(m,i){if(m26[m])cut=i});
var ml=MS.slice(0,cut+1);
h+=card('Monthly Incidents 2026 vs 2025',line2(ml,[{n:'2026',c:RD,vals:ml.map(function(m){return m26[m]})},{n:'2025',c:NV,vals:ml.map(function(m){return m25[m]})}]),'حتى '+ml[ml.length-1]+' (آخر شهر به بيانات في 2026)');
// 2 incidents per year
h+=card('Incidents per Year 2009-2026',line2(ys.map(function(y){return "'"+y.slice(2)}),[{n:'Total incidents',c:RD,vals:ys.map(function(y){return gt[y]})},{n:'LTI',c:NV,vals:ys.map(function(y){return gl[y]})}]),'كل الحوادث المسجّلة · خط LTI منفصل');
// 3 near miss : injury
var yl=ys.filter(function(y){return nm[y]||inj[y]}).slice(-8);
var rows=yl.map(function(y){var r=inj[y]?Math.round(nm[y]/inj[y]*10)/10:null;return '<tr><td>'+y+'</td><td>'+nf(nm[y])+'</td><td>'+nf(inj[y])+'</td><td>'+(r===null?nf(nm[y])+' : 0':nf(r)+' : 1')+'</td></tr>'}).join('');
h+=card('Near miss : Injury Ratio','<div class="tw"><table class="xt"><thead><tr><th>YEAR</th><th>NEAR MISS</th><th>INJURY</th><th>RATIO</th></tr></thead><tbody>'+rows+'</tbody></table></div>','النسبة الأعلى أفضل (مؤشر استباقي)');
// 4 lost working days vs target
var ly=ys;
h+=card('Lost Working Days per Year (lwd)',barsT(ly.map(function(y){return "'"+y.slice(2)}),ly.map(function(y){return ld[y]}),'#ed7d31',TG.ltiDays,'< '+TG.ltiDays+' target'),'العمود الرسمي lwd · '+nf(ldMissing)+' حادثة بدون قيمة في الشيت');
// 5 months since last LTI
var nowY=2026,nowM=10;var mm2=/^(\d{4})-(\d\d)/.exec(MH||'');if(mm2){nowY=+mm2[1];nowM=+mm2[2]-1}
var since=lastLti?((nowY-lastLti.y)*12+(nowM-lastLti.m)):null;
var ltxt=since===null?'—':(since===1?'شهر واحد':nf(since)+' شهور');
h+=card('أشهر منذ آخر LTI','<div style="font-size:34px;font-weight:700;color:'+RD+';direction:ltr;text-align:center;padding:8px 0">'+(lastLti?ltxt:'—')+'</div><div class="empty" style="text-align:center;font-size:12px">آخر LTI: '+(lastLti?(MS[lastLti.m]+' '+lastLti.y):'غير محدد')+' · الحساب بالشهور لأن الشيت بدون يوم محدد</div>');
document.getElementById('cA').innerHTML=h}
function loadX(){var T={inc:['incidents',['count']],obj:['objectives',['count']],per:['permits',['count']],waste:['waste',['amount']],com:['committee_month',['topics_discussed','attendance_pct']],pest:['pest',['planned_visits','routine_visits','special_visits']],fw:['fire_water',[]],fg:['fire_gas',['fire_alarm_panels','inspection_times','detectors_changed','evacuation_drills']],cc:['cctv',['total_cameras','new_cameras_added','out_of_service']]};
var F={inc:[rX3,'c3'],per:[rX4,'c4'],waste:[rX5,'c5'],com:[rX6,'c6'],pest:[rX7,'c7'],fw:[rX8,'c8']};
Object.keys(T).forEach(function(k){get(T[k][0]).then(function(d){X[k]=num(d,T[k][1]);if(k=='inc'||k=='obj'){if(X.inc&&X.obj)try{rX3()}catch(e){xerr('c3')}}else if(k=='per')rX4();else if(k=='waste')rX5();else if(k=='com')rX6();else if(k=='pest')rX7();else if(k=='fw'||k=='fg'||k=='cc'){if(X.fw&&X.fg&&X.cc)rX8()}}).catch(function(){var m={inc:'c3',obj:'c3',per:'c4',waste:'c5',com:'c6',pest:'c7',fw:'c8',fg:'c8',cc:'c8'}[k];xerr(m)})})}

Promise.all([get('obs'),get('training'),get('people'),get('meta'),get('categories').catch(function(){return []})]).then(function(r){
(r[4]||[]).forEach(function(x){CM[x.code]=x.name});O=r[0].map(function(x){x.count=parseFloat(x.count)||0;return x});T=r[1].map(function(x){x.hours=parseFloat(x.hours)||0;x.sessions=parseFloat(x.sessions)||0;return x});P=r[2].map(function(x){x.people=parseFloat(x.people)||0;return x});
$('upd').textContent=MH||'—';
document.querySelectorAll('.asof').forEach(function(el){el.textContent='البيانات حتى '+(MH||'—')+' · المصدر: '+(el.getAttribute('data-src')||'')});var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(MH||'');$('xdt').textContent=m?MN[+m[2]-1].toUpperCase()+' '+(+m[3])+', '+m[1]:'--';renderO();renderT();loadX()}).catch(function(e){window.__e=e;$('err').hidden=false;document.querySelectorAll('.xs,.flt,.kp,.xsh,.kbar,.kbn,.asof').forEach(function(e){e.hidden=true})});
})();
/* v45 */
