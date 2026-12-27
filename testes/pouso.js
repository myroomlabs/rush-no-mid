const {abre}=require('./pw.js');(async()=>{const {b,p}=await abre({balao:1,v:{width:1000,height:562},touch:false});p.setDefaultTimeout(9000);
await p.selectOption('#modo','br');await p.selectOption('#qeq',process.argv[2]||'1');await p.click('#jogar');await p.click('#pbora');
const r=await p.evaluate(()=>{const G=RNM,e=G.EU;let q=0;const st=(n)=>{for(let i=0;i<n;i++){G.passo(1/30);if((q=(q+1)%3)===0)G.desenha(.1)}};
 st(Math.round((G.S.balao.hora)*30));G.salta(e);G.IN.mz=-1;e.yaw=Math.atan2(e.x-e.cai[0],e.z-e.cai[1]);let k=0;while(e.queda&&e.y>7&&k++<900)st(1);return[e.x,e.y,e.z,e.para]});console.log(r);
for(let i=0;i<8;i++){const r=await p.evaluate(()=>{const G=RNM,e=G.EU;for(let j=0;j<8;j++){G.passo(1/30);G.desenha(1/30)}
  return{y:+e.y.toFixed(1),q:e.queda,vis:e.g.o.visible,perto:G.Cs.filter(c=>c!==e&&Math.hypot(c.x-e.x,c.z-e.z)<14).map(c=>[c.k,c.queda,c.g.o.visible,c.x.toFixed(1),c.z.toFixed(1)].join())}});console.log(i,JSON.stringify(r));await p.screenshot({path:`telas/e${i}.jpg`,type:'jpeg',quality:60})}
// bots parados depois do pouso
console.log(await p.evaluate(()=>{const G=RNM;G.EU.prot=1e9;G.EU.x=G.EU.x;G.IN.mz=0;const pa={};let mx={};for(let i=0;i<30*40;i++){if(i%30===0)for(const c of G.Cs)if(c!==G.EU&&c.vivo&&!c.queda&&!c.caido){const o=pa[c.id];if(o&&Math.hypot(o[0]-c.x,o[1]-c.z)<.4)o[2]++;else pa[c.id]=[c.x,c.z,0];mx[c.id]=Math.max(mx[c.id]||0,pa[c.id][2])}G.passo(1/30)}return 'parado max s: '+JSON.stringify(mx)+' eu '+G.EU.k+' iguais '+G.Cs.filter(c=>c.k===G.EU.k).length}));
await b.close()})().catch(e=>{console.log('FALHA',e.message.slice(0,900));process.exit(1)})
