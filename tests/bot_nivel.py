"""Bot: juega un nivel con una tasa de aciertos dada. Lo usa bot_dificultad.py"""
JS="""([li,acc])=>{const A=ask,U=upgrades,S=startReview;let q=0;save.snd=save.mus=0;
 ask=()=>{q++;G.scrollOut=false;G.sinceCap=0;if(Math.random()<acc){G.run.ok++;award();const u=UPG.filter(x=>x.ok(G));(u.find(x=>x.id==='sol')||shuffle(u)[0]).fn(G);if(G.correct>=G.goal)G.state='won'}else{G.streak=0;G.run.wrong++;loseSoldier();if(G.lives<=0)G.state='over'}};
 startLevel(li);cancelAnimationFrame(raf);closeModal();
 for(let s=0;s<60*240&&G.state==='play';s++){const B=G.boss;let t=G.scrolls[0]||G.enemies.filter(e=>e.y>0).sort((a,b)=>b.y-a.y)[0];
  if(B&&B.tx&&Math.abs(G.px-B.tx)<110)G.px+=(B.tx>W/2?-6:6);else if(t)G.px+=Math.max(-5.5,Math.min(5.5,t.x-G.px));
  if(G.art&&G.enemies.filter(e=>e.y>BARR*.65).length>=3)artillery();update(1/60);if(s%6===0)ambient(.1)}
 const r=G.state+' t='+G.t.toFixed(0)+' lives='+G.lives+' q='+q;ask=A;closeModal();stopGame();return r}"""
