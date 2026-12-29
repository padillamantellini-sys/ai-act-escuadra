/* ---------- sonido: todo se sintetiza en el momento, sin archivos ----------
   Buses: efectos (con reverberación), ambiente y música. La música sube de intensidad con el combate y se amortigua al leer. */
let AC=null,BUS=null,NB=null;
function ac(){if(!save.snd&&!save.mus)return null;try{if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=5;c.release.value=.18;c.connect(AC.destination);
    NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const ir=AC.createBuffer(2,AC.sampleRate*1.9,AC.sampleRate);for(let k=0;k<2;k++){const q=ir.getChannelData(k);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,3.2)}
    const g=v=>{const n=AC.createGain();n.gain.value=v;return n},rv=AC.createConvolver();rv.buffer=ir;const wet=g(.32);rv.connect(wet);wet.connect(c);
    const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=9000;lp.connect(c);
    BUS={fx:g(1.5),rev:rv,mus:g(0),amb:g(0),lp};BUS.fx.connect(c);BUS.mus.connect(lp);BUS.amb.connect(lp)}
  if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
const panOf=x=>x===undefined?0:clamp((x/640-.5)*1.5,-.8,.8);
function out(pan,send,bus){const n=AC.createGain();let o=n;if(pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=pan;n.connect(p);o=p}o.connect(bus||BUS.fx);if(send){const s=AC.createGain();s.gain.value=send;o.connect(s);s.connect(BUS.rev)}return n}
/* tope de voces: si el audio está en pausa o saturado, no se acumulan nodos */
let VO=0;const room=o=>AC.state==='running'&&VO<(o.bus?110:80),live=s=>{VO++;s.onended=()=>VO--};
function noise(dur,f0,f1,vol,o={}){if(!(o.bus||save.snd)||!ac()||!room(o))return;const t=(o.at||AC.currentTime)+(o.dl||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=out(o.pan,o.rev,o.bus);s.buffer=NB;f.type=o.type||'lowpass';f.Q.value=o.q||.7;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);g.gain.setValueAtTime(o.atk?.0001:vol,t);if(o.atk)g.gain.exponentialRampToValueAtTime(vol,t+o.atk);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);live(s);s.start(t,Math.random()*.5,dur+.05)}
function tone(f0,f1,dur,vol,type,o={}){if(!(o.bus||save.snd)||!ac()||!room(o))return;const t=(o.at||AC.currentTime)+(o.dl||0),s=AC.createOscillator(),g=out(o.pan,o.rev,o.bus);s.type=type||'sine';s.frequency.setValueAtTime(f0,t);if(f1!==f0)s.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(o.atk?.0001:vol,t);if(o.atk)g.gain.exponentialRampToValueAtTime(vol,t+o.atk);g.gain.exponentialRampToValueAtTime(.0001,t+dur);let n=s;if(o.cut){n=AC.createBiquadFilter();n.type='lowpass';n.frequency.value=o.cut;s.connect(n)}n.connect(g);live(s);s.start(t);s.stop(t+dur+.03)}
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

/* música: percusión, bajo, cuerdas y metales por capas */
const ROOT=[45,43,45,40,41,38,43,40,38],MODE=[[0,3,7],[-4,0,3],[-2,2,5],[0,3,7]];
let mStep=0,mNext=0,mTimer=0,mInt=0,ambN=[];
const hz=n=>440*2**((n-69)/12);
function musicStart(){musicStop();if(!ac())return;mStep=0;mNext=AC.currentTime+.1;mTimer=setInterval(musicTick,60);ambience()}
function musicStop(){clearInterval(mTimer);mTimer=0;ambN.forEach(n=>{try{n.stop()}catch(e){}});ambN=[];if(BUS){BUS.mus.gain.setTargetAtTime(0,AC.currentTime,.15);BUS.amb.gain.setTargetAtTime(0,AC.currentTime,.15)}}
function musicTick(){if(!G||!AC||!BUS)return;const quiz=G.state!=='play',t=AC.currentTime;
  BUS.mus.gain.setTargetAtTime(save.mus?(quiz?.42:.8):0,t,.3);BUS.amb.gain.setTargetAtTime(save.snd?(quiz?.4:1):0,t,.3);BUS.lp.frequency.setTargetAtTime(quiz?650:11000,t,.18);
  const near=G.enemies.filter(e=>e.y>BARR*.55).length,want=G.boss?3.4:quiz?0:clamp(.5+G.enemies.length*.16+near*.4+(G.lives<3?.5:0),0,3);mInt+=(want-mInt)*.05;
  if(document.hidden||!save.mus){mNext=Math.max(mNext,t+.1);return}
  const s16=60/(G.boss?126:96+G.li*2)/4;while(mNext<t+.2){beatAt(mStep++,mNext,s16);mNext+=s16}}
function beatAt(n,t,s){const b=BUS.mus,q=n%16,bar=Math.floor(n/16),r=ROOT[G.li],ch=MODE[Math.floor(bar/2)%4],o={bus:b,at:t};
  if(n%32===0)for(const c of ch){tone(hz(r+12+c),hz(r+12+c),s*33,.05,'sawtooth',{...o,cut:520+mInt*260,atk:s*6,rev:.5});tone(hz(r+12+c)*1.004,hz(r+12+c)*1.004,s*33,.04,'sawtooth',{...o,cut:480+mInt*220,atk:s*8})}
  if(q===0||(mInt>.8&&q===10)||(mInt>1.8&&q===6)){tone(92,38,.34,.5,'sine',o);noise(.07,900,120,.12,{...o})}
  if(mInt>.9&&(q===4||q===12)){noise(.16,2600,900,.13,{...o,type:'bandpass',q:.6,rev:.35});tone(190,120,.09,.09,'triangle',o)}
  if(mInt>1.3&&q>11&&bar%2)noise(.07,2600,1200,.05+.02*(q-11),{...o,type:'bandpass',q:.6});
  if(mInt>.6&&n%2===0)noise(.03,9000,7000,q%4===0?.035:.02,{...o,type:'highpass'});
  if(mInt>1.1&&[0,3,6,8,11,14].includes(q))tone(hz(r-12+ch[0]),hz(r-12+ch[0]),s*1.7,.2,'sawtooth',{...o,cut:300+mInt*170});
  if(mInt>1.9&&q%4===2){const k=ch[(bar+q)%3];tone(hz(r+24+k),hz(r+24+k),s*1.4,.045,'square',{...o,cut:1500,rev:.4})}
  if(mInt>2.5&&(q===0||q===7))for(const c of ch)tone(hz(r+c),hz(r+c),s*(q?5:3),.075,'sawtooth',{...o,cut:1300,atk:.02,rev:.4})}
/* ambiente propio de cada mapa */
function loop(f,type,q,vol,lfo,depth){const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;s.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.value=vol;s.connect(b);b.connect(g);g.connect(BUS.amb);s.start();ambN.push(s);if(lfo){const o=AC.createOscillator(),k=AC.createGain();o.frequency.value=lfo;k.gain.value=depth;o.connect(k);k.connect(b.frequency);o.start();ambN.push(o)}}
function ambience(){const f=LIGHT[G.li].fx;if(f==='rain'){loop(2600,'bandpass',.4,.2);loop(420,'lowpass',.5,.16)}else loop(f==='snow'?620:380,'bandpass',.9,f==='snow'||f==='dust'?.24:.13,.11,f==='snow'?320:190);if(f==='ember')loop(110,'lowpass',.8,.35,.2,40)}
function ambTick(dt){if(!AC||!G||!save.snd)return;G.ab=(G.ab||1)-dt;if(G.ab>0)return;const f=LIGHT[G.li].fx,p=rnd(-.8,.8),o={bus:BUS.amb,pan:p,rev:.7};G.ab=rnd(1.2,4);
  if(f==='leaf'||f==='cloud'){const b=rnd(2300,3400);for(let i=0;i<3;i++)tone(b*rnd(.9,1.1),b*rnd(1.1,1.35),.09,.035,'sine',{...o,dl:i*.13})}
  else if(f==='fly'||f==='mist'){for(let i=0;i<5;i++)tone(4300,4200,.035,.02,'triangle',{...o,dl:i*.06});if(Math.random()<.35)tone(170,120,.22,.09,'sawtooth',{...o,cut:600,dl:.3})}
  else if(f==='ember'){for(let i=0;i<4;i++)noise(.03,3000,1500,.09,{...o,type:'bandpass',dl:rnd(0,.5)});G.ab=rnd(.4,1.4)}
  else if(f==='dust')tone(900,620,.7,.02,'sine',{...o,atk:.1});
  if(Math.random()<.22)noise(1.3,240,50,.2,{bus:BUS.amb,pan:p,rev:.9})}
