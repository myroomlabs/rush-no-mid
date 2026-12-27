// ritmo da selva grande: node t121.js <modo> <mapa> <nb> <lado> <partidas>
const {abre}=require('./pw.js');const [,,M='equipe',MP='grande',NB='8',LD='t',QT='2']=process.argv;(async()=>{const {b,p}=await abre({});
console.log(await p.evaluate(([m,mp,nb,ld,qt])=>{const G=RNM,o=[];G.cega(true);G.CFG.auto=0;G.CFG.nivel='medio';G.CFG.modo=m;G.CFG.mapa=mp;G.CFG.nb=+nb;G.CFG.lado=ld;const med=l=>{l.sort((a,b)=>a-b);return l.length?l[l.length>>1].toFixed(1)+' (p90 '+l[l.length*.9|0].toFixed(1)+')':'-'};
for(let j=0;j<+qt;j++){G.comecaPartida();G.EU.bot=true;G.EU.b={};G.EU.granK=[];for(const c of G.Cs)c.itens=c.itens||{};G.novaRodada();
const ab={},viv={},nas=[],lut=[],dist_=[],t0={},lado=[0,0],tor=[];let k=0,pri=0,pt=G.TORRES.filter(t=>t.hp>0).length,preso=0,sn=0,snT=0,real=performance.now();
while(G.S.fase!=='acabou'&&k<30*60*12&&performance.now()-real<42000){const v0=G.Cs.map(c=>c.vivo),a0=G.Cs.map(c=>c.a),h0=G.Cs.map(c=>c.hp);if(G.S.fase==='compra'&&G.S.t>1)G.S.t=.1;G.passo(1/30);k++;const S=G.S,t=k/30;
 G.Cs.forEach((c,i)=>{if(!isFinite(c.x+c.z+c.hp+c.yaw))throw Error('NaN '+c.k);if(!v0[i]&&c.vivo){t0[i]=t;nas.push(Math.min(...G.Cs.filter(e=>e.vivo&&e.time!==c.time).map(e=>Math.hypot(e.x-c.x,e.z-c.z)),200))}
  if(t0[i]!=null&&c.vivo&&c.b.alvo){lut.push(t-t0[i]);t0[i]=null}if(!pri&&c.a)pri=t;
  if(c.vivo){const w=c.arma;viv[w]=(viv[w]||0)+1/30;if(c.b.sn){snT++;if(c.y>2)sn++}}
  if(c.a>a0[i]){ab[c.arma]=(ab[c.arma]||0)+c.a-a0[i];const e=G.Cs.filter(e=>e.time!==c.time&&!e.vivo&&e.morreu>S.agora-.05)[0];if(e)dist_.push(Math.hypot(e.x-c.x,e.z-c.z))}});
 const n=G.TORRES.filter(t=>t.hp>0).length;if(n<pt&&S.fase==='vivo')tor.push(Math.round(t)+'s');pt=n}
o.push([m,mp,'jogadores',G.Cs.length,'atk',G.S.atk,'placar',G.S.pl.join('x'),'meta',G.S.meta,'extra',G.S.extra,G.S.fase,'tempo',(k/30|0)+'s','1o abate',pri.toFixed(0)+'s','| volta até ver inimigo',med(lut),'s | distância ao voltar',med(nas),'m | distância do abate',med(dist_),'m | torres',tor.join(),'| sniper em cima',(sn/snT*100|0)+'%','| custo',((performance.now()-real)/k).toFixed(2)+'ms/passo'].join(' ')+'\n  '+Object.keys(viv).map(w=>w+' '+(ab[w]||0)+' ('+((ab[w]||0)*60/viv[w]).toFixed(2)+'/min)').join(', '))}
return o.join('\n')},[M,MP,NB,LD,QT]));await b.close()})().catch(e=>{console.log('FALHA',e.message.slice(0,500));process.exit(1)})
