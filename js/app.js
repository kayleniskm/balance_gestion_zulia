/* Dashboard de proyectos comunales del Zulia. Lógica: filtros, gráficos, mapa (Leaflet) y tabla. Los datos están en js/data.js */
const DIR=window.DIRECTORIO||{};
const D=window.DASH_DATA,L=D.L,R=D.rows,E=D.E,G=L.grp,PS=20;
const IX={mun:0,parr:1,com:11,tipo:3,cons:4,transf:5,cat:6,grp:7};
const F={mun:-1,parr:-1,com:-1,cons:-1,transf:-1,cat:-1,grp:-1,tipo:-1};let q='',page=0,PROD=false;
R.forEach(r=>r.push((L.comuna[r[2]]+' '+r[9]+' '+L.parr[r[1]]).toLowerCase()));
const $=id=>document.getElementById(id);
const e=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pass=(r,skip)=>Object.keys(F).every(k=>k===skip||F[k]<0||r[IX[k]]===F[k])&&(!q||r[12].includes(q))&&(!PROD||E[r[11]][8]);
const filt=skip=>R.filter(r=>pass(r,skip));
const pct=(a,b)=>b?Math.round(a*100/b):0;
const fmt=n=>n.toLocaleString('es-VE');
const sel=(k,lab,arr)=>`<label>${lab}<select data-s="${k}"><option value="-1">Todos</option>${arr.map((v,i)=>`<option value="${i}">${e(v)}</option>`).join('')}</select></label>`;
$('bar').innerHTML=sel('mun','Municipio',L.mun)+'<label>Parroquia<select data-s="parr"></select></label><label>Comuna o circuito<select data-s="com"></select></label>'+sel('cons','Consulta',L.cons)+sel('cat','Categoría',L.cat)+sel('transf','Transformación',L.transf)+sel('grp','Avance',G)+sel('tipo','Tipo',L.tipo)+
'<label class="chk"><input type="checkbox" id="prodchk"> Solo agroproductivas</label><label>Buscar<input id="q" type="search" placeholder="Comuna, parroquia o proyecto"></label><button class="clr" id="clr">Limpiar filtros</button>';
function bars(el,key,sort){
 const base=filt(key),n=L[key].length,C=Array.from({length:n},()=>Array(7).fill(0));
 base.forEach(r=>C[r[IX[key]]][r[7]]++);
 const T=i=>C[i].reduce((a,b)=>a+b,0);
 let o=[...Array(n).keys()].filter(i=>T(i)>0||F[key]===i);
 if(sort)o.sort((a,b)=>T(b)-T(a));
 const mx=Math.max(...o.map(T),1);
 $(el).innerHTML=o.map(i=>`<div class="br${F[key]===i?' on':''}${F[key]>=0&&F[key]!==i?' dim':''}"><button class="bl" data-k="${key}" data-i="${i}" title="${e(L[key][i])}">${e(L[key][i])}</button><div class="bt"><div class="bs" style="width:${T(i)/mx*100}%">${C[i].map((v,g)=>v?`<i style="flex:${v};background:var(--g${g})" title="${e(G[g])}: ${v}"></i>`:'').join('')}</div></div><span class="bn">${T(i)}</span></div>`).join('')||'<p class="empty">Sin datos con estos filtros.</p>';
}
function render(){
 const A=filt(null),n=A.length,cnt=Array(7).fill(0);A.forEach(r=>cnt[r[7]]++);
 const com=nCom(A);
 $('kp').innerHTML=[[fmt(n),'proyectos'],[pct(cnt[0]+cnt[1],n)+'%','culminados ('+fmt(cnt[0]+cnt[1])+')'],[fmt(com),'comunas y circuitos'],[fmt(new Set(A.filter(r=>E[r[11]][8]).map(r=>r[11])).size),'agroproductivas'],[fmt(cnt[2]+cnt[3]),'con avance parcial o en ejecución'],[fmt(cnt[5]),'no iniciados sin recursos']].map(x=>`<div><span class="num">${x[0]}</span><span>${x[1]}</span></div>`).join('');
 const gb=filt('grp'),gc=Array(7).fill(0);gb.forEach(r=>gc[r[7]]++);
 $('hero').innerHTML=A.length?cnt.map((v,g)=>v?`<i style="flex:${v};background:var(--g${g})" title="${e(G[g])}: ${v}"></i>`:'').join(''):'';
 $('lg').innerHTML=G.map((g,i)=>`<button data-k="grp" data-i="${i}" class="${F.grp===i?'on':''}"><b style="background:var(--g${i})"></b>${e(g)} <em>${fmt(gc[i])}</em></button>`).join('');
 bars('bCons','cons',false);bars('bCat','cat',true);bars('bMun','mun',true);bars('bTr','transf',true);prodBars();
 const pages=Math.max(1,Math.ceil(n/PS));if(page>=pages)page=pages-1;
 $('tcount').textContent=n?`Mostrando ${page*PS+1} a ${Math.min(n,(page+1)*PS)} de ${fmt(n)} proyectos.`:'';
 $('tbl').innerHTML=n?`<table><thead><tr><th>Municipio</th><th>Parroquia</th><th>Comuna o circuito</th><th>Consulta</th><th>Categoría</th><th>Proyecto</th><th>Avance</th><th>Observación</th></tr></thead><tbody>${A.slice(page*PS,(page+1)*PS).map(r=>`<tr><td>${e(L.mun[r[0]])}</td><td>${e(L.parr[r[1]])}</td><td>${e(L.comuna[r[2]])}${E[r[11]][8]?' <span class="tag" title="'+e(E[r[11]][8])+'">Agroproductiva</span>':''}</td><td>${e(L.cons[r[4]])}</td><td>${e(L.cat[r[6]])}</td><td class="pj">${e(r[9])}</td><td><span class="pill"><b style="background:var(--g${r[7]})"></b>${e(L.det[r[8]])}</span></td><td class="ob">${e(r[10])}</td></tr>`).join('')}</tbody></table>`:'<p class="empty">No hay proyectos con estos filtros. Quita alguno para ver resultados.</p>';
 $('pg').innerHTML=n>PS?`<button id="pp" ${page?'':'disabled'}>Anterior</button><span>Página ${page+1} de ${pages}</span><button id="pn" ${page<pages-1?'':'disabled'}>Siguiente</button>`:'';
 fillDyn();document.querySelectorAll('select[data-s]').forEach(s=>s.value=F[s.dataset.s]);mapRender(A);
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-k]');
 if(b){const k=b.dataset.k,i=+b.dataset.i;setF(k,F[k]===i?-1:i);page=0;render();return}
 if(ev.target.id==='pp'){page--;render();$('tbl').scrollIntoView({block:'start'})}
 if(ev.target.id==='pn'){page++;render();$('tbl').scrollIntoView({block:'start'})}
 if(ev.target.id==='clr'){Object.keys(F).forEach(k=>F[k]=-1);q='';$('q').value='';PROD=false;$('prodchk').checked=false;page=0;render()}
});
document.addEventListener('change',ev=>{const s=ev.target.closest('select[data-s]');if(s){setF(s.dataset.s,+s.value);page=0;render()}});
$('prodchk').addEventListener('change',ev=>{PROD=ev.target.checked;page=0;gsig='';render()});
$('q').addEventListener('input',ev=>{q=ev.target.value.trim().toLowerCase();page=0;render()});
$('note').textContent=`No se cuentan ${fmt(D.sinproy)} registros sin proyecto (marcados N/P, sin descripción o no participó). “Sin estatus reportado” son proyectos cuyo estatus está vacío en el Excel.`;

function setF(k,v){F[k]=v;
 if(k==='mun'){F.parr=-1;F.com=-1}
 if(k==='parr'){F.com=-1;if(v>=0)F.mun=L.pmun[v]}
 if(k==='com'&&v>=0){F.mun=E[v][1];F.parr=E[v][2]}}
let dsig='';
function fillDyn(){
 const pl=[...L.parr.keys()].filter(i=>F.mun<0||L.pmun[i]===F.mun).sort((a,b)=>L.parr[a].localeCompare(L.parr[b],'es'));
 const cl=E.map((_,i)=>i).filter(i=>(F.parr<0||E[i][2]===F.parr)&&(F.mun<0||E[i][1]===F.mun)&&(!PROD||E[i][8])).sort((a,b)=>E[a][0].localeCompare(E[b][0],'es'));
 const sg=F.mun+'|'+F.parr+'|'+PROD;if(sg===dsig)return;dsig=sg;
 const o=(l,f)=>'<option value="-1">Todas</option>'+l.map(i=>`<option value="${i}">${e(f(i))}</option>`).join('');
 document.querySelector('[data-s=parr]').innerHTML=o(pl,i=>L.parr[i]+(F.mun<0?' ('+L.mun[L.pmun[i]]+')':''));
 document.querySelector('[data-s=com]').innerHTML=o(cl,i=>E[i][0]);
}
const LF=window.L,local=location.protocol==='file:';let lmap=null,lm=[],gsig='';
const gcol=g=>getComputedStyle(document.documentElement).getPropertyValue('--g'+g).trim();
function initMap(){
 if(!LF||!LF.map){$('map').innerHTML='<p class="empty" style="padding:24px">No se pudo cargar la biblioteca del mapa (Leaflet). Revisa tu conexión.</p>';return}
 lmap=LF.map('map').setView([10.4,-71.6],8);
 LF.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,referrerPolicy:'origin',attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(lmap);
 E.forEach((x,i)=>{if(x[4]==null)return;const hl=x[8]?LF.circleMarker([x[4],x[5]],{radius:10,weight:3,fill:false,interactive:false}).addTo(lmap):null;const m=LF.circleMarker([x[4],x[5]],{radius:4,weight:1,color:'#fff',fillOpacity:.9});m._i=i;m._h=hl;m.bindTooltip(x[0]+(x[8]?' (agroproductiva)':''));
  m.on('click',()=>{setF('com',F.com===i?-1:i);page=0;render()});m.addTo(lmap);lm.push(m)});
}
function mapRender(A){
 const by=new Map();A.forEach(r=>{let a=by.get(r[11]);if(!a)by.set(r[11],a=Array(7).fill(0));a[r[7]]++});
 if(lmap){
  const inScope=i=>(F.com<0||i===F.com)&&(F.parr<0||E[i][2]===F.parr)&&(F.mun<0||E[i][1]===F.mun)&&(!PROD||E[i][8]);
  const ink=getComputedStyle(document.documentElement).getPropertyValue('--ink').trim(),pcol=getComputedStyle(document.documentElement).getPropertyValue('--prod').trim();
  lm.forEach(m=>{const i=m._i,a=by.get(i),n=a?a.reduce((x,y)=>x+y,0):0,sc=inScope(i);
   m.setStyle({fillColor:n?gcol(a.indexOf(Math.max(...a))):gcol(6),fillOpacity:sc?(n?.9:.5):.2,opacity:sc?1:.3,color:i===F.com?ink:'#fff',weight:i===F.com?3:1});
   const rr=n?Math.min(14,4+Math.sqrt(n)*1.2):3;m.setRadius(rr);if(m._h){m._h.setRadius(rr+5);m._h.setStyle({color:pcol,opacity:sc?1:.3})}m.setTooltipContent(`${E[i][0]}${E[i][8]?' (agroproductiva)':''}: ${n} proyectos`);if(n&&sc)m.bringToFront()});
  const sig=F.mun+'|'+F.parr+'|'+F.com;
  if(sig!==gsig){gsig=sig;const ids=lm.filter(m=>inScope(m._i));
   if(ids.length===1)lmap.setView(ids[0].getLatLng(),15);
   else if(ids.length>1)lmap.fitBounds(LF.latLngBounds(ids.map(m=>m.getLatLng())),{padding:[40,40]})}
 }
 const sin=E.filter((x,i)=>x[4]==null&&by.has(i)).length;
 $('mnote').textContent=(local?'Abriste el archivo desde tu computadora: OpenStreetMap bloquea el fondo del mapa en ese modo. Sírvelo con «python3 -m http.server» o súbelo a GitHub Pages para verlo. ':'')+(sin?`${sin} comunas con proyectos no tienen coordenadas en el Excel de ubicaciones y no aparecen como punto; sus proyectos sí cuentan en las estadísticas.`:'');
 ficha(A,by);
}
function prodBars(){
 const pr=E.filter(x=>x[8]&&(F.mun<0||x[1]===F.mun)&&(F.parr<0||x[2]===F.parr)),T=L.ptags,c=T.map(()=>0);
 pr.forEach(x=>x[9].forEach(t=>c[t]++));
 const o=c.map((n,i)=>[i,n]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]),mx=Math.max(...o.map(x=>x[1]),1);
 $('bProd').innerHTML=o.length?`<p class="sub">${pr.length} comunas agroproductivas en la selección.</p>`+o.map(([i,n])=>`<div class="br"><span class="bl">${e(T[i])}</span><div class="bt"><div class="bs" style="width:${n/mx*100}%"><i style="flex:1;background:var(--prod)"></i></div></div><span class="bn">${n}</span></div>`).join(''):'<p class="empty">No hay comunas agroproductivas en esta selección.</p>';
}
function nCom(A){const anyF=['cons','cat','transf','grp','tipo'].some(k=>F[k]>=0)||q;return anyF?new Set(A.map(r=>r[11])).size:E.filter((x,i)=>(F.mun<0||x[1]===F.mun)&&(F.parr<0||x[2]===F.parr)&&(F.com<0||i===F.com)&&(!PROD||x[8])).length}
function comunaList(c){
 const en=E[c],pt=en[10]||[],by=Array.from({length:8},()=>[]);
 R.forEach(r=>{if(r[11]===c)by[r[4]].push(r)});
 let h='<h4>Participación y proyectos por consulta</h4><div class="cl">';
 L.cons.forEach((nm,k)=>{const p=pt[k],rs=by[k],part=p?`<b>${fmt(p)}</b> participantes`:'<b class="np">No participó</b>';
  const body=rs.length?rs.map(r=>`<div class="pj2"><i style="background:var(--g${r[7]})"></i><span>${e(r[9])}<small>${e(L.det[r[8]])} · ${e(L.cat[r[6]])}</small></span></div>`).join(''):`<div class="pj2 none">${p?'Participó, sin proyecto registrado':'No participó: no corresponde proyecto'}</div>`;
  const warn=rs.length&&!p?'<div class="rv">Revisar: tiene proyecto pero no registra participación</div>':'';
  h+=`<div class="ci"><div class="ch"><span>${e(nm)}</span><span>${part}</span></div>${body}${warn}</div>`});
 h+='</div><h4>Contacto de la Sala de Gobierno Popular</h4>';
 const ct=DIR[en[7]];
 if(ct&&(ct[0]||ct[1]||ct[2])){const tel=ct[1]?ct[1].split(' / ').map(t=>{const d=t.replace(/\D/g,'').replace(/^0/,'');return d.length>=10?`<a href="tel:+58${d}">${e(t)}</a>`:e(t)}).join(' · '):'Sin teléfono registrado';
  h+=`<div class="ct"><div><span>Responsable</span>${e(ct[0]||'Sin nombre registrado')}</div><div><span>Teléfono</span>${tel}</div><div><span>Dirección</span>${e(ct[2]||'Sin dirección registrada')}</div></div>`}
 else h+='<p class="sub">Sin datos de contacto en el directorio.</p>';
 return h}
function topList(m,lab,n,col){const a=[...m].sort((x,y)=>y[1]-x[1]);return a.slice(0,n).map(([i,c])=>`<span>${col?`<b style="background:var(--g${i})"></b>`:''}${e(lab(i))}</span><span>${fmt(c)}</span>`).join('')}
function ficha(A,by){
 const cn=(ix)=>{const m=new Map();A.forEach(r=>m.set(r[ix],(m.get(r[ix])||0)+1));return m};
 let ti,pa;
 if(F.com>=0){const x=E[F.com];ti=x[0];pa=`${L.mun[x[1]]} › ${L.parr[x[2]]} · ${L.tipo[x[3]]}`}
 else if(F.parr>=0){ti='Parroquia '+L.parr[F.parr];pa='Municipio '+L.mun[L.pmun[F.parr]]}
 else if(F.mun>=0){ti='Municipio '+L.mun[F.mun];pa='Estado Zulia'}else{ti='Estado Zulia';pa='Todos los municipios'}
 const cE=nCom(A),cC=cn(4).size;
 let ex='';
 if(F.com>=0){const x=E[F.com];ex=x[4]==null?'<p class="sub">Esta comuna no tiene coordenadas en el Excel de ubicaciones.</p>':`<p class="sub">Código SITUR ${e(x[6])}. Coordenadas ${x[4]}, ${x[5]}. <a href="https://www.openstreetmap.org/?mlat=${x[4]}&mlon=${x[5]}#map=15/${x[4]}/${x[5]}" target="_blank" rel="noopener">Ver en OpenStreetMap</a></p>`}
 const sc=E.map((x,i)=>i).filter(i=>(F.mun<0||E[i][1]===F.mun)&&(F.parr<0||E[i][2]===F.parr)&&(F.com<0||i===F.com)),pr=sc.filter(i=>E[i][8]);
 let wr='';
 if(F.com>=0){const cc=new Map();R.forEach(r=>{if(r[11]===F.com)cc.set(r[4],(cc.get(r[4])||0)+1)});const rp=[...cc].filter(x=>x[1]>1);if(rp.length)wr=`<p class="warn">Revisar en el Excel original: esta comuna tiene más de un proyecto en ${rp.map(([i,n])=>e(L.cons[i])+' ('+n+')').join(', ')}.</p>`}
 let pl='';
 if(F.com>=0){pl=E[F.com][8]?`<h4>Vocación productiva</h4><p class="prodtx">${e(E[F.com][8])}</p>`:''}
 else if(F.mun>=0){pl=`<h4>Comunas agroproductivas de este ${F.parr>=0?'territorio':'municipio'} (${pr.length})</h4>`+(pr.length?'<div class="ml scr2">'+pr.sort((a,b)=>E[a][0].localeCompare(E[b][0],'es')).map(i=>`<span><button class="bl" data-k="com" data-i="${i}">${e(E[i][0])}</button><small>${e(L.parr[E[i][2]])}: ${e(E[i][8])}</small></span><span>${E[i][4]==null?'sin punto':''}</span>`).join('')+'</div>':'<p class="sub">No hay comunas agroproductivas en el Excel para esta selección.</p>')}
 else{const m=new Map();pr.forEach(i=>m.set(E[i][1],(m.get(E[i][1])||0)+1));pl='<h4>Municipios con más comunas agroproductivas</h4><div class="ml">'+[...m].sort((a,b)=>b[1]-a[1]).slice(0,8).map(([i,c])=>`<span><button class="bl" data-k="mun" data-i="${i}">${e(L.mun[i])}</button></span><span>${c}</span>`).join('')+'</div>'}
 let lst;
 if(F.com>=0){lst=comunaList(F.com)}
 else{lst='<h4>Comunas con más proyectos</h4><div class="ml">'+[...cn(11)].sort((x,y)=>y[1]-x[1]).slice(0,8).map(([i,c])=>`<span><button class="bl" data-k="com" data-i="${i}">${e(E[i][0])}</button></span><span>${fmt(c)}</span>`).join('')+'</div>'}
 $('fh').innerHTML=`<h3>${e(ti)}</h3><div class="path">${e(pa)}</div>${ex}${wr}<div class="mk"><div><span class="num">${fmt(A.length)}</span><span>proyectos</span></div><div><span class="num">${fmt(cE)}</span><span>comunas y circuitos</span></div><div><span class="num">${cC}</span><span>consultas</span></div><div><span class="num" style="color:var(--prod)">${pr.length}</span><span>agroproductivas</span></div></div>${pl}${lst}`;
}
$('za').onclick=()=>{gsig='';Object.keys(F).forEach(k=>F[k]=-1);q='';$('q').value='';PROD=false;$('prodchk').checked=false;page=0;render();if(lmap)lmap.setView([10.4,-71.6],8)};
$('mlg').innerHTML='<b>Estado de avance (color)</b>'+G.map((g,i)=>`<span><i style="background:var(--g${i})"></i>${e(g)}</span>`).join("")+'<span><i class="ring"></i>Comuna agroproductiva (anillo)</span>';
initMap();
render();
