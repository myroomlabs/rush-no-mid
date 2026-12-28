const {abre}=require('./pw.js');const P=process.argv[2];(async()=>{const {b,p}=await abre({v:P==='p'?{width:390,height:780}:P==='l'?{width:844,height:390}:{width:1366,height:768},touch:P!=='d'});p.setDefaultTimeout(9000);
const sh=async n=>{await p.evaluate(()=>{RNM.desenha(.3);RNM.desenha(.02)});await p.screenshot({path:`telas/m${P}${n}.jpg`,type:'jpeg'})};await sh(0);
await p.click('#btre');
console.log(await p.evaluate(()=>{const G=RNM,e=G.EU,o=[];const pas=n=>{for(let i=0;i<n;i++)G.passo(.033)};const at=()=>G.S.tr.i;pas(5);
G.IN.mz=-1;pas(70);G.IN.mz=0;o.push('andar '+at());e.yaw+=1;pas(3);e.yaw-=1;pas(30);o.push('olhar '+at());return o.join(', ')}));
await p.evaluate(()=>{const e=RNM.EU,a=RNM.Cs[1];e.yaw=Math.atan2(e.x-a.x,e.z-a.z)});await sh(1);
console.log(await p.evaluate(()=>{const G=RNM,e=G.EU,o=[];const pas=n=>{for(let i=0;i<n;i++)G.passo(.033)};const at=()=>G.S.tr.i;
const mata=n=>{for(const c of G.Cs)if(c.bot&&c.vivo&&n-->0){c.prot=0;c.hp=1;for(let k=0;k<60&&c.vivo;k++){e.yaw=Math.atan2(e.x-c.x,e.z-c.z);e.pitch=Math.atan2(c.y+1-e.y-1.6,Math.hypot(e.x-c.x,e.z-c.z));G.tiro(e);pas(1)}}};
mata(1);pas(30);o.push('boneco '+at());e.mun.fuzil=5;for(const c of[1])0;document.getElementById('br').dispatchEvent(new PointerEvent('pointerdown'));if(!(e.rec>0)){e.rec=1}pas(40);o.push('recarga '+at());e.stun=0;G.usa(e,'q');pas(40);o.push('q '+at());e.carga=0;pas(30);G.usa(e,'e');pas(40);o.push('e '+at());G.jogaGran(e,'granada');pas(40);o.push('gran '+at());G.usa(e,'x');pas(40);o.push('ult '+at());return o.join(', ')}));await sh(2);
console.log(await p.evaluate(()=>{const G=RNM,e=G.EU;const pas=n=>{for(let i=0;i<n;i++)G.passo(.033)};e.giro=0;let m=0;for(const c of G.Cs)if(c.bot&&c.vivo&&m<3){m++;c.prot=c.merg=c.esc=0;c.hp=0.5;G.dano(c,5,e)}pas(60);return ['fim',G.S.tr&&G.S.tr.i,G.S.fase,'xp',JSON.stringify(G.CFG.xp),G.CFG.treinou]}));
await p.evaluate(()=>{for(let i=0;i<90&&RNM.S.fase!=='menu';i++)RNM.passo(.033)});
await p.evaluate(()=>{RNM.missoes();RNM.CFG.xp.brutus=700;RNM.CFG.mis.p[0]=1;});await p.click('#bmis');await sh(3);await p.click('#fmis');await p.click('#muda');await p.evaluate(()=>{document.getElementById('cc').scrollTop=400});await sh(4);
console.log('skins',await p.evaluate(()=>[0,1,2,3,4,5].map(i=>RNM.skinLivre('brutus',i)).join()));await p.click('#cc button[data-skin="4"]');await sh(5);await b.close()})().catch(e=>{console.log('FALHA',e.message.slice(0,500));process.exit(1)})
