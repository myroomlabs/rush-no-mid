const {abre}=require('./pw.js');(async()=>{const {b,p}=await abre({v:{width:844,height:390}});p.setDefaultTimeout(8000);
await p.click('#picks [data-k=mike]');await p.waitForFunction(()=>RNM.VB,{timeout:8000});await p.click('#picks [data-k=george]');
console.log(await p.evaluate(()=>{const G=RNM,B=G.VB,d=B.getChannelData(0),sr=B.sampleRate,rms=(a,l)=>{let s=0;const i=Math.floor(a*sr),n=Math.floor(l*sr);for(let k=i;k<i+n;k++)s+=(d[k]||0)**2;return Math.sqrt(s/n)};const out=[];let pior=0,min=9,pk=0;
 for(const g in G.VOZES.t)for(const e in G.VOZES.t[g])for(const [o,l] of G.VOZES.t[g][e]){min=Math.min(min,rms(o,l));pior=Math.max(pior,rms(o+l+.05,.07))}for(const x of d)pk=Math.max(pk,Math.abs(x));
 return JSON.stringify({dur:B.duration.toFixed(1),menorVoz:min.toFixed(3),maiorVazamento:pior.toFixed(4),pico:pk.toFixed(2),ctx:G.AC.state,menuTocando:G.VOZ.n})}));
await p.selectOption('#modo','equipe');await p.click('#jogar');await p.evaluate(()=>document.getElementById('pronto').click());
console.log(await p.evaluate(async()=>{const G=RNM,C=AudioContext.prototype,o=C.createBufferSource;let voz=0;const log={};const esp=ms=>new Promise(r=>setTimeout(r,ms));G.passo(.03);G.desenha(.01);await esp(1500);
 // cada campeão, cada som, perto da câmera
 for(const k of G.CH.concat('meu'))for(const e of['dor','morte','forca','grito','abate','nasce']){const c={k,x:G.cam.position.x+1,z:G.cam.position.z-2};G.voz(c,e);(log[k]=log[k]||[]).push(c.som?e:'-');try{c.som&&c.som.stop()}catch(_){}await esp(12)}
 // partida real por 45 s de jogo, contando vozes
 let n=0,mx=0;const ov=G.VOZ;let ant=0,m0=G.Cs.reduce((s,c)=>s+c.m,0);G.EU.vivo=true;for(let i=0;i<1300;i++){G.passo(.035);if(ov.n>ant)n+=ov.n-ant;ant=ov.n;mx=Math.max(mx,ov.n);if(i%25===0){G.desenha(.01);await esp(12)}}
 await esp(3500);return JSON.stringify({log,vozes:n,aoMesmoTempo:mx,mortes:G.Cs.reduce((s,c)=>s+c.m,0)-m0,sobrou:ov.n})}));
await b.close()})().catch(e=>{console.log('FALHA',e.message.slice(0,400));process.exit(1)})
