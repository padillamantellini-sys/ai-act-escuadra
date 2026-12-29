/* ---------- fondo vivo con WebGL: agua, vegetación al viento, sombras de nubes, bruma y relieve que reacciona a la luz ----------
   m#.jpg es la máscara: rojo = agua, verde = vegetación. Si WebGL no está disponible se usa la imagen fija. */
const VSH='attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FSH=`precision mediump float;varying vec2 u;uniform sampler2D T,M;uniform vec4 C;uniform vec2 S,X;uniform float t,cl,hz,wt;uniform vec3 hc,sp;uniform vec4 L[6];uniform vec3 K[6];
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.35);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f3(vec2 p){return n(p)*.55+n(p*2.1+3.)*.3+n(p*4.3+7.)*.15;}
float lm(vec2 q){return dot(texture2D(T,q).rgb,vec3(.3,.55,.15));}
void main(){vec2 w=u*S,q=C.xy+u*C.zw;vec3 m=texture2D(M,q).rgb;
float g=.6+.6*n(vec2(t*.25,u.y*2.+u.x));
q.x+=sin(t*1.7+w.y*.045+w.x*.02)*.0021*m.g*g;q.y+=cos(t*1.3+w.x*.05)*.0008*m.g;
vec2 r=vec2(n(w*vec2(.03,.085)+vec2(t*.35,t*.5)),n(w*vec2(.035,.09)-vec2(t*.3,t*.42)))-.5;q+=r*.011*m.r;
vec3 c=texture2D(T,q).rgb;
float gl=pow(n(w*vec2(.07,.34)+vec2(t*.5,-t*.7))*n(w*vec2(.055,.27)-vec2(t*.42,t*.35)+9.),4.);c+=sp*gl*2.6*m.r*m.r;
c*=1.-cl*smoothstep(.42,.72,f3(w*.0052+vec2(t*.018,t*.007)));
vec3 nr=vec3(lm(q-vec2(X.x,0.))-lm(q+vec2(X.x,0.)),lm(q-vec2(0.,X.y))-lm(q+vec2(0.,X.y)),.16);nr=normalize(nr);
vec3 li=vec3(0.);for(int i=0;i<6;i++){vec2 d=L[i].xy-w;d.y*=1.55;float a=max(0.,1.-length(d)/max(1.,L[i].z));li+=K[i]*a*a*(.35+1.3*max(0.,dot(nr,normalize(vec3(d,L[i].z*.32)))));}
c+=(c*1.7+.05)*li;
float y=1.-u.y;float fg=smoothstep(.45,1.,y)*hz*(.55+.75*f3(w*vec2(.004,.012)+vec2(t*.05,0.)));c=mix(c,hc,clamp(fg,0.,.85));
gl_FragColor=vec4(c,1.);}`;
/* calidad automática: si el dispositivo no llega, baja la resolución del fondo y, en último caso, usa la imagen fija */
let QL=1,qa=16,qn=0;
function tuneQ(ms){if(ms>200)return;qa+=(ms-qa)*.05;if(++qn<90||qa<27)return;qn=0;qa=16;if(QL>.8)QL=.65;else if(QL>.5)QL=.42;else glBad=true}
let GLC=null,gl=null,PR=null,UN={},TX={},glBad=false;
function glInit(){if(gl||glBad)return gl;try{GLC=document.createElement('canvas');gl=GLC.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!gl)throw 0;
    const sh=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
    PR=gl.createProgram();gl.attachShader(PR,sh(gl.VERTEX_SHADER,VSH));gl.attachShader(PR,sh(gl.FRAGMENT_SHADER,FSH));gl.linkProgram(PR);if(!gl.getProgramParameter(PR,gl.LINK_STATUS))throw 0;gl.useProgram(PR);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const a=gl.getAttribLocation(PR,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    for(const k of ['T','M','C','S','X','t','cl','hz','hc','sp','L','K'])UN[k]=gl.getUniformLocation(PR,k);
    GLC.addEventListener('webglcontextlost',()=>{glBad=true;gl=null})}catch(e){glBad=true;gl=null}return gl}
function tex(unit,im){const o=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,o);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);return o}
const rgb=s=>s.split(',').map(v=>v/255);
/* devuelve true si ha pintado el fondo vivo */
function liveBG(t){const b=IMG['bg'+G.li],m=IMG['m'+G.li];if(glBad||!b||!m||!b.naturalWidth||!m.naturalWidth||!glInit())return false;
  try{if(TX.li!==G.li){if(TX.a){gl.deleteTexture(TX.a);gl.deleteTexture(TX.b)}TX={li:G.li,a:tex(0,b),b:tex(1,m)};gl.uniform1i(UN.T,0);gl.uniform1i(UN.M,1)}
    const q=Math.min(DPR,1.5)*QL,w=Math.round(W*q),h=Math.round(H*q);if(GLC.width!==w||GLC.height!==h){GLC.width=w;GLC.height=h}gl.viewport(0,0,w,h);
    const s=Math.max(W/b.naturalWidth,H/b.naturalHeight),iw=b.naturalWidth*s,ih=b.naturalHeight*s,x=(W-iw)/2,y=(H-ih)*.96,l=L();
    gl.uniform4f(UN.C,-x/iw,-y/ih,W/iw,H/ih);gl.uniform2f(UN.S,W,H);gl.uniform2f(UN.X,1.6/iw,1.6/ih);gl.uniform1f(UN.t,calm?0:t*.001);gl.uniform1f(UN.cl,l.cl||0);gl.uniform1f(UN.hz,l.hz||0);gl.uniform3fv(UN.hc,rgb(l.hc||'200,200,200'));gl.uniform3fv(UN.sp,rgb(l.sp||'200,220,235'));
    const P=new Float32Array(24),K=new Float32Array(18);let n=0;const add=(a,c,r,k,v)=>{if(n>5)return;P.set([a,c,r,0],n*4);K.set([k[0]*v,k[1]*v,k[2]*v],n*3);n++},N=l.night?1.5:.75;
    for(const f of G.fx.slice(-3))add(f.x,f.y,f.R*4.2,[1,.55,.2],1.5*N*Math.max(0,f.t/f.T));
    for(const c of G.scrolls)add(c.x,c.y+14,120,[1,.75,.3],.6*N);
    const S=G.squad.filter(z=>z.fl>0);if(S.length){const ax=S.reduce((a,z)=>a+z.x,0)/S.length;add(ax,BARR-26,190,[1,.7,.32],.75*N*Math.min(1,.5+S.length*.2))}
    if(bolt>0)add(W*.7,H*.1,H*1.6,[.6,.72,1],1.3*Math.abs(Math.sin(bolt*24)));
    gl.uniform4fv(UN.L,P);gl.uniform3fv(UN.K,K);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);cx.drawImage(GLC,0,0,W,H);return true}
  catch(e){glBad=true;return false}}
