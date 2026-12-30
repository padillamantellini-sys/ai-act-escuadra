/* ---------- sonido ----------
   Grabaciones reales (snd/*.mp3, CC0) con variación de tono, posición y distancia. Mientras no hayan cargado, se usa la versión sintetizada.
   Dos buses: efectos (con reverberación del lugar) y ambiente. No hay música. */
let AC=null,BUS=null,NB=null;
function ac(){if(!save.snd)return null;try{if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=5;c.release.value=.18;c.connect(AC.destination);
    NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const ir=AC.createBuffer(2,AC.sampleRate*1.9,AC.sampleRate);for(let k=0;k<2;k++){const q=ir.getChannelData(k);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,3.2)}
    const g=v=>{const n=AC.createGain();n.gain.value=v;return n},rv=AC.createConvolver();rv.buffer=ir;const wet=g(.32);rv.connect(wet);wet.connect(c);loadSnd();
    const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=9000;lp.connect(c);
    BUS={fx:g(1.5),rev:rv,wet,amb:g(0),lp};BUS.fx.connect(c);BUS.amb.connect(lp)}
  if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
const panOf=x=>x===undefined?0:clamp((x/640-.5)*1.5,-.8,.8);
function out(pan,send,bus){const n=AC.createGain();let o=n;if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;n.connect(p);o=p}o.connect(bus||BUS.fx);if(send){const s=AC.createGain();s.gain.value=send;o.connect(s);s.connect(BUS.rev)}return n}
/* tope de voces: si el audio está en pausa o saturado, no se acumulan nodos */
let VO=0;const room=o=>AC.state==='running'&&VO<(o.bus?110:80),live=s=>{VO++;s.onended=()=>VO--};
function noise(dur,f0,f1,vol,o={}){if(!(o.bus||save.snd)||!ac()||!room(o))return;const t=(o.at||AC.currentTime)+(o.dl||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=out(o.pan,o.rev,o.bus);s.buffer=NB;f.type=o.type||'lowpass';f.Q.value=o.q||.7;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);g.gain.setValueAtTime(o.atk?.0001:vol,t);if(o.atk)g.gain.exponentialRampToValueAtTime(vol,t+o.atk);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);live(s);s.start(t,Math.random()*.5,dur+.05)}
function tone(f0,f1,dur,vol,type,o={}){if(!(o.bus||save.snd)||!ac()||!room(o))return;const t=(o.at||AC.currentTime)+(o.dl||0),s=AC.createOscillator(),g=out(o.pan,o.rev,o.bus);s.type=type||'sine';s.frequency.setValueAtTime(f0,t);if(f1!==f0)s.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(o.atk?.0001:vol,t);if(o.atk)g.gain.exponentialRampToValueAtTime(vol,t+o.atk);g.gain.exponentialRampToValueAtTime(.0001,t+dur);let n=s;if(o.cut){n=AC.createBiquadFilter();n.type='lowpass';n.frequency.value=o.cut;s.connect(n)}n.connect(g);live(s);s.start(t);s.stop(t+dur+.03)}
/* --- grabaciones --- */
const SN={},SNN='pis0 pis1 fus0 fus1 asa0 asa1 asa2 ame0 ame1 ame2 lej0 lej1 lek0 lan exp0 exp1 peq0 imp0 imp1 imp2 met0 met1 met2 tie0 tie1 tie2 cae0 cae1 cas car tru amb_dia amb_gri amb_llu amb_vie amb_fue amb_fre'.split(' ');let sndL=null;
function loadSnd(){if(sndL)return;sndL=Promise.all(SNN.map(n=>fetch('snd/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((ok,no)=>{const p=AC.decodeAudioData(b,ok,no);if(p&&p.catch)p.catch(no)})).then(b=>{SN[n]=b}).catch(()=>{}))).then(()=>{if(G&&mTimer)ambience()})}
/* v: volumen · p: tono · pan: posición · cut: filtro de distancia (Hz) · rev: envío al eco · max: voces simultáneas de ese grupo */
const VG={};function play(n,o={}){if(!save.snd||!ac()||!room(o))return false;const m=n.match(/^[a-z_]+/)[0],k=SNN.filter(x=>x.replace(/\d+$/,'')===n&&SN[x]),b=SN[n]||(k.length&&SN[k[Math.floor(Math.random()*k.length)]]);if(!b)return false;if((VG[m]||0)>=(o.max||8))return true;
  const t=AC.currentTime+(o.dl||0),s=AC.createBufferSource(),g=out(o.pan,o.rev,o.bus);s.buffer=b;s.playbackRate.value=(o.p||1)*rnd(.96,1.045);g.gain.value=(o.v===undefined?1:o.v)*rnd(.88,1.08);if(o.dur){g.gain.setValueAtTime(g.gain.value,t+o.dur*.55);g.gain.exponentialRampToValueAtTime(.0001,t+o.dur)}
  if(o.cut){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=o.cut;f.Q.value=.4;s.connect(f);f.connect(g)}else s.connect(g);VO++;VG[m]=(VG[m]||0)+1;s.onended=()=>{VO--;VG[m]--};s.start(t);if(o.dur)s.stop(t+o.dur+.02);return true}
/* distancia: d 0 (junto a los sacos) a 1 (fondo) -> volumen y agudos que se pierden por el aire */
const far=d=>({v:1/(1+d*2.6),cut:15000*Math.pow(.09,d)}),dOf=y=>y===undefined?0:clamp(1-y/BARR,0,1);
const REV=[.3,.42,.22,.24,.26,.5,.28,.34,.85];
let lastHit=0,lastE=0;
const GUN=[0,{v:.16,f:4200,d:.1,th:210},{v:.17,f:3600,d:.13,th:150},{v:.15,f:4600,d:.1,th:170},{v:.13,f:5200,d:.075,th:190},{v:.22,f:1500,d:.2,th:90}];
const sfx={
  shot:(tier=1,x)=>{const g=GUN[tier],p=rnd(.92,1.09),pan=panOf(x);noise(.018,9000,5000,g.v*.9,{type:'highpass',pan});noise(g.d,g.f*p,380,g.v,{pan,rev:.5});tone(g.th*p,48,g.d*.9,g.v*1.1,'sine',{pan});tone(2600,1900,.03,.012,'square',{pan,dl:.05})},
  enemy:x=>{const n=performance.now();if(n-lastE<110)return;lastE=n;noise(.13,1900,260,.055,{pan:panOf(x),rev:.9});tone(120,50,.08,.04,'sine',{pan:panOf(x)})},
  hit:x=>{const n=performance.now();if(n-lastHit<45)return;lastHit=n;noise(.05,1500*rnd(.8,1.3),420,.08,{q:2,type:'bandpass',pan:panOf(x)})},
  shield:x=>{const n=performance.now();if(n-lastHit<45)return;lastHit=n;tone(1900*rnd(.9,1.1),1500,.12,.05,'triangle',{pan:panOf(x),rev:.4});tone(3100,2800,.07,.02,'sine',{pan:panOf(x)})},
  boom:x=>{const pan=panOf(x);noise(.05,8000,1200,.45,{pan});noise(1.15,1300,45,.6,{pan,rev:.8});tone(105,24,.75,.6,'sine',{pan});noise(1.5,3200,500,.05,{type:'bandpass',dl:.25,pan,atk:.1})},
  small:x=>{noise(.28,1100,90,.26,{pan:panOf(x),rev:.5});tone(120,40,.2,.2,'sine',{pan:panOf(x)})},
  whistle:()=>{tone(1700,380,.6,.045,'sine',{rev:.4});tone(1500,340,.7,.03,'triangle',{dl:.12,rev:.4})},
  down:x=>{noise(.2,600,110,.14,{pan:panOf(x)});noise(.08,2400,900,.04,{type:'bandpass',dl:.07,pan:panOf(x)})},
  bag:x=>noise(.09,900,250,.07,{pan:panOf(x)}),
  ok:(n=0)=>[0,4,7,12].forEach((s,i)=>tone(392*2**((s+Math.min(n,5)*2)/12),392*2**((s+Math.min(n,5)*2)/12),.34,.085,'triangle',{dl:i*.07,rev:.5})),
  bad:()=>{tone(196,185,.5,.1,'triangle',{rev:.5,cut:900});tone(147,131,.7,.12,'triangle',{dl:.16,rev:.5,cut:900})},
  paper:()=>{noise(.16,2500,5200,.09,{type:'bandpass',q:.8});noise(.22,3600,1800,.07,{type:'bandpass',dl:.13});tone(880,1320,.35,.03,'sine',{dl:.05,rev:.7})},
  click:()=>noise(.03,3000,1500,.06,{type:'bandpass'}),
  warn:()=>[0,.16,.32].forEach(d=>tone(920,920,.09,.05,'square',{dl:d,cut:2400,rev:.3})),
  beat:()=>{tone(62,40,.16,.35,'sine');tone(56,36,.18,.26,'sine',{dl:.22})},
  radio:()=>{noise(.07,2400,2000,.05,{type:'bandpass',q:4});noise(.35,1500,1300,.025,{type:'bandpass',q:6,dl:.08});noise(.05,2600,2200,.05,{type:'bandpass',q:4,dl:.44})},
  thunder:()=>{noise(.12,3500,600,.22,{rev:.8});noise(2.4,320,38,.55,{rev:.9,dl:.06})},
  win:()=>[[0,4,7],[5,9,12],[7,11,14],[12,16,19]].forEach((c,i)=>c.forEach(s=>tone(261.6*2**(s/12),261.6*2**(s/12),i===3?1.5:.32,.07,'sawtooth',{dl:i*.24,rev:.7,cut:2600,atk:.02}))),
  lose:()=>[[0,3,7],[-2,1,5],[-5,-2,2]].forEach((c,i)=>c.forEach(s=>tone(196*2**(s/12),196*2**(s/12),i===2?1.7:.5,.07,'sawtooth',{dl:i*.42,rev:.7,cut:900,atk:.04})))};

/* versiones grabadas; si aún no están, responde la sintetizada */
{const S={...sfx},rv=()=>REV[G?G.li:0],P=(k,f)=>{sfx[k]=(...a)=>{if(!f(...a)&&S[k])S[k](...a)}};
 const GN=[0,['pis',.62,.85],['fus',.6,.95],['asa',.56,.8],['ame',.5,.5],['lan',.95,0]];
 P('shot',(t=1,x)=>{const g=GN[t],ok=play(g[0],{v:g[1],pan:panOf(x),rev:rv()*.55,dur:g[2]||0,max:t===4?9:7});if(ok&&t!==5&&Math.random()<.3)play('cas',{v:.05,dl:rnd(.35,.6),pan:panOf(x),p:rnd(.9,1.2),max:3});return ok});
 P('enemy',(x,y)=>{const n=performance.now();if(n-lastE<90)return true;const d=dOf(y),f=far(.35+d*.65);lastE=n;const ok=play(Math.random()<.55?'lek0':'lej',{v:f.v*.62,cut:f.cut,pan:panOf(x)*.9,rev:rv()*(.5+d),max:5});if(ok&&Math.random()<.22)zip(x);return ok});
 P('hit',x=>{const n=performance.now();if(n-lastHit<50)return true;lastHit=n;return play('imp',{v:.3,cut:3200,pan:panOf(x),max:4})});
 P('shield',x=>{const n=performance.now();if(n-lastHit<45)return true;lastHit=n;const ok=play('met',{v:.26,p:rnd(.85,1.5),pan:panOf(x),rev:.3,max:4});if(ok&&Math.random()<.25)ric(x);return ok});
 P('boom',(x,y)=>{const d=dOf(y),f=far(d*.7);return play('exp',{v:1.25*f.v+.25,cut:Math.max(900,f.cut),pan:panOf(x),rev:rv(),max:5})&&(tone(70,24,.9,.5*f.v,'sine',{pan:panOf(x)}),[.5,.8,1.05].forEach(k=>play('tie',{v:.12,dl:k+rnd(0,.3),pan:panOf(x)+rnd(-.3,.3),max:6})),true)});
 P('small',(x,y)=>play('peq0',{v:.6,pan:panOf(x),rev:rv()*.6,max:4}));
 P('bag',x=>play('tie',{v:.24,pan:panOf(x),max:4}));
 P('thunder',()=>play('tru',{v:.9,rev:.5,max:2}));
 P('radio',()=>{S.radio();return play('car',{v:.5,dl:.25,max:1})||true});
 sfx.fall=(x,z=-10)=>{const d=clamp(-z/46,0,1),f=far(d);play('cae',{v:.55*f.v,cut:Math.min(9000,f.cut),pan:panOf(x),max:4})||S.down(x)};
 sfx.clank=(x,z=-10)=>{const f=far(clamp(-z/46,0,1));play('met1',{v:.13*f.v,p:.7,cut:f.cut,pan:panOf(x),max:3})}}
/* silbido de una bala que pasa cerca y rebote metálico */
function zip(x){const p=panOf(x);noise(.16,5200,1500,.09,{type:'bandpass',q:3,pan:p,dl:.06});noise(.02,9000,6000,.1,{type:'highpass',pan:p,dl:.05})}
function ric(x){tone(rnd(2600,3400),rnd(900,1300),.38,.028,'sine',{pan:panOf(x),rev:.6,atk:.01})}

/* ambiente: suena durante el combate y se amortigua al leer */
let mTimer=0,ambN=[];
function ambStart(){ambStop();if(!ac())return;mTimer=setInterval(ambMix,80);ambience()}
function ambStop(){clearInterval(mTimer);mTimer=0;ambN.forEach(n=>{try{n.stop()}catch(e){}});ambN=[];if(BUS)BUS.amb.gain.setTargetAtTime(0,AC.currentTime,.15)}
function ambMix(){if(!G||!AC||!BUS)return;const quiz=G.state!=='play',t=AC.currentTime;BUS.amb.gain.setTargetAtTime(save.snd?(quiz?.4:1):0,t,.3);BUS.lp.frequency.setTargetAtTime(quiz?650:11000,t,.18)}
/* ambiente propio de cada mapa */
function loop(f,type,q,vol,lfo,depth){const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=vol;s.connect(b);b.connect(g);g.connect(BUS.amb);s.start();ambN.push(s);if(lfo){const o=AC.createOscillator(),k=AC.createGain();o.frequency.value=lfo;k.gain.value=depth;o.connect(k);k.connect(b.frequency);o.start();ambN.push(o)}}
function bed(n,vol,cut){const b=SN['amb_'+n];if(!b)return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.loop=true;s.loopStart=.06;s.loopEnd=b.duration-.06;g.gain.value=vol;if(cut){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;s.connect(f);f.connect(g)}else s.connect(g);g.connect(BUS.amb);s.start(0,Math.random()*b.duration*.8);ambN.push(s)}
/* capas por mapa: naturaleza + frente lejano */
const BEDS=[[['dia',.5]],[['vie',.2,2200],['dia',.12]],[['vie',.3]],[['vie',.32,1500]],[['gri',.16],['dia',.22]],[['vie',.24,700],['fue',1.1]],[['dia',.5],['vie',.07]],[['gri',.24]],[['llu',.5],['fue',.5]]];
function ambience(){ambN.forEach(n=>{try{n.stop()}catch(e){}});ambN=[];BUS.wet.gain.value=.26+REV[G.li]*.4;if(SN.amb_fre){for(const b of BEDS[G.li])bed(...b);bed('fre',.5);return}
  const f=LIGHT[G.li].fx;if(f==='rain'){loop(2600,'bandpass',.4,.2);loop(420,'lowpass',.5,.16)}else loop(f==='snow'?620:380,'bandpass',.9,f==='snow'||f==='dust'?.24:.13,.11,f==='snow'?320:190);if(f==='ember')loop(110,'lowpass',.8,.35,.2,40)}
function ambTick(dt){if(!AC||!G||!save.snd||SN.amb_fre)return;G.ab=(G.ab||1)-dt;if(G.ab>0)return;const f=LIGHT[G.li].fx,p=rnd(-.8,.8),o={bus:BUS.amb,pan:p,rev:.7};G.ab=rnd(1.2,4);
  if(f==='leaf'||f==='cloud'){const b=rnd(2300,3400);for(let i=0;i<3;i++)tone(b*rnd(.9,1.1),b*rnd(1.1,1.35),.09,.035,'sine',{...o,dl:i*.13})}
  else if(f==='fly'||f==='mist'){for(let i=0;i<5;i++)tone(4300,4200,.035,.02,'triangle',{...o,dl:i*.06});if(Math.random()<.35)tone(170,120,.22,.09,'sawtooth',{...o,cut:600,dl:.3})}
  else if(f==='ember'){for(let i=0;i<4;i++)noise(.03,3000,1500,.09,{...o,type:'bandpass',dl:rnd(0,.5)});G.ab=rnd(.4,1.4)}
  else if(f==='dust')tone(900,620,.7,.02,'sine',{...o,atk:.1});
  if(Math.random()<.22)noise(1.3,240,50,.2,{bus:BUS.amb,pan:p,rev:.9})}
