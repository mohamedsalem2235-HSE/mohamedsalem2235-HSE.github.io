var COL=['#b3141c','#e0a526','#0f2a47','#c0504d','#7fb7be','#8a6fb0'],NS='http://www.w3.org/2000/svg';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fmt(n){return n%1?n.toFixed(1):String(n)}
function lg(ss){return '<div class="legend">'+ss.map(function(s,i){return '<span><i style="background:'+COL[i%6]+'"></i>'+esc(s.name)+'</span>'}).join('')+'</div>'}
function bars(c){var W=440,H=230,n=c.cats.length,st=c.type=='stack',tot=c.cats.map(function(_,i){return st?c.series.reduce(function(a,s){return a+s.vals[i]},0):Math.max.apply(null,c.series.map(function(s){return s.vals[i]}))}),mx=Math.max.apply(null,tot)||1,bw=(W-30)/n,o='<svg viewBox="0 0 '+W+' '+(H+50)+'">';
c.cats.forEach(function(k,i){var x=15+i*bw,y=H,w=bw*(st?.62:.7)/(st?1:c.series.length);c.series.forEach(function(s,j){var h=s.vals[i]/mx*(H-24);if(st){y-=h;o+='<rect x="'+(x+bw*.19)+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+COL[j%6]+'" rx="2"/>'}else{o+='<rect x="'+(x+bw*.15+j*w)+'" y="'+(H-h)+'" width="'+w+'" height="'+h+'" fill="'+COL[j%6]+'" rx="3"/>'}});
o+='<text x="'+(x+bw/2)+'" y="'+(H-(tot[i]/mx*(H-24))-5)+'" font-size="10" text-anchor="middle" fill="#334">'+(tot[i]?fmt(tot[i]):'')+'</text><text transform="translate('+(x+bw/2)+','+(H+12)+') rotate(35)" font-size="9" fill="#667" text-anchor="start">'+esc(k.length>14?k.slice(0,13)+'…':k)+'</text>'});
return o+'</svg>'}
function hbars(c){var s=c.series[0],mx=Math.max.apply(null,s.vals)||1,H=c.cats.length*26+6,o='<svg viewBox="0 0 440 '+H+'">';
c.cats.forEach(function(k,i){var y=i*26+4,w=s.vals[i]/mx*190;o+='<text x="436" y="'+(y+14)+'" font-size="10" text-anchor="end" fill="#334">'+esc(k.length>34?k.slice(0,33)+'…':k)+'</text><rect x="'+(240-w)+'" y="'+(y+3)+'" width="'+w+'" height="14" fill="#b3141c" rx="3"/><text x="'+(236-w)+'" y="'+(y+14)+'" font-size="10" text-anchor="end" fill="#334">'+fmt(s.vals[i])+'</text>'});return o+'</svg>'}
function line(c){var W=440,H=200,n=c.cats.length,mx=Math.max.apply(null,[].concat.apply([],c.series.map(function(s){return s.vals})))||1,o='<svg viewBox="0 0 '+W+' '+(H+30)+'">';
c.series.forEach(function(s,j){var p=s.vals.map(function(v,i){return [30+i*(W-60)/Math.max(1,n-1),H-v/mx*(H-24)]});o+='<polyline fill="none" stroke="'+COL[j%6]+'" stroke-width="2.5" points="'+p.map(function(a){return a.join(',')}).join(' ')+'"/>';p.forEach(function(a,i){o+='<circle cx="'+a[0]+'" cy="'+a[1]+'" r="3.5" fill="'+COL[j%6]+'"/>'+(s.vals[i]?'<text x="'+a[0]+'" y="'+(a[1]-7)+'" font-size="10" text-anchor="middle" fill="#334">'+fmt(s.vals[i])+'</text>':'')})});
c.cats.forEach(function(k,i){o+='<text x="'+(30+i*(W-60)/Math.max(1,n-1))+'" y="'+(H+16)+'" font-size="10" text-anchor="middle" fill="#667">'+esc(k)+'</text>'});return o+'</svg>'}
function pie(c){var s=c.series[0],t=s.vals.reduce(function(a,b){return a+b},0)||1,a0=-Math.PI/2,o='<svg viewBox="0 0 440 200">';
s.vals.forEach(function(v,i){var a1=a0+v/t*2*Math.PI,x0=110+80*Math.cos(a0),y0=100+80*Math.sin(a0),x1=110+80*Math.cos(a1),y1=100+80*Math.sin(a1);
o+=v/t>.999?'<circle cx="110" cy="100" r="80" fill="'+COL[i%6]+'"/>':'<path d="M110 100L'+x0+' '+y0+'A80 80 0 '+(v/t>.5?1:0)+' 1 '+x1+' '+y1+'Z" fill="'+COL[i%6]+'"/>';a0=a1;
o+='<rect x="410" y="'+(30+i*26)+'" width="12" height="12" rx="3" fill="'+COL[i%6]+'"/><text x="404" y="'+(41+i*26)+'" font-size="12" text-anchor="end" fill="#334">'+esc(c.cats[i])+': '+(s.vals[i]<=1&&t<=1.01?Math.round(s.vals[i]*100)+'%':fmt(s.vals[i]))+'</text>'});return o+'</svg>'}
var D=window.DASH,R={bar:bars,stack:bars,hbar:hbars,line:line,pie:pie},H='';
D.forEach(function(c){H+='<div class="dc"><h3>'+esc(c.title)+'</h3>'+R[c.type](c)+((c.type=='stack'||c.type=='line'||c.series.length>1)&&c.type!='pie'?lg(c.series):'')+(c.note?'<div class="nt">'+esc(c.note)+'</div>':'')+'</div>'});
document.getElementById('d').innerHTML=H;
function g(id){return D.filter(function(c){return c.id==id})[0]}
var os=g('obs_status').series[0].vals,pm=g('perm_year').series[0].vals,tr=g('train').series[0].vals,oy=g('obs_year').series[0].vals;
document.getElementById('k').innerHTML=[[oy[oy.length-1],'ملاحظات 2026 حتى الآن'],[os[1],'ملاحظات مفتوحة'],[tr[tr.length-1],'ساعات تدريب 2026'],[pm[pm.length-1],'تصاريح عمل 2025']].map(function(k){return '<div class="kpi"><b>'+fmt(k[0])+'</b><span>'+k[1]+'</span></div>'}).join('');
/* v45 */
