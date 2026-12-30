/* ---------- combate en 3D (three.js) ----------
   La lógica (motor.js) sigue en su plano x 0-640, y 0-BARR; aquí solo se representa: x -> X en metros, y -> Z en metros.
   Si WebGL2 o los archivos fallan, el juego usa el dibujo 2D de dibujo.js. */
const R3=(()=>{
const N={on:false,fail:false,want:()=>!N.fail&&!!save.g3&&!!window.LIB3};
if(!window.LIB3)return N;
const {T,GLTFLoader,cloneSkin,mergeGeometries}=LIB3,V=(x,y,z)=>new T.Vector3(x,y,z),SX=.0225,ZL=46,UP=V(0,1,0);
const X=x=>(x-320)*SX,Z=y=>y<=BARR?-(1-y/BARR)*ZL:(y-BARR)*.036;
const cl=clamp,lerp=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* ruido determinista para el relieve */
const hs=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return lerp(lerp(hs(i,j),hs(i+1,j),u),lerp(hs(i,j+1),hs(i+1,j+1),u),v)};
const fb=(x,y)=>vn(x,y)*.55+vn(x*2.1+7,y*2.1)*.28+vn(x*4.3,y*4.3+3)*.17;

/* ---------- escenarios ----------
   a,b,c: suelo base, segundo suelo y roca de ladera · ta,tb,tc: tinte · mb: cuánto domina el segundo suelo · hs/he: altura de las laderas y del fondo */
const po=[[.22,.4,.13,.07],[.82,.66,.12,.06]];
const ESC=[
 {n:'Bosque',a:'hierba',b:'hojas',c:'pared',ta:[.8,.86,.62],tb:[.9,.72,.55],tc:[.8,.8,.7],mb:.62,hs:5,he:9,tr:[['roble',20,.115,.16],['pino',42,.17,.26],['mata',22,.05,.09]],gr:2600,gt:'#8f9a5c',rk:16,rt:'#8d8c80',sun:[-.55,.62,'#ffe9c4',3.3],hem:['#c9d8e6','#5a5334',.7],env:.55,fog:['#c3c4b4',.0125],ex:.98},
 {n:'Colinas rojas',a:'arena',b:'rocas',c:'pared',ta:[2.5,1.35,.85],tb:[1.9,1.05,.72],tc:[1.55,.78,.52],mb:.42,hs:13,he:20,tr:[['seco',7,.07,.1],['mata',10,.03,.05]],mt:'#a08a58',gr:420,gt:'#b59b62',rk:46,rt:'#a8664a',sun:[.75,.5,'#ffdcae',3.6],hem:['#e6d3c0','#8a4a30',.65],env:.5,fog:['#dcc3aa',.0105],ex:.92},
 {n:'Dunas',a:'arena',b:'arena',c:'arena',ta:[2.9,2.25,1.45],tb:[2.5,1.9,1.2],tc:[2.8,2.15,1.35],mb:.4,hs:9,he:13,du:1,tr:[['mata',7,.03,.045]],mt:'#a59a68',gr:260,gt:'#c2ad74',rk:14,rt:'#b89c78',sun:[-.8,.42,'#ffe2b0',3.7],hem:['#cfdae6','#a58a5a',.65],env:.5,fog:['#d3c6a8',.0095],ex:.9},
 {n:'Nieve',a:'arena',b:'rocas',c:'pared',ta:[4.1,4.3,4.6],tb:[2,2.1,2.3],tc:[1.35,1.42,1.55],mb:.12,hs:9,he:18,sn:1,tr:[['pino',34,.17,.3],['seco',5,.07,.1]],lt:'#c9d6d8',gr:120,gt:'#b9b59c',rk:22,rt:'#a6adb5',sun:[.6,.4,'#fff1dc',2.5],hem:['#dfe9f5','#aab6c4',.9],env:.6,fog:['#dde3ea',.0155],ex:.84},
 {n:'Pantano',a:'barro',b:'hojas',c:'pared',ta:[.52,.6,.42],tb:[.5,.5,.38],tc:[.6,.64,.52],mb:.45,hs:3,he:5,wet:.55,po:po,tr:[['seco',24,.09,.16],['mata',18,.05,.08]],mt:'#5d6a3c',gr:2300,gt:'#6d7644',rk:10,rt:'#6d7262',sun:[-.4,.7,'#dfe6c4',1.5],hem:['#a9b59c','#3c4028',.8],env:.5,fog:['#8d9782',.027],ex:.95,mist:'#aab39a'},
 {n:'Volcán',a:'rocas',b:'arena',c:'pared',ta:[.72,.68,.68],tb:[.8,.7,.66],tc:[.6,.56,.56],mb:.4,hs:14,he:24,lava:1,tr:[['seco',9,.07,.11]],bt:'#3a3230',gr:0,rk:44,rt:'#4c4644',sun:[-.3,.4,'#ffd2ac',2.8],hem:['#b5a6a4','#40302c',.95],env:.6,fog:['#7d6456',.0135],ex:1.2},
 {n:'Colinas verdes',a:'hierba',b:'barro',c:'pared',ta:[.8,.95,.6],tb:[.85,.85,.65],tc:[.95,.95,.85],mb:.36,hs:8,he:13,po:po,tr:[['roble',20,.12,.17],['alamo',7,.1,.15],['mata',14,.04,.07]],gr:3400,gt:'#93a653',rk:20,rt:'#a3a294',sun:[.6,.66,'#fff3d4',3.6],hem:['#c3dcf5','#66703c',.75],env:.55,fog:['#d0dfe6',.0088],ex:.95},
 {n:'Noche',a:'hierba',b:'barro',c:'pared',ta:[.6,.68,.62],tb:[.6,.6,.6],tc:[.7,.7,.75],mb:.4,hs:6,he:9,po:po,night:1,tr:[['roble',12,.12,.17],['pino',34,.17,.27],['mata',10,.04,.07]],gr:2300,gt:'#7d8a66',rk:16,rt:'#8a8d92',sun:[.5,.62,'#a9c2ff',1.35],hem:['#5a74ad','#1c2220',.75],env:.5,fog:['#2f3a58',.0165],ex:1.35,mist:'#5a6c94'},
 {n:'Fortaleza',a:'barro',b:'rocas',c:'pared',ta:[.5,.52,.5],tb:[.75,.78,.82],tc:[.7,.73,.8],mb:.5,hs:6,he:8,wet:.9,night:1,cas:1,tr:[['seco',12,.08,.12]],gr:700,gt:'#5c654a',rk:24,rt:'#7b8088',sun:[-.5,.6,'#a8bcec',1.15],hem:['#6a7ca8','#22242a',.85],env:.34,fog:['#4a5266',.018],ex:1.15}];

let ren,sc,cam,gl,sky,sun,hem,lvl=null,E=null,phone=false,q=1,ema=16,slow=0,time=0,cx3=0,flashL,fireL;
const tex={},mdl={};let CLIP={};
const TL=new T.TextureLoader(),GLL=new GLTFLoader();
function tx(n,srgb,ext){const k=n;if(tex[k])return tex[k];return tex[k]=new Promise((ok,no)=>TL.load('r3/'+n+'.'+(ext||'webp'),t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=phone?2:4;if(srgb)t.colorSpace=T.SRGBColorSpace;t.flipY=true;tex['$'+k]=t;ok(t)},undefined,()=>{delete tex[k];no(new Error(n))}))}
const TX=n=>tex['$'+n];
function gm(n){if(mdl[n])return mdl[n];return mdl[n]=new Promise((ok,no)=>GLL.load('r3/'+n+'.glb',g=>{mdl['$'+n]=g;ok(g)},undefined,()=>{delete mdl[n];no(new Error(n))}))}
const GM=n=>mdl['$'+n];

function init(){if(ren)return;gl=$('#gl');phone=matchMedia('(pointer:coarse)').matches;
  ren=new T.WebGLRenderer({canvas:gl,antialias:true,stencil:false,powerPreference:'high-performance'});ren.shadowMap.enabled=true;ren.shadowMap.autoUpdate=false;ren.shadowMap.type=T.PCFShadowMap;T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\( vec3 color \) \{ return color; \}/,'vec3 CustomToneMapping(vec3 color){vec3 c=ACESFilmicToneMapping(color);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,.85);c=c*vec3(1.025,1.,.965)+vec3(.004,.008,.014)*(1.-l)*(1.-l);return clamp(mix(c,c*c*(3.-2.*c),.2),0.,1.);}');ren.toneMapping=T.CustomToneMapping;
  gl.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback('La tarjeta gráfica se ha quedado sin memoria. Sigues con los gráficos sencillos.')});
  sc=new T.Scene();cam=new T.PerspectiveCamera(45,1,.1,400);sc.add(cam);
  sun=new T.DirectionalLight('#fff',3);sun.castShadow=true;const m=phone?1024:1536;sun.shadow.mapSize.set(m,m);const c=sun.shadow.camera;c.left=-17;c.right=17;c.top=26;c.bottom=-20;c.near=1;c.far=110;sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;sc.add(sun,sun.target);
  hem=new T.HemisphereLight('#fff','#444',.6);sc.add(hem);
  flashL=new T.PointLight('#ffb35a',0,11,1.6);fireL=new T.PointLight('#ff9a4a',0,26,1.5);sc.add(flashL,fireL);
  const g=new T.SphereGeometry(200,64,24,Math.PI*1.5-Math.PI*100/180,Math.PI*200/180,Math.PI*.12,Math.PI*.41);sky=new T.Mesh(g,new T.MeshBasicMaterial({side:T.BackSide,fog:false,toneMapped:false,depthWrite:false}));sky.renderOrder=-10;sky.frustumCulled=false;sc.add(sky);
  weapons();parts();tracers();decals();props()}

/* carga con progreso: primero lo común, luego lo del nivel */
function load(li,cb){init();const e=ESC[li],j=[];let k=0;const P=p=>{j.push(p.then(r=>{k++;cb&&cb(k/j.length);return r}))};
  ['sold_n','n_saco','humo'].forEach(n=>P(tx(n)));['u_sol','u_inf','u_run','u_hvy','u_off','c_saco'].forEach(n=>P(tx(n,1)));if(li===8)P(tx('u_boss',1));P(gm('soldado'));
  for(const m of new Set([e.a,e.b,e.c,'pared'])){P(tx('c_'+m,1));P(tx('n_'+m))}if(e.lava)P(tx('lava',1));P(tx('cielo'+li,1,'jpg'));if(e.gr)P(tx('h_hierba',1));
  for(const t of e.tr){P(gm(t[0]));const h=LEAF[t[0]];if(h)P(tx(h,1))}for(const r of 'ABC')P(gm('roca'+r));
  return Promise.all(j).then(()=>{if(!CLIP.Idle)clips();build(li)})}
const LEAF={pino:'h_pino',roble:'h_roble',alamo:'h_alamo',mata:'h_fresno'};

/* ---------- terreno ---------- */
const pond=(x,z)=>{let k=0;for(const p of E.po||[]){const dx=(x-X(p[0]*640))/(p[2]*640*SX),dz=(z+(1-p[1])*ZL)/(p[3]*ZL*1.15);k=Math.max(k,1-ss(.72,1.25,dx*dx+dz*dz))}return k};
function hgt(x,z){const ax=Math.abs(x),n=fb(x*.07+9,z*.07),lane=(fb(x*.35,z*.35)-.5)*.16;
  let h=lane+ss(8.6,40,ax+(fb(z*.09,3)-.5)*5)*E.hs*(.35+n*1.15)+ss(-48,-100,z)*E.he*(.3+n*1.2)+ss(9,14,ax)*(fb(x*.2,z*.2)-.4)*1.1;
  if(E.du)h+=ss(7.5,20,ax)*Math.abs(Math.sin(z*.16+x*.05+n*3))*1.7+ss(-46,-60,z)*Math.abs(Math.sin(x*.12+n*4))*2.4;
  if(E.po)h-=pond(x,z)*.5;return h}
const TERR_V='varying vec3 vP3;varying vec3 vN3;';
const NOI=`uniform sampler2D nz;
float n2(vec2 p){return texture2D(nz,p*.03125).g;}
float f2(vec2 p){return texture2D(nz,p*.0625).r;}`;
/* ruido repetible en una textura: r = tres octavas, g = una octava ancha. Leerlo cuesta mucho menos que calcularlo en cada píxel */
let NZ=null;function noiseTex(){if(NZ)return NZ;const S=256,d=new Uint8Array(S*S*4),v=(x,y,P,o)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),w=g*g*(3-2*g),m=(a,b)=>hs(((a%P)+P)%P+o,((b%P)+P)%P+o*3);return lerp(lerp(m(i,j),m(i+1,j),u),lerp(m(i,j+1),m(i+1,j+1),u),w)};
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const a=x/S,b=y/S,k=(y*S+x)*4;d[k]=255*(v(a*16,b*16,16,1)*.55+v(a*37,b*37,37,2)*.28+v(a*80,b*80,80,3)*.17);d[k+1]=255*v(a*32,b*32,32,4);d[k+3]=255}
  NZ=new T.DataTexture(d,S,S);NZ.wrapS=NZ.wrapT=T.RepeatWrapping;NZ.magFilter=T.LinearFilter;NZ.minFilter=T.LinearMipmapLinearFilter;NZ.generateMipmaps=true;NZ.needsUpdate=true;return NZ}
const uT={value:0};
function ground(){const g=new T.PlaneGeometry(150,140,phone?96:128,phone?96:128);g.rotateX(-Math.PI/2);g.translate(0,0,-48);const p=g.attributes.position;
  /* más densidad de vértices cerca de la acción */
  for(let i=0;i<p.count;i++){let x=p.getX(i)/75;x=Math.sign(x)*Math.pow(Math.abs(x),1.5)*75;const z=p.getZ(i);p.setXYZ(i,x,hgt(x,z),z)}g.computeVertexNormals();
  const e=E,m=e.wet?new T.MeshStandardMaterial({roughness:1,metalness:0}):new T.MeshLambertMaterial();m.onBeforeCompile=s=>{Object.assign(s.uniforms,{cA:{value:TX('c_'+e.a)},nA:{value:TX('n_'+e.a)},cB:{value:TX('c_'+e.b)},nB:{value:TX('n_'+e.b)},cC:{value:TX('c_'+e.c)},nC:{value:TX('n_'+e.c)},tA:{value:V(...e.ta)},tB:{value:V(...e.tb)},tC:{value:V(...e.tc)},mb:{value:e.mb},wet:{value:e.wet||0},sn:{value:e.sn||0},nz:{value:noiseTex()},uT,lv:{value:e.lava?TX('lava'):null}});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+TERR_V).replace('#include <begin_vertex>','#include <begin_vertex>\nvP3=position;vN3=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+TERR_V+'uniform sampler2D cA,nA,cB,nB,cC,nC'+(e.lava?',lv':'')+';uniform vec3 tA,tB,tC;uniform float mb,wet,uT,sn;vec3 G0;vec4 G1;float kC,kB,kW;'+NOI+`
vec3 two(sampler2D t,vec2 p,float w){return mix(texture2D(t,p*.34).rgb,texture2D(t,p.yx*.107+.37).rgb,w);}`)
    .replace('#include <map_fragment>',`vec2 p=vP3.xz;vec3 wn=normalize(vN3);float big=f2(p*.11),fine=f2(p*.9);
 float ln=1.-smoothstep(2.,8.5,abs(p.x+sin(p.y*.09)*1.6));
 kB=smoothstep(.5-.1,.5+.1,big*.62+fine*.2+mb*.36+ln*.13-.13);kC=smoothstep(.86,.7,wn.y+(fine-.5)*.16);
 vec2 q=abs(wn.x)>abs(wn.z)?vP3.zy:vP3.xy;
 vec3 a=two(cA,p,.4)*tA,b=texture2D(cB,(p+3.7)*.34).rgb*tB,c=texture2D(cC,q*.143).rgb*tC;
 if(sn>0.){a=mix(vec3(dot(a,vec3(.33))),vec3(.92,.95,1.),.55)*vec3(.94,.97,1.03);}
 G0=mix(mix(a,b,kB),c,kC);G0*=.74+.52*f2(p*.045+4.);
 ln*=smoothstep(-62.,-40.,p.y);float path=ln*smoothstep(.3,.7,n2(vec2(p.x*1.3,p.y*.12)+7.));G0*=1.-.2*path;
 kW=wet>0.?smoothstep(.36+.1*wet,.3+.1*wet,f2(p*.31+2.)+fine*.05)*min(1.,wet*1.3)*(1.-kC)*smoothstep(.9,.99,wn.y):0.;
 G0*=mix(1.,.62,wet*.7);G0*=mix(1.,.45,kW);diffuseColor.rgb*=G0;
 vec3 ra=texture2D(nA,p*.34).rgb,rb=texture2D(nB,(p+3.7)*.34).rgb,rc=texture2D(nC,q*.143).rgb; vec3 nn=mix(mix(ra,rb,kB),rc,kC);`)
    .replace('#include <roughnessmap_fragment>',`float roughnessFactor=mix(clamp(nn.b,.35,1.),.42,wet*.45);roughnessFactor=mix(roughnessFactor,.12,kW);`)
    .replace('#include <normal_fragment_maps>',`vec2 dn=(nn.rg*2.-1.)*(1.-kW)*1.15;vec3 wN=normalize(mix(wn+vec3(dn.x,0.,-dn.y),wn+(abs(wn.x)>abs(wn.z)?vec3(0.,dn.y,dn.x):vec3(dn.x,dn.y,0.)),kC));
 if(kW>.1){float r=sin(uT*3.+p.x*14.+f2(p*3.+uT)*6.)*.02;wN=normalize(wN+vec3(r,0.,r)*kW);}normal=normalize((viewMatrix*vec4(wN,0.)).xyz);`);
    if(e.lava)s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`float cr=abs(f2(p*.13+1.7)-.47)+.03*fine+(ln*.02)+.09*smoothstep(.42,.62,n2(p*.06+3.))+smoothstep(1.2,7.,vP3.y)*.2;float k=smoothstep(.034,.012,cr);vec3 L3=texture2D(lv,p*.17+vec2(uT*.006,uT*.004)).rgb;diffuseColor.rgb*=1.-smoothstep(.075,.03,cr)*.75;
 totalEmissiveRadiance+=(L3*vec3(3.6,1.6,.8)+vec3(.7,.1,.01))*k*(.75+.25*sin(uT*1.3+p.x*.7+p.y*.5))+vec3(.5,.08,.01)*smoothstep(.07,.02,cr)*.4;`)};
  const o=new T.Mesh(g,m);o.receiveShadow=true;o.renderOrder=1;lvl.add(o)}
function water(){for(const p of E.po||[]){const w=p[2]*640*SX,d=p[3]*ZL*1.15,g=new T.CircleGeometry(1,40);g.rotateX(-Math.PI/2);g.scale(w*1.15,1,d*1.15);
    const m=new T.MeshStandardMaterial({color:E.night?'#0b1420':'#1f2a22',roughness:.05,metalness:0,envMapIntensity:2.6,transparent:true,opacity:.9});
    m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.nz={value:noiseTex()};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP3;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP3=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP3;uniform float uT;'+NOI).replace('#include <normal_fragment_maps>',`vec2 p=vP3.xz*1.1;float a=f2(p+vec2(uT*.35,uT*.2)),b=f2(p*1.7-vec2(uT*.3,uT*.42)+4.);normal=normalize((viewMatrix*vec4(normalize(vec3((a-.5)*.11,1.,(b-.5)*.11)),0.)).xyz);`)};
    const o=new T.Mesh(g,m);o.position.set(X(p[0]*640),-.2,-(1-p[1])*ZL);o.receiveShadow=true;lvl.add(o)}}

/* ---------- vegetación, rocas y restos ---------- */
const wind=(m,k,pre)=>{m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 float wv=instanceMatrix[3].x*.35+instanceMatrix[3].z*.27;
 #else
 float wv=0.;
 #endif
 ${pre==='g'?'float am=uv.y*uv.y;transformed.x+=(sin(uT*1.9+wv)+.5*sin(uT*3.7+wv*2.3))*am*.09;':`transformed.x+=sin(uT*1.3+wv+position.y*.3)*float(${k})*.012*position.y;transformed.z+=cos(uT*1.7+wv+position.x*.7)*float(${k})*.05;`}`);
    if(pre)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(mix(normal*faceDirection,(viewMatrix*vec4(0.,1.,0.,0.)).xyz,'+(pre==='g'?'.9':'.45')+'));')};return m};
let seed=1;const rn=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},rr=(a,b)=>a+rn()*(b-a);
const M4=new T.Matrix4(),Q=new T.Quaternion(),EU=new T.Euler();
function inst(g,m,list,sh,name){if(!list.length)return;const o=new T.InstancedMesh(g,m,list.length);list.forEach((l,i)=>{EU.set(l.rx||0,l.r,l.rz||0);M4.compose(V(l.x,l.y,l.z),Q.setFromEuler(EU),V(l.s*(l.sx||1),l.s*(l.sy||1),l.s*(l.sz||1)));o.setMatrixAt(i,M4);if(l.c)o.setColorAt(i,l.c)});o.castShadow=!!sh;o.receiveShadow=true;o.frustumCulled=false;lvl.add(o);return o}
function side(z0,z1,m0,m1){const s=rn()<.5?-1:1;return [s*(m0+Math.pow(rn(),1.5)*(m1-m0)),rr(z0,z1)]}
const partG=(n,k)=>{const o=GM(n).scene;let r=null;o.updateMatrixWorld(true);o.traverse(c=>{if(c.isMesh&&(!k||c.name===k||c.material.name===k)&&!r)r=c});const g=r.geometry.clone();for(const a of Object.keys(g.attributes)){const s=g.attributes[a];if(!(s.array instanceof Float32Array)){const f=new Float32Array(s.count*s.itemSize);for(let i=0;i<s.count;i++)for(let j=0;j<s.itemSize;j++)f[i*s.itemSize+j]=s.getComponent(i,j);g.setAttribute(a,new T.BufferAttribute(f,s.itemSize))}}g.applyMatrix4(r.matrixWorld);return g};
function flora(){const e=E;for(const [n,cnt,s0,s1] of e.tr){const near=[],far=[];const bush=n==='mata',ct=Math.round(cnt*(phone?.7:1));for(let i=0;i<ct;i++){let x,z;if(!bush&&(i%3===2||i>22)){x=rr(-52,52);z=rr(-96,-52)}else[x,z]=side(-60,4,bush?8.6:10.2,bush?24:34);
      const k=rr(s0,s1),o={x,z,y:hgt(x,z)-.12,r:rr(0,6.3),s:k,rx:rr(-.05,.05),rz:rr(-.05,.05)};(Math.abs(x)<17&&z>-36?near:far).push(o)}
    const bark=new T.MeshLambertMaterial({color:e.bt||(n==='seco'?'#8a8072':n==='pino'?'#6d5a48':n==='alamo'?'#b9b2a2':'#6f6353'),map:TX('c_pared')}),tg=partG(n,'tronco');
    const lf=LEAF[n]&&wind(new T.MeshLambertMaterial({map:TX(LEAF[n]),alphaTest:.42,side:T.DoubleSide,color:bush&&e.mt||e.lt||(e.night?'#a8b4ac':'#d9d6c0')}),1,'l'),lg=lf&&partG(n,'copa');
    for(const [l,sh] of [[near,1],[far,0]]){inst(tg,bark,l,sh);if(lf)inst(lg,lf,l,sh)}}
  if(e.gr){const b=[];for(const a of [0,1.05,2.1]){const g=new T.PlaneGeometry(1,.62,1,2);g.translate(0,.28,0);g.rotateY(a);b.push(g)}const g=mergeGeometries(b),l=[],c0=new T.Color(e.gt).multiplyScalar(1.75),n=Math.round(e.gr*(phone?.4:.75));
    for(let i=0;i<n*3&&l.length<n;i++){const x=(rn()<.45?rr(-9,9):rr(-26,26)),z=rr(-52,7),d=fb(x*.23+3,z*.23);if(d<(Math.abs(x)<7?.56:.42)||pond(x,z)>.3||(Math.abs(x)<9&&z>-1.2))continue;const s=rr(.4,1)*(Math.abs(x)<7?.55:1);l.push({x,z,y:hgt(x,z)-.03,r:rr(0,3),s,sy:rr(.6,1.15),c:c0.clone().multiplyScalar(rr(.7,1.15))})}
    inst(g,wind(new T.MeshLambertMaterial({map:TX('h_hierba'),alphaTest:.38,side:T.DoubleSide}),1,'g'),l,0).userData.g=1}
  const rm=new T.MeshLambertMaterial({map:TX('c_pared'),color:e.rt});if(e.sn)snow(rm);
  'ABC'.split('').forEach((r,j)=>{const g=partG('roca'+r),l=[];g.computeBoundingSphere();const R=1/g.boundingSphere.radius;for(let i=j;i<e.rk;i+=3){let [x,z]=side(-58,2,8.3,30);if(i%7===0){x=rr(-7,7);z=rr(-44,-8);if(pond(x,z)>0)continue}const s=R*(Math.abs(x)<8?rr(.12,.24):rr(.35,1.5)*(1+Math.max(0,Math.abs(x)-14)*.07));l.push({x,z,y:hgt(x,z)-.06*s/R,r:rr(0,6),s,sy:rr(.6,1),rx:rr(-.2,.2)})}inst(g,rm,l,1)})}
function snow(m){m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vUp;').replace('#include <defaultnormal_vertex>',`#include <defaultnormal_vertex>
 vUp=(vec4(transformedNormal,0.)*viewMatrix).y;`);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vUp;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.96),smoothstep(.35,.7,vUp));')};return m}

const bx=(w,h,d,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const g=new T.BoxGeometry(w,h,d);EU.set(rx,ry,rz);g.applyMatrix4(M4.compose(V(x,y,z),Q.setFromEuler(EU),V(1,1,1)));return g};
const cy=(r0,r1,l,x=0,y=0,z=0,ax='z',n=12)=>{const g=new T.CylinderGeometry(r0,r1,l,n);if(ax==='z')g.rotateX(-Math.PI/2);if(ax==='x')g.rotateZ(Math.PI/2);g.translate(x,y,z);return g};
let BAG,HEDG,CRATE,WALL;
function props(){/* saco terrero: elipsoide aplastado con arrugas y costuras */
  const g=new T.SphereGeometry(1,phone?12:16,phone?8:10),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const f=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e),w=1+.05*Math.sin(x*9+z*5)*Math.abs(y);x=f(x,.58);y=f(y,.55);z=f(z,.6);const en=ss(.72,1,Math.abs(x));const lu=(fb(x*2.2+5,z*2.4+y*1.7)-.5)*.055;p.setXYZ(i,x*.355*w,(y*.1*(1-en*.42)+Math.sin(x*7)*.008+lu*Math.max(0,y))*w,(z*.2+lu*.7*Math.sign(z))*(1-en*.2)*w)}g.computeVertexNormals();const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*3.4,u.getY(i)*1.5);BAG=g;
  const I=a=>[bx(.13,.016,1.7,0,.06),bx(.13,.016,1.7,0,-.06),bx(.016,.12,1.7)].map(k=>{k.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...a)));return k});
  HEDG=mergeGeometries([...I([.72,.6,0]),...I([-.72,.6,.4]),...I([.1,2.1,.9])]);HEDG.translate(0,.52,0);
  const pl=[];for(let i=0;i<4;i++){pl.push(bx(.9,.135,.03,0,-.21+i*.14,.3),bx(.9,.135,.03,0,-.21+i*.14,-.3),bx(.03,.135,.6,.45,-.21+i*.14),bx(.03,.135,.6,-.45,-.21+i*.14),bx(.9,.03,.145,0,.29,-.22+i*.148))}for(const s of [-1,1])for(const t of [-1,1])pl.push(bx(.07,.6,.035,s*.42,0,t*.325));CRATE=mergeGeometries(pl);CRATE.translate(0,.3,0)}
function barricade(){const l=[],c=new T.Color(E.sn?'#e4e2dc':E.night?'#c0bbae':'#dccfb2'),row=(x0,x1,z,rows,r)=>{for(let k=0;k<rows;k++){const st=.66,off=k%2?.33:0;for(let x=x0+off;x<x1;x+=st){const xx=x+rr(-.02,.02);l.push({x:xx,z:z+rr(-.025,.025)-k*.012,y:hgt(xx,z)+.1+k*.192,r:r+rr(-.07,.07),rz:rr(-.05,.05),rx:rr(-.05,.05),s:rr(.97,1.05),c:c.clone().multiplyScalar(rr(.78,1.08))})}}};
  row(-10.5,10.8,-.05,4,0);row(-10.5,10.8,.32,2,0);for(let i=0;i<9;i++){const x=rr(-9,9);l.push({x,z:-.05,y:hgt(x,0)+.86,r:rr(-.3,.3),s:1,c:c.clone().multiplyScalar(rr(.8,1.05))})}
  for(const s of [-1,1])for(let k=0;k<5;k++)for(let i=0;i<4;i++)l.push({x:s*(9.9+(k%2)*.1),z:.5+i*.68+(k%2)*.3,y:hgt(s*9.9,1)+.1+k*.192,r:1.57+rr(-.06,.06),s:1,c:c.clone().multiplyScalar(rr(.78,1.05))});
  const m=new T.MeshLambertMaterial({map:TX('c_saco'),normalMap:TX('n_saco'),normalScale:new T.Vector2(1.1,1.1)});if(E.sn)snow(m);inst(BAG,m,l,1);
  const st=new T.MeshStandardMaterial({color:'#5a4a40',roughness:.72,metalness:.55,map:TX('c_pared')}),hd=[];for(let i=0;i<9;i++){const s=i%2?1:-1,z=-5-i*4.6+rr(-1,1),x=s*rr(7.3,9);hd.push({x,z,y:hgt(x,z)-.05,r:rr(0,3),s:rr(.9,1.15)})}inst(HEDG,st,hd,1);
  const cr=[[-7.6,3.1,.3],[-8.5,2.6,1.1],[-7.9,2.9,.7,.62],[7.9,3.0,-.4],[8.7,3.5,.5]].map(a=>({x:a[0],z:a[1],y:hgt(a[0],a[1])+(a[3]||0),r:a[2],s:a[3]?.8:1}));inst(CRATE,new T.MeshLambertMaterial({color:'#77704a',map:TX('c_pared')}),cr,1);
  /* alambre de espino a los lados */
  const pts=[];for(let i=0;i<=900;i++){const a=i*.42,z=-3-i*.042;pts.push(V(0,.42+Math.sin(a)*.42,z+Math.cos(a)*.42))}
  for(const s of [-1,1]){const w=pts.map(p=>{const x=s*(8.9+Math.sin(p.z*.3)*.4);return V(x,p.y+hgt(x,p.z),p.z)});lvl.add(new T.Line(new T.BufferGeometry().setFromPoints(w),new T.LineBasicMaterial({color:E.night?'#4c5262':'#6b645c',transparent:true,opacity:.75})))}}
function castle(){const m=new T.MeshStandardMaterial({map:TX('c_pared').clone(),roughness:.9,color:'#8f96a6'});m.map.needsUpdate=true;m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
 vec3 wp3=(modelMatrix*vec4(position,1.)).xyz;vec3 an=abs(mat3(modelMatrix)*normal);vMapUv=(an.x>an.z?wp3.zy:wp3.xy)*.28;if(an.y>.7)vMapUv=wp3.xz*.28;`)};
  const g=[],wall=(x,z,w,h,ry)=>{const b=[bx(w,h,1.5,0,h/2)];for(let i=-w/2+.6;i<w/2;i+=1.7)if(rn()>.14)b.push(bx(.95,.95,.5,i,h+.45,.5));for(const k of b){k.applyMatrix4(new T.Matrix4().makeRotationY(ry).setPosition(x,hgt(x,z)-1,z));g.push(k)}},tow=(x,z,r,h)=>{const y=hgt(x,z)-1;g.push(cy(r,r*1.08,h,x,y+h/2,z,'y',18),cy(r*1.16,r*1.1,.8,x,y+h,z,'y',18));for(let i=0;i<9;i++){const a=i/9*6.283;g.push(bx(.9,1,.45,x+Math.sin(a)*r*1.05,y+h+.8,z+Math.cos(a)*r*1.05,0,a))}};
  wall(-13,-52,14,8.5,0);wall(13,-52,14,8.5,0);tow(-5.6,-52,2.3,12);tow(5.6,-52,2.3,12);wall(0,-52,9,11,0);wall(-20.5,-34,34,7.5,1.5);wall(20.5,-34,34,7.5,-1.5);tow(-20,-51,3,14);tow(20,-51,3,14);tow(-19,-16,2.8,10);tow(19,-16,2.8,10);
  const o=new T.Mesh(mergeGeometries(g.map(k=>k.toNonIndexed())),m);o.castShadow=o.receiveShadow=true;lvl.add(o);
  const d=new T.Mesh(bx(4.6,5.6,.3,0,2.4,-51.15),new T.MeshStandardMaterial({color:'#1c1612',roughness:.9}));lvl.add(d);
  for(const [x,z] of [[-8.8,-6],[8.8,-6],[-8.8,-20],[8.8,-20],[-3.6,-49.6],[3.6,-49.6]]){const y=hgt(x,z);const b=new T.Mesh(mergeGeometries([cy(.05,.05,1.1,0,.55,0,'y',8),cy(.3,.16,.32,0,1.2,0,'y',12)]),new T.MeshStandardMaterial({color:'#2a2624',metalness:.6,roughness:.6}));b.position.set(x,y,z);b.castShadow=true;lvl.add(b);FIRES.push([x,y+1.4,z,.42]);if(z>-10){const L=new T.PointLight('#ff9040',26,15,1.7);L.position.set(x,y+1.9,z);lvl.add(L);LAMPS.push(L)}}}
let FIRES=[],LAMPS=[],COLS=[],MIST=[];

function envMap(li){const im=TX('cielo'+li).image,c=mk(512,256),g=c.getContext('2d'),f=new T.Color(E.fog[0]);g.fillStyle='#'+new T.Color(E.hem[1]).getHexString();g.fillRect(0,0,512,256);g.save();g.drawImage(im,0,0,im.width,im.height,114,0,284,136);g.translate(114,0);g.scale(-1,1);g.drawImage(im,0,0,im.width*.4,im.height,0,0,114,136);g.restore();g.save();g.translate(512,0);g.scale(-1,1);g.drawImage(im,im.width*.6,0,im.width*.4,im.height,0,0,114,136);g.restore();
  const t=new T.CanvasTexture(c);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;const p=new T.PMREMGenerator(ren),r=p.fromEquirectangular(t);p.dispose();t.dispose();return r}
let envRT=null;
function build(li){clear();E=ESC[li];N.li=li;seed=77+li*13;lvl=new T.Group();sc.add(lvl);const e=E;FIRES=[];LAMPS=[];COLS=[];MIST=[];
  const s=TX('cielo'+li);s.repeat.x=-1;s.offset.x=1;s.wrapS=T.RepeatWrapping;sky.material.map=s;sky.material.needsUpdate=true;
  if(envRT)envRT.dispose();envRT=envMap(li);sc.environment=envRT.texture;sc.environmentIntensity=e.env;sc.fog=new T.FogExp2(e.fog[0],e.fog[1]);ren.toneMappingExposure=e.ex;
  sun.color.set(e.sun[2]);sun.intensity=e.sun[3];hem.color.set(e.hem[0]);hem.groundColor.set(e.hem[1]);hem.intensity=e.hem[2]=e.h0||(e.h0=e.hem[2]*1.55);
  const az=e.sun[0]*Math.PI,el=e.sun[1]*1.35;N.sd=V(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)*.75).normalize();sun.target.position.set(0,0,-13);sun.position.copy(sun.target.position).addScaledVector(N.sd,55);
  ground();water();if(e.cas)castle();flora();barricade();weather3(li);
  /* columnas de humo del frente y fuegos */
  for(const [x,z] of e.cas?[[-26,-70]]:[[-15,-62],[21,-74]])COLS.push([x,hgt(x,z),z]);
  if(!e.cas&&!e.sn){const x=-9.4,z=-13;FIRES.push([x,hgt(x,z)+.15,z,.5]);if(e.night){const L=new T.PointLight('#ff9040',30,16,1.7);L.position.set(x,1.3,z);lvl.add(L);LAMPS.push(L)}}
  if(e.mist)for(let i=0;i<11;i++){const m=new T.Sprite(new T.SpriteMaterial({map:TX('humo').clone(),color:e.mist,transparent:true,opacity:.17,depthWrite:false}));m.material.map.repeat.set(.25,.25);m.material.map.offset.set((i%4)*.25,(i%3)*.25);m.scale.set(26,6,1);m.position.set(rr(-22,22),rr(.8,2),-10-i*4.4);lvl.add(m);MIST.push(m)}
  if(!N.pre){N.pre=1;for(const [k,n] of [['sol',8],['inf',phone?8:12],['run',4],['hvy',3],['off',1]])for(let i=0;i<n;i++)(POOL[k]=POOL[k]||[]).push(make(k))}if(li===8&&!(POOL.boss||[]).length)(POOL.boss=POOL.boss||[]).push(make('boss'));
  const w=[];for(const k in POOL){const u=POOL[k][0];if(u){sc.add(u.root);w.push(u)}}for(const k in tex)if(k[0]==='$')ren.initTexture(tex[k]);ren.shadowMap.needsUpdate=true;ren.compile(sc,cam);ren.render(sc,cam);w.forEach(u=>sc.remove(u.root));for(const k in POOL)for(const u of POOL[k])for(const o of [u.gun,u.sh,u.hat,u.mark])if(o)o.visible=false}
function clear(){for(const u of US.values())free(u);US.clear();for(const u of DY)free(u);DY.length=0;if(!lvl)return;sc.remove(lvl);lvl.traverse(o=>{if(o.geometry&&o.geometry!==BAG&&o.geometry!==HEDG&&o.geometry!==CRATE)o.geometry.dispose();if(o.material&&o.material.dispose)o.material.dispose();if(o.isInstancedMesh)o.dispose()});lvl=null}

/* ---------- armas ---------- */
const GUNS=[];let gunM,shieldG,shieldM,helmG;
function weapons(){gunM=new T.MeshStandardMaterial({color:'#25272a',roughness:.48,metalness:.55});const M=mergeGeometries;
  const rifle=[bx(.036,.1,.17,0,-.012,-.09),bx(.03,.03,.16,0,.012,-.2),bx(.042,.062,.22,0,0,-.33),bx(.032,.1,.042,0,-.075,-.285,.35),bx(.026,.15,.058,0,-.1,-.4,-.22),bx(.046,.05,.27,0,.004,-.57),bx(.03,.012,.42,0,.036,-.5),cy(.009,.009,.2,0,.004,-.79),cy(.015,.015,.06,0,.004,-.9),bx(.034,.04,.075,0,.066,-.36),cy(.018,.018,.05,0,.068,-.42),bx(.026,.07,.028,0,-.05,-.6)];
  GUNS[2]={g:M(rifle),grip:[0,-.075,-.285],fore:[0,-.035,-.58],off:[.1,.1,.1],mz:-.95,s:.62};
  GUNS[3]={g:M([...rifle,cy(.022,.022,.16,0,-.035,-.62),bx(.05,.06,.12,0,.07,-.34)]),grip:[0,-.075,-.285],fore:[0,-.035,-.58],off:[.1,.1,.1],mz:-.95,s:.7};
  GUNS[1]={g:M([bx(.03,.036,.19,0,.02,-.1),bx(.03,.11,.045,0,-.045,-.03,.22),bx(.022,.01,.06,0,-.015,-.085),cy(.008,.008,.03,0,.024,-.2)]),grip:[0,-.03,-.03],fore:[-.02,-.05,-.035],off:[.02,.2,.46],mz:-.22,s:.5};
  GUNS[4]={g:M([bx(.045,.11,.2,0,-.01,-.1),bx(.06,.09,.32,0,0,-.36),bx(.034,.1,.045,0,-.09,-.27,.35),bx(.13,.13,.13,-.05,-.11,-.42),bx(.05,.05,.22,0,.01,-.62),cy(.014,.014,.4,0,.01,-.9),cy(.02,.02,.08,0,.01,-1.12),cy(.006,.006,.28,.05,-.06,-.86),cy(.006,.006,.28,-.05,-.06,-.86),bx(.03,.05,.09,0,.075,-.36)]),grip:[0,-.09,-.27],fore:[0,-.03,-.58],off:[.1,.04,.1],mz:-1.18,s:.85};
  GUNS[5]={g:M([bx(.04,.1,.18,0,-.01,-.09),bx(.045,.06,.2,0,0,-.28),bx(.034,.1,.045,0,-.08,-.25,.35),cy(.062,.062,.14,0,-.035,-.42,'z',14),cy(.03,.03,.28,0,.012,-.62,'z',14),cy(.036,.036,.05,0,.012,-.76,'z',14),bx(.03,.05,.08,0,.06,-.3)]),grip:[0,-.08,-.25],fore:[0,-.03,-.58],off:[.1,.08,.1],mz:-.82,s:1.1};
  const s=new T.CylinderGeometry(.62,.62,.98,14,1,true,Math.PI-.44,.88);s.translate(0,0,.36);const rim=[bx(.54,.035,.04,0,.49,-.21),bx(.54,.035,.04,0,-.49,-.21),bx(.12,.03,.07,.05,0,-.17),bx(.04,.98,.04,.265,0,-.2),bx(.04,.98,.04,-.265,0,-.2),bx(.3,.03,.03,0,.36,-.265),bx(.3,.03,.03,0,.2,-.265),bx(.03,.19,.03,.15,.28,-.26),bx(.03,.19,.03,-.15,.28,-.26)];shieldG=M([s,...rim]);shieldM=new T.MeshStandardMaterial({color:'#474d55',roughness:.42,metalness:.5,side:T.DoubleSide});
  const bt=new T.SphereGeometry(.145,18,8,0,6.3,0,1.45);bt.scale(1.12,.62,1.12);bt.rotateZ(.16);bt.translate(.02,.14,0);helmG=M([bt,cy(.15,.15,.035,0,.135,0,'y',18)])}

/* ---------- soldados ----------
   Las piernas salen de la animación; torso, brazos y arma se calculan encima para que siempre apunten bien. */
const US=new Map(),DY=[],POOL={};let MATS={};
const KIND={sol:{t:'u_sol',m:'hi',s:1},inf:{t:'u_inf',m:'lo',s:1},run:{t:'u_run',m:'lo',s:.97},hvy:{t:'u_hvy',m:'lo',s:1.12},off:{t:'u_off',m:'lo',s:1.04},boss:{t:'u_boss',m:'hi',s:1.42}};
function clips(){for(const a of GM('soldado').animations){a.tracks=a.tracks.filter(t=>!/Hand(Thumb|Index|Middle|Ring|Pinky)/.test(t.name)&&!/Hips\.position/.test(t.name)||/Hips\.position/.test(t.name));CLIP[a.name]=a}
  for(const k in KIND)MATS[k]=null}
const matOf=k=>MATS[k]||(TX(KIND[k].t).flipY=false,TX(KIND[k].t).needsUpdate=true,TX('sold_n').flipY=false,TX('sold_n').needsUpdate=true,MATS[k]=new T.MeshStandardMaterial({map:TX(KIND[k].t),normalMap:TX('sold_n'),roughness:.82,metalness:.04,envMapIntensity:1.1}));
const BN={hips:'Hips',s0:'Spine',s1:'Spine1',s2:'Spine2',nk:'Neck',hd:'Head',ra:'RightArm',rf:'RightForeArm',rh:'RightHand',la:'LeftArm',lf:'LeftForeArm',lh:'LeftHand',rk:'RightLeg',lk:'LeftLeg',ru:'RightUpLeg',lu:'LeftUpLeg',rt:'RightFoot',lt:'LeftFoot'};
function make(k){const d=phone&&k==='sol'?{...KIND.sol,m:'lo'}:KIND[k],o=cloneSkin(GM('soldado').scene),u={k,root:new T.Group(),b:{},rec:0,yaw:0,leg:0,aim:1,w:{Idle:1,Walk:0,Run:0},hit:0,st:0};const all={};
  o.traverse(c=>{if(c.isBone||/mixamorig/.test(c.name))all[c.name.replace(/^mixamorig:?/,'')]=c});const del=[];o.traverse(c=>{if(c.isMesh){let n=c.name,p=c;while(p&&!/^(hi|lo)/.test(p.name))p=p.parent;const g=p?p.name.slice(0,2):n;if(g!==d.m)del.push(c);else{c.material=matOf(k);c.castShadow=true;c.receiveShadow=true;c.frustumCulled=false;u.mesh=c}}});del.forEach(c=>c.parent.remove(c));
  for(const n in BN)u.b[n]=all[BN[n]];
  for(const s of ['Right','Left'])for(const f of ['Index','Middle','Ring','Pinky'])for(let i=1;i<4;i++){const b=all[s+'Hand'+f+i];if(b)b.rotation.set(i===1?.75:1.05,0,0)}
  u.fing={r:[all.RightHandMiddle1,all.RightHandThumb1],l:[all.LeftHandMiddle1,all.LeftHandThumb1]};
  u.body=new T.Group();u.body.add(o);u.root.add(u.body);u.root.scale.setScalar(d.s);u.mx=new T.AnimationMixer(o);u.ac={};for(const n of ['Idle','Walk','Run']){const a=u.ac[n]=u.mx.clipAction(CLIP[n]);a.play();a.setEffectiveWeight(n==='Idle'?1:0);a.time=Math.random()*a.getClip().duration}
  u.q0={};for(const n in u.b)u.q0[n]=[u.b[n].quaternion.clone(),u.b[n].position.clone()];u.gun=new T.Mesh(GUNS[2].g,gunM);u.gun.castShadow=true;u.gun.matrixAutoUpdate=true;sc.add(u.gun);
  if(k==='hvy'){u.sh=new T.Mesh(shieldG,shieldM);u.sh.castShadow=true;sc.add(u.sh)}
  if(k==='off'||k==='boss'){const h=new T.Mesh(helmG,new T.MeshStandardMaterial({color:k==='boss'?'#5e1510':'#7d1f18',roughness:.85}));u.hat=h;sc.add(h)}
  if(k==='off'){const m=u.mark=new T.Mesh(new T.OctahedronGeometry(.13),new T.MeshBasicMaterial({color:'#ffcf5a',toneMapped:false}));m.scale.y=1.5;sc.add(m)}
  return u}
function take(k){const u=(POOL[k]=POOL[k]||[]).pop()||make(k);sc.add(u.root);for(const o of [u.gun,u.sh,u.hat,u.mark])if(o)o.visible=true;u.body.rotation.set(0,0,0);u.body.position.set(0,0,0);u.dead=0;u.px=undefined;u.v=0;u.flash=0;u.rec=0;u.mx.timeScale=1;u.gv=null;u.rag=null;u.root.visible=true;for(const n in u.b){u.b[n].quaternion.copy(u.q0[n][0]);u.b[n].position.copy(u.q0[n][1])}return u}
function free(u){sc.remove(u.root);for(const o of [u.gun,u.sh,u.hat,u.mark])if(o)o.visible=false;(POOL[u.k]=POOL[u.k]||[]).push(u)}
const v1=V(),v2=V(),v3=V(),v4=V(),v5=V(),v6=V(),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),mB=new T.Matrix4(),F=V(),R=V(),U=V();
/* giro de un hueso expresado en el mundo */
function setW(b,qw){b.parent.getWorldQuaternion(q3);b.quaternion.copy(q3.invert().multiply(qw));b.updateMatrixWorld(true)}
function rotW(b,q){b.getWorldQuaternion(q2);setW(b,q2.premultiply(q))}
function point(b,child,to){b.getWorldPosition(v5);child.getWorldPosition(v6);v6.sub(v5).normalize();v5.subVectors(to,v5).normalize();q1.setFromUnitVectors(v6,v5);rotW(b,q1)}
function arm(a,f,h,t,pole){a.getWorldPosition(v1);f.getWorldPosition(v2);h.getWorldPosition(v3);const l1=v1.distanceTo(v2),l2=v2.distanceTo(v3);v4.subVectors(t,v1);let d=v4.length();v4.divideScalar(d);d=Math.min(d,(l1+l2)*.995);const x=(l1*l1-l2*l2+d*d)/(2*d),y=Math.sqrt(Math.max(0,l1*l1-x*x)),p=pole.clone().addScaledVector(v4,-pole.dot(v4)).normalize();const el=v1.clone().addScaledVector(v4,x).addScaledVector(p,y),end=v1.clone().addScaledVector(v4,d);point(a,f,el);point(f,h,end)}
function hand(h,fg,dir,th){v1.copy(fg[0].position).normalize();v2.copy(fg[1].position);v2.addScaledVector(v1,-v2.dot(v1)).normalize();v3.crossVectors(v1,v2);const a=mB.makeBasis(v1,v2,v3).clone().invert();v1.copy(dir).normalize();v2.copy(th);v2.addScaledVector(v1,-v2.dot(v1)).normalize();v3.crossVectors(v1,v2);mB.makeBasis(v1,v2,v3).multiply(a);q1.setFromRotationMatrix(mB);setW(h,q1)}
/* px,pz: posición · yaw: hacia dónde apunta (0 = al frente del escenario) · aim 0..1: arma baja o encarada */
function pose(u,x,z,yaw,dt,o){const s=KIND[u.k].s;if(u.px===undefined){u.px=x;u.pz=z;u.yaw=yaw}
  const vx=(x-u.px)/Math.max(dt,.001),vz=(z-u.pz)/Math.max(dt,.001);u.px=x;u.pz=z;u.vx=lerp(u.vx||0,vx,Math.min(1,dt*9));u.vz=lerp(u.vz||0,vz,Math.min(1,dt*9));const v=Math.hypot(u.vx,u.vz)/s;u.v=v;
  /* piernas hacia el movimiento; si retrocede respecto a la mira, camina marcha atrás */
  let want=yaw,rev=1;if(v>.35){const dir=Math.atan2(-u.vx,-u.vz);let d=Math.atan2(Math.sin(dir-yaw),Math.cos(dir-yaw));if(Math.abs(d)>1.9){d=Math.atan2(Math.sin(d+Math.PI),Math.cos(d+Math.PI));rev=-1}want=yaw+cl(d,-1.25,1.25)}
  let dy=Math.atan2(Math.sin(want-u.yaw),Math.cos(want-u.yaw));u.yaw+=dy*Math.min(1,dt*9);
  const run=ss(1.7,3,v),mv=ss(.25,.9,v),tw={Idle:1-mv,Walk:mv*(1-run),Run:mv*run};for(const n in tw){u.w[n]=lerp(u.w[n],tw[n],Math.min(1,dt*9));u.ac[n].setEffectiveWeight(u.w[n])}
  u.ac.Walk.setEffectiveTimeScale(rev*cl(v/1.55,.6,1.9));u.ac.Run.setEffectiveTimeScale(rev*cl(v/4.1,.62,1.7));u.mx.update(dt);
  const gy=hgt(x,z);u.root.position.set(x,gy,z);u.root.rotation.y=u.yaw;u.body.position.y=0;u.root.updateMatrixWorld(true);
  const b=u.b,tws=Math.atan2(Math.sin(yaw-u.yaw),Math.cos(yaw-u.yaw)),lean=(o.lean||0)+.05+run*.1;u.aim=lerp(u.aim,o.aim,Math.min(1,dt*10));u.rec=Math.max(0,u.rec-dt*9);u.hit=Math.max(0,u.hit-dt*5);
  F.set(-Math.sin(yaw),0,-Math.cos(yaw));R.set(Math.cos(yaw),0,-Math.sin(yaw));U.set(0,1,0);
  const br=Math.sin(time*1.7+x*3)*.012;
  for(const n of ['s0','s1','s2']){rotW(b[n],q1.setFromAxisAngle(U,tws/3-.12*u.aim));rotW(b[n],q1.setFromAxisAngle(R,-lean/3+u.hit*.13+u.rec*.018+br));if(u.hit>.02)rotW(b[n],q1.setFromAxisAngle(U,u.hit*.2*(u.hx||1)))}
  /* arma */
  const g=GUNS[u.k==='sol'?o.tier:u.k==='boss'?4:2];if(u.gun.geometry!==g.g)u.gun.geometry=g.g;
  b.s2.getWorldPosition(v1);const a=u.aim,p=v1.clone().addScaledVector(R,(g.off[0]*a+.13*(1-a))*s).addScaledVector(U,((g.off[1]+.1)*a+.02*(1-a)+br)*s).addScaledVector(F,(g.off[2]*a+.13*(1-a)-u.rec*.045)*s);
  EU.set((o.pitch||0)*a-(1-a)*.5+u.rec*.022,yaw+(1-a)*.75,(1-a)*-.25,'YXZ');u.gun.quaternion.setFromEuler(EU);u.gun.position.copy(p);u.gun.scale.setScalar(s);u.gun.updateMatrixWorld(true);
  const gr=V(...g.grip).applyMatrix4(u.gun.matrixWorld),fo=V(...g.fore).applyMatrix4(u.gun.matrixWorld);v4.set(0,0,-1).applyQuaternion(u.gun.quaternion);const D=v4.clone(),GU=V(0,1,0).applyQuaternion(u.gun.quaternion),GR=V(1,0,0).applyQuaternion(u.gun.quaternion);
  const wr=gr.clone().addScaledVector(D,-.075*s).addScaledVector(GU,.012*s).addScaledVector(GR,.012*s),wl=o.shield?p.clone().addScaledVector(F,.34*s).addScaledVector(R,-.3*s).addScaledVector(U,-.22*s):fo.clone().addScaledVector(D,-.05*s).addScaledVector(GR,-.06*s).addScaledVector(GU,-.035*s);
  arm(b.ra,b.rf,b.rh,wr,R.clone().multiplyScalar(.55).addScaledVector(U,-1));arm(b.la,b.lf,b.lh,wl,R.clone().multiplyScalar(-.5).addScaledVector(U,-1));
  hand(b.rh,u.fing.r,D.clone().addScaledVector(GU,-.35),GU.clone().addScaledVector(GR,-.5));hand(b.lh,u.fing.l,D.clone().addScaledVector(GR,.75),GU.clone().multiplyScalar(.5).addScaledVector(GR,-.6));
  rotW(b.hd,q1.setFromAxisAngle(R,-lean*-.7-.06*a));if(a>.5)rotW(b.hd,q1.setFromAxisAngle(F,.13*a));
  if(u.sh){u.sh.position.copy(p).addScaledVector(F,.62*s).addScaledVector(R,-.24*s).addScaledVector(U,-.36*s);u.sh.rotation.set(-.06,yaw+.1,0);u.sh.scale.setScalar(s)}
  if(u.hat){b.hd.getWorldPosition(u.hat.position);b.hd.getWorldQuaternion(u.hat.quaternion);u.hat.scale.setScalar(s*1.02)}
  if(u.mark){u.mark.position.set(x,gy+2.3*s+Math.sin(time*4)*.06,z);u.mark.rotation.y=time*2}
  u.mz=V(0,.005,g.mz).applyMatrix4(u.gun.matrixWorld);u.fw=D;return u}
/* caída física: el cuerpo pasa a ser un conjunto de puntos unidos por barras (integración de Verlet) que cae,
   choca con el suelo y con los sacos, y arrastra los huesos del modelo */
const JT=['hips','nk','hd','ra','rf','rh','la','lf','lh','ru','rk','rt','lu','lk','lt'],JR={hips:.13,nk:.12,hd:.13,ra:.1,la:.1,rf:.05,lf:.05,rh:.05,lh:.05,ru:.12,lu:.12,rk:.07,lk:.07,rt:.06,lt:.06};
const BAR=['ru lu','hips ru','hips lu','ru rk','rk rt','lu lk','lk lt','nk ra','nk la','ra la','ra rf','rf rh','la lf','lf lh','nk hd','ra ru','la lu','ra lu','la ru','nk hips','hd ra','hd la'].map(x=>x.split(' '));
const MIN=[['ru','rt',.5],['lu','lt',.5],['ra','rh',.4],['la','lh',.4]],SEP=[['rk','lk',.17],['rt','lt',.17],['hd','hips',.5],['rk','nk',.42],['lk','nk',.42],['rh','hips',.17],['lh','hips',.17]];
const bs=(P,l,rg,dn,up)=>{v1.subVectors(P[rg].p,P[l].p).normalize();v2.subVectors(P[up].p,P[dn].p);v2.addScaledVector(v1,-v2.dot(v1)).normalize();v3.crossVectors(v1,v2);return new T.Quaternion().setFromRotationMatrix(mB.makeBasis(v1,v2,v3))};
let lastBoom=null;
/* im: {x,z,f,up} golpe: dirección horizontal, fuerza y componente vertical */
function die(u,im){const s=KIND[u.k].s,P={},b=u.b;u.dead=.001;u.root.updateMatrixWorld(true);const spin=rnd(-1,1),vx=(u.vx||0)*.85,vz=(u.vz||0)*.85;
  for(const n of JT){const p=b[n].getWorldPosition(V()),hi=cl((p.y-u.root.position.y)/(1.7*s),0,1),k=im.f*(im.all?.75+.4*hi:hi*hi*1.15)+rnd(-.15,.15);const v=V(vx+im.x*k+spin*(p.z-u.pz)*2.2,(im.up||0)*(.7+.5*hi),vz+im.z*k-spin*(p.x-u.px)*2.2);P[n]={p,o:p.clone().addScaledVector(v,-1/60),r:JR[n]*s}}
  const L=BAR.map(([a,c])=>[P[a],P[c],P[a].p.distanceTo(P[c].p),/ra|la/.test(a)&&/ru|lu/.test(c)||a==='hd'?.55:1]);const ln=(a,m,c)=>P[a].p.distanceTo(P[m].p)+P[m].p.distanceTo(P[c].p);
  const M=[[P.ru,P.rt,ln('ru','rk','rt')*.5],[P.lu,P.lt,ln('lu','lk','lt')*.5],[P.ra,P.rh,ln('ra','rf','rh')*.4],[P.la,P.lh,ln('la','lf','lh')*.4],...SEP.map(q=>[P[q[0]],P[q[1]],q[2]*s])];
  const q0={};for(const n of ['hips','s0','s1','s2','nk','hd','ra','rf','la','lf','ru','rk','lu','lk'])q0[n]=b[n].getWorldQuaternion(new T.Quaternion());
  const d0={};for(const [n,c] of [['ra','rf'],['rf','rh'],['la','lf'],['lf','lh'],['ru','rk'],['rk','rt'],['lu','lk'],['lk','lt'],['nk','hd']])d0[n]=[c,P[c].p.clone().sub(P[n].p).normalize()];
  u.rag={P,L,M,q0,d0,h0:bs(P,'lu','ru','hips','nk').invert(),c0:bs(P,'la','ra','hips','nk').invert(),t:0,ac:0,hold:im.all?0:rnd(.04,.1)};
  u.gv=V(rnd(-.8,.8)+im.x*im.f*.3,rnd(.8,1.9)+(im.up||0)*.7,rnd(-.4,.4)+im.z*im.f*.3);u.gw=rnd(-5,5);if(u.mark)u.mark.visible=false;if(u.hat){u.hv=V(im.x*im.f*.5+rnd(-.7,.7),rnd(2,3.2)+(im.up||0)*.5,im.z*im.f*.5);u.hw=rnd(-7,7)}DY.push(u)}
function ragStep(u,h){const g=u.rag,P=g.P;g.t+=h;const dp=g.t>1.1?.955:.992;
  for(const n of JT){const a=P[n],p=a.p,o=a.o;let vx=(p.x-o.x)*dp,vy=(p.y-o.y)*dp,vz=(p.z-o.z)*dp;o.copy(p);const gr=(g.t<g.hold&&/^(hips|r|l)/.test(n)?.8:1);p.x+=vx;p.y+=vy-9.8*gr*h*h;p.z+=vz}
  for(let it=0;it<7;it++){
    for(const [a,b,l,k] of g.L){v1.subVectors(b.p,a.p);const d=v1.length()||.001;v1.multiplyScalar((d-l)/d*.5*k);a.p.add(v1);b.p.sub(v1)}
    for(const [a,b,l] of g.M){v1.subVectors(b.p,a.p);const d=v1.length()||.001;if(d<l){v1.multiplyScalar((d-l)/d*.5);a.p.add(v1);b.p.sub(v1)}}
    /* las rodillas solo doblan hacia delante */
    v2.subVectors(P.ru.p,P.lu.p).normalize();v3.subVectors(P.nk.p,P.hips.p);v4.crossVectors(v3,v2).normalize();
    for(const [a,k,f] of [['ru','rk','rt'],['lu','lk','lt']]){v1.addVectors(P[a].p,P[f].p).multiplyScalar(.5).sub(P[k].p);const d=v1.dot(v4);if(d>0){P[k].p.addScaledVector(v4,d*.5);P[k].o.addScaledVector(v4,d*.5)}}
    for(const n of JT){const a=P[n],p=a.p;
      /* sacos: el cuerpo se apoya encima o resbala por el lado */
      if(Math.abs(p.x)<10.8&&p.z>-.36-a.r&&p.z<.24+a.r&&p.y<.86+hgt(p.x,0)){const up=.86+hgt(p.x,0)-p.y;if(up<.3)p.y+=up;else if(p.z<-.06)p.z=-.36-a.r;else p.z=.24+a.r}
      const y=hgt(p.x,p.z)+a.r;if(p.y<y){const v=a.o.y-p.y,dy=y-p.y;p.y=y;if(v<=0)a.o.y+=dy;const fr=.42;a.o.x+=(p.x-a.o.x)*fr;a.o.z+=(p.z-a.o.z)*fr;a.o.y=p.y+Math.min(0,-v*.12);if(!u.pf&&(n==='nk'||n==='hips')&&v>.012){u.pf=1;N.dustW(p.x,.08,p.z,7,.8);sfx.fall(p.x/SX+320,p.z)}}}}}
const dq=new T.Quaternion(),dh=new T.Quaternion(),dch=new T.Quaternion(),tq=new T.Quaternion(),S1=new T.Quaternion();
function ragBones(u){const g=u.rag,P=g.P,b=u.b;dh.copy(bs(P,'lu','ru','hips','nk')).multiply(g.h0);dch.copy(bs(P,'la','ra','hips','nk')).multiply(g.c0);
  b.hips.parent.updateWorldMatrix(true,false);b.hips.position.copy(b.hips.parent.worldToLocal(v1.copy(P.hips.p)));b.hips.updateMatrixWorld(true);
  setW(b.hips,tq.copy(dh).multiply(g.q0.hips));for(const [n,k] of [['s0',.3],['s1',.65],['s2',1]])setW(b[n],tq.copy(S1.copy(dh).slerp(dch,k)).multiply(g.q0[n]));
  const lim=(n,par)=>{const [c,d]=g.d0[n];v5.copy(d).applyQuaternion(par);v6.subVectors(P[c].p,P[n].p).normalize();dq.setFromUnitVectors(v5,v6).multiply(par);setW(b[n],tq.copy(dq).multiply(g.q0[n]));return dq.clone()};
  lim('nk',dch);lim('rf',lim('ra',dch));lim('lf',lim('la',dch));lim('rk',lim('ru',dh));lim('lk',lim('lu',dh))}
function dying(dt){const keep=phone?7:14;for(let i=DY.length-1;i>=0;i--){const u=DY[i],g=u.rag;u.dead+=dt;const t=u.dead;
    if(g.t<2.7){g.ac=Math.min(.1,g.ac+dt);while(g.ac>=1/60){g.ac-=1/60;ragStep(u,1/60)}ragBones(u)}
    const ph=(o,vk,w,rest,lift)=>{const v=u[vk];if(!o||!v)return;v.y-=9.8*dt;o.position.addScaledVector(v,dt);o.rotation.z+=w*dt;o.rotation.x*=1-dt*2;const y=hgt(o.position.x,o.position.z)+lift;if(o.position.y<y){o.position.y=y;if(v.y<-1.4){v.set(v.x*.45,-v.y*.28,v.z*.45);if(o===u.gun)sfx.clank(o.position.x/SX+320,o.position.z)}else{u[vk]=null;o.rotation.z=rest;o.rotation.x=0}}};
    ph(u.gun,'gv',u.gw,1.5,.05);ph(u.hat,'hv',u.hw,0,.02);
    if(u.sh){u.sh.rotation.x+=((-1.45)-u.sh.rotation.x)*Math.min(1,dt*5);u.sh.position.y+=(hgt(u.sh.position.x,u.sh.position.z)+.1-u.sh.position.y)*Math.min(1,dt*5)}
    if(t>6){const k=dt*.3;u.root.position.y-=k;for(const o of [u.gun,u.sh,u.hat])if(o)o.position.y-=k}
    if(t>7.4||DY.length>keep&&i===0){u.pf=0;free(u);DY.splice(i,1)}}}

/* ---------- partículas: humo y polvo (mezcla normal), fuego y chispas (aditivas) ---------- */
const PS=[];function sys(max,add){const g=new T.BufferGeometry(),a=(n,s)=>{const b=new T.BufferAttribute(new Float32Array(max*s),s);b.setUsage(T.DynamicDrawUsage);g.setAttribute(n,b);return b};const s={max,l:[],p:a('position',3),c:a('color',4),d:a('dat',3)};
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:{t:{value:null},h:{value:600},fc:{value:new T.Color()},fd:{value:0},gk:{value:1}},vertexShader:'attribute vec4 color;attribute vec3 dat;varying vec4 c;varying vec3 d;varying float z;uniform float h;void main(){c=color;d=dat;vec4 p=modelViewMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;gl_PointSize=min(380.,dat.x*h/max(.1,-p.z));}',
   fragmentShader:'uniform float gk;uniform sampler2D t;uniform vec3 fc;uniform float fd;varying vec4 c;varying vec3 d;varying float z;void main(){vec2 u=gl_PointCoord-.5;float s=sin(d.y),k=cos(d.y);u=vec2(u.x*k-u.y*s,u.x*s+u.y*k)*.92+.5;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)discard;'+(add?'float r=length(gl_PointCoord-.5)*2.;vec4 q=texture2D(t,(u+vec2(mod(d.z,4.),floor(d.z/4.)))*.25);float a=d.z>15.5?pow(max(0.,1.-r),2.2):q.a*q.r*smoothstep(1.,.55,r);float f=exp(-fd*fd*z*z);vec3 x=c.rgb*a*c.a*f;gl_FragColor=vec4(gk<.5?1.-exp(-x*.42):x,1.);':'vec4 q=texture2D(t,(u+vec2(mod(d.z,4.),floor(d.z/4.)))*.25);float f=1.-exp(-fd*fd*z*z);gl_FragColor=vec4(mix(c.rgb*q.rgb,fc,f),q.a*c.a*smoothstep(1.,.6,length(gl_PointCoord-.5)*2.));')+(add?'}':'\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}')});
  s.m=m;s.o=new T.Points(g,m);s.o.frustumCulled=false;s.o.renderOrder=add?6:5;sc.add(s.o);PS.push(s);return s}
let SM,FI;function parts(){SM=sys(phone?260:460,false);FI=sys(phone?220:380,true)}
/* o: x,y,z,vx,vy,vz, s tamaño, g crecimiento, t vida, c color, a opacidad, gr gravedad, dr rozamiento, k fotograma (16 = punto) */
const add=(S,o)=>{if(S.l.length<S.max&&(N.fx===undefined||N.fx>=1||Math.random()<N.fx)){o.T=o.t;o.r=rnd(0,6);o.w=rnd(-.5,.5);if(o.k===undefined)o.k=Math.floor(Math.random()*16);S.l.push(o)}};
function stepP(dt){for(const S of PS){S.m.uniforms.t.value=TX('humo');S.m.uniforms.gk.value=post?1:.1;S.m.uniforms.h.value=ren.domElement.height/(2*Math.tan(cam.fov*Math.PI/360));S.m.uniforms.fc.value.set(E.fog[0]);S.m.uniforms.fd.value=E.fog[1];const l=S.l;let n=0;
    for(let i=0;i<l.length;i++){const p=l[i];p.t-=dt;if(p.t<=0)continue;const d=1-(p.dr||0)*dt;p.vx*=d;p.vy=p.vy*d-(p.gr||0)*dt;p.vz*=d;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s+=(p.g||0)*dt;p.r+=p.w*dt;if(p.gr>0&&p.y<.03){p.y=.03;p.vy*=-.3;p.vx*=.6;p.vz*=.6}l[n++]=p}l.length=n;if(S===SM)l.sort((a,b)=>a.z-b.z);
    for(let i=0;i<n;i++){const p=l[i],k=p.t/p.T,a=(p.a||1)*Math.min(1,k*(p.fo||2.2))*Math.min(1,(1-k)*(p.fi||12)+.15),c=p.c,e=p.e,m=e?Math.min(1,(1-k)*1.5):0;S.p.setXYZ(i,p.x,p.y,p.z);if(e)S.c.setXYZW(i,lerp(c[0],e[0],m),lerp(c[1],e[1],m),lerp(c[2],e[2],m),a);else S.c.setXYZW(i,c[0],c[1],c[2],a);S.d.setXYZ(i,p.s,p.r,p.k)}
    S.p.needsUpdate=S.c.needsUpdate=S.d.needsUpdate=true;S.o.geometry.setDrawRange(0,n)}}
const dc=()=>{const c=new T.Color(L().dust.split(',').reduce((a,v)=>a+(+v).toString(16).padStart(2,'0'),'#')),k=(E.night?.28:.72);return [c.r*k,c.g*k,c.b*k]};
N.dustW=(x,y,z,n,v=1)=>{const c=dc();y+=hgt(x,z);for(let i=0;i<n;i++)add(SM,{x:x+rnd(-.25,.25),y:y+rnd(0,.15),z:z+rnd(-.25,.25),vx:rnd(-1,1)*v,vy:rnd(.2,1.1)*v,vz:rnd(-1,1)*v,s:rnd(.35,.8),g:rnd(.6,1.6),t:rnd(.5,1.3),c,a:.5,dr:2})};
N.dust=(x,y,n)=>N.dustW(X(x),.1,Z(y),Math.min(n,14));
/* impacto en un enemigo: polvo de la ropa y fragmentos; en escudo o blindaje, abanico de chispas */
N.spark=(x,y,n,c,v,type)=>{const wx=X(x),wz=Z(y),h=hgt(wx,wz),py=h+rnd(.85,1.45),metal=type==='hvy'||type==='boss';
  if(metal){for(let i=0;i<9;i++)add(FI,{x:wx,y:py,z:wz+.55,vx:rnd(-4.5,4.5),vy:rnd(-1,4.5),vz:rnd(1,5),s:rnd(.03,.075),t:rnd(.12,.45),c:[5,2.6,.9],e:[2,.5,.1],gr:10,k:16});add(FI,{x:wx,y:py,z:wz+.6,vx:0,vy:0,vz:0,s:.55,t:.05,c:[3,2.2,1.2],k:16})}
  const d=E.night?.1:.3;for(let i=0;i<3;i++)add(SM,{x:wx,y:py,z:wz+.1,vx:rnd(-.8,.8),vy:rnd(-.1,.9),vz:rnd(-1.6,.6),s:rnd(.1,.2),g:rnd(.9,1.6),t:rnd(.25,.6),c:[d,d*.9,d*.8],a:.5,dr:4});
  for(let i=0;i<3;i++)add(SM,{x:wx,y:py,z:wz,vx:rnd(-1.6,1.6),vy:rnd(0,2.4),vz:rnd(-2.6,.4),s:rnd(.025,.05),t:rnd(.3,.6),c:[d*.4,d*.36,d*.32],a:.9,gr:10,k:0});
  if(Math.random()<.4)N.kick(wx+rnd(-.5,.5),wz-rnd(.8,2.6),rnd(.6,1))};
/* bala en el suelo: surtidor de tierra, nieve o agua según el terreno */
N.kick=(x,z,k=1)=>{const y=hgt(x,z),wt=pond(x,z)>.45,c=wt?(E.night?[.25,.32,.45]:[.8,.86,.9]):E.sn?[.86,.9,.96]:dc(),dk=wt||E.sn?.95:.42;
  for(let i=0;i<7;i++)add(SM,{x:x+rnd(-.04,.04),y:y+.04,z:z+rnd(-.04,.04),vx:rnd(-.75,.75)*k,vy:rnd(1.8,4.6)*k,vz:rnd(-.6,.9)*k,s:rnd(.04,.11)*k,t:rnd(.35,.75),c:[c[0]*dk,c[1]*dk,c[2]*dk],a:.95,gr:10.5,k:i%3});
  for(let i=0;i<3;i++)add(SM,{x,y:y+.08+i*.13*k,z,vx:rnd(-.2,.3),vy:rnd(.7,1.9)*k,vz:rnd(-.2,.2),s:rnd(.13,.24)*k,g:rnd(.7,1.25),t:rnd(.5,1.15),c,a:wt?.4:.6,dr:2.6,fi:20})};
/* bala en los sacos: polvo de arena, hilo que cae y salpicadura hacia dentro */
N.bag=(x,y)=>{const wx=X(x),h=hgt(wx,0),py=h+rnd(.35,.92),c=E.night?[.16,.15,.14]:[.62,.52,.37],z=py>h+.8?-.05:-.32;if(Math.random()<.3)return N.kick(wx,-rnd(.7,2.6),rnd(.7,1.1));
  for(let i=0;i<5;i++)add(SM,{x:wx,y:py,z,vx:rnd(-.9,.9),vy:rnd(.3,1.7),vz:rnd(-1.6,.9),s:rnd(.1,.2),g:rnd(.8,1.6),t:rnd(.35,.9),c,a:.6,dr:3.4,fi:20});
  for(let i=0;i<8;i++)add(SM,{x:wx,y:py,z:z-.03,vx:rnd(-.5,.5),vy:rnd(-.2,2.2),vz:rnd(-1,.5),s:rnd(.022,.05),t:rnd(.4,.8),c:[c[0]*.8,c[1]*.8,c[2]*.8],a:.95,gr:9.8,k:0});
  for(let i=0;i<6;i++)add(SM,{x:wx+rnd(-.02,.02),y:py-.02,z:z-.05,vx:0,vy:-rnd(.1,.9),vz:-.1,s:rnd(.03,.05),t:rnd(.4,1),c,a:.8,gr:5,k:0})};
/* explosión por fases: destello, bola de fuego que se enfría, surtidor de tierra, anillo de polvo, piedras y columna de humo */
N.boom=(x,y,Rd,big)=>{const own=y>BARR+10,wx=X(x),wz=Z(y),h=hgt(wx,wz);if(big)lastBoom={x:wx,z:wz,t:time,big:1};if(own)big=false;const k=big?1:own?.42:.5,n=E.night?.32:1,wt=pond(wx,wz)>.5;fireL.position.set(wx,h+1.6,wz);fireL.intensity=Math.max(fireL.intensity,E.night?(big?260:90):(big?110:32));
  add(FI,{x:wx,y:h+.7,z:wz,vx:0,vy:0,vz:0,s:6*k,g:20*k,t:.075,c:[4,3,1.9],k:16});
  const N1=big?(phone?10:16):6;for(let i=0;i<N1;i++){const a=rnd(0,6.3),e=rnd(0,1),v=rnd(2,8.5)*k;add(FI,{x:wx+Math.cos(a)*.2,y:h+rnd(.2,.6),z:wz+Math.sin(a)*.2,vx:Math.cos(a)*v*(1-e*.6),vy:rnd(1,8)*k*(.35+e),vz:Math.sin(a)*v*(1-e*.6),s:rnd(.6,1.2)*k,g:rnd(3,5)*k,t:rnd(.18,.5),c:[7,3.6,1.1],e:[1.4,.22,.03],a:.85,dr:6})}
  const N2=big?(phone?10:18):6;for(let i=0;i<N2;i++){const a=rnd(0,6.3),v=rnd(.5,4.5)*k,g=rnd(.05,.13)*n;add(SM,{x:wx+Math.cos(a)*.4,y:h+rnd(.3,1.6)*k,z:wz+Math.sin(a)*.4,vx:Math.cos(a)*v,vy:rnd(1,6)*k,vz:Math.sin(a)*v,s:rnd(.7,1.4)*k,g:rnd(1.3,2.5)*k,t:rnd(1.4,3.6),c:[g*1.3,g*1.1,g*.95],e:[g*2.2+.05*n,g*2.1+.05*n,g*2+.05*n],a:.8,dr:2.3,fi:9})}
  const c=wt?[.75*n,.82*n,.88*n]:E.sn?[.82,.86,.92]:dc();
  for(let i=0;i<(big?(phone?12:20):5);i++){const a=rnd(0,6.3),v=rnd(.4,2.6)*k,b=rnd(.32,.6);add(SM,{x:wx+rnd(-.3,.3)*k,y:h+.1,z:wz+rnd(-.3,.3)*k,vx:Math.cos(a)*v,vy:rnd(4,12.5)*k,vz:Math.sin(a)*v,s:rnd(.16,.5),g:rnd(.5,1.1),t:rnd(.7,1.6),c:[c[0]*b,c[1]*b,c[2]*b],a:.9,gr:11,dr:.5})}
  if(big)for(let i=0;i<(phone?8:14);i++){const a=i/(phone?8:14)*6.283+rnd(-.1,.1),v=rnd(7,10);add(SM,{x:wx+Math.cos(a)*.7,y:h+.22,z:wz+Math.sin(a)*.7,vx:Math.cos(a)*v,vy:rnd(.1,.6),vz:Math.sin(a)*v,s:.55,g:rnd(1.8,2.6),t:rnd(.7,1.3),c,a:.5,dr:4.2,fi:14})}
  for(let i=0;i<(big?16:5);i++)add(FI,{x:wx,y:h+.5,z:wz,vx:rnd(-10,10)*k,vy:rnd(3,13)*k,vz:rnd(-10,10)*k,s:rnd(.04,.1),t:rnd(.4,1.3),c:[6,2.8,.8],e:[1.6,.25,.03],gr:10,dr:.6,k:16});
  if(big)for(let i=0;i<6;i++)add(SM,{x:wx+rnd(-.4,.4),y:h+.4,z:wz+rnd(-.4,.4),vx:rnd(.15,.5),vy:rnd(.8,1.7),vz:0,s:.8,g:rnd(.6,1),t:rnd(4,6.5),c:[.12*n,.115*n,.11*n],e:[.3*n,.3*n,.3*n],a:.42,dr:.25,fi:5});
  for(let i=0;i<(big?14:4);i++)rock(wx,h+.2,wz,k);
  if(big){if(!wt)N.scar(wx,wz,rnd(1.2,1.7));N.jolt=Math.min(1,(N.jolt||0)+.7);for(const u of US.values()){const d=Math.hypot(u.px-wx,u.pz-wz);if(d<6){u.hit=1.4;u.hx=u.px<wx?1:-1}}}else if(y<BARR)N.scar(wx,wz,.6)};
/* piedras y terrones con rebote */
const RK=[];let RKM;function rock(x,y,z,k){if(RK.length>70)RK.shift();RK.push({p:V(x,y,z),v:V(rnd(-5,5)*k,rnd(4,11)*k,rnd(-5,5)*k),r:V(rnd(0,6),rnd(0,6),0),w:rnd(-12,12),s:rnd(.04,.13),t:rnd(2,3.4)})}
function rocks(dt){let n=0;for(let i=RK.length-1;i>=0;i--){const a=RK[i];a.t-=dt;if(a.t<=0){RK.splice(i,1);continue}a.v.y-=9.8*dt;a.p.addScaledVector(a.v,dt);const y=hgt(a.p.x,a.p.z)+a.s*.4;if(a.p.y<y){a.p.y=y;a.v.set(a.v.x*.5,Math.abs(a.v.y)*.3,a.v.z*.5);a.w*=.5;if(Math.abs(a.v.y)<.4)a.w=0}a.r.x+=a.w*dt;a.r.y+=a.w*.7*dt;const s=a.s*Math.min(1,a.t*3);EU.set(a.r.x,a.r.y,0);M4.compose(a.p,Q.setFromEuler(EU),v1.set(s,s*.8,s*1.1));RKM.setMatrixAt(n++,M4)}RKM.count=n;RKM.instanceMatrix.needsUpdate=true}

/* ---------- trazadoras, fogonazos, casquillos y marcas del suelo ---------- */
let BLB,TR,SH3,FL=[],shells=[],SC=[],sci=0,RG=[],beam,scro=[];
function tracers(){const g=new T.BoxGeometry(1,1,1);{const q=new T.InstancedBufferGeometry();q.setAttribute('position',new T.BufferAttribute(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3));q.setIndex([0,1,2,0,2,3]);for(const [n,k] of [['ia',3],['ib',3],['ic',4]]){const a=new T.InstancedBufferAttribute(new Float32Array(240*k),k);a.setUsage(T.DynamicDrawUsage);q.setAttribute(n,a)}
    TR=new T.Mesh(q,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:'attribute vec3 ia,ib;attribute vec4 ic;varying vec2 u;varying vec3 c;void main(){u=position.xy;c=ic.rgb;vec3 A=(viewMatrix*vec4(ia,1.)).xyz,B=(viewMatrix*vec4(ib,1.)).xyz,p=mix(A,B,u.x);vec3 s=normalize(cross(B-A,p));p+=s*u.y*max(ic.a,-p.z*.0013);gl_Position=projectionMatrix*vec4(p,1.);}',fragmentShader:'varying vec2 u;varying vec3 c;void main(){float e=1.-u.y*u.y;float l=pow(u.x,2.2);float h=smoothstep(.86,1.,u.x);gl_FragColor=vec4(c*(l*e+h*e*e*1.6),1.);\n#include <colorspace_fragment>\n}'}));TR.frustumCulled=false;TR.renderOrder=4;sc.add(TR);
    RKM=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:'#4a3d30',roughness:1,flatShading:true}),72);RKM.frustumCulled=false;RKM.castShadow=true;sc.add(RKM);
    const bc=mk(64,64),bg=bc.getContext('2d'),br=bg.createRadialGradient(32,32,2,32,32,32);br.addColorStop(0,'rgba(0,0,0,.62)');br.addColorStop(.5,'rgba(0,0,0,.3)');br.addColorStop(1,'rgba(0,0,0,0)');bg.fillStyle=br;bg.fillRect(0,0,64,64);const bp=new T.PlaneGeometry(1,1);bp.rotateX(-Math.PI/2);BLB=new T.InstancedMesh(bp,new T.MeshBasicMaterial({map:new T.CanvasTexture(bc),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),64);BLB.frustumCulled=false;BLB.renderOrder=2;sc.add(BLB)}
  SH3=new T.InstancedMesh(new T.CylinderGeometry(.007,.007,.045,6),new T.MeshStandardMaterial({color:'#c99a3a',metalness:.9,roughness:.35}),48);SH3.frustumCulled=false;sc.add(SH3);
  const c=mk(128,128),q=c.getContext('2d');q.translate(64,64);for(let i=0;i<9;i++){q.rotate(.698+rnd(-.2,.2));const l=rnd(30,62),w=q.createLinearGradient(0,0,l,0);w.addColorStop(0,'rgba(255,240,200,1)');w.addColorStop(.4,'rgba(255,170,70,.7)');w.addColorStop(1,'rgba(255,110,30,0)');q.fillStyle=w;q.beginPath();q.moveTo(0,-7);q.lineTo(l,0);q.lineTo(0,7);q.fill()}const r=q.createRadialGradient(0,0,0,0,0,34);r.addColorStop(0,'rgba(255,255,240,1)');r.addColorStop(1,'rgba(255,160,60,0)');q.fillStyle=r;q.fillRect(-64,-64,128,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  for(let i=0;i<26;i++){const s=new T.Sprite(new T.SpriteMaterial({map:t,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,color:'#ffe3b8'}));s.visible=false;s.renderOrder=7;sc.add(s);FL.push(s)}}
function decals(){const c=mk(256,256),g=c.getContext('2d');for(let i=0;i<120;i++){const a=rnd(0,6.3),d=Math.pow(Math.random(),.7)*92,r=rnd(10,34),x=128+Math.cos(a)*d,y=128+Math.sin(a)*d,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(14,11,8,${.32*(1-d/120)})`);q.addColorStop(1,'rgba(14,11,8,0)');g.fillStyle=q;g.fillRect(0,0,256,256)}const t=new T.CanvasTexture(c);
  for(let i=0;i<26;i++){const p=new T.PlaneGeometry(2,2,6,6);p.rotateX(-Math.PI/2);const m=new T.Mesh(p,new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.visible=false;m.receiveShadow=true;m.renderOrder=1;sc.add(m);SC.push(m)}
  for(let i=0;i<7;i++){const m=new T.Mesh(new T.RingGeometry(.86,1,40),new T.MeshBasicMaterial({color:'#ff5a30',transparent:true,depthWrite:false,depthTest:false,toneMapped:false,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.visible=false;m.renderOrder=3;sc.add(m);RG.push(m)}
  beam=new T.Mesh(new T.CylinderGeometry(.012,.012,1,6),new T.MeshBasicMaterial({color:'#ff2a18',transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));beam.visible=false;sc.add(beam)}
N.scar=(x,z,r)=>{const m=SC[sci++%SC.length],p=m.geometry.attributes.position,a=rnd(0,6);for(let i=0;i<=6;i++)for(let j=0;j<=6;j++){const u=(j/3-1)*r,v=(i/3-1)*r,X1=x+u*Math.cos(a)-v*Math.sin(a),Z1=z+u*Math.sin(a)+v*Math.cos(a);p.setXYZ(i*7+j,X1,hgt(X1,Z1)+.025,Z1)}p.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere();m.visible=true};
let tri=0;const tc=new T.Color();function streak(hd,tl,w,c,k=1){if(tri>=240)return;const g=TR.geometry.attributes;g.ib.setXYZ(tri,hd.x,hd.y,hd.z);g.ia.setXYZ(tri,tl.x,tl.y,tl.z);g.ic.setXYZW(tri++,c.r*k,c.g*k,c.b*k,w)}
let fli=0;function flash(p,s,k){if(fli>=FL.length)return;const f=FL[fli++];f.visible=true;f.position.copy(p);f.scale.setScalar(s*rnd(.8,1.25));f.material.rotation=rnd(0,6);f.material.opacity=k}
const cT=new T.Color(3.4,1.9,.6),cX=new T.Color(3.6,1.4,.3),cE=new T.Color(3,.8,.3);
function scrollM(){const g=new T.Group(),pm=new T.MeshStandardMaterial({color:'#e8d3a0',roughness:.8,emissive:'#6b4a12',emissiveIntensity:.7}),wd=new T.MeshStandardMaterial({color:'#6a3a1c',roughness:.6});g.add(new T.Mesh(cy(.1,.1,.62,0,0,0,'x',18),pm),new T.Mesh(cy(.03,.03,.8,0,0,0,'x',10),wd),new T.Mesh(cy(.108,.108,.08,0,0,0,'x',18),new T.MeshStandardMaterial({color:'#a3221a',roughness:.5})));
  const b=new T.Mesh(new T.CylinderGeometry(.24,.34,5,20,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying vec2 u;varying float f;void main(){u=uv;vec3 n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);f=abs(dot(n,normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;varying float f;void main(){gl_FragColor=vec4(vec3(1.,.72,.28)*pow(1.-u.y,1.6)*f*f*.75,1.);}'}));b.position.y=2.1;g.add(b);g.b=b;g.traverse(o=>{if(o.isMesh&&o!==b)o.castShadow=true});sc.add(g);return g}

/* ---------- clima ---------- */
let WX=null;function weather3(li){const f=LIGHT[li].fx,n={rain:phone?700:1300,snow:phone?600:1200,leaf:60,ember:190,dust:240,fly:80,cloud:40,mist:30}[f]||0;WX=null;if(!n)return;const rain=f==='rain',m=rain?2:1,p=new Float32Array(n*3*m),e=new Float32Array(n*m*2);for(let i=0;i<n;i++){const a=[Math.random(),Math.random(),Math.random()],s=Math.random();for(let j=0;j<m;j++){p.set(a,(i*m+j)*3);e.set([s,j],(i*m+j)*2)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('e',new T.BufferAttribute(e,2));
  const K={rain:['vec3(-1.6,-17.,.8)','#aebdd8',.32,0],snow:['vec3(.8+sin(t*.7+e.x*9.)*.0,-1.5,.5)','#ffffff',.9,.055],leaf:['vec3(1.1,-.9,.3)','#b0803c',.95,.1],ember:['vec3(.5,1.3,.4)','#ff8a34',1,.05],dust:['vec3(2.8,-.12,.5)','#e8cfa4',.35,.035],fly:['vec3(.2,.1,.1)','#d4ff86',.95,.05],cloud:['vec3(.7,.05,.1)','#ffffff',.5,.028],mist:['vec3(.4,.05,.1)','#a9bcf0',.4,.03]}[f];
  const mt=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:f==='ember'||f==='fly'?T.AdditiveBlending:T.NormalBlending,uniforms:{t:uT,c:{value:new T.Color(K[1])},o:{value:V()},h:{value:600}},vertexShader:`attribute vec2 e;uniform float t,h;uniform vec3 o;varying float a;varying float s;const vec3 B=vec3(26.,11.,30.);void main(){vec3 v=${K[0]}*(.7+.6*e.x);vec3 p=position*B+v*t;p.x+=sin(t*(.6+e.x)+e.x*40.)*${rain?'.0':'.55'};p.z+=cos(t*(.5+e.x)+e.x*30.)*${rain?'.0':'.4'};p=mod(p-o,B)+o-vec3(13.,1.,25.);${rain?'p-=v*.028*e.y;':''}vec4 q=modelViewMatrix*vec4(p,1.);a=smoothstep(28.,8.,-q.z)*smoothstep(.4,2.,-q.z);s=${f==='fly'||f==='ember'?'.35+.65*abs(sin(t*2.+e.x*50.))':'1.'};gl_Position=projectionMatrix*q;gl_PointSize=max(1.5,${(K[3]||0).toFixed(3)}*(.6+e.x)*h/max(.4,-q.z));}`,
    fragmentShader:`uniform vec3 c;varying float a,s;void main(){${rain?'float k=1.;':'float k=smoothstep(.5,.12,length(gl_PointCoord-.5));'}gl_FragColor=vec4(c${f==='ember'?'*vec3(2.5,1.4,1.)':''}*${f==='fly'||f==='ember'?'s*k*a':'1.'},k*a*s*${K[2].toFixed(2)});\n#include <colorspace_fragment>\n}`});
  WX=rain?new T.LineSegments(g,mt):new T.Points(g,mt);WX.frustumCulled=false;WX.renderOrder=8;lvl.add(WX)}

/* ---------- cámara, medidas y bucle ---------- */
let vw=640,vh=480;
/* imagen final: la escena se dibuja en alta gama dinámica; después, resplandor, revelado de película, viñeta y grano */
let post=null,PT=null;const ACES=`vec3 rrt(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.4329510)+.238081;return a/b;}
vec3 aces(vec3 c){const mat3 I=mat3(vec3(.59719,.07600,.02840),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));const mat3 O=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));return clamp(O*rrt(I*(c/.6)),0.,1.);}`;
function sizePost(){if(save.g3!==2)post=false;else if(post===null)post=ren.extensions.has('EXT_color_buffer_float')||ren.extensions.has('EXT_color_buffer_half_float');if(PT){PT.r.dispose();PT.m.forEach(x=>x.dispose());PT.r=null}if(!post)return;const z=ren.getDrawingBufferSize(new T.Vector2()),o={type:T.HalfFloatType,depthBuffer:false};
  if(!PT){const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',mt=(f,un)=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 u;uniform sampler2D a;uniform vec2 px;'+f,uniforms:{a:{value:null},px:{value:new T.Vector2()},...un},depthTest:false,depthWrite:false,toneMapped:false});
    const S=new T.Scene(),M=new T.Mesh(new T.PlaneGeometry(2,2));M.frustumCulled=false;S.add(M);PT={S,M,C:new T.OrthographicCamera(-1,1,1,-1,0,1),
      dn:mt('uniform float th;void main(){vec3 s=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);vec3 c=min(texture2D(a,u+o*px).rgb,vec3(24.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=max(0.,l-th)/max(l,.001);float k=1./(1.+l*.25);s+=c*k;w+=k;}else{s+=c;w+=1.;}}gl_FragColor=vec4(s/w,1.);}',{th:{value:0}}),
      up:mt('void main(){vec3 s=texture2D(a,u).rgb*4.;s+=(texture2D(a,u+vec2(px.x,0.)).rgb+texture2D(a,u-vec2(px.x,0.)).rgb+texture2D(a,u+vec2(0.,px.y)).rgb+texture2D(a,u-vec2(0.,px.y)).rgb)*2.;s+=texture2D(a,u+px).rgb+texture2D(a,u-px).rgb+texture2D(a,u+vec2(px.x,-px.y)).rgb+texture2D(a,u+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(s/16.,1.);}',{}),
      fin:mt('uniform sampler2D b;uniform float ex,t,sat,j;uniform vec3 lift,gain;'+ACES+`float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 q=u-.5;float d=dot(q,q);vec2 ca=q*d*(.0025+j*.012);vec3 c=vec3(texture2D(a,u+ca).r,texture2D(a,u).g,texture2D(a,u-ca).b);c+=texture2D(b,u).rgb*.4;c=aces(c*ex);
 float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=c*gain+lift*(1.-l)*(1.-l);c=mix(c,c*c*(3.-2.*c),.22);c*=1.-smoothstep(.16,.62,d)*.5;
 c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));vec2 gp=floor(gl_FragCoord.xy/1.5)+floor(mod(t*24.,97.))*vec2(5.7,3.1);c+=(fract(52.9829189*fract(dot(gp,vec2(.06711056,.00583715))))*.5+h(gp*.071)*.5-.5)*.036*(1.-l*.6);gl_FragColor=vec4(c,1.);}`,{b:{value:null},ex:{value:1},t:uT,sat:{value:.92},j:{value:0},lift:{value:V()},gain:{value:V(1,1,1)}})};PT.up.blending=T.AdditiveBlending;PT.up.transparent=true}
  PT.r=new T.WebGLRenderTarget(z.x,z.y,{type:T.HalfFloatType,samples:phone?0:4});PT.m=[];let w=z.x,h=z.y;for(let i=0;i<(phone?4:5);i++){w=Math.max(2,w>>1);h=Math.max(2,h>>1);PT.m.push(new T.WebGLRenderTarget(w,h,o))}}
function draw3(){const ph=post&&PT&&PT.r;sky.material.color.setScalar(ph?.92:1);if(!ph)return ren.render(sc,cam);const go=(m,src,dst,k)=>{PT.M.material=m;m.uniforms.a.value=src.texture;m.uniforms.px.value.set(k/src.width,k/src.height);ren.setRenderTarget(dst);ren.render(PT.S,PT.C)};
  ren.setRenderTarget(PT.r);ren.render(sc,cam);const ac=ren.autoClear;let p=PT.r;PT.m.forEach((m,i)=>{PT.dn.uniforms.th.value=i?0:1.15/E.ex;go(PT.dn,p,m,1);p=m});ren.autoClear=false;for(let i=PT.m.length-1;i>0;i--)go(PT.up,PT.m[i],PT.m[i-1],1);
  const f=PT.fin.uniforms;f.b.value=PT.m[0].texture;f.ex.value=E.ex;f.j.value=calm?0:N.jolt||0;const g=E.gr3||(E.night?[[.004,.008,.02],[.97,1,1.05],.95]:[[.006,.01,.014],[1.03,1,.955],.9]);f.lift.value.set(...g[0]);f.gain.value.set(...g[1]);f.sat.value=g[2];go(PT.fin,PT.r,null,1);ren.autoClear=ac;ren.setRenderTarget(null)}
N.shotCam=c=>{const k=cam;cam=c;draw3();cam=k};N.post=v=>{post=v;N.fit()};
N.fit=()=>{vw=innerWidth||640;vh=innerHeight||480;const pr=Math.min(window.devicePixelRatio||1,phone?1.5:1.6)*q;N.vg=null;ren.setPixelRatio(pr);ren.setSize(vw,vh,false);gl.style.width=vw+'px';gl.style.height=vh+'px';const a=vw/vh,k=ss(.5,1.5,a);cam.aspect=a;cam.fov=lerp(56,40,k);N.cy=lerp(5.4,3.7,k);N.cz=lerp(9.8,8.7,k);N.ly=lerp(1,.55,k);cam.updateProjectionMatrix();sizePost()};
N.proj=(x,y,h)=>{const wx=X(x),wz=Z(y);v1.set(wx,hgt(wx,wz)+h,wz).project(cam);return [(v1.x*.5+.5)*vw,(.5-v1.y*.5)*vh,v1.z<1,h]};
N.setX=(cxp,cyp)=>{v1.set(cxp/vw*2-1,0,.5).unproject(cam).sub(cam.position);v2.set(0,.9,1.7).project(cam);v1.set(cxp/vw*2-1,v2.y,.5).unproject(cam).sub(cam.position);const t=(1.9-cam.position.z)/v1.z;return (cam.position.x+v1.x*t)/SX+320};
N.touch=()=>{const d=N.cz-1.9;return 1/(vw/(2*Math.tan(cam.fov*Math.PI/360)*cam.aspect*d))/SX*1.25};
/* cada 24 imágenes mira la mediana; si va justo, baja un escalón y lo recuerda para la próxima vez */
const STEP3=[()=>{},()=>{q=.85},()=>{q=.72;N.fx=.6},()=>{q=.62;sun.castShadow=false;N.fx=.5},()=>{q=.5;hideG(true)}];let win=[],qs=0;
const hideG=v=>{if(lvl)lvl.traverse(o=>{if(o.userData.g)o.visible=!v})};
function setQ(n){qs=n;q=1;N.fx=1;sun.castShadow=true;hideG(false);for(let i=1;i<=n;i++)STEP3[i]();if(lvl)lvl.traverse(o=>{if(o.material&&o.receiveShadow)o.material.needsUpdate=true});N.fit()}
function tune(ms){if(document.hidden||N.fixQ||G.t<1.2)return;win.push(Math.min(ms,1000));if(win.length<24&&win.reduce((a,b)=>a+b,0)<2500)return;const m=win.slice().sort((a,b)=>a-b)[win.length>>1];ema=m;win=[];if(m<27)return;
  if(post){post=false;save.g3=1;persist();N.fit();return}
  if(qs<4){const n=Math.min(4,qs+(m>70?2:1));setQ(n);save.gq=n;persist();return}
  if(m>90){N.fail=true;N.on=false;ren.shadowMap.needsUpdate=true;fallback('Tu dispositivo no puede con el 3D a buen ritmo. Sigues con los gráficos sencillos.')}}
/* pasa al dibujo 2D sin perder la partida */
function fallback(msg){N.fail=true;N.on=false;gl.classList.add('hidden');if(!G)return;fit();loadScene(G.li);const h=$('#hint');h.textContent=msg;h.style.opacity=1;setTimeout(()=>h.style.opacity=0,5000)}
N.fallback=fallback;N.setQ=setQ;
N.start=()=>{for(const u of US.values())free(u);US.clear();while(DY.length)free(DY.pop());for(const S of PS)S.l.length=0;SC.forEach(m=>m.visible=false);cx3=0;shells.length=0;scro.forEach(s=>s.visible=false);win=[];post=null;setQ(Math.min(4,save.gq||0));RK.length=0;lastBoom=null;N.jolt=0};
N.shell=(x,y)=>{};
let colT=0;
N.frame=(t,dtR,play)=>{const dt=Math.min(dtR,.05);tune(dtR*1e3);const run=play?dt:G.state==='quiz'||G.state==='paused'?0:dt;time+=run;uT.value=time;const g=G;tri=0;fli=0;FL.forEach(f=>f.visible=false);let lit=0;
  /* escuadra */
  const seen=new Set(),tier=g.tier;g.squad.forEach((s,i)=>{let u=US.get(s);if(!u){u=take('sol');US.set(s,u)}seen.add(s);const z=Z(SY+SLOT[i][1]),x=X(s.x);if(s.fl>0&&!u.fd){u.fd=1;u.rec=1}if(s.fl<=0)u.fd=0;
    if(run||u.px===undefined)pose(u,x,z,0,run||.016,{aim:1,tier,lean:.07,pitch:-.012});
    if(s.fl>0&&run){flash(u.mz,GUNS[tier].s*(E.night?1.15:.85),1);lit=1;flashL.position.copy(u.mz).addScaledVector(UP,.3);if(Math.random()<.35)add(SM,{x:u.mz.x,y:u.mz.y,z:u.mz.z-.15,vx:rnd(-.2,.2),vy:.4,vz:-1.4,s:.16,g:.7,t:.55,c:E.night?[.2,.2,.24]:[.55,.54,.5],a:.3,dr:3});
      if(s.rc>.9&&shells.length<48&&tier!==5&&Math.random()<.6)shells.push({p:u.mz.clone().addScaledVector(u.fw,-.55),v:V(rnd(1,2),rnd(1.2,2.2),rnd(-.3,.4)),a:rnd(0,6),t:1.6})}});
  /* enemigos */
  for(const e of g.enemies){let u=US.get(e);if(!u){u=take(e.type);US.set(e,u);u.ay=0}seen.add(e);const x=X(e.x),z=Z(e.y);if(e.fl>0&&!u.fd){u.fd=1;u.hit=1;u.hx=Math.random()<.5?-1:1}if(e.fl<=0)u.fd=0;
    if(run||u.px===undefined){const near=ss(-30,-8,z),shoots=e.mz>0||u.sht>0;if(e.mz>0&&!u.md){u.md=1;u.sht=.7;u.rec=1}if(!(e.mz>0))u.md=0;u.sht=Math.max(0,(u.sht||0)-run);const tx=e.type==='boss'&&e.tx?X(e.tx):cx3*.5+x*.4,yw=Math.PI+Math.atan2(x-tx,-(z-1.5))*-1;
      pose(u,x,z,yw,run||.016,{aim:e.type==='hvy'||e.type==='boss'?1:shoots?1:.15+near*.25,shield:e.type==='hvy',lean:e.type==='run'?.16:.08})}
    if(e.mz>0){flash(u.mz,.62,1);if(run)e.mz-=run}
    if(e.type==='boss'&&e.tx){const k=1-Math.max(0,e.aim)/1.15;v5.set(X(e.tx),.6,Z(SY));v6.subVectors(v5,u.mz);const l=v6.length();beam.visible=true;beam.position.addVectors(v5,u.mz).multiplyScalar(.5);beam.scale.set(1+2*k,l,1+2*k);beam.quaternion.setFromUnitVectors(UP,v6.divideScalar(l))}}
  if(!(g.boss&&g.boss.tx))beam.visible=false;
  for(const [k,u] of US)if(!seen.has(k)){US.delete(k);if(k.type&&k.hp>0||!run&&k.type||u.px===undefined){free(u);continue}
    const bm=k.type?k.ex:lastBoom&&time-lastBoom.t<.5?lastBoom:null;if(bm){const ex=k.type?X(bm.x):bm.x,ez=k.type?Z(bm.y):bm.z;let dx=u.px-ex,dz=u.pz-ez;const l=Math.hypot(dx,dz)||1,f=(bm.big?5.2:3)*cl(1.35-l*.14,.5,1.2);die(u,{x:dx/l||rnd(-1,1),z:dz/l||-.5,f,up:f*.5,all:1})}
    else die(u,{x:rnd(-.35,.35),z:k.type?-1:1,f:k.type==='run'?rnd(1,2.2):rnd(1.8,3.4),up:rnd(-.3,.05)})}
  if(run)dying(run);
  /* balas propias y fuego enemigo */
  const by=y=>lerp(1.38,1.18,cl(1-y/BARR,0,1));for(const b of g.bullets){const x=X(b.x),z=Z(b.y),h=by(b.y),l=b.exp?.7:2.1;if(b.vk===undefined)b.vk=b.exp?1:(N.tn=(N.tn||0)+1)%3===0?1:.2;v5.set(x,h+hgt(x,z)*.6,z);v6.set(X(b.x-b.vx*.036),h+hgt(x,z)*.6,Math.min(Z(b.y)+l*(b.vk===1?1.5:.8),.9));streak(v5,v6,b.exp?.05:.016,b.exp?cX:cT,b.vk);if(b.exp&&run&&Math.random()<.7)add(SM,{x,y:h,z:z+.2,vx:0,vy:.2,vz:0,s:.12,g:.6,t:.6,c:[.5,.5,.48],a:.35})}
  for(const k of g.tr){const a=k.t/k.d,b=Math.max(0,a-.17),P=v=>{const x=X(lerp(k.x,k.tx,v));return V(x,lerp(1.35,.7,v),lerp(Z(k.y),-.1,v))};streak(P(a),P(b),.016,cE,.8)}
  
  let si=0;for(let i=shells.length-1;i>=0;i--){const s=shells[i];s.t-=run;s.v.y-=9.8*run;s.p.addScaledVector(s.v,run);const y=hgt(s.p.x,s.p.z)+.02;if(s.p.y<y){s.p.y=y;s.v.set(s.v.x*.4,Math.abs(s.v.y)*.3,s.v.z*.4)}s.a+=run*18*Math.min(1,Math.abs(s.v.y));if(s.t<=0){shells.splice(i,1);continue}EU.set(s.a,s.a*.7,1.4);M4.compose(s.p,Q.setFromEuler(EU),v1.set(1,1,1));SH3.setMatrixAt(si++,M4)}SH3.count=si;SH3.instanceMatrix.needsUpdate=true;
  /* pergaminos */
  g.scrolls.forEach((s,i)=>{const m=scro[i]||(scro[i]=scrollM()),x=X(s.x),z=Z(s.y);m.visible=true;m.position.set(x,hgt(x,z)+.75+Math.sin(time*3)*.08,z);m.rotation.y=Math.sin(time*1.4)*.7;m.scale.setScalar(1.15)});for(let i=g.scrolls.length;i<scro.length;i++)scro[i].visible=false;
  /* avisos de artillería y proyectil en caída */
  RG.forEach(r=>r.visible=false);g.strikes.forEach((s,i)=>{const r=RG[i];if(!r)return;const k=1-s.t/s.T,x=X(s.x),z=Z(s.y),h=hgt(x,z);r.visible=true;r.position.set(x,h+.08,z);r.scale.setScalar(1.9-k*.9);r.material.opacity=.35+.5*k;if(s.t<.24)streak(V(x+s.t*9,h+s.t*62,z+s.t*14),V(x+s.t*9+1,h+s.t*62+6,z+s.t*14+1.4),.09,cX)});TR.geometry.instanceCount=tri;for(const n of ['ia','ib','ic'])TR.geometry.attributes[n].needsUpdate=true;
  let bi=0;for(const u of US.values()){if(u.px===undefined||bi>=64)continue;const k=KIND[u.k].s;M4.compose(v1.set(u.px,hgt(u.px,u.pz)+.03,u.pz),Q.identity(),v2.set(1.15*k,1,1.15*k));BLB.setMatrixAt(bi++,M4)}for(const u of DY){if(bi>=64)break;const p=u.rag.P,g=1-cl((u.dead-6)*1.5,0,1);v3.addVectors(p.nk.p,p.hips.p).multiplyScalar(.5);M4.compose(v1.set(v3.x,hgt(v3.x,v3.z)+.03,v3.z),Q.identity(),v2.set(1.7*g+.01,1,1.7*g+.01));BLB.setMatrixAt(bi++,M4)}BLB.count=bi;BLB.instanceMatrix.needsUpdate=true;rocks(run);
  /* disparos que no aciertan: levantan tierra alrededor del enemigo */
  if(run&&g.enemies.length&&Math.random()<run*g.squad.length*.55){const e=g.enemies[Math.floor(Math.random()*g.enemies.length)];if(e.y>0)N.kick(X(e.x)+rnd(-1.3,1.3),Z(e.y)+rnd(-2.5,1.2),rnd(.7,1.15))}
  if(g.boss&&g.boss.tx&&RG[6]){const r=RG[6];r.visible=true;r.position.set(X(g.boss.tx),.1,Z(SY)+.3);r.scale.setScalar(.6);r.material.opacity=.9}
  /* fuegos y columnas de humo */
  if(run){for(const f of FIRES){if(Math.random()<run*26)add(FI,{x:f[0]+rnd(-.15,.15)*f[3]*2,y:f[1],z:f[2]+rnd(-.15,.15)*f[3]*2,vx:rnd(-.2,.2),vy:rnd(1,2),vz:rnd(-.2,.2),s:rnd(.5,.9)*f[3]*1.6,g:-.3,t:rnd(.35,.75),c:[2.6,rnd(.7,1.1),.18],a:.8});if(Math.random()<run*5)add(SM,{x:f[0],y:f[1]+.9,z:f[2],vx:.3,vy:1.5,vz:0,s:.5,g:.8,t:2.8,c:[.08,.08,.08],a:.3,fi:9})}
    colT-=run;if(colT<=0){colT=.22;for(const c of COLS){const g0=E.night?.05:.16;add(SM,{x:c[0]+rnd(-.6,.6),y:c[1]+.5,z:c[2],vx:rnd(.5,1.1),vy:rnd(2.2,3.2),vz:0,s:2.6,g:1.5,t:rnd(6,8),c:[g0,g0,g0*1.05],a:.5,fi:6})}}}
  for(const l of LAMPS)l.intensity=24+Math.sin(time*13)*4+Math.sin(time*23+1)*4;for(const m of MIST){m.position.x+=run*.35;if(m.position.x>28)m.position.x=-28}
  flashL.intensity=lit?(E.night?16:5):0;fireL.intensity*=Math.max(0,1-dt*9);if(play&&bolt>0){hem.intensity=E.hem[2]+3.4*Math.abs(Math.sin(bolt*24))}else hem.intensity=E.hem[2];
  stepP(run);
  /* cámara */
  cx3=lerp(cx3,X(g.px),1-Math.exp(-dt*5));const sh=calm?0:g.shake*.3;N.jolt=Math.max(0,(N.jolt||0)-dt*2.6);const jt=calm?0:N.jolt*N.jolt,hh=calm?0:1;cam.position.set(cx3*.8+rnd(-sh,sh)*.4+(Math.sin(time*.53)*.045+Math.sin(time*1.31)*.018)*hh,N.cy+rnd(-sh,sh)*.4+(Math.sin(time*.83)*.03+Math.sin(time*1.9)*.01)*hh+(lit?rnd(0,.006)*hh:0),N.cz);cam.lookAt(cx3*.62,N.ly,-9);cam.rotation.z+=(Math.sin(time*31)*.012+Math.sin(time*23)*.009)*jt+Math.sin(time*.41)*.0025*hh;cam.rotation.x+=Math.sin(time*37)*.014*jt;sky.position.copy(cam.position);
  if(WX){WX.material.uniforms.o.value.set(cam.position.x,0,cam.position.z);WX.material.uniforms.h.value=ren.domElement.height/(2*Math.tan(cam.fov*Math.PI/360))}
  if((N.sf=(N.sf||0)+1)%2)ren.shadowMap.needsUpdate=true;if(!N.dry)draw3();N.over(t)};
/* textos, barras de vida y viñeta, en el lienzo 2D de encima */
N.over=()=>{cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,vw,vh);if(!N.vg||N.vg.w!==vw||N.vg.h!==vh){const c=N.vg=mk(vw/3,vh/3);c.w=vw;c.h=vh;const v=c.getContext('2d'),w=c.width,h=c.height,r=v.createRadialGradient(w/2,h*.55,Math.min(w,h)*.35,w/2,h*.5,Math.hypot(w,h)*.56);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(6,8,10,.46)');v.fillStyle=r;v.fillRect(0,0,w,h)}if(!post)cx.drawImage(N.vg,0,0,vw,vh);
  for(const e of G.enemies)if(e.type!=='boss'&&e.hpMax>3&&e.hp<e.hpMax){const k=KIND[e.type].s,[x,y,o]=N.proj(e.x,e.y,2.05*k+(e.type==='off'?.55:0));if(!o)continue;const w=cl(900/(N.cz-Z(e.y)),16,46);cx.fillStyle='rgba(0,0,0,.6)';cx.fillRect(x-w/2-1,y-1,w+2,5);cx.fillStyle=e.type==='off'?'#ffd24a':'#f06a50';cx.fillRect(x-w/2,y,w*Math.max(0,e.hp/e.hpMax),3)}
  cx.font='700 17px Barlow,system-ui,sans-serif';cx.textAlign='center';for(const x of G.texts){const [a,b]=N.proj(x.x,Math.min(x.y,SY),1.9+(1.1-x.t)*.8);cx.globalAlpha=Math.min(1,x.t*2);cx.strokeStyle='rgba(0,0,0,.75)';cx.lineWidth=3.5;cx.strokeText(x.s,a,b);cx.fillStyle=x.c;cx.fillText(x.s,a,b)}cx.globalAlpha=1;
  /* flecha al pergamino si queda fuera de cuadro */
  for(const s of G.scrolls){const [x,y]=N.proj(s.x,s.y,.8);if(x<14||x>vw-14){const l=x<14,X0=l?18:vw-18;cx.fillStyle='#ffd24a';cx.strokeStyle='rgba(0,0,0,.6)';cx.lineWidth=3;cx.beginPath();cx.moveTo(X0+(l?-10:10),cl(y,90,vh-150));cx.lineTo(X0+(l?8:-8),cl(y,90,vh-150)-12);cx.lineTo(X0+(l?8:-8),cl(y,90,vh-150)+12);cx.closePath();cx.stroke();cx.fill()}}
  if(!calm&&bolt>0){cx.fillStyle='#b9ccff';cx.globalAlpha=.2*Math.abs(Math.sin(bolt*24));cx.fillRect(0,0,vw,vh);cx.globalAlpha=1}};
N.load=load;N.ponds=()=>(ESC[G.li].po||[]).map(p=>[p[0]*640,p[1]*BARR,p[2]*640,p[3]*BARR]);N.dbg=()=>({ren,sc,cam,US,DY,q,ema});
return N})();
