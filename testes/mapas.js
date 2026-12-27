const {abre}=require('./pw.js');const M=process.argv[2];(async()=>{const {b,p}=await abre({v:{width:844,height:390}});p.setDefaultTimeout(9000);
console.log(M,await p.evaluate(m=>{const G=RNM,o=[];G.CFG.mapa=m;G.CFG.modo='bomba';G.comecaPartida();const W=G.W,T=G.T;const L=40;
let s='';for(let z=0;z<L;z++){for(let x=0;x<W;x++)s+=T[z*W+x];s+='\n'}
const R=(a,b)=>{const r=G.rota(...a,...b);return r.length*2};const A=G.BOMBS[0],B=G.BOMBS[1];
o.push('ataque a A',R([32,72],[A.x,A.z]),'ataque a B',R([40,72],[B.x,B.z]),'defesa a A',R([34,6],[A.x,A.z]),'defesa a B',R([40,6],[B.x,B.z]),'A a B',R([A.x,A.z],[B.x,B.z]),'meio',R([37,68],[37,12]));
o.push('postos',G.POSTO.map(l=>l.length));let ruim=[];const li=(x,z)=>G.passa(Math.floor(z/2)*W+Math.floor(x/2));for(const q of G.REUNE.flat().concat(G.MEIO))if(!li(q.x,q.z))ruim.push(q.x+','+q.z);for(const q of G.ENTRA.flat())if(!li(...q))ruim.push('e'+q);for(let i=0;i<5;i++)for(const [x,z] of[[28+i*4.2,72+(i%2)*2],[30+i*3.6,6-(i%2)*2]])if(!li(x,z))ruim.push('n'+x+','+z);for(let z=12;z<68;z+=2)if(!li(37,z))ruim.push('tropa '+z);
for(const b of G.BOMBS){let n=0;for(let x=b.x0;x<b.x1;x+=2)for(let z=b.z0;z<b.z1;z+=2)if(!li(x+1,z+1))n++;if(n)ruim.push('bomb '+b.n+' '+n)}
// ilhas soltas
const v=new Set([37]);const st=[6*W+18];v.add(st[0]);while(st.length){const u=st.pop();for(const d of[1,-1,W,-W])if(!v.has(u+d)&&G.passa(u+d)){v.add(u+d);st.push(u+d)}}let so=0;for(let i=0;i<W*L;i++)if(G.passa(i)&&!v.has(i))so++;o.push('ruins',ruim.join(' ')||'nenhum','soltas',so);return o.join(' ')+'\n'+(m==='selva'?'':s)},M));
const vis=[[37,60,0],[12,30,.3],[60,34,0]];for(let i=0;i<3;i++){await p.evaluate(([x,z,y])=>{const G=RNM,e=G.EU;document.getElementById('loja').hidden=true;document.getElementById('hud').style.visibility='hidden';G.S.fase='vivo';e.vivo=true;e.x=x;e.z=z;e.y=0;e.yaw=y;e.pitch=.02;G.desenha(.3);G.desenha(.02)},vis[i]);await p.screenshot({path:`telas/mp_${M}${i}.jpg`,type:'jpeg'})}
await b.close()})().catch(e=>{console.log('FALHA',e.message.slice(0,500));process.exit(1)})
