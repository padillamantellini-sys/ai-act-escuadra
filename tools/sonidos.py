"""Recorta y normaliza las grabaciones CC0 (ver CREDITOS.md) en assets/snd/*.mp3. Uso: python3 tools/sonidos.py CARPETA_ORIGENES SALIDA"""
import subprocess,sys,numpy as np,os,glob
S,O=sys.argv[1:3];SR=44100;F=S+'/FreeFirearmsSFXLibrary/Prepared SFX/';Z=S+'/opengameart-sound-effect'
def rd(f):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy();assert len(a),f;return a
def lp(a,f0,n=2):
    k=1-np.exp(-2*np.pi*f0/SR);X=np.fft.rfft(a);fr=np.fft.rfftfreq(len(a),1/SR);return np.fft.irfft(X/np.sqrt(1+(fr/f0)**(2*n)),len(a)).astype(np.float32)
def hp(a,f0,n=2):
    X=np.fft.rfft(a);fr=np.fft.rfftfreq(len(a),1/SR);return np.fft.irfft(X*((fr/f0)**n/np.sqrt(1+(fr/f0)**(2*n))),len(a)).astype(np.float32)
def env(a,ms=4):n=int(SR*ms/1000);return np.sqrt(np.convolve(a*a,np.ones(n)/n,'same'))
def hits(a,gap=.6,th=.3):
    e=env(a);t=e.max()*th;r=[];i=0
    while i<len(e):
        if e[i]>t:r.append(i);i+=int(gap*SR)
        else:i+=1
    return r
def wr(n,a,pk=.89,br=96,fi=.001,fo=.06):
    a=a-a.mean();a=a/np.abs(a).max()*pk;k=int(fi*SR);a[:k]*=np.linspace(0,1,k);k=min(len(a),int(fo*SR));a[-k:]*=np.linspace(1,0,k)
    p=f'{O}/{n}.mp3';subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a',f'{br}k',p],input=a.astype(np.float32).tobytes(),check=True);print(f'{n:9s} {len(a)/SR:5.2f}s {os.path.getsize(p)//1024:4d} KB  rms {20*np.log10(np.sqrt((a*a).mean())):.1f} dB')
def dec(a,k):return a*np.exp(-np.arange(len(a))/SR*k)
def shots(n,f,d,k,cnt,skip=0):
    a=rd(F+f);h=hits(a);print('  ',f,'disparos en',[round(x/SR,2) for x in h]);h=h[skip:]
    for i in range(cnt):
        t=h[i%len(h)];s=a[max(0,t-int(.004*SR)):t+int(d*SR)].copy()
        nx=[q for q in h if q>t+int(.05*SR)];
        if nx:s=s[:max(int(.25*SR),nx[0]-t-int(.01*SR))]
        if i>=len(h):s=np.interp(np.arange(0,len(s),1.035),np.arange(len(s)),s).astype(np.float32)
        s=np.tanh(dec(s,k)/np.abs(s).max()*2.2);wr(f'{n}{i}',s)
shots('pis','1911/A_42P.wav',.9,3.2,2);shots('fus','AR-15/D_24P.wav',1,3,2);shots('asa','AK-47/C_34P.wav',.8,4,3);shots('ame','AK-47/C_36P.wav',.5,6.5,3)
shots('lej','Mosin Nagant/M_21P.wav',1.8,1.2,2);shots('lek','AK-47/C_28P.wav',1.3,1.6,1)
a=rd(F+'Mossberg/N_26P.wav');t=hits(a)[0];s=a[t:t+int(.9*SR)];wr('lan',np.tanh(lp(np.interp(np.arange(0,len(s),.62),np.arange(len(s)),s),1500)/np.abs(s).max()*3)*np.exp(-np.arange(int(np.ceil(len(s)/.62)))/SR*4))
C=Z+'-9/'
def mix(*L):
    n=max(len(a)+int(d*SR) for a,g,d in L);r=np.zeros(n,np.float32)
    for a,g,d in L:i=int(d*SR);r[i:i+len(a)]+=a/np.abs(a).max()*g
    return r
cf,hw,e1,du=rd(C+'battle-at-sea/cannon_fire_1.ogg'),rd(C+'battle-at-sea/cannon_hit_wall_no_splash.ogg'),rd(C+'explosions-4/explosion1_0.ogg'),rd(Z+'-6/various-sound-effects-0/dull_explosion.wav')
ci=rd(C+'cave-in/cave_in_-_starninjas_0.ogg')
wr('exp0',np.tanh(mix((cf,1.2,0),(e1,.8,0),(hp(ci,500),.16,.45))*1.5)[:int(3.4*SR)],br=112,fo=.6);wr('exp1',np.tanh(mix((du,1.1,0),(cf,.7,.01),(hw,.45,.02),(hp(ci,700),.13,.6))*1.5)[:int(3.2*SR)],br=112,fo=.6)
wr('peq0',np.tanh(mix((rd(C+'explosions-4/explosion3.ogg'),1,0),(du[:int(.8*SR)],.6,0))*1.4)[:int(1.1*SR)],fo=.3)
P=Z+'/150-combat-sound-effects/150gameeffectsounds/01_combat_melee/'
for i in range(3):wr(f'imp{i}',mix((rd(glob.glob(P+f'impact_punch_medium_00{i}*')[0]),1,0),(hp(rd(Z+'-6/various-sound-effects-0/small_rock_impact.wav'),900),.25,0))[:int(.3*SR)])
for i,f in enumerate(['metal-impact-sounds/bing1.wav','metal-impact-sounds/clink3.wav','100-cc0-sfx-2/sfx_100_v2/sfx100v2_metal_hit_01.ogg']):
    if not os.path.exists(C+f):subprocess.run(['git','-C',C,'checkout','-q','HEAD','--',os.path.dirname(f).split('/')[0]])
    wr(f'met{i}',rd(C+f)[:int(.7*SR)],fo=.2)
rng=np.random.default_rng(4)
for i in range(3):# tierra y arena: roca pequeña + siembra
    n=int(.34*SR);z=rng.standard_normal(n).astype(np.float32);wr(f'tie{i}',mix((lp(dec(z,28),1500+500*i),1,0),(hp(rd(C+'sow-seeds/sow_0.ogg'),800)[int(i*.2*SR):int((i*.2+.3)*SR)],.4,.03),(rd(Z+'-6/various-sound-effects-0/tap_stone.wav')[:n],.35,0)))
th=[rd(C+f'metal-impact-sounds/thud{i}.wav') for i in (2,3)];fs=rd(C+'water-splash-and-sand-footsteps/sand_footsteps_0.mp3');h=hits(fs,.4)
for i in range(2):wr(f'cae{i}',mix((lp(th[i],900),1,0),(lp(dec(rng.standard_normal(int(.3*SR)).astype(np.float32),22),220),.9,0),(fs[h[i+1]-500:h[i+1]+int(.45*SR)],.45,.05),(th[1-i][:int(.2*SR)],.3,.14)))
wr('cas',mix((hp(rd(C+'metal-impact-sounds/clink3.wav'),2500),1,0),(hp(rd(C+'metal-impact-sounds/clink1_0.wav'),2500),.5,.11)),fo=.05)
rl=rd(C+'gun-reload-sounds/assaultriflereload1_0.wav');wr('car',rl[hits(rl)[0]-int(.2*SR):] if hits(rl)[0]>.2*SR else rl)
tr=rd(C+'rain-long-thunder/rain-thunder.ogg');k=int(np.argmax(env(tr,200)));wr('tru',hp(tr[max(0,k-int(1*SR)):k+int(6*SR)],25),fi=.3,fo=2.5,br=80)
def loop(n,a,t0,d,x=2,**k):# bucle sin costura
    a=a[int(t0*SR):int((t0+d+x)*SR)].copy();m=int(x*SR);w=np.linspace(0,1,m)**.5;a[:m]=a[:m]*w+a[-m:]*w[::-1];wr(n,a[:-m],pk=.7,fi=.0001,fo=.0001,br=64)
loop('amb_dia',hp(rd(C+'amb-morning-sounds-perfect-loop/amb_morning_0.ogg'),120),5,24);loop('amb_gri',rd(C+'crickets-ambient-noise-loopable/crickets_1.mp3'),0,8.5);loop('amb_llu',rd(Z+'/amb-rain-loop-2/amb_rain2.ogg')[:SR*90],30,20)
loop('amb_vie',hp(rd(Z+'-3/windy-ambient-noise/windy_ambiance_0.ogg')[:SR*100],60),20,24);loop('amb_fue',hp(rd(C+'fireplace-sound-loop/fire.wav'),180),3,12)
# frente lejano: disparos y explosiones grabados, filtrados y con eco largo
ak,mo=rd(F+'AK-47/C_29P.wav'),rd(F+'Mosin Nagant/M_21P.wav');D=30;b=np.zeros(int((D+8)*SR),np.float32)
def put(a,t,g,f0):
    a=lp(a,f0);a=a/np.abs(a).max()*g;i=int(t*SR);j=min(len(b),i+len(a));b[i:j]+=a[:j-i]
for t in (1.5,9,17.2,24):put(ak[:int(5*SR)],t+rng.random(),.4,700)
for t in (4,12.5,14,21,27):put(mo[int(.9*SR):int(4*SR)],t+rng.random(),.35,600)
for t in (6.5,19,28.5):put(cf,t,.9,260)
ir=rng.standard_normal(int(2.6*SR)).astype(np.float32)*np.exp(-np.arange(int(2.6*SR))/SR*2.4);n=len(b)+len(ir);w=np.fft.irfft(np.fft.rfft(b,n)*np.fft.rfft(lp(ir,900),n),n)[:len(b)];b=b*.35+w/np.abs(w).max()
m=int(8*SR);b[:m]+=b[-m:];wr('amb_fre',b[:-m],pk=.7,fi=.0001,fo=.0001,br=64)
