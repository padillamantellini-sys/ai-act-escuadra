/* ---------- estado y medidas ---------- */
const W=640,MAXL=8;let H=480,BARR=392,SY=440,DPR=2,SC=1;
let G=null,raf=0,last=0;const keys={left:false,right:false};
const cv=$('#cv'),cx=cv.getContext('2d');
const calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
function fit(){const vw=innerWidth||640,vh=innerHeight||480,oh=H;$('#gl').classList.toggle('hidden',!R3.on);$('.stage').classList.toggle('t3',R3.on);
  if(R3.on){H=1000;BARR=788;SY=836;SC=vw/W;DPR=Math.min(2,window.devicePixelRatio||1);cv.style.width=vw+'px';cv.style.height=vh+'px';cv.width=Math.round(vw*DPR);cv.height=Math.round(vh*DPR);R3.fit();if(G&&oh!==H){for(const e of G.enemies)e.y*=H/oh;for(const s of G.scrolls)s.y*=H/oh}return}
  H=Math.round(clamp(W*vh/vw,430,1420));SC=Math.min(vw/W,vh/H);cv.style.width=W*SC+'px';cv.style.height=H*SC+'px';
  DPR=clamp((window.devicePixelRatio||1)*SC,1,2);cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);cx.setTransform(DPR,0,0,DPR,0,0);
  BARR=H-(H>720?212:92);SY=BARR+48;
  if(G){for(const e of G.enemies)e.y*=H/oh;for(const s of G.scrolls)s.y*=H/oh;prepare()}}
/* profundidad: lo lejano se ve más pequeño y avanza más despacio */
const DMIN=()=>H>700?.62:.78,depth=y=>R3.on?.836:DMIN()+(1.1-DMIN())*clamp(y/BARR,-.05,1.05),VS=()=>BARR/392;
const WP=[null,{n:'Pistola',rate:.5,dmg:2},{n:'Fusil',rate:.4,dmg:3},{n:'Fusil de asalto',rate:.28,dmg:3},{n:'Ametralladora',rate:.17,dmg:3},{n:'Lanzagranadas',rate:.6,dmg:5,exp:true}];
const ET={inf:{hp:3,sp:38,r:15,sh:62,pts:10},run:{hp:1,sp:84,r:14,sh:60,pts:15},hvy:{hp:12,sp:25,r:21,sh:76,pts:50},off:{hp:9,sp:32,r:18,sh:80,pts:40},boss:{hp:520,sp:20,r:30,sh:132,pts:1000}};
const UPG=[
 {id:'sol',t:'Nuevo soldado',ok:g=>g.lives<MAXL,fn:()=>addSoldier(),d:()=>'Se une a la escuadra y dispara contigo'},
 {id:'arm',t:'Mejor arma',ok:g=>g.tier<5,fn:g=>g.tier++,d:g=>'Toda la escuadra pasa a '+WP[g.tier+1].n.toLowerCase()},
 {id:'cad',t:'Cadencia',ok:g=>g.rateMul>.55,fn:g=>g.rateMul*=.85,d:()=>'La escuadra dispara un 15 % más rápido'},
 {id:'dmg',t:'Más daño',ok:()=>true,fn:g=>g.dmgB++,d:()=>'Un punto más de daño por bala'},
 {id:'per',t:'Balas perforantes',ok:g=>!g.pierce,fn:g=>g.pierce=1,d:()=>'Cada bala atraviesa a un enemigo más'},
 {id:'art',t:'Apoyo de artillería',ok:g=>g.art<3,fn:g=>g.art++,d:()=>'Un bombardeo más, para cuando se compliquen las cosas'}];
const rnd=(a,b)=>a+Math.random()*(b-a);
const SLOT=[[0,0],[-28,9],[28,9],[-56,18],[56,18],[-84,27],[84,27],[0,25]];

function startLevel(li){
  if(R3.want()&&!(R3.on&&R3.li===li&&R3.ready)){loading(li);return}
  if(!R3.want())R3.on=false;
  closeModal();$('#menu').classList.add('hidden');$('#game').classList.remove('hidden');
  G={li,t:0,px:W/2,bullets:[],enemies:[],dead:[],scrolls:[],tr:[],hb:0,squad:[],parts:[],smoke:[],shells:[],texts:[],fx:[],strikes:[],lives:0,score:0,kills:0,sinceCap:0,capEvery:9,cap:false,scrollOut:false,
    tier:Math.min(4,1+Math.floor((li+1)/2)),rateMul:1,dmgB:0,pierce:0,art:1,streak:0,sp:1,correct:0,goal:li===8?7:6,state:'play',shake:0,moving:0,flash:0,boss:null,bossDone:false,
    dif:DIF[save.dif]||DIF[1],run:{right:new Set(),wrong:0,ok:0,missed:new Set()}};
  fit();if(R3.on)R3.start();else loadScene(li);const n=Math.min(MAXL,4+Math.floor(li/3));for(let i=0;i<n;i++)addSoldier(true);
  $('#lvTitle').textContent=`${li+1}. ${LV[li].n}`;hud();
  const h=$('#hint');h.style.opacity=1;h.textContent='Desliza para mover la escuadra. Dispara sola. Recoge el pergamino del oficial.';clearTimeout(startLevel.t);startLevel.t=setTimeout(()=>h.style.opacity=0,5500);
  last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);sfx.radio()}
function stopGame(){cancelAnimationFrame(raf);G=null}
function loading(li){stopGame();closeModal();$('#menu').classList.add('hidden');$('#game').classList.add('hidden');const b=$('#load'),p=$('#load i');b.classList.remove('hidden');$('#load b').textContent=`${li+1}. ${LV[li].n}`;b.style.backgroundImage=`linear-gradient(rgba(8,10,6,.25),rgba(8,10,6,.8)),url(img/v${li}.jpg)`;p.style.width='4%';
  const go=()=>{b.classList.add('hidden');startLevel(li)};let m=0;R3.ready=false;R3.load(li,k=>{m=Math.max(m,k);p.style.width=4+m*92+'%'}).then(()=>{R3.on=R3.ready=true;go()}).catch(e=>{console.warn('3D no disponible:',e);R3.fail=true;R3.on=false;go()})}
function addSoldier(q){const i=G.squad.length;if(i>=MAXL)return;const s=SLOT[i];G.squad.push({x:clamp(G.px+s[0],14,W-14),cd:rnd(0,.4),fl:0,rc:0,ph:Math.random()*6});G.lives=G.squad.length;if(!q){dust(G.squad[i].x,SY+12,8);txt(G.squad[i].x,SY-40,'+1 soldado','#dcf0a0')}hud()}
function loseSoldier(){if(!G.squad.length)return;const s=G.squad.pop();G.lives=G.squad.length;dust(s.x,SY+8,16);txt(s.x,SY-40,'-1 soldado','#ffb3a3');G.shake=.35;sfx.bad();hud()}
function hud(){if(!G)return;$('#hSquad').innerHTML=Array.from({length:MAXL},(_,i)=>`<i class="${i<G.lives?'on':''}"></i>`).join('');$('#hSquad').setAttribute('aria-label',G.lives+' soldados');$('#hScore').textContent=G.score;
  $('#hQ').innerHTML=Array.from({length:G.goal},(_,i)=>`<i class="${i<G.correct?'on':''}"></i>`).join('');$('#hW').textContent=WP[G.tier].n;$('#hArt').textContent='×'+G.art;$('#bArt').disabled=!G.art;$('#boss').classList.toggle('hidden',!G.boss)}
function txt(x,y,s,c){G.texts.push({x,y,s,c,t:1.1})}
function dust(x,y,n,c){if(R3.on)return R3.dust(x,y,n);for(let i=0;i<n;i++)G.smoke.push({x:x+rnd(-8,8),y:y+rnd(-4,4),vx:rnd(-26,26),vy:rnd(-22,-4),r:rnd(4,9),g:rnd(12,24),t:rnd(.4,.9),T:.9,c:c||L().dust})}
function spark(x,y,n,c,v,ty){if(R3.on)return R3.spark(x,y,n,c,v,ty);for(let i=0;i<n;i++)G.parts.push({x,y,vx:rnd(-1,1)*(v||120),vy:rnd(-1.2,.3)*(v||120),t:rnd(.15,.45),c})}
/* un fallo en una imagen no detiene la partida; si se repite, pasa al dibujo sencillo */
function frame(t){if(!G)return;raf=requestAnimationFrame(frame);try{step1(t)}catch(e){console.error(e);if(R3.on&&(frame.e=(frame.e||0)+1)>3)R3.fallback('Ha fallado el 3D. Sigues con los gráficos sencillos.')}}
function step1(t){if(G.state==='play'&&!R3.on)tuneQ(t-last);const raw=Math.max(0,(t-last)/1000),dt=Math.min(R3.on?.05:.033,raw);last=t;const pl=G.state==='play';if(pl)update(dt);if(!G)return;if(R3.on){amb3(dt);R3.frame(t,raw,pl)}else{ambient(dt);draw(t)}}

/* ---------- lógica ---------- */
function spawn(type){const b=ET[type],li=G.li,hm=(1+li*.09+G.t/100*.3)*G.dif[2],el=[.68,.62,.76][li]||.85;
  const e={type,x:rnd(40,W-40),y:-10,hp:Math.max(1,Math.round(b.hp*hm*(type==='off'?1.1:1))),sp:b.sp*rnd(.9,1.15)*(1+li*.02)*el*G.dif[1],r:b.r,ph:rnd(0,6),fl:0,pts:b.pts,kb:0};
  if(type==='boss'){e.x=W/2;e.hp=Math.round(b.hp*G.dif[2]*(1+G.dmgB*.18));e.aim=2.5;e.ln=0}
  e.hpMax=e.hp;G.enemies.push(e);return e}
function pickType(){const li=G.li,t=G.t,w=[['inf',6]];if(t>12)w.push(['run',2+li*.4]);if((li>=2&&t>8)||(li===1&&t>30)||t>40)w.push(['hvy',.5+li*.25]);
  let r=Math.random()*w.reduce((a,x)=>a+x[1],0);for(const x of w){r-=x[1];if(r<=0)return x[0]}return 'inf'}
function shoot(x,y,a){const w=WP[G.tier],v=620*VS();G.bullets.push({x,y,vx:Math.sin(a)*v,vy:-Math.cos(a)*v,dmg:w.dmg+G.dmgB,pierce:G.pierce,exp:!!w.exp,hit:[]})}
const BIG=()=>H>700?1.28:1;
const eyc=e=>R3.on?e.y:e.y+14-ET[e.type].sh*.5*depth(e.y)*BIG();
function hurt(e,d){if(e.hp<=0)return;e.hp-=d;e.fl=e.type==='boss'?.03:.08;e.kb=e.type==='boss'?0:Math.min(9,e.kb+3);if(e.hp<=0)kill(e)}
function explode(x,y,dmg,R,big){R=R||46;G.fx.push({x,y,t:.5,T:.5,R:big?R*1.1:R});G.flash=big?.12:0;sfx[big?'boom':'small'](x,y);if(big)G.shake=Math.max(G.shake,.3);if(R3.on)R3.boom(x,y,R,big);else{
  spark(x,y,big?22:9,'#ffcf6b',big?260:170);for(let i=0;i<(big?12:5);i++)G.smoke.push({x:x+rnd(-12,12),y:y+rnd(-10,8),vx:rnd(-24,24),vy:rnd(-46,-12),r:rnd(8,16),g:rnd(18,36),t:rnd(.7,1.5),T:1.5,c:'60,54,46'});
  crater(x,y+8,big?26:13)}for(const e of G.enemies)if(e.hp>0&&(e.x-x)**2+(eyc(e)-y)**2<(R+e.r*.4)**2){e.ex={x,y,big};hurt(e,e.type==='boss'?dmg*1.6:dmg);if(e.hp>0)e.ex=null}}
function kill(e){G.score+=e.pts;G.kills++;G.dead.push({x:e.x,y:e.y,type:e.type,ph:e.ph,t:e.type==='boss'?1.6:.9,T:e.type==='boss'?1.6:.9,d:Math.random()<.5?-1:1});if(!R3.on)dust(e.x,e.y+10,5);if(!R3.on)sfx.down(e.x);
  if(e.type==='off'||e.type==='boss'){if(e.type==='boss'){G.boss=null;G.bossDone=true;explode(e.x,e.y-30,30,120,true);hud()}else G.cap=false;G.scrolls.push({x:clamp(e.x,30,W-30),y:e.y});G.scrollOut=true;sfx.paper()}else G.sinceCap++}
function artillery(){if(!G||G.state!=='play'||!G.art)return;G.art--;hud();sfx.whistle();
  const es=shuffle(G.enemies.filter(e=>e.hp>0&&e.y>10)).slice(0,5);for(let i=0;i<6;i++){const e=es[i];G.strikes.push({x:e?e.x:rnd(60,W-60),y:e?eyc(e)+e.sp*.5:rnd(.2,.8)*BARR,t:.5+i*.13,T:.5+i*.13})}}
/* los enemigos rodean las lagunas del mapa en vez de pisar el agua */
function steer(e,dt){for(const p of ponds()){const dx=e.x-p[0],dy=e.y+8-p[1],k=(dx/p[2])**2+(dy/p[3])**2;if(k<1){e.x+=(dx<0?-1:1)*(70+90*(1-k))*dt;return .55}}return 1}
function update(dt){
  G.t+=dt;if(keys.left)G.px-=380*dt;if(keys.right)G.px+=380*dt;G.px=clamp(G.px,14,W-14);
  G.moving=Math.abs(G.px-(G.pp===undefined?G.px:G.pp))>.6?1:Math.max(0,G.moving-dt*5);G.pp=G.px;
  const w=WP[G.tier],rate=w.rate*G.rateMul;
  G.squad.forEach((s,i)=>{const sl=SLOT[i],tx=clamp(G.px+sl[0],14,W-14);s.x+=(tx-s.x)*Math.min(1,dt*10);s.fl=Math.max(0,s.fl-dt);s.rc=Math.max(0,s.rc-dt*6);
    s.cd-=dt;if(s.cd<=0){const [mx,my]=muzzle(s,i);shoot(mx,my,G.tier===4?rnd(-.05,.05):0);s.fl=.06;s.rc=1;s.cd=rate*rnd(.9,1.1);if(i===0||(i<3&&Math.random()<.35))sfx.shot(G.tier,s.x);
      if(!R3.on&&G.shells.length<50)G.shells.push({x:mx+3,y:my+16,vx:rnd(30,70),vy:rnd(-90,-50),t:.5,a:rnd(0,6)})}});
  /* jefe final: solo en el último nivel, custodia el último pergamino */
  if(G.li===8&&!G.bossDone&&!G.boss&&G.correct>=G.goal-1){G.boss=spawn('boss');G.cap=false;hud();sfx.thunder();txt(W/2,H*.3,'Llega el comandante','#ffd9a0')}
  G.sp-=dt;if(G.sp<=0){spawn(pickType());G.sp=Math.max(.3,1-G.li*.03-G.t*.003)*(G.boss?2.4:1)}
  if(!G.boss&&!G.cap&&!G.scrollOut&&G.sinceCap>=G.capEvery){spawn('off');G.cap=true;G.sinceCap=0}
  for(const s of G.strikes){s.t-=dt;if(s.t<=0)explode(s.x,s.y,14,78,true)}G.strikes=G.strikes.filter(s=>s.t>0);
  for(const b of G.bullets){b.x+=b.vx*dt;b.y+=b.vy*dt;
    for(const e of G.enemies){if(e.hp<=0||b.dead||b.hit.includes(e))continue;const d=depth(e.y)*BIG();
      if((b.x-e.x)**2+((b.y-eyc(e))/1.5)**2<(e.r*d+4)**2){b.hit.push(e);spark(b.x,b.y,2,'#ffe3a0',90,e.type);
        if(b.exp){explode(b.x,b.y,b.dmg);b.dead=true}else{sfx[e.type==='hvy'||e.type==='boss'?'shield':'hit'](b.x);hurt(e,b.dmg);if(b.pierce<=0)b.dead=true;else b.pierce--}}}}
  G.bullets=G.bullets.filter(b=>!b.dead&&b.y>-20&&b.x>-20&&b.x<W+20);
  for(const e of G.enemies){if(e.hp<=0)continue;const d=depth(e.y);
    if(e.type==='boss'){bossMove(e,dt);continue}
    const v=e.sp*VS()*(d/((DMIN()+1.1)/2))*steer(e,dt);e.y+=v*dt-e.kb*dt*3;e.kb=Math.max(0,e.kb-dt*30);e.x=clamp(e.x+Math.sin(G.t*1.7+e.ph)*8*dt,16,W-16);e.ph+=dt*e.sp*.16;e.fl=Math.max(0,e.fl-dt);
    if(e.y>=BARR+4){e.hp=0;if(e.type==='off')G.cap=false;explode(e.x,BARR,0,30);loseSoldier();if(G.lives<=0){G.state='over';G.enemies=G.enemies.filter(x=>x.hp>0);lose();return}}}
  G.enemies=G.enemies.filter(e=>e.hp>0);
  for(const s of G.scrolls){s.y+=52*VS()*dt;const near=G.squad.some(q=>Math.abs(q.x-s.x)<30);
    if(s.y>=BARR-6&&near){s.got=true;sfx.paper();ask()}else if(s.y>BARR+16){s.lost=true;G.scrollOut=false;G.sinceCap=Math.floor(G.capEvery*.5)}}
  G.scrolls=G.scrolls.filter(s=>!s.got&&!s.lost);
  /* fuego enemigo contra los sacos: da vida a la escena, no quita soldados */
  for(const e of G.enemies)if((e.type==='inf'||e.type==='run')&&e.y>BARR*.12&&e.y<BARR*.85&&Math.random()<dt*.34){const h=ET[e.type].sh*depth(e.y)*BIG(),x=clamp(e.x+rnd(-70,70),8,W-8);e.mz=.07;G.tr.push({x:e.x+h*.1,y:e.y+14-h*.55,tx:x,ty:BARR-rnd(-6,18),t:0,d:.11+.16*(1-e.y/BARR)});sfx.enemy(e.x,e.y)}
  for(const q of G.tr){q.t+=dt;if(q.t>=q.d){if(R3.on)R3.bag(q.tx,q.ty);else{spark(q.tx,q.ty,3,'#ffd9a0',80);dust(q.tx,q.ty,1)}sfx.bag(q.tx)}}G.tr=G.tr.filter(q=>q.t<q.d);
  /* latido cuando quedan uno o dos soldados */
  if(G.lives<3){G.hb-=dt;if(G.hb<=0){G.hb=.95;sfx.beat()}}
  }
function bossMove(e,dt){const ty=BARR*.42;e.fl=Math.max(0,e.fl-dt);e.ph+=dt*3;if(e.y<ty)e.y+=e.sp*VS()*1.6*dt;else e.x=W/2+Math.sin((e.ln+=dt*.55))*W*.33;
  $('#boss i').style.width=100*Math.max(0,e.hp/e.hpMax)+'%';
  e.aim-=dt;if(e.aim<=1.15&&!e.tx){e.tx=clamp(G.px+rnd(-20,20),20,W-20);sfx.warn()}
  if(e.aim<=0){explode(e.tx,SY-6,0,24,true);if(G.squad.some(s=>Math.abs(s.x-e.tx)<24)){loseSoldier();if(G.lives<=0){G.state='over';lose()}}e.tx=0;e.aim=3.8}}

/* ---------- preguntas dentro del combate ---------- */
function pickQuestion(li){const p=[];LV[li].qs.forEach((q,i)=>{if(G.run.right.has(i))return;const k=li+'-'+i,r=save.srs[k];const w=1+2*(save.weak[k]||0)+(isM(k)?0:1)+(r&&r.d<=today()?2:0);for(let j=0;j<w;j++)p.push(i)});
  return p.length?p[Math.floor(Math.random()*p.length)]:Math.floor(Math.random()*LV[li].qs.length)}
function resume(){closeModal();if(!G)return;G.state='play';last=performance.now()}
function award(){G.correct++;G.streak++;G.score+=100+50*Math.min(4,G.streak-1);if(G.streak%3===0&&G.art<3)G.art++}
function ask(){G.state='quiz';G.scrollOut=false;G.sinceCap=0;keys.left=keys.right=false;const li=G.li,qi=pickQuestion(li),q=LV[li].qs[qi];
  askUI({k:li+'-'+qi,n:G.streak,tag:`Pergamino ${Math.min(G.correct+1,G.goal)} de ${G.goal} · ${esc(LV[li].n)}`,q:q.q,answers:q.a,expl:q.e,extraOk:'Eliges una mejora.'+(G.streak>=2?' Llevas '+(G.streak+1)+' seguidas.':''),extraBad:'Pierdes un soldado. '+refQ(li,q)},r=>{
    record(li,qi,r);if(!G)return;
    if(r){G.run.ok++;G.run.right.add(qi);award();hud();upgrades()}
    else{G.run.wrong++;G.streak=0;G.run.missed.add(li+'-'+q.c);loseSoldier();if(G.lives<=0){G.state='over';G.enemies=[];G.boss=null;G.bossDone=false;lose()}else resume()}})}
function upgrades(){const ok=UPG.filter(u=>u.ok(G));let o=shuffle(ok).slice(0,3);const s=ok.find(u=>u.id==='sol');if(s&&!o.includes(s))o[0]=s;
  modal(`<h2>Elige una mejora</h2><div class="opts">${o.map((u,i)=>`<button class="opt"><em>${i+1}</em><span><b>${u.t}</b><br><span class="mut">${u.d(G)}</span></span></button>`).join('')}</div>`);
  const pick=i=>{if(!o[i])return;o[i].fn(G);o=[];hud();sfx.ok();if(G.correct>=G.goal){closeModal();win()}else resume()};
  $$('#modalBox .opt').forEach((b,i)=>b.onclick=()=>pick(i));onKey=e=>{if(+e.key>=1)pick(+e.key-1)}}

/* ---------- derrota, repaso y victoria ---------- */
function lose(){hud();sfx.lose();modal('<h2>La escuadra ha caído</h2><p>Recluta de nuevo leyendo fichas de lo que más te cuesta: un soldado por ficha, hasta tres. Conservas el arma y las mejoras.</p>'+btns(['rv','Ir a la sala de repaso'],['mn','Salir al menú','g']));$('#rv').onclick=startReview;$('#mn').onclick=home}
function startReview(){const li=G.li,o=[],add=k=>{if(!o.includes(k))o.push(k)};[...G.run.missed].forEach(add);weakCards().forEach(add);shuffle(LV[li].cards.map((_,i)=>li+'-'+i)).forEach(add);const q=o.slice(0,3);let i=0;
  const back=()=>{G.enemies=[];G.scrolls=[];G.bullets=[];G.strikes=[];G.scrollOut=false;G.cap=false;G.boss=null;if(G.li===8&&G.correct>=G.goal-1)G.bossDone=false;hud();resume()};
  const show=()=>{modal(`<div class="tag">Sala de repaso · ficha ${i+1} de ${q.length}</div>${cardHTML(q[i],true)}<div class="row"><button class="btn" id="ok" disabled></button>${G.lives>0?'<button class="btn g" id="bk">Volver al combate</button>':''}</div>`);
    let s=8;const b=$('#ok');b.textContent='Leyendo, '+s;clearInterval(cdTimer);cdTimer=setInterval(()=>{if(--s<=0){clearInterval(cdTimer);b.disabled=false;b.textContent='Entendido: +1 soldado'}else b.textContent='Leyendo, '+s},1e3);
    b.onclick=()=>{addSoldier(true);sfx.ok();if(++i>=q.length)back();else show()};const k=$('#bk');if(k)k.onclick=back};show()}
function win(){G.state='won';sfx.win();const r=G.run,st=r.wrong===0?3:r.wrong<=2?2:1,li=G.li,rec=G.score>(save.best[li]||0);if(rec)save.best[li]=G.score;save.stars[li]=Math.max(st,save.stars[li]||0);save.unlocked=Math.max(save.unlocked,Math.min(LV.length,li+2));persist();
  const l=li===LV.length-1,ms=[...r.missed];
  modal(`<h2>${l?'Campaña completada':'Posición defendida'}</h2>${starsH(st,'stars')}<p><b>${G.score} puntos</b>${rec?', nuevo récord':''}. Aciertos: ${r.ok}. Fallos: ${r.wrong}. Enemigos: ${G.kills}. Soldados en pie: ${G.lives}.</p>${ms.length?'<h3>Para repasar ahora</h3>'+ms.map(k=>cardHTML(k)).join(''):''}`+btns(...(l?[['cs','Ir a los expedientes']]:[['nx','Siguiente nivel']]),['rp','Repetir','g'],['mn','Menú','g']));
  if(l)$('#cs').onclick=()=>{home();cases()};else $('#nx').onclick=()=>startLevel(li+1);$('#rp').onclick=()=>startLevel(li);$('#mn').onclick=home}

/* ---------- pausa y controles ---------- */
function pause(){if(!G||G.state!=='play')return;G.state='paused';modal('<h2>Pausa</h2>'+btns(['rs','Continuar'],['lb','Biblioteca','g'],['sn','Efectos: '+(save.snd?'sí':'no'),'g'],['mn','Salir al menú','g']));$('#rs').onclick=resume;$('#sn').onclick=e=>{save.snd=save.snd?0:1;persist();e.target.textContent='Efectos: '+(save.snd?'sí':'no');sfx.click()};$('#lb').onclick=()=>{closeModal();library(()=>{G.state='play';pause()})};$('#mn').onclick=home;onKey=e=>{if(e.key==='Escape'||e.key==='p')resume()}}
const setX=(x,y)=>{if(!G||G.state!=='play')return;if(R3.on){G.px=clamp(R3.setX(x,y),14,W-14);return}const r=cv.getBoundingClientRect();G.px=clamp((x-r.left)*W/r.width,14,W-14)};
/* el dedo mueve la escuadra de forma relativa: no hace falta taparla */
let tx0=null,px0=0;
cv.addEventListener('mousemove',e=>setX(e.clientX,e.clientY));
cv.addEventListener('touchstart',e=>{e.preventDefault();ac();if(!G)return;tx0=e.touches[0].clientX;px0=G.px},{passive:false});
cv.addEventListener('touchmove',e=>{e.preventDefault();if(!G||tx0===null)return;G.px=clamp(px0+(e.touches[0].clientX-tx0)*(R3.on?R3.touch():1.35/SC),14,W-14)},{passive:false});
$('#bPause').onclick=pause;$('#bArt').onclick=artillery;
document.addEventListener('keydown',e=>{if(!$('#modal').classList.contains('hidden')){if(onKey)onKey(e);return}if(!G)return;const k=e.key.toLowerCase();
  if(k==='arrowleft'||k==='a')keys.left=true;else if(k==='arrowright'||k==='d')keys.right=true;else if(k===' '){e.preventDefault();if(!e.repeat)artillery()}else if(k==='p'||k==='escape')pause()});
document.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k==='arrowleft'||k==='a')keys.left=false;if(k==='arrowright'||k==='d')keys.right=false});
['contextmenu','selectstart','dragstart','gesturestart'].forEach(v=>document.addEventListener(v,e=>e.preventDefault()));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
addEventListener('resize',()=>{if(G)fit()});
