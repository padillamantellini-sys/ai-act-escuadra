"""Genera assets/r3/*.webp|jpg a partir de los originales CC0 / CC-BY (ver CREDITOS.md). Uso: python3 tools/texturas.py HT T3D THREE EZ OUT"""
import cv2,numpy as np,sys,os
HT,T3,X,EZ,O=sys.argv[1:6];rng=np.random.default_rng(3)
rd=lambda f,m=cv2.IMREAD_COLOR:cv2.imread(f,m)
def wr(n,a,q=84):
    a=np.clip(a,0,255).astype(np.uint8);cv2.imwrite(f'{O}/{n}.webp',a,[cv2.IMWRITE_WEBP_QUALITY,q]);print(n,a.shape,os.path.getsize(f'{O}/{n}.webp')//1024,'KB')
rs=lambda a,s:cv2.resize(a,(s,s),interpolation=cv2.INTER_AREA)
def mat(n,c,nr,ro,s=1024):
    wr('c_'+n,rs(c,s),80);nn=rs(nr,s).astype(np.float32);rr=rs(ro,s);rr=rr[...,0] if rr.ndim==3 else rr
    # BGR: B=rugosidad G=ny R=nx
    wr('n_'+n,np.dstack([rr,nn[...,1],nn[...,2]]),82)
g=HT+'/ground/src/'
mat('barro',rd(g+'grass/grass_albedo.png'),rd(g+'grass/grass_normal.png'),rd(g+'grass/grass_roughness.png'))
mat('hojas',rd(g+'leaves/leaves_albedo.png'),rd(g+'leaves/leaves_normal.png'),rd(g+'leaves/leaves_roughness.png'))
mat('rocas',rd(g+'rocks07/Rocks07_col.png'),rd(g+'rocks07/Rocks07_nrm.jpg'),rd(g+'rocks07/Rocks07_rgh.jpg'))
mat('arena',rd(g+'sand/sand_albedo.png'),rd(g+'sand/sand_normal.png'),rd(g+'sand/sand_roughness.png'))
for n,f in(('hierba','ground037'),('pared','rock023')):
    a=rd(f'{T3}/textures/{f}_alb_ht.png',-1);b=rd(f'{T3}/textures/{f}_nrm_rgh.png',-1);mat(n,a[...,:3],b[...,:3],b[...,3])
wr('lava',rd(X+'/lava/lavatile.jpg'),80)
for i,n in((17,'alamo'),(18,'roble'),(19,'pino'),(16,'fresno')):
    a=rd(f'{EZ}/{i}.png',-1);a=rs(a,512);m=a[...,3]<8
    # evita halos: rellena el color bajo lo transparente
    c=cv2.inpaint(a[...,:3].copy(),((a[...,3]<200)*255).astype(np.uint8),3,cv2.INPAINT_TELEA) if False else a[...,:3].astype(np.float32)
    w=(a[...,3:]/255.).astype(np.float32);k=(0,0);num=cv2.GaussianBlur(c*w,k,9);den=cv2.GaussianBlur(w,k,9);den=den[...,None] if den.ndim==2 else den
    fill=num/np.maximum(den,1e-3);c=c*w+fill*(1-w);wr('h_'+n,np.dstack([c,a[...,3]]),82)
a=rs(rd(HT+'/grass/grass_billboard.png',-1),512).astype(np.float32);h=cv2.cvtColor(a[...,:3].astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32);h[...,1]*=.62;h[...,2]*=.82;h[...,0]-=6;c=cv2.cvtColor(np.clip(h,0,255).astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32)
w=a[...,3:]/255;num=cv2.GaussianBlur(c*w,(0,0),8);den=cv2.GaussianBlur(w,(0,0),8);den=den[...,None] if den.ndim==2 else den;c=c*w+num/np.maximum(den,1e-3)*(1-w);wr('h_hierba',np.dstack([c,a[...,3]]),82)
# ruido y camuflaje
def fbm(s,f,o=4):
    r=np.zeros((s,s),np.float32);amp=1
    for i in range(o):
        n=rng.random((f*2**i,f*2**i)).astype(np.float32);n=np.pad(n,2,mode='wrap');q=s//(f*2**i);z=cv2.resize(n,None,fx=q,fy=q,interpolation=cv2.INTER_CUBIC)[2*q:2*q+s,2*q:2*q+s];r+=z*amp;amp*=.5
    return (r-r.mean())/r.std()
D=rd('/tmp/w/t_vanguard_vanguard_diffuse_tga.jpeg');N=rd('/tmp/w/t_file2.jpeg');wr('sold_n',N,88)
H=cv2.cvtColor(D,cv2.COLOR_BGR2HSV).astype(np.float32);V=H[...,2]/255
tan=((H[...,0]<22)&(H[...,1]>50)&(V>.45)).astype(np.float32);red=(((H[...,0]<6)|(H[...,0]>172))&(H[...,1]>140)&(V>.3)).astype(np.float32)
P=np.clip(cv2.dilate(tan+red,np.ones((3,3))),0,1);P=cv2.GaussianBlur(P,(0,0),1.2)[...,None]
det=cv2.cvtColor(D,cv2.COLOR_BGR2GRAY).astype(np.float32)/255;det=np.where(red>0,.72,det);hi=np.clip(det/.74,.25,1.12)[...,None]
def cam(cols,f=7):
    a=np.zeros((1024,1024,3),np.float32)+np.array(cols[0][::-1],np.float32)
    for i,c in enumerate(cols[1:]):
        m=1/(1+np.exp(-(fbm(1024,f+i*3 if False else [8,16,8,32][i%4])-.55)*9));a=a*(1-m[...,None])+np.array(c[::-1],np.float32)*m[...,None]
    return a*(1+.05*rng.standard_normal((1024,1024,1)).astype(np.float32))
def uni(n,cols,cloth,s=1024,glove=None):
    c=cam(cols)*hi;b=D.astype(np.float32);gb=b.mean(2,keepdims=True);b=gb*np.array(cloth[::-1],np.float32)/60+6
    wr(n,rs((c*P+b*(1-P)).astype(np.float32),s),86)
uni('u_sol',[(150,144,108),(100,110,72),(184,168,128),(84,70,54)],(112,112,84))
uni('u_inf',[(112,112,114),(80,83,90),(140,136,130),(56,56,62)],(84,84,92),512)
uni('u_hvy',[(74,76,80),(56,58,64),(94,92,88),(42,42,46)],(64,64,70),512)
uni('u_run',[(160,130,96),(124,96,70),(186,160,124),(86,68,52)],(108,94,78),512)
uni('u_off',[(140,54,44),(112,42,38),(158,76,58),(74,38,34)],(90,74,66),512)
uni('u_boss',[(66,60,60),(130,38,32),(56,53,56),(40,38,40)],(74,66,66),1024)
# arpillera de los sacos
s=512;x,y=np.meshgrid(np.arange(s),np.arange(s));t=2*np.pi/8
wv=np.where(((x//4+y//4)%2)==0,np.abs(np.sin(x*t)),np.abs(np.sin(y*t))).astype(np.float32);hh=wv*.6+fbm(s,8)*.12+fbm(s,32,3)*.1
col=np.array([140,166,178],np.float32)*(.72+.28*wv[...,None])*(1+.13*fbm(s,8)[...,None])*(1+.05*fbm(s,32,3)[...,None]);wr('c_saco',col,80)
gx=cv2.Sobel(hh,cv2.CV_32F,1,0,ksize=3);gy=cv2.Sobel(hh,cv2.CV_32F,0,1,ksize=3);nz=np.ones_like(hh)*2.2;l=np.sqrt(gx**2+gy**2+nz**2);wr('n_saco',np.dstack([np.full_like(hh,235),(-gy/l*-1*.5+.5)*255,(-gx/l*.5+.5)*255]),82)
# atlas 4x4 de humo
A=np.zeros((1024,1024,4),np.float32)
for i in range(16):
    q=256;u,v=np.meshgrid(np.linspace(-1,1,q),np.linspace(-1,1,q));n=fbm(1024,8,5)[i*31:i*31+q,i*17:i*17+q];r=np.sqrt(u*u+v*v)+n*.17
    al=np.clip(1-r/.82,0,1)**1.25;gy=np.gradient(cv2.GaussianBlur(al+n*.08,(0,0),3))[0];lum=np.clip(.78+gy*14+n*.05,.35,1)
    a,b=divmod(i,4);A[a*q:a*q+q,b*q:b*q+q,:3]=lum[...,None]*255;A[a*q:a*q+q,b*q:b*q+q,3]=np.clip(al*1.15,0,1)*255
wr('humo',A,80)
