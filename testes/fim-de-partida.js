const {abre}=require('./pw.js');(async()=>{const {b,p}=await abre({v:{width:1366,height:768},touch:false});p.setDefaultTimeout(9000);
const sh=async n=>{await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>{try{RNM.desenha(.3);RNM.desenha(.02)}catch(e){console.error(e.stack)}r()})));await p.screenshot({path:`telas/k${n}.jpg`,type:'jpeg'})};
await p.selectOption('#modo','br');await p.click('#jogar');await sh(0);await p.click('#pbora');
// morre fora da zona
console.log(await p.evaluate(()=>{const G=RNM,e=G.EU;for(let i=0;i<230;i++)G.passo(.033);e.hp=5;e.vivo=true;e.prot=0;const z=G.S.zona;z.r=3;z.x=20;z.z=20;z.pa={x:20,z:20,r:3};let i=0;for(;i<200&&e.vivo;i++){e.apanhou=G.S.agora;G.passo(.033)}return ['morreu na zona em',(i*.033).toFixed(1),'lugar',e.lugar,'vivos',G.Cs.filter(c=>c.vivo).length,'loot',G.S.loot.length]}));
await p.evaluate(()=>{for(let i=0;i<45;i++)RNM.passo(.033);RNM.desenha(.3)});await sh(1);await p.keyboard.press('b');await sh(2);
// joga de novo e vence
await p.click('#denovo');await p.click('#pbora');console.log(await p.evaluate(()=>{const G=RNM,e=G.EU;for(let i=0;i<230;i++)G.passo(.033);e.vivo=true;e.hp=e.mx;for(const c of G.Cs)if(c!==e&&c.vivo){c.hp=1;c.prot=c.merg=c.esc=0;G.dano(c,5,e)}for(let i=0;i<60;i++)G.passo(.033);return [G.S.fase,G.S.campeao===e,e.a,e.lugar]}));await sh(3);
await p.evaluate(()=>{for(let i=0;i<150&&RNM.S.fase!=='acabou';i++)RNM.passo(.033)});await sh(4);await p.click('#trocar');
// volta para o clássico na mesma sessão
await p.selectOption('#modo','bomba');await p.click('#jogar');await p.click('#pronto');console.log(await p.evaluate(()=>{const G=RNM;for(let i=0;i<300;i++)G.passo(.033);return [G.S.modo,G.W,G.TORRES.length,G.S.fase,G.Cs.length,!!G.MUNDOS.br.G,G.MUNDOS.classico.G.visible,document.getElementById('pa').hidden]}));await sh(5);
await b.close()})().catch(e=>{console.log('FALHA',e.message.slice(0,500));process.exit(1)})
