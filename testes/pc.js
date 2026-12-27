const {abre}=require('./pw.js');(async()=>{const {b,p}=await abre({v:{width:1366,height:768},touch:false});p.setDefaultTimeout(6000);
const d=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>{for(let i=0;i<4;i++){if(!RNM.S.pausado)RNM.passo(.02);RNM.desenha(.02)}r()}))),sh=async n=>{await d();await p.screenshot({path:`telas/d${n}.jpg`,type:'jpeg'})};
const est=()=>p.evaluate(()=>({trava:!!document.pointerLockElement,semTrava:!!RNM.IN.semTrava,pausa:RNM.S.pausado,fase:RNM.S.fase,arma:RNM.EU&&RNM.EU.arma,yaw:RNM.EU&&+RNM.EU.yaw.toFixed(2),x:RNM.EU&&+RNM.EU.x.toFixed(1),z:RNM.EU&&+RNM.EU.z.toFixed(1),loja:!document.getElementById('loja').hidden}));
const L=async n=>console.log(n,JSON.stringify(await est()));
console.log('touch?',await p.evaluate(()=>document.body.className));await sh(0);await p.selectOption('#modo','equipe');await p.click('#jogar');await sh(1);await p.click('#ga [data-k=fuzil]');await p.click('#pronto');await d();await p.evaluate(()=>{for(const c of RNM.Cs)if(c!==RNM.EU)c.bot=false;RNM.EU.prot=1e9});await L('inicio');
await p.mouse.move(700,400);await p.mouse.move(850,380,{steps:5});await L('mouse');await p.keyboard.down('w');for(let i=0;i<8;i++)await d();await p.keyboard.up('w');await L('W');
await p.mouse.down();await d();await d();console.log('mun',await p.evaluate(()=>JSON.stringify(RNM.EU.mun)));await sh(2);await p.mouse.up();
await p.mouse.wheel(0,100);await d();await L('roda');await p.waitForTimeout(150);await p.mouse.wheel(0,-100);await d();await L('roda volta');
await p.keyboard.down('Tab');await sh(3);await p.keyboard.up('Tab');console.log('tab fechou',await p.evaluate(()=>document.getElementById('ptab').hidden));
await p.evaluate(()=>document.exitPointerLock());await p.waitForTimeout(100);await sh(4);await L('esc');await p.click('#volta');await p.waitForTimeout(200);await d();await L('continuar');
await p.evaluate(()=>{const e=RNM.EU;e.vivo=false;e.morreu=RNM.S.agora;e.volta=1e9;});await d();await sh(5);await p.keyboard.press('b');await p.waitForTimeout(100);await d();await L('morto+B');await p.keyboard.press('b');await p.waitForTimeout(100);await L('fecha');
await b.close()})().catch(e=>{console.log('FALHA',e.message);process.exit(1)})
