/* Fire alarm panels section for the HSE dashboard.
   Aggregate figures only: no panel names, no locations, no raw rows.
   Data embedded from the tracker snapshot (12 Dec 2026). */
(function(){
  var DATA={months:['2026-05','2026-06','2026-07','2026-08','2026-09','2026-10','2026-11','2026-12'],
            counts:[1,7,4,2,9,4,7,3]};
  var META={panels:23,plan_months:12,panels_once:11,panels_ge2:12,panels_ge3:2,
            snapshot:'2026-12-12',dec_partial:true,source:'ملف متابعة صيانة لوحات الإنذار'};
  var MN={'01':'يناير','02':'فبراير','03':'مارس','04':'أبريل','05':'مايو','06':'يونيو','07':'يوليو','08':'أغسطس','09':'سبتمبر','10':'أكتوبر','11':'نوفمبر','12':'ديسمبر'};
  function arDate(s){var p=String(s||'').split('-');if(p.length!==3)return String(s||'');return (+p[2])+' '+(MN[p[1]]||p[1])+' '+p[0];}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var box=document.getElementById('fA'); if(!box)return;
  var panels=META.panels, plan=META.plan_months;
  var once=META.panels_once, ge2=META.panels_ge2, ge3=META.panels_ge3;
  var vals=DATA.counts, months=DATA.months;
  var labels=months.map(function(m){return MN[m.slice(5,7)]||m});
  var total=vals.reduce(function(a,b){return a+b},0);
  var planTotal=panels*plan;
  var planPct=planTotal?Math.round(total/planTotal*100):0;
  var mx=Math.max.apply(null,vals.concat([1]));
  var busiest=vals.indexOf(mx);
  var snap=arDate(META.snapshot);
  var bars=vals.map(function(v,i){
    var h=Math.max(v/mx*100,0);
    var lab=labels[i]+((META.dec_partial&&i===vals.length-1)?'*':'');
    return '<div class="fb"><em>'+v+'</em><div class="fbt"><i style="height:'+h+'%"></i></div><span>'+esc(lab)+'</span></div>';
  }).join('');
  var period=labels[0]+' 2026 – '+labels[labels.length-1]+' 2026';
  box.innerHTML=
    '<div class="fgrid">'+
      '<div class="fcard"><b>'+panels+'</b><span>لوحة إنذار مدرجة في المتابعة</span></div>'+
      '<div class="fcard"><b>'+total+'</b><span>علامة فحص شهرية</span></div>'+
      '<div class="fcard"><b>'+ge2+'</b><span>لوحات عليها علامات في شهرين أو أكتر</span></div>'+
      '<div class="fcard"><b>'+ge3+'</b><span>لوحات عليها علامات في 3 شهور أو أكتر</span></div>'+
    '</div>'+
    '<div class="fchart">'+bars+'</div>'+
    '<div class="fprog"><div class="fprogt"><i style="width:'+planPct+'%"></i></div>'+
      '<span>تقدُّم خطة الـ'+plan+' شهر (مايو 2026 – أبريل 2027): <b>'+total+'</b> من <b>'+planTotal+'</b> علامة فحص ('+panels+' لوحة × '+plan+' شهر) = <b>'+planPct+'%</b></span></div>'+
    '<div class="fsub">علامات الفحص لكل شهر في الفترة '+esc(period)+'، وأعلى شهر: '+esc(labels[busiest]||'—')+' ('+mx+' علامة). '+
      'توزيع اللوحات على عدد الشهور: شهر واحد '+once+' لوحة · شهرين '+(ge2-ge3)+' لوحة · 3 شهور أو أكتر '+ge3+' لوحة. '+
      (META.dec_partial?'* ديسمبر أرقامه لحد '+esc(snap)+'، فالشهر لسه مش كامل.':'')+'</div>'+
    '<div class="fnote">أرقام مجمّعة فقط: عدد اللوحات وعلامات الفحص الشهرية، وكل علامة بتعني «اللوحة اتفحصت الشهر ده» — مش عدد زيارات أو جولات، ومفيش أسماء لوحات أو مواقع. المصدر: '+esc(META.source)+' — نسخة '+esc(snap)+'.</div>';
})();
