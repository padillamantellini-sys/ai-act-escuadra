/* Estudio: progreso, repaso espaciado, ráfaga, simulacro, expedientes, biblioteca y menú */
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
const KEY='aiact-escuadra-v1',EURLEX='https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:02024R1689-20260727';
const DEF=()=>({unlocked:1,best:{},stars:{},weak:{},right:{},srs:{},cases:{},exam:0,dif:1,snd:1,stats:{a:0,c:0},v:16});
let save=load();
function load(){let o={};try{o=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
  const s=Object.assign(DEF(),o);
  /* v16: la 5-17 tenía mal la respuesta; se borra lo aprendido sobre ella */
  if(o.stats&&!o.v){delete s.right['5-17'];delete s.weak['5-17']}s.v=16;return s}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const today=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)};
const STEP=[0,1,3,7,16,35];
function record(li,qi,ok){const k=li+'-'+qi,r=save.srs[k]||{b:0,d:0};save.stats.a++;
  if(ok){save.stats.c++;if(save.weak[k]>0)save.weak[k]--;save.right[k]=(save.right[k]||0)+1;if(r.d<=today())r.b=Math.min(5,r.b+1)}
  else{save.weak[k]=(save.weak[k]||0)+1;r.b=0}
  r.d=today()+STEP[r.b];save.srs[k]=r;persist()}
const eachQ=f=>LV.forEach((l,li)=>l.qs.forEach((q,qi)=>f(li,qi,li+'-'+qi)));
function dueList(){const o=[];eachQ((li,qi,k)=>{const r=save.srs[k];if(r?r.d<=today():(save.right[k]||save.weak[k]))o.push([li,qi,(save.weak[k]||0)])});return shuffle(o).sort((a,b)=>b[2]-a[2])}
const isM=k=>(save.right[k]||0)>=2&&!(save.weak[k]>0);
const masteredIn=li=>LV[li].qs.filter((q,i)=>isM(li+'-'+i)).length;
const mastered=()=>LV.reduce((a,l,i)=>a+masteredIn(i),0),totalQ=()=>LV.reduce((a,l)=>a+l.qs.length,0);
function weakCards(){const m=new Map();eachQ((li,qi,k)=>{if(save.weak[k]>0){const c=li+'-'+LV[li].qs[qi].c;m.set(c,(m.get(c)||0)+save.weak[k])}});return [...m].sort((a,b)=>b[1]-a[1]).map(e=>e[0])}

/* ---------- ventana ---------- */
let onKey=null,cdTimer=0;
function modal(h){$('#modalBox').innerHTML=h;$('#modal').classList.remove('hidden');$('#modalBox').scrollTop=0;onKey=null}
function closeModal(){$('#modal').classList.add('hidden');$('#modalBox').innerHTML='';clearInterval(cdTimer);clearInterval(exTimer);onKey=null}
const btns=(...b)=>`<div class="row">${b.map(([id,t,c])=>`<button class="btn ${c||''}" id="${id}">${t}</button>`).join('')}</div>`;
const starsH=(n,c)=>`<div class="${c}">${[1,2,3].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</div>`.replace('class="stars"','class="stars st"');
/* pinta una pregunta y llama a done(ok) cuando se pulsa Continuar. fb=false: sin corrección */
function askUI({tag,q,answers,expl,extraBad,extraOk,next,fb=true},done){
  const opts=shuffle(answers.map((t,i)=>({t,ok:i===0})));
  modal(`<div class="tag">${tag}</div><h2>${esc(q)}</h2><div class="opts">${opts.map((o,i)=>`<button class="opt"><em>${i+1}</em><span>${esc(o.t)}</span></button>`).join('')}</div><div id="fb"></div>`);
  let r=null;const go=()=>done(r);
  const ans=i=>{if(r!==null||!opts[i])return;r=opts[i].ok;if(!fb)return go();
    $$('#modalBox .opt').forEach((b,j)=>{b.disabled=true;if(opts[j].ok)b.classList.add('ok');else if(j===i)b.classList.add('no')});
    r?sfx.ok():sfx.bad();
    $('#fb').innerHTML=`<div class="fb ${r?'good':'badf'}"><b>${r?'Correcto.':'No es esa.'}</b> ${r?(extraOk||''):(extraBad||'')}<p>${esc(expl)}</p></div>`+btns(['go',next||'Continuar']);
    $('#go').onclick=go;$('#go').focus({preventScroll:true});$('#go').scrollIntoView({block:'nearest'})};
  $$('#modalBox .opt').forEach((b,i)=>b.onclick=()=>ans(i));
  onKey=e=>{const n=+e.key;if(n>=1&&n<=4){ans(n-1);e.preventDefault()}}}
const refQ=(li,q)=>`Repasa la ficha «${esc(LV[li].cards[q.c].t)}».`;

/* ---------- series: ráfaga, repaso, simulacro ---------- */
function series(list,title){
  let n=0,ok=0;const miss=new Set();
  const step=()=>{if(n>=list.length){modal(`<h2>${title}: terminado</h2><p class="big">${ok} de ${list.length}</p><p>${miss.size?'Lo que has fallado volverá mañana. Repasa ahora sus fichas.':'Sin fallos. Estas preguntas tardarán más en volver.'}</p>`+btns(...(miss.size?[['rv','Repasar fichas']]:[]),['mn','Volver al menú','g']));
      if(miss.size)$('#rv').onclick=()=>showCards([...miss],'Para repasar');$('#mn').onclick=home;return}
    const [li,qi]=list[n],q=LV[li].qs[qi];
    askUI({tag:`${title} · ${n+1} de ${list.length} · ${esc(LV[li].n)}`,q:q.q,answers:q.a,expl:q.e,extraBad:refQ(li,q)},r=>{record(li,qi,r);if(r)ok++;else miss.add(li+'-'+q.c);n++;step()})};
  step()}
function blitz(){const p=[];eachQ((li,qi,k)=>{if(li<save.unlocked)p.push([li,qi,Math.random()*(1+2*(save.weak[k]||0)+(isM(k)?0:1.5))])});series(p.sort((a,b)=>b[2]-a[2]).slice(0,10),'Ráfaga')}
function review(){const d=dueList();if(!d.length){modal('<h2>Nada pendiente hoy</h2><p>Aquí vuelve cada pregunta justo cuando toca: al día siguiente si la fallas y cada vez más tarde si la aciertas.</p>'+btns(['mn','Cerrar']));$('#mn').onclick=home;return}series(d.slice(0,15),'Repaso de hoy')}
let exTimer=0;
function exam(){
  modal('<h2>Simulacro de examen</h2><p>20 preguntas de todos los temas en 15 minutos, sin ver si aciertas hasta el final.</p>'+btns(['go','Empezar','r'],['mn','Cancelar','g']));$('#mn').onclick=home;
  $('#go').onclick=()=>{
    const per=LV.map((l,li)=>shuffle(l.qs.map((q,qi)=>[li,qi])));const list=[];for(let r=0;list.length<20;r++)for(const p of shuffle(per))if(p[r]&&list.length<20)list.push(p[r]);
    const end=Date.now()+9e5,res=[];let fin=false;
    const finish=()=>{if(fin)return;fin=true;clearInterval(exTimer);const ok=res.filter(x=>x[2]).length;save.exam=Math.max(save.exam,ok);res.forEach(([l,q,r])=>record(l,q,r));persist();
      const by=LV.map((l,i)=>[l.n,res.filter(x=>x[0]===i)]).filter(x=>x[1].length),bad=res.filter(x=>!x[2]);
      modal(`<h2>Resultado del simulacro</h2><p class="big">${ok} de 20</p><p class="mut">Mejor marca: ${save.exam} de 20.${res.length<20?' Se acabó el tiempo.':''}</p><div class="res">${by.map(([n,x])=>{const c=x.filter(y=>y[2]).length;return `<div><span>${esc(n)}</span><u><i style="width:${100*c/x.length}%"></i></u><span>${c}/${x.length}</span></div>`}).join('')}</div>${bad.length?'<h3>Tus fallos</h3>'+bad.map(([l,i])=>{const q=LV[l].qs[i];return `<details><summary>${esc(q.q)}</summary><p><b>${esc(q.a[0])}</b></p><p>${esc(q.e)}</p></details>`}).join(''):''}`+btns(['mn','Volver al menú']));$('#mn').onclick=home};
    const step=()=>{if(fin)return;if(res.length>=20)return finish();const [li,qi]=list[res.length],q=LV[li].qs[qi];
      askUI({tag:`Simulacro · ${res.length+1} de 20 · <span id="clk"></span>`,q:q.q,answers:q.a,fb:false},r=>{res.push([li,qi,r]);step()});tick()};
    const tick=()=>{const s=Math.max(0,Math.round((end-Date.now())/1e3)),c=$('#clk');if(c)c.textContent=`quedan ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;if(!s)finish()};
    clearInterval(exTimer);exTimer=setInterval(tick,1e3);step()}}

/* ---------- expedientes ---------- */
function cases(){
  modal(`<h2>Expedientes</h2><p>Seis pymes, seis usos de IA. Analiza cada caso paso a paso y compara tu decisión con la ficha.</p><div class="opts">${EXP.map((e,i)=>`<button class="opt" data-i="${i}"><em>${i+1}</em><span><b>${esc(e.n)}</b><br><span class="mut">${esc(e.d)}${save.cases[i]!==undefined?` Tu mejor resultado: ${save.cases[i]} de ${e.s.length}.`:''}</span></span></button>`).join('')}</div>`+btns(['mn','Cerrar','g']));
  $$('#modalBox .opt').forEach(b=>b.onclick=()=>runCase(+b.dataset.i));$('#mn').onclick=home}
function runCase(i){const e=EXP[i];let n=0,ok=0;
  const step=()=>{if(n>=e.s.length){save.cases[i]=Math.max(save.cases[i]||0,ok);persist();
      modal(`<div class="tag">Has acertado ${ok} de ${e.s.length} pasos</div><h2>Análisis de impacto de implantación</h2><div class="ficha"><b>${esc(e.n)}</b><p class="d">${esc(e.f.r)}</p><p>Confianza: ${e.f.c.toLowerCase()}.</p><h3>Condiciones y medidas</h3><ul>${e.f.k.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h3>Información que falta</h3><p>${esc(e.f.m)}</p><h3>Evaluaciones formales</h3><p>${esc(e.f.o)}</p><p class="mut">Preliminar, pendiente de revisión profesional. No es una EIPD, una FRIA ni asesoramiento jurídico.</p></div>`+btns(['nx','Otros expedientes'],['mn','Volver al menú','g']));
      $('#nx').onclick=cases;$('#mn').onclick=home;return}
    const s=e.s[n];askUI({tag:`${esc(e.n)} · ${esc(s.p)} (${n+1} de ${e.s.length})`,q:(n?'':e.d+' ')+s.q,answers:s.a,expl:s.e},r=>{if(r)ok++;n++;step()})};
  step()}

/* ---------- fichas ---------- */
function cardHTML(k,open){const [l,c]=k.split('-').map(Number),cd=LV[l].cards[c];return `<details ${open?'open':''}><summary>${esc(cd.t)} <small>· Nivel ${l+1}</small></summary><ul>${cd.p.map(p=>`<li>${esc(p)}</li>`).join('')}</ul></details>`}
function library(back){modal('<h2>Biblioteca de fichas</h2><p class="mut">Contrastada el 29 dic 2026 con el <a href="'+EURLEX+'" target="_blank" rel="noopener">texto consolidado en EUR-Lex</a>.</p>'+LV.map((l,i)=>`<h3>${i+1}. ${esc(l.n)}</h3>`+l.cards.map((c,j)=>cardHTML(i+'-'+j)).join('')).join('')+btns(['mn','Cerrar']));$('#mn').onclick=back||home}
function showCards(ks,t){modal(`<h2>${t}</h2>${ks.length?ks.map((k,i)=>cardHTML(k,i<2)).join(''):'<p>Todavía no has fallado nada.</p>'}`+btns(['mn','Cerrar']));$('#mn').onclick=home}

/* ---------- menú ---------- */
const DIF=[['Recluta',.78,.8],['Normal',1,1],['Veterano',1.22,1.2]];
function home(){closeModal();stopGame();$('#game').classList.add('hidden');$('#menu').classList.remove('hidden');
  const pct=save.stats.a?Math.round(100*save.stats.c/save.stats.a):0,due=dueList().length,cs=Object.keys(save.cases).length;
  $('#menu').innerHTML=`<div class="hero"><div class="tx"><h1>AI Act:<br>Escuadra</h1><p>Defiende la barricada, recoge pergaminos y domina el Reglamento europeo de IA.</p></div><div class="sq">${'<img src="img/sol.webp" alt="">'.repeat(5)}</div><div class="ba"></div></div>
  <div class="wrap"><div class="stats"><span><b>${mastered()} de ${totalQ()}</b>preguntas dominadas</span><span><b>${pct} %</b>de aciertos</span><span><b>${save.stats.a}</b>respuestas</span></div>
  <div class="modes"><button class="mode" id="m1"><b>Repaso de hoy</b><span>${due?due+(due===1?' pregunta pendiente':' preguntas pendientes'):'Nada pendiente'}</span></button><button class="mode" id="m2"><b>Expedientes</b><span>${cs} de ${EXP.length} casos de pymes resueltos</span></button><button class="mode" id="m3"><b>Simulacro</b><span>${save.exam?'Mejor marca: '+save.exam+' de 20':'20 preguntas, 15 minutos'}</span></button><button class="mode" id="m4"><b>Ráfaga de 10</b><span>Preguntas mezcladas</span></button><button class="mode" id="m5"><b>Biblioteca</b><span>Todas las fichas</span></button><button class="mode" id="m6"><b>Puntos débiles</b><span>Fichas de lo que fallas</span></button></div>
  <h2 class="t">Campaña</h2><div class="grid">${LV.map((l,i)=>`<button class="lvl" data-l="${i}" ${i>=save.unlocked?'disabled':''} style="background-image:url(img/th${i}.jpg)"><span class="num">${i+1}</span>${starsH(save.stars[i]||0,'st').replace('<div','<span').replace('</div>','</span>')}<div><b>${esc(l.n)}</b><small>${i>=save.unlocked?'Supera el nivel anterior':masteredIn(i)+' de '+l.qs.length+' dominadas'}</small><p class="bar" style="margin-bottom:0"><i style="width:${100*masteredIn(i)/l.qs.length}%"></i></p></div></button>`).join('')}</div>
  <div class="opt-row"><span>Dificultad del combate</span><span class="seg">${DIF.map((d,i)=>`<button data-d="${i}" class="${save.dif===i?'on':''}" aria-pressed="${save.dif===i}">${d[0]}</button>`).join('')}</span><button class="lk" id="snd">Sonido: ${save.snd?'sí':'no'}</button><button class="lk" id="all">Desbloquear todos los niveles</button><button class="lk" id="rst">Reiniciar progreso</button></div>
  <footer>Contenido orientativo, contrastado el 29 dic 2026 con el <a href="${EURLEX}" target="_blank" rel="noopener">texto consolidado del Reglamento (UE) 2024/1689</a>. Es una herramienta de estudio, no asesoramiento jurídico.</footer></div>`;
  [review,cases,exam,blitz,()=>library(),()=>showCards(weakCards(),'Tus puntos débiles')].forEach((f,i)=>$('#m'+(i+1)).onclick=f);
  $$('.lvl').forEach(b=>b.onclick=()=>startLevel(+b.dataset.l));
  $$('.seg button').forEach(b=>b.onclick=()=>{save.dif=+b.dataset.d;persist();$$('.seg button').forEach(x=>{const on=x===b;x.className=on?'on':'';x.setAttribute('aria-pressed',on)})});
  $('#snd').onclick=e=>{save.snd=save.snd?0:1;persist();e.target.textContent='Sonido: '+(save.snd?'sí':'no');sfx.ok()};
  $('#all').onclick=()=>{save.unlocked=LV.length;persist();home()};
  $('#rst').onclick=()=>{modal('<h2>¿Reiniciar el progreso?</h2><p>Se borran niveles, récords, repasos y puntos débiles guardados en este navegador.</p>'+btns(['y','Sí, reiniciar','r'],['mn','Cancelar','g']));$('#y').onclick=()=>{save=DEF();persist();home()};$('#mn').onclick=home}}
