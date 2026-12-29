// Comprueba que cada pregunta tiene explicación, tres descartes y leyes existentes. Uso: node tests/contenido.js
const fs=require('fs'),p=require('path').join(__dirname,'..','data');
eval(fs.readdirSync(p).sort().map(f=>fs.readFileSync(p+'/'+f,'utf8')).join('\n')+';Object.assign(globalThis,{LV,WHY,LEY,EXP,EXPLEY})');
const e=[];LV.forEach((l,i)=>l.qs.forEach((q,j)=>{const k=i+'-'+j,w=WHY[k];if(!l.cards[q.c])e.push(k+' ficha');if(q.a.length!==4||new Set(q.a).size!==4)e.push(k+' opciones');if(!w||!w.w||w.x.length!==3||w.x.some(t=>!t)||w.ley.some(x=>!LEY[x]))e.push(k+' explicación')}));
EXP.forEach((x,i)=>x.s.forEach((s,j)=>{if(!EXPLEY[i][j]||EXPLEY[i][j].split(',').some(k=>!LEY[k]))e.push('expediente '+i+'-'+j)}));
console.log(LV.reduce((a,l)=>a+l.qs.length,0)+' preguntas. Errores: '+(e.join(', ')||'ninguno'));process.exit(e.length?1:0);
