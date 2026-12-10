/* airco.solar rate charts: renders <div class="cj" data-c='{...}'> into SVG. Palette checked for color-blind safety. */
(function(){
var C={super:"#29b2c6",off:"#1a6bc0",on:"#e4720f"},INK="#10292c",MUT="#4d6467",GRID="#e3ecec";
function hl(h){h%=24;return h==0?"12a":h==12?"12p":h<12?h+"a":(h-12)+"p"}
function hlong(h){h%=24;return h==0?"12 a.m.":h==12?"noon":h<12?h+" a.m.":(h-12)+" p.m."}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;")}
function bar(x,top,w,base,col,tip){return '<path d="M'+x.toFixed(1)+','+base+' V'+(top+4).toFixed(1)+' Q'+x.toFixed(1)+','+top.toFixed(1)+' '+(x+4).toFixed(1)+','+top.toFixed(1)+' H'+(x+w-4).toFixed(1)+' Q'+(x+w).toFixed(1)+','+top.toFixed(1)+' '+(x+w).toFixed(1)+','+(top+4).toFixed(1)+' V'+base+' Z" fill="'+col+'"><title>'+esc(tip)+'</title></path>'}
function svg(W,H,aria,inner){return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(aria)+'" class="chart" xmlns="http://www.w3.org/2000/svg">'+inner+'</svg>'}
function axisX(L,bw,y){var o="";for(var h=0;h<24;h+=6)o+='<text x="'+(L+h*bw+bw/2).toFixed(1)+'" y="'+y+'" text-anchor="middle" font-size="13" fill="'+MUT+'">'+hl(h)+'</text>';return o}
function tou(d){var W=560,H=300,L=44,R=8,T=36,B=44,pw=W-L-R,ph=H-T-B,bw=pw/24,ym=d.max,o="";
 function y(v){return T+ph-v/ym*ph}
 var st=ym>40?10:5;for(var v=0;v<=ym;v+=st){o+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v).toFixed(1)+'" y2="'+y(v).toFixed(1)+'" stroke="'+GRID+'"/><text x="'+(L-6)+'" y="'+(y(v)+4).toFixed(1)+'" text-anchor="end" font-size="13" fill="'+MUT+'">'+v+'¢</text>'}
 d.p.forEach(function(p){for(var h=p[0];h<p[1];h++)o+=bar(L+h*bw+1,y(p[4]),bw-3,T+ph,C[p[2]],hlong(h)+"–"+hlong(h+1)+": "+p[3]+", "+p[4]+"¢ per kWh")});
 d.p.forEach(function(p){o+='<text x="'+(L+(p[0]+p[1])/2*bw).toFixed(1)+'" y="'+(y(p[4])-8).toFixed(1)+'" text-anchor="middle" font-size="14" font-weight="700" fill="'+INK+'">'+p[4]+'¢</text>'});
 o+=axisX(L,bw,T+ph+16)+'<line x1="'+L+'" x2="'+(W-R)+'" y1="'+(T+ph)+'" y2="'+(T+ph)+'" stroke="'+MUT+'"/>';
 var seen=[],lx=L;d.p.forEach(function(p){if(seen.indexOf(p[3])>=0)return;seen.push(p[3]);o+='<rect x="'+lx+'" y="8" width="12" height="12" rx="3" fill="'+C[p[2]]+'"/><text x="'+(lx+17)+'" y="18.5" font-size="14" fill="'+INK+'">'+esc(p[3])+'</text>';lx+=26+p[3].length*7.6});
 o+='<text x="'+(W-R)+'" y="'+(H-6)+'" text-anchor="end" font-size="13" fill="'+MUT+'">Hour of day</text>';
 var rows=d.p.map(function(p){return '<tr><td>'+hlong(p[0])+' – '+hlong(p[1])+'</td><td>'+esc(p[3])+'</td><td>'+p[4]+'¢</td></tr>'}).join("");
 return svg(W,H,d.a,o)+'<details class="tbl"><summary>Show as a table</summary><table><tr><th>Hours</th><th>Period</th><th>Price per kWh</th></tr>'+rows+'</table></details>'}
function dem(d){var W=560,H=290,L=48,R=8,T=44,B=40,pw=W-L-R,ph=H-T-B,bw=pw/24,ym=8,o="",pk=d.pk;
 function y(v){return T+ph-v/ym*ph}
 var ph_=pk[0];pk.forEach(function(h){if(d.k[h]>d.k[ph_])ph_=h});
 for(var v=0;v<=ym;v+=2)o+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="'+GRID+'"/><text x="'+(L-6)+'" y="'+(y(v)+4)+'" text-anchor="end" font-size="13" fill="'+MUT+'">'+v+' kW</text>';
 var x0=L+pk[0]*bw,x1=L+(pk[pk.length-1]+1)*bw;
 o+='<rect x="'+x0.toFixed(1)+'" y="'+T+'" width="'+(x1-x0).toFixed(1)+'" height="'+ph+'" fill="#fff1e5"/><text x="'+((x0+x1)/2).toFixed(1)+'" y="'+(T-6)+'" text-anchor="middle" font-size="13" fill="'+MUT+'">On-peak window</text>';
 d.k.forEach(function(kw,h){o+=bar(L+h*bw+1,y(kw),bw-3,T+ph,h==ph_?C.on:C.off,hlong(h)+"–"+hlong(h+1)+": "+kw+" kW"+(h==ph_?" (highest on-peak hour, sets the demand charge)":""))});
 var ch=d.k[ph_]*d.r;
 o+='<text x="'+(L+ph_*bw-bw*0.3).toFixed(1)+'" y="'+(T+16)+'" text-anchor="end" font-size="14" font-weight="700" fill="'+INK+'">'+d.k[ph_]+' kW × $'+d.r+' = $'+Math.round(ch)+'/mo →</text>';
 o+=axisX(L,bw,T+ph+16)+'<line x1="'+L+'" x2="'+(W-R)+'" y1="'+(T+ph)+'" y2="'+(T+ph)+'" stroke="'+MUT+'"/>';
 return svg(W,H,d.a,o)}
function hbar(d){var W=560,H=30+46*d.i.length,L=d.L||190,R=60,pw=W-L-R,vm=0,o="";d.i.forEach(function(i){vm=Math.max(vm,i[1])});
 d.i.forEach(function(i,n){var yy=14+n*46,w=i[1]/vm*pw;o+='<text x="'+(L-10)+'" y="'+(yy+19)+'" text-anchor="end" font-size="14" fill="'+INK+'">'+esc(i[0])+'</text><rect x="'+L+'" y="'+yy+'" width="'+w.toFixed(1)+'" height="28" rx="4" fill="'+C.off+'"><title>'+esc(i[0])+': '+i[1]+d.u+'</title></rect><text x="'+(L+w+6).toFixed(1)+'" y="'+(yy+19)+'" font-size="14" font-weight="700" fill="'+INK+'">'+i[1]+d.u+'</text>'});
 return svg(W,H,d.a,o)}
function tier(d){var W=560,H=60+70*d.s.length,L=185,R=60,T=40,pw=W-L-R,tm=0,o="",cols=["#9cc7ef","#3d86d6","#164f8f"],lx=L;
 d.s.forEach(function(s){tm=Math.max(tm,s[1].reduce(function(a,b){return a+b},0))});
 ["Tier 1","Tier 2","Tier 3"].forEach(function(n,i){o+='<rect x="'+lx+'" y="8" width="12" height="12" rx="3" fill="'+cols[i]+'"/><text x="'+(lx+17)+'" y="18.5" font-size="14" fill="'+INK+'">'+n+'</text>';lx+=80});
 d.s.forEach(function(s,n){var yy=T+n*70,x=L,tot=0;o+='<text x="'+(L-10)+'" y="'+(yy+22)+'" text-anchor="end" font-size="14" fill="'+INK+'">'+esc(s[0])+'</text>';
  s[1].forEach(function(c,i){if(c<=0)return;var w=c/tm*pw;tot+=c;o+='<rect x="'+x.toFixed(1)+'" y="'+yy+'" width="'+Math.max(w-2,1).toFixed(1)+'" height="34" rx="4" fill="'+cols[i]+'"><title>Tier '+(i+1)+': $'+c.toFixed(2)+'</title></rect>';x+=w});
  o+='<text x="'+(x+6).toFixed(1)+'" y="'+(yy+22)+'" font-size="14" font-weight="700" fill="'+INK+'">$'+Math.round(tot)+'</text>'});
 return svg(W,H,d.a,o)}
var F={tou:tou,dem:dem,hbar:hbar,tier:tier};
document.querySelectorAll(".cj").forEach(function(el){try{var d=JSON.parse(el.getAttribute("data-c"));el.innerHTML=F[d.t](d)}catch(e){}});
})();
