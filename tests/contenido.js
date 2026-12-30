// Comprueba que cada pregunta tiene explicación, tres descartes y leyes existentes. Uso: node tests/contenido.js
const fs=require('fs'),p=require('path').join(__dirname,'..','data');
eval(fs.readdirSync(p).sort().map(f=>fs.readFileSync(p+'/'+f,'utf8')).join('\n')+';Object.assign(globalThis,{LV,WHY,LEY,EXP,EXPLEY,EXT,GRU,HIT,CAP,ANX})');
const e=[];LV.forEach((l,i)=>l.qs.forEach((q,j)=>{const k=i+'-'+j,w=WHY[k];if(!l.cards[q.c])e.push(k+' ficha');if(q.a.length!==4||new Set(q.a).size!==4)e.push(k+' opciones');if(!w||!w.w||w.x.length!==3||w.x.some(t=>!t)||w.ley.some(x=>!LEY[x]))e.push(k+' explicación')}));
EXP.forEach((x,i)=>x.s.forEach((s,j)=>{if(!EXPLEY[i][j]||EXPLEY[i][j].split(',').some(k=>!LEY[k]))e.push('expediente '+i+'-'+j)}));
console.log(LV.reduce((a,l)=>a+l.qs.length,0)+' preguntas. Errores: '+(e.join(', ')||'ninguno'));if(e.length?1:0)process.exit(1);

{// biblioteca y herramientas visuales
const e=[];LV.forEach((l,i)=>l.cards.forEach((c,j)=>{const x=EXT[i+'-'+j];if(!x)e.push('sin desarrollo '+i+'-'+j);else x.l.forEach(k=>LEY[k]||e.push('ley '+k))}));
GRU.forEach(g=>g.c.forEach(c=>{c.l.forEach(k=>LEY[k]||e.push('ley '+k));for(const k of ['t','r','ej','err','tr','f'])if(!c[k])e.push(c.t+' sin '+k)}));
for(const c of CAP)if(!HIT.find(h=>h.id===c.h))e.push('capítulo '+c.n);if(ANX.length!==14)e.push('anexos');
console.log(GRU.flatMap(g=>g.c).length+Object.keys(EXT).length+' fichas. Errores: '+(e.join(', ')||'ninguno'));if(e.length)process.exit(1)}
