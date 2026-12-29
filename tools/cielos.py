"""Cielos de cada nivel (recorte de 200 grados de panorámicas CC0 de Poly Haven, revelado por nivel). Uso: python3 tools/cielos.py HT THREE OUT"""
import cv2,numpy as np,sys,os
HT,X,O=sys.argv[1:4]
tm=cv2.imread(HT+'/table_mountain_2_4k.hdr',cv2.IMREAD_UNCHANGED).astype(np.float32);tm/=np.percentile(tm[:900],60)
lin=lambda f:(cv2.imread(f,cv2.IMREAD_COLOR).astype(np.float32)/255)**2.2
sp=lin(X+'/equirectangular/spruit_sunrise_4k.hdr.jpg');mg=cv2.GaussianBlur(lin(X+'/equirectangular/moonless_golf_2k.hdr.jpg'),(0,0),.7)*.8+np.array([.016,.012,.009],np.float32)
def crop(a,u,flip=0):
    h,w=a.shape[:2];n=int(w*200/360);a=np.roll(a,-int((u-100/360)*w),1)[int(h*.12):int(h*.53),:n];a=a[:,::-1] if flip else a
    return cv2.resize(a,(2048,int(2048*a.shape[0]/a.shape[1])),interpolation=cv2.INTER_AREA)
def dev(a,ex,tint=(1,1,1),sat=1,con=1,gam=2.2):
    a=np.maximum(a*ex*np.array(tint[::-1],np.float32),0);a=a*(1+a/9)/(1+a);g=a.mean(2,keepdims=True);a=np.clip(g+(a-g)*sat,0,1)**(1/gam);return np.clip(.5+(a-.5)*con,0,1)*255
L=[(tm,.93,.8,(1,1,.96),.85,1),(tm,.05,.85,(1.16,1,.82),.75,1.02),(tm,.33,.95,(1.14,1.03,.86),.6,1),(tm,.20,1.15,(.98,1,1.06),.35,.9),(tm,.12,.9,(.9,1,.76),.28,.85),
   (sp,.60,.62,(1.5,.72,.42),1.05,1.05),(tm,.38,1.0,(1,1,1),1.05,1.02),(tm,.27,.2,(.5,.72,1.5),.7,1.05),(tm,.02,.26,(.72,.86,1.22),.4,1.12)]
r=[]
for i,(a,u,ex,t,s,c) in enumerate(L):
    k=dev(crop(a,u),ex,t,s,c)
    if i==7: # estrellas en los claros
        rg=np.random.default_rng(5);st=np.zeros(k.shape[:2],np.float32);n=2600;st[rg.integers(0,640,n),rg.integers(0,2048,n)]=rg.random(n)**4*700;st=cv2.GaussianBlur(st,(0,0),.6);cl=k.mean(2);k=k+(st*np.clip(1-(cl-cl.min())/70,0,1))[...,None]*np.array([1.1,1,.92])
    k=np.clip(k,0,255).astype(np.uint8);cv2.imwrite(f'{O}/cielo{i}.jpg',k,[cv2.IMWRITE_JPEG_QUALITY,80]);print(i,k.shape,os.path.getsize(f'{O}/cielo{i}.jpg')//1024);b=k[-60:-46].mean((0,1));print('   horizonte rgb',b[::-1].astype(int));r.append(cv2.resize(k,(800,int(800*k.shape[0]/2048))))
cv2.imwrite('/tmp/w/sky.jpg',np.vstack([np.hstack(r[j:j+3]) for j in (0,3,6)]))
