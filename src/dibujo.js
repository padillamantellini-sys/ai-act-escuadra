/* ---------- luz y ambiente de cada nivel ----------
   tint: color de la luz sobre los personajes · rim: contraluz · fx: clima · po: lagunas [x,y,rx,ry] relativas a la imagen */
const P1=[[.525,.405,.215,.115],[.5,.585,.235,.055]];
const LIGHT=[
 {cl:.18,hz:.32,hc:'206,196,170',tint:'#fff3df',rim:'#fff0c4',dust:'176,158,128',fx:'leaf',sh:.34},
 {cl:.22,hz:.42,hc:'226,196,172',tint:'#ffdcc0',rim:'#ffd9a8',dust:'186,122,84',fx:'dust',sh:.36,po:P1},
 {cl:.2,hz:.42,hc:'226,212,182',tint:'#fff0d2',rim:'#fff1c8',dust:'196,176,132',fx:'dust',sh:.34,po:P1},
 {cl:.12,hz:.5,hc:'226,238,248',tint:'#e3eeff',rim:'#ffffff',dust:'236,244,252',fx:'snow',sh:.24},
 {cl:.14,hz:.55,hc:'120,136,104',sp:'170,190,140',tint:'#cdd9b0',rim:'#dfeeb4',dust:'112,116,78',fx:'fly',sh:.42},
 {cl:.16,hz:.5,hc:'150,124,112',sp:'255,170,110',tint:'#ffd8c4',rim:'#ffc79a',dust:'120,102,92',fx:'ember',sh:.42},
 {cl:.3,hz:.38,hc:'222,232,206',tint:'#f7ffe2',rim:'#fbffd0',dust:'150,158,104',fx:'cloud',sh:.32,po:P1},
 {cl:.16,hz:.55,hc:'120,148,204',sp:'190,212,255',tint:'#93abe4',rim:'#cfe0ff',dust:'92,112,158',fx:'mist',sh:.42,po:P1,night:1},
 {cl:.12,hz:.5,hc:'98,118,168',sp:'190,212,255',tint:'#9db0e6',rim:'#d8e4ff',dust:'120,136,176',fx:'rain',sh:.42,po:[[.505,.455,.27,.17]],night:1}];
const L=()=>LIGHT[G?G.li:0];
const IMG={},SP={};let BGc=null,DEC=null,VIG=null,AMB=[],PND=[],bolt=0;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
function img(n,ext){if(!IMG[n]){const i=IMG[n]=new Image();i.onload=()=>{if(G)prepare()};i.src='img/'+n+'.'+(ext||'webp')}return IMG[n]}
const NAMES=['sol','inf','hvy','run','off','boss','scroll','barr'];
function loadScene(li){NAMES.forEach(n=>img(n));img('bg'+li,'jpg');img('m'+li,'jpg');AMB=[];const k={leaf:26,dust:34,snow:90,fly:26,ember:44,cloud:0,mist:0,rain:110}[L().fx];for(let i=0;i<k;i++)AMB.push({x:rnd(0,W),y:rnd(0,H),z:rnd(.4,1),p:rnd(0,6)});prepare()}
/* tiñe un sprite con la luz del nivel y prepara silueta blanca, sombra y contraluz */
function bake(n){const i=img(n);if(!i.complete||!i.naturalWidth)return null;const w=i.naturalWidth,h=i.naturalHeight,p=10;
  const sil=c=>{const k=mk(w,h),g=k.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,w,h);return k};
  const o=mk(w+p*2,h+p*2),g=o.getContext('2d'),r=sil(L().rim);g.globalAlpha=n==='barr'?0:n==='sol'?.55:.75;const d=h/95;g.drawImage(r,p-d,p-d*.8);g.drawImage(r,p+d*.6,p-d);g.globalAlpha=1;
  const t=mk(w,h),q=t.getContext('2d');q.drawImage(i,0,0);q.globalCompositeOperation='multiply';q.fillStyle=L().tint;q.fillRect(0,0,w,h);q.globalCompositeOperation='destination-in';q.drawImage(i,0,0);g.drawImage(t,p,p);
  const wh=mk(w+p*2,h+p*2);wh.getContext('2d').drawImage(sil('#fff'),p,p);return {c:o,wh,sh:sil('#0b0d06'),w,h,p}}
function prepare(){if(!G)return;for(const n of NAMES)SP[n]=bake(n);
  const b=img('bg'+G.li,'jpg');BGc=mk(W*DPR,H*DPR);const g=BGc.getContext('2d');g.fillStyle='rgb('+L().dust+')';g.fillRect(0,0,BGc.width,BGc.height);PND=[];
  if(b.complete&&b.naturalWidth){const s=Math.max(W/b.naturalWidth,H/b.naturalHeight),w=b.naturalWidth*s,h=b.naturalHeight*s,x=(W-w)/2,y=(H-h)*.96;g.imageSmoothingQuality='high';g.drawImage(b,x*DPR,y*DPR,w*DPR,h*DPR);PND=(L().po||[]).map(p=>[x+p[0]*w,y+p[1]*h,p[2]*w,p[3]*h]).filter(p=>p[1]+p[3]>0)}
  if(!DEC||DEC.H!==H||DEC.li!==G.li||DEC.g!==G){DEC=mk(W*1.5,H*1.5);DEC.H=H;DEC.li=G.li;DEC.g=G}
  VIG=mk(W/2,H/2);const v=VIG.getContext('2d'),r=v.createRadialGradient(W/4,H*.3,H*.16,W/4,H*.27,Math.max(W,H)*.42);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,L().night?'rgba(2,5,20,.62)':'rgba(14,12,4,.46)');v.fillStyle=r;v.fillRect(0,0,W,H)}
const ponds=()=>R3.on?R3.ponds():PND;
const glowC={};function glow(x,y,r,c,a){let k=glowC[c];if(!k){k=glowC[c]=mk(64,64);const g=k.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,`rgba(${c},1)`);q.addColorStop(.3,`rgba(${c},.45)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(0,0,64,64)}
  cx.globalAlpha=a;cx.drawImage(k,x-r,y-r,r*2,r*2);cx.globalAlpha=1}
const puffC={};function puff(c){let k=puffC[c];if(!k){k=puffC[c]=mk(64,64);const g=k.getContext('2d');for(let i=0;i<9;i++){const x=32+rnd(-11,11),y=32+rnd(-11,11),r=rnd(12,20),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${c},.34)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(0,0,64,64)}}return k}
function crater(x,y,r){if(!DEC||y>H)return;const g=DEC.getContext('2d');g.save();g.scale(1.5,1.5);g.translate(x,y);g.scale(1,.5);const q=g.createRadialGradient(0,0,r*.1,0,0,r*1.5);q.addColorStop(0,'rgba(18,14,8,.7)');q.addColorStop(.55,'rgba(28,22,14,.42)');q.addColorStop(1,'rgba(28,22,14,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,r*1.5,0,7);g.fill();g.fillStyle=`rgba(${L().dust},.55)`;for(let i=0;i<8;i++){const a=rnd(0,7);g.beginPath();g.arc(Math.cos(a)*r*rnd(.9,1.6),Math.sin(a)*r*rnd(.9,1.6),rnd(1,2.6),0,7);g.fill()}g.restore()}

/* figura con paso: mueve cada pierna por separado y proyecta su sombra */
function figure(n,x,y,h,o){const s=SP[n];if(!s)return;const k=h/s.h,w=s.w*k,p=s.p,sw=o.walk?Math.sin(o.ph):0,bob=o.walk?Math.abs(Math.cos(o.ph))*h*.022:0;
  if(!o.fall){cx.save();cx.translate(x,y);cx.globalAlpha=L().sh;cx.transform(1,0,-.62,.3,0,0);cx.drawImage(s.sh,-w/2,-h,w,h);cx.restore();cx.globalAlpha=L().sh*.9;cx.fillStyle='#0b0d06';cx.beginPath();cx.ellipse(x,y,w*.36,h*.045,0,0,7);cx.fill();cx.globalAlpha=1}
  cx.save();cx.translate(x,y);if(o.rot)cx.rotate(o.rot);if(o.sq)cx.scale(1,o.sq);
  const parts=c=>{const hip=.56,W2=s.w+p*2,sy=p+s.h*hip,lh=s.h*(1-hip)+p;
    cx.drawImage(c,0,0,W2,sy+1,-w/2-p*k,-h-bob-p*k,W2*k,(sy+1)*k);
    for(const q of [0,1]){const l=Math.max(0,q?sw:-sw)*.13;cx.drawImage(c,q*W2/2,sy,W2/2,lh,-w/2-p*k+q*W2/2*k,-h*(1-hip)-bob,W2/2*k,lh*k*(1-l)+bob)}};
  parts(s.c);if(o.fl>0){cx.globalAlpha=n==='boss'?.22:.55;parts(s.wh);cx.globalAlpha=1}cx.restore()}
const SH=()=>H>700?84:64;
function muzzle(s,i){if(R3.on)return [s.x+3,SY-20];return [s.x+(.878-.5)*SH()*.415,SY+SLOT[i][1]+14-SH()+SH()*.09-2]}
function drawSoldier(s,i,t){const y=SY+SLOT[i][1]+14,mv=G.moving>.1;figure('sol',s.x,y+s.rc*1.6,SH(),{walk:mv,ph:t*.016+s.ph,sq:(1-s.rc*.03)*(1+Math.sin(t*.003+s.ph)*.008)})}
function drawEnemy(e,t){const h=ET[e.type].sh*depth(e.y)*BIG();figure(e.type,e.x,e.y+14,h,{walk:e.type!=='boss'||e.y<BARR*.42,ph:e.ph,fl:e.fl,rot:Math.sin(e.ph)*.018});
  if(e.type!=='boss'&&e.hpMax>3&&e.hp<e.hpMax){const y=e.y+14-h-8,w=26*depth(e.y);cx.fillStyle='rgba(0,0,0,.6)';cx.fillRect(e.x-w/2-1,y-1,w+2,5);cx.fillStyle=e.type==='off'?'#ffd24a':'#f06a50';cx.fillRect(e.x-w/2,y,w*Math.max(0,e.hp/e.hpMax),3)}
  if(e.type==='off'){cx.globalCompositeOperation='lighter';glow(e.x,e.y-h*.4,h*.7,'255,200,90',.2+.08*Math.sin(t*.008));cx.globalCompositeOperation='source-over'}}

/* lo que avanza también en 3D: relámpagos, sacudida y textos */
function amb3(dt){if(L().fx==='rain'&&!calm){bolt-=dt;if(bolt<-rnd(9,16)&&G.state==='play'){bolt=.28;sfx.thunder()}}G.flash=Math.max(0,G.flash-dt);G.shake=Math.max(0,G.shake-dt);for(const l of ['dead','fx','texts']){for(const d of G[l])d.t-=dt;G[l]=G[l].filter(d=>d.t>0)}}
function ambient(dt){const f=L().fx;for(const a of AMB){a.p+=dt*2;
    if(f==='rain'){a.y+=900*a.z*dt;a.x-=130*a.z*dt}else if(f==='snow'){a.y+=(34+40*a.z)*dt;a.x+=Math.sin(a.p)*14*dt}else if(f==='leaf'){a.y+=(26+22*a.z)*dt;a.x+=(16+Math.sin(a.p)*30)*dt}else if(f==='ember'){a.y-=(26+34*a.z)*dt;a.x+=Math.sin(a.p*1.4)*20*dt}else if(f==='fly'){a.x+=Math.cos(a.p*.6+a.z*9)*16*dt;a.y+=Math.sin(a.p*.5)*12*dt}else a.x+=(30+50*a.z)*dt;
    if(a.y>H+6)a.y=-6;if(a.y<-8)a.y=H+4;if(a.x>W+6)a.x=-6;if(a.x<-8)a.x=W+4}
  if(f==='rain'&&!calm){bolt-=dt;if(bolt<-rnd(9,16)&&G.state==='play'){bolt=.28;sfx.thunder()}}
  G.flash=Math.max(0,G.flash-dt);G.shake=Math.max(0,G.shake-dt);
  for(const p of G.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=340*dt;p.t-=dt}G.parts=G.parts.filter(p=>p.t>0);
  for(const p of G.smoke){p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.g*dt;p.vx*=1-dt*1.5;p.t-=dt}G.smoke=G.smoke.filter(p=>p.t>0);if(G.smoke.length>160)G.smoke.splice(0,G.smoke.length-160);
  for(const p of G.shells){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=420*dt;p.a+=dt*18;p.t-=dt}G.shells=G.shells.filter(p=>p.t>0);
  for(const l of ['dead','fx','texts']){for(const d of G[l])d.t-=dt;G[l]=G[l].filter(d=>d.t>0)}for(const x of G.texts)x.y-=24*dt}
function birds(t){if(calm||L().night||!['leaf','cloud','dust','snow'].includes(L().fx))return;const c=(t*.001)%26;if(c>13)return;cx.strokeStyle='rgba(30,30,24,.55)';cx.lineWidth=1.7;for(let i=0;i<5;i++){const x=-60+c*60-Math.abs(i-2)*17,y=H*.13+(i-2)*13+Math.sin(c+i)*6,w=6+3*Math.sin(t*.013+i*1.3);cx.beginPath();cx.moveTo(x-7,y-w*.6);cx.quadraticCurveTo(x-2,y-2,x,y+1);cx.quadraticCurveTo(x+2,y-2,x+7,y-w*.6);cx.stroke()}}
function weather(t){birds(t);const f=L().fx;
  if(f==='rain'){cx.strokeStyle='rgba(190,208,245,.4)';cx.lineWidth=1.1;cx.beginPath();for(const a of AMB){cx.moveTo(a.x,a.y);cx.lineTo(a.x+3*a.z,a.y-17*a.z)}cx.stroke();cx.strokeStyle='rgba(200,215,250,.35)';for(let i=0;i<14;i++){const p=(t*.002+i*.37)%1,x=(i*97+Math.floor(t*.002+i*.37)*53)%W,y=(i*61+Math.floor(t*.002+i*.37)*37)%H;cx.globalAlpha=1-p;cx.beginPath();cx.ellipse(x,y,p*7,p*3,0,0,7);cx.stroke()}cx.globalAlpha=1}
  else if(f==='snow'){cx.fillStyle='#fff';for(const a of AMB){cx.globalAlpha=.5+.4*a.z;cx.beginPath();cx.arc(a.x,a.y,.8+1.7*a.z,0,7);cx.fill()}cx.globalAlpha=1}
  else if(f==='leaf'){for(const a of AMB){cx.save();cx.translate(a.x,a.y);cx.rotate(a.p);cx.fillStyle=['#b9742c','#8d9a3e','#c79a3a'][Math.floor(a.z*10)%3];cx.globalAlpha=.85;cx.beginPath();cx.ellipse(0,0,4.5*a.z,2*a.z*(.4+.6*Math.abs(Math.cos(a.p))),0,0,7);cx.fill();cx.restore()}}
  else if(f==='ember'||f==='fly'){cx.globalCompositeOperation='lighter';for(const a of AMB)glow(a.x,a.y,f==='fly'?6*a.z+3:4*a.z+2,f==='fly'?'205,255,120':'255,130,50',.35+.5*Math.abs(Math.sin(a.p+a.z*9)));cx.globalCompositeOperation='source-over'}
  else if(f==='dust'){cx.fillStyle='rgb('+L().dust+')';for(const a of AMB){cx.globalAlpha=.35*a.z;cx.fillRect(a.x,a.y,5*a.z,1.2)}cx.globalAlpha=1}
  if(f==='mist'||f==='fly'||f==='cloud'){const c=f==='cloud'?'20,30,8':f==='fly'?'150,165,120':'150,175,225';for(let i=0;i<5;i++){const x=((t*.012*(1+i*.23)+i*190)%(W+460))-230,y=H*(.15+.19*i);cx.globalAlpha=f==='cloud'?.5:.42;cx.drawImage(puff(c),x-230,y-90,460,180)}cx.globalAlpha=1}}
function draw(t){if(!G)return;cx.save();cx.fillStyle='#12150d';cx.fillRect(0,0,W,H);if(G.shake>0&&!calm){const m=G.shake*12;cx.translate(rnd(-m,m),rnd(-m,m))}
  const live=liveBG(t);if(!live&&BGc)cx.drawImage(BGc,0,0,W,H);if(DEC)cx.drawImage(DEC,0,0,W,H);
  /* brillo del agua */
  if(PND.length&&!live){cx.globalCompositeOperation='lighter';for(const p of PND)for(let i=0;i<5;i++){cx.globalAlpha=.1+.07*Math.sin(t*.0016+i*2);cx.fillStyle='#dff0ff';cx.beginPath();cx.ellipse(p[0]+Math.sin(i*3.1+t*.0003)*p[2]*.45,p[1]+Math.sin(i*5.3)*p[3]*.42,p[2]*.16,1.1,0,0,7);cx.fill()}cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}
  for(const s of G.strikes){const k=1-s.t/s.T;cx.strokeStyle='#ffd9a0';cx.globalAlpha=.4+.5*k;cx.lineWidth=2;cx.beginPath();cx.ellipse(s.x,s.y+8,44*(1.5-k*.8),20*(1.5-k*.8),0,0,7);cx.stroke();cx.globalAlpha=1}
  for(const d of G.dead){const k=1-d.t/d.T,f=Math.min(1,k*2.6);cx.globalAlpha=Math.min(1,d.t/d.T*2.2);figure(d.type,d.x,d.y+14,ET[d.type].sh*depth(d.y)*BIG(),{fall:1,rot:d.d*f*f*1.45,ph:d.ph});cx.globalAlpha=1}
  for(const e of G.enemies.slice().sort((a,b)=>a.y-b.y))drawEnemy(e,t);
  const B=G.boss;if(B&&B.tx){const k=1-Math.max(0,B.aim)/1.15;cx.strokeStyle=`rgba(255,50,30,${.35+.5*k})`;cx.lineWidth=1.5+2*k;cx.beginPath();cx.moveTo(B.x+14,B.y-70);cx.lineTo(B.tx,SY);cx.stroke();cx.beginPath();cx.ellipse(B.tx,SY+10,24,9,0,0,7);cx.stroke()}
  cx.globalCompositeOperation='lighter';for(const e of G.enemies)if(e.mz>0){const h=ET[e.type].sh*depth(e.y)*BIG();glow(e.x+h*.12,e.y+14-h*.52,h*.32,'255,180,80',.9);e.mz-=.016}
  for(const q of G.tr){const k=q.t/q.d,k0=Math.max(0,k-.22),X=v=>q.x+(q.tx-q.x)*v,Y=v=>q.y+(q.ty-q.y)*v;cx.strokeStyle='rgba(255,120,70,.8)';cx.lineWidth=1.6;cx.beginPath();cx.moveTo(X(k),Y(k));cx.lineTo(X(k0),Y(k0));cx.stroke()}cx.globalCompositeOperation='source-over';
  for(const s of G.scrolls){const q=SP.scroll,y=s.y+Math.sin(t*.006)*3;cx.globalCompositeOperation='lighter';glow(s.x,y,44+5*Math.sin(t*.008),'255,205,90',.75);cx.globalCompositeOperation='source-over';if(q){const w=46;cx.drawImage(q.c,s.x-w/2,y-w*.36,w,w*q.c.height/q.c.width)}}
  cx.globalCompositeOperation='lighter';cx.lineCap='round';for(const b of G.bullets){const lx=b.x-b.vx*.036,ly=b.y-b.vy*.036;cx.strokeStyle=b.exp?'rgba(255,130,40,.45)':'rgba(255,190,80,.4)';cx.lineWidth=b.exp?7:4;cx.beginPath();cx.moveTo(b.x,b.y);cx.lineTo(lx,ly);cx.stroke();cx.strokeStyle='#fff3cf';cx.lineWidth=b.exp?3:1.5;cx.beginPath();cx.moveTo(b.x,b.y);cx.lineTo((b.x+lx)/2,(b.y+ly)/2);cx.stroke()}cx.globalCompositeOperation='source-over';
  /* barricada */
  const ba=SP.barr;if(ba){const h=62,w=h*ba.w/ba.h,y=BARR+30-h;cx.fillStyle='rgba(8,9,4,.32)';cx.beginPath();cx.ellipse(W/2,BARR+30,W*.62,9,0,0,7);cx.fill();for(let k=0,x=0;x<W;k++,x+=w){cx.save();if(k%2){cx.translate(x+w,y);cx.scale(-1,1)}else cx.translate(x,y);const m=ba.p*h/ba.h;cx.drawImage(ba.c,ba.p,ba.p,ba.w,ba.h,-.4,0,w+.8,h);cx.restore()}}
  G.squad.map((s,i)=>[s,i]).sort((a,b)=>SLOT[a[1]][1]-SLOT[b[1]][1]).forEach(([s,i])=>drawSoldier(s,i,t));
  cx.fillStyle='#e8c25a';for(const p of G.shells){cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillRect(-2,-.8,4,1.6);cx.restore()}
  for(const p of G.smoke){cx.globalAlpha=clamp(p.t/p.T,0,1);cx.drawImage(puff(p.c),p.x-p.r,p.y-p.r,p.r*2,p.r*2)}cx.globalAlpha=1;
  weather(t);if(VIG)cx.drawImage(VIG,0,0,W,H);
  /* luces: por encima de la viñeta para que iluminen de verdad */
  cx.globalCompositeOperation='lighter';
  G.squad.forEach((s,i)=>{if(s.fl>0){const [x,y]=muzzle(s,i),k=s.fl/.06;glow(x,y,(L().night?70:42)*k+8,'255,190,90',L().night?.6:.45);glow(x,y-3,10,'255,250,220',1);cx.fillStyle='#fff0c0';cx.beginPath();cx.moveTo(x-3,y);cx.lineTo(x,y-15*k-3);cx.lineTo(x+3,y);cx.fill()}});
  for(const f of G.fx){const k=1-f.t/f.T;glow(f.x,f.y,f.R*(1.1+k),'255,150,50',(1-k)*.9);glow(f.x,f.y,f.R*.7*(1-k*.5),'255,245,205',Math.max(0,1-k*2.4));cx.globalAlpha=(1-k)*.6;cx.strokeStyle='#ffe2ad';cx.lineWidth=3*(1-k)+.5;cx.beginPath();cx.ellipse(f.x,f.y+6,f.R*(.4+k*1.3),f.R*(.4+k*1.3)*.5,0,0,7);cx.stroke();cx.globalAlpha=1}
  for(const p of G.parts){cx.globalAlpha=Math.min(1,p.t*4);cx.strokeStyle=p.c;cx.lineWidth=1.7;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.vx*.03,p.y-p.vy*.03);cx.stroke()}cx.globalAlpha=1;
  if(!calm&&(bolt>0||G.flash>0)){cx.fillStyle=bolt>0?'#b9ccff':'#ffe6b8';cx.globalAlpha=bolt>0?.34*Math.abs(Math.sin(bolt*24)):G.flash*1.6;cx.fillRect(0,0,W,H);cx.globalAlpha=1}
  cx.globalCompositeOperation='source-over';
  cx.font='700 16px Barlow,system-ui,sans-serif';cx.textAlign='center';for(const x of G.texts){cx.globalAlpha=Math.min(1,x.t*2);cx.strokeStyle='rgba(0,0,0,.7)';cx.lineWidth=3;cx.strokeText(x.s,x.x,x.y);cx.fillStyle=x.c;cx.fillText(x.s,x.x,x.y)}cx.globalAlpha=1;cx.restore()}
home();
