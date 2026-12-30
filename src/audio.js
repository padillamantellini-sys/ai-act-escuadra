/* ---------- sonido ----------
   Grabaciones reales (snd/*.mp3, CC0) con variación de tono, posición y distancia. Mientras no hayan cargado, se usa la versión sintetizada.
   Solo efectos: no hay música ni sonido de fondo. */
let AC=null,BUS=null,NB=null;
function ac(){if(!save.snd)return null;try{if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=5;c.release.value=.18;c.connect(AC.destination);
    NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const g=AC.createGain();g.gain.value=1.3;g.connect(c);BUS={fx:g};loadSnd()}
  if(AC.state!=='running'&&!document.hidden)AC.resume().catch(()=>{});return AC}catch(e){return null}}
const panOf=x=>x===undefined?0:clamp((x/640-.5)*1.5,-.8,.8);
function out(pan){const n=AC.createGain();if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;n.connect(p);p.connect(BUS.fx)}else n.connect(BUS.fx);return n}
/* tope de voces por hora de fin: no depende de avisos del navegador, así que nunca se queda atascado */
const VO=[];const room=()=>{const t=AC.currentTime;for(let i=VO.length-1;i>=0;i--)if(VO[i][0]<t)VO.splice(i,1);return AC.state==='running'&&VO.length<18},live=(e,m)=>VO.push([e,m]);
function noise(dur,f0,f1,vol,o={}){if(!save.snd||!ac()||!room(o))return;const t=(o.at||AC.currentTime)+(o.dl||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=out(o.pan,o.rev,o.bus);s.buffer=NB;f.type=o.type||'lowpass';f.Q.value=o.q||.7;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);g.gain.setValueAtTime(o.atk?.0001:vol,t);if(o.atk)g.gain.exponentialRampToValueAtTime(vol,t+o.atk);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);live(t+dur);s.start(t,Math.random()*.5,dur+.05)}
function tone(f0,f1,dur,vol,type,o={}){if(!save.snd||!ac()||!room(o))return;const t=(o.at||AC.currentTime)+(o.dl||0),s=AC.createOscillator(),g=out(o.pan,o.rev,o.bus);s.type=type||'sine';s.frequency.setValueAtTime(f0,t);if(f1!==f0)s.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(o.atk?.0001:vol,t);if(o.atk)g.gain.exponentialRampToValueAtTime(vol,t+o.atk);g.gain.exponentialRampToValueAtTime(.0001,t+dur);let n=s;if(o.cut){n=AC.createBiquadFilter();n.type='lowpass';n.frequency.value=o.cut;s.connect(n)}n.connect(g);live(t+dur);s.start(t);s.stop(t+dur+.03)}
/* --- grabaciones --- */
const SN={},SG={},SNN='pis0 pis1 fus0 fus1 asa0 asa1 asa2 ame0 ame1 ame2 lej0 lej1 lek0 lan exp0 exp1 peq0 imp0 imp1 imp2 met0 met1 met2 tie0 tie1 tie2 cae0 cae1 cas car tru'.split(' ');let sndL=null;
function loadSnd(){if(sndL)return;sndL=Promise.all(SNN.map(n=>fetch('snd/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((ok,no)=>{const p=AC.decodeAudioData(b,ok,no);if(p&&p.catch)p.catch(no)})).then(b=>{SN[n]=b;const g=n.replace(/\d+$/,'');(SG[g]=SG[g]||[]).push(b)}).catch(()=>{})))}
/* v: volumen · p: tono · pan: posición · cut: filtro de distancia (Hz) · rev: envío al eco · max: voces simultáneas de ese grupo */
function play(n,o={}){if(!save.snd||!ac()||!room())return false;const k=SG[n],b=SN[n]||(k&&k[Math.floor(Math.random()*k.length)]);if(!b)return false;let c=0;for(const v of VO)if(v[1]===n)c++;if(c>=(o.max||4))return true;
  const t=AC.currentTime+(o.dl||0),s=AC.createBufferSource(),g=out(o.pan),d=Math.min(o.dur||9,b.duration);s.buffer=b;s.playbackRate.value=(o.p||1)*rnd(.96,1.045);const v=(o.v===undefined?1:o.v)*rnd(.88,1.08);g.gain.value=v;if(o.dur){g.gain.setValueAtTime(v,t+d*.55);g.gain.exponentialRampToValueAtTime(.0001,t+d)}
  if(o.cut&&o.cut<9000){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=o.cut;s.connect(f);f.connect(g)}else s.connect(g);live(t+d,n);s.start(t);if(o.dur)s.stop(t+d+.02);return true}
/* distancia: d 0 (junto a los sacos) a 1 (fondo) -> volumen y agudos que se pierden por el aire */
const far=d=>({v:1/(1+d*2.6),cut:15000*Math.pow(.09,d)}),dOf=y=>y===undefined?0:clamp(1-y/BARR,0,1);
let lastHit=0,lastE=0;
const GUN=[0,{v:.16,f:4200,d:.1,th:210},{v:.17,f:3600,d:.13,th:150},{v:.15,f:4600,d:.1,th:170},{v:.13,f:5200,d:.075,th:190},{v:.22,f:1500,d:.2,th:90}];
const sfx={
  shot:(tier=1,x)=>{const g=GUN[tier],p=rnd(.92,1.09),pan=panOf(x);noise(.018,9000,5000,g.v*.9,{type:'highpass',pan});noise(g.d,g.f*p,380,g.v,{pan});tone(g.th*p,48,g.d*.9,g.v*1.1,'sine',{pan});tone(2600,1900,.03,.012,'square',{pan,dl:.05})},
  enemy:x=>{const n=performance.now();if(n-lastE<110)return;lastE=n;noise(.13,1900,260,.055,{pan:panOf(x)});tone(120,50,.08,.04,'sine',{pan:panOf(x)})},
  hit:x=>{const n=performance.now();if(n-lastHit<45)return;lastHit=n;noise(.05,1500*rnd(.8,1.3),420,.08,{q:2,type:'bandpass',pan:panOf(x)})},
  shield:x=>{const n=performance.now();if(n-lastHit<45)return;lastHit=n;tone(1900*rnd(.9,1.1),1500,.12,.05,'triangle',{pan:panOf(x)});tone(3100,2800,.07,.02,'sine',{pan:panOf(x)})},
  boom:x=>{const pan=panOf(x);noise(.05,8000,1200,.45,{pan});noise(1.15,1300,45,.6,{pan});tone(105,24,.75,.6,'sine',{pan});noise(1.5,3200,500,.05,{type:'bandpass',dl:.25,pan,atk:.1})},
  small:x=>{noise(.28,1100,90,.26,{pan:panOf(x)});tone(120,40,.2,.2,'sine',{pan:panOf(x)})},
  whistle:()=>{tone(1700,380,.6,.045,'sine',{rev:.4});tone(1500,340,.7,.03,'triangle',{dl:.12})},
  down:x=>{noise(.2,600,110,.14,{pan:panOf(x)});noise(.08,2400,900,.04,{type:'bandpass',dl:.07,pan:panOf(x)})},
  bag:x=>noise(.09,900,250,.07,{pan:panOf(x)}),
  ok:(n=0)=>[0,4,7,12].forEach((s,i)=>tone(392*2**((s+Math.min(n,5)*2)/12),392*2**((s+Math.min(n,5)*2)/12),.34,.085,'triangle',{dl:i*.07})),
  bad:()=>{tone(196,185,.5,.1,'triangle',{rev:.5,cut:900});tone(147,131,.7,.12,'triangle',{dl:.16,cut:900})},
  paper:()=>{noise(.16,2500,5200,.09,{type:'bandpass',q:.8});noise(.22,3600,1800,.07,{type:'bandpass',dl:.13});tone(880,1320,.35,.03,'sine',{dl:.05})},
  click:()=>noise(.03,3000,1500,.06,{type:'bandpass'}),
  warn:()=>[0,.16,.32].forEach(d=>tone(920,920,.09,.05,'square',{dl:d,cut:2400})),
  beat:()=>{tone(62,40,.16,.35,'sine');tone(56,36,.18,.26,'sine',{dl:.22})},
  radio:()=>{noise(.07,2400,2000,.05,{type:'bandpass',q:4});noise(.35,1500,1300,.025,{type:'bandpass',q:6,dl:.08});noise(.05,2600,2200,.05,{type:'bandpass',q:4,dl:.44})},
  thunder:()=>{noise(.12,3500,600,.22,{rev:.8});noise(2.4,320,38,.55,{rev:.9,dl:.06})},
  win:()=>[[0,4,7],[5,9,12],[7,11,14],[12,16,19]].forEach((c,i)=>c.forEach(s=>tone(261.6*2**(s/12),261.6*2**(s/12),i===3?1.5:.32,.07,'sawtooth',{dl:i*.24,cut:2600,atk:.02}))),
  lose:()=>[[0,3,7],[-2,1,5],[-5,-2,2]].forEach((c,i)=>c.forEach(s=>tone(196*2**(s/12),196*2**(s/12),i===2?1.7:.5,.07,'sawtooth',{dl:i*.42,cut:900,atk:.04})))};

/* versiones grabadas; si aún no están, responde la sintetizada */
{const S={...sfx},P=(k,f)=>{sfx[k]=(...a)=>{if(!f(...a)&&S[k])S[k](...a)}};
 const GN=[0,['pis',.62,.85],['fus',.6,.95],['asa',.56,.8],['ame',.5,.5],['lan',.95,0]];
 let lastS=0;P('shot',(t=1,x)=>{const nw=performance.now();if(nw-lastS<55)return true;lastS=nw;const g=GN[t],ok=play(g[0],{v:g[1],pan:panOf(x),dur:g[2]||0,max:4});if(ok&&t!==5&&Math.random()<.3)play('cas',{v:.05,dl:rnd(.35,.6),pan:panOf(x),p:rnd(.9,1.2),max:3});return ok});
 P('enemy',(x,y)=>{const n=performance.now();if(n-lastE<90)return true;const d=dOf(y),f=far(.35+d*.65);lastE=n;const ok=play(Math.random()<.55?'lek0':'lej',{v:f.v*.62,cut:f.cut,pan:panOf(x)*.9,max:4});if(ok&&Math.random()<.22)zip(x);return ok});
 P('hit',x=>{const n=performance.now();if(n-lastHit<50)return true;lastHit=n;return play('imp',{v:.3,cut:3200,pan:panOf(x),max:4})});
 P('shield',x=>{const n=performance.now();if(n-lastHit<45)return true;lastHit=n;const ok=play('met',{v:.26,p:rnd(.85,1.5),pan:panOf(x),max:4});if(ok&&Math.random()<.25)ric(x);return ok});
 P('boom',(x,y)=>{const d=dOf(y),f=far(d*.7);return play('exp',{v:1.25*f.v+.25,cut:Math.max(900,f.cut),pan:panOf(x),max:4})&&(tone(70,24,.9,.5*f.v,'sine',{pan:panOf(x)}),[.5,.8,1.05].forEach(k=>play('tie',{v:.12,dl:k+rnd(0,.3),pan:panOf(x)+rnd(-.3,.3),max:3})),true)});
 P('small',(x,y)=>play('peq0',{v:.6,pan:panOf(x),max:4}));
 P('bag',x=>play('tie',{v:.24,pan:panOf(x),max:4}));
 P('thunder',()=>play('tru',{v:.9,max:2}));
 P('radio',()=>{S.radio();return play('car',{v:.5,dl:.25,max:1})||true});
 sfx.fall=(x,z=-10)=>{const d=clamp(-z/46,0,1),f=far(d);play('cae',{v:.55*f.v,cut:Math.min(9000,f.cut),pan:panOf(x),max:4})||S.down(x)};
 sfx.clank=(x,z=-10)=>{const f=far(clamp(-z/46,0,1));play('met1',{v:.13*f.v,p:.7,cut:f.cut,pan:panOf(x),max:3})}}
/* silbido de una bala que pasa cerca y rebote metálico */
function zip(x){const p=panOf(x);noise(.16,5200,1500,.09,{type:'bandpass',q:3,pan:p,dl:.06});noise(.02,9000,6000,.1,{type:'highpass',pan:p,dl:.05})}
function ric(x){tone(rnd(2600,3400),rnd(900,1300),.38,.028,'sine',{pan:panOf(x),atk:.01})}

/* el audio se duerme con la pestaña oculta y vuelve al primer toque (en iPhone se interrumpe con llamadas o al bloquear) */
document.addEventListener('visibilitychange',()=>{if(AC)(document.hidden?AC.suspend():AC.resume()).catch(()=>{})});
addEventListener('pointerdown',()=>{if(save.snd)ac()},{passive:true,capture:true});
