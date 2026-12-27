// bônus da classe Mecha: sem sangrar, queimar nem virar sapo, e cura menor
const {abre}=require('./pw.js');(async()=>{const {b,p}=await abre({});await p.selectOption('#modo','equipe');await p.evaluate(()=>{RNM.CFG.mapa='selva'});await p.click('#jogar');await p.click('#pronto');
console.log(await p.evaluate(()=>{const G=RNM,e=G.EU,o=[];for(let i=0;i<5;i++)G.passo(.03);const A=G.Cs.find(c=>c.time!==e.time);for(const c of G.Cs){c.bot=false;if(c!==e&&c!==A){c.x=c.z=4}}
const poe=k=>{Object.assign(e,{x:37,z:60,y:0,yaw:0,pitch:0,prot:0,hp:100,tc:0,stun:0,rec:0,cd:{},ult:100});Object.assign(A,{k,x:37,z:56,y:0,yaw:Math.PI,prot:0,stun:0,sapo:0,sangT:0,fogoT:0,cura:0,arm:0,esc:0,vivo:true,merg:0,bolha:0,itens:{},mx:1000,hp:1000,apanhou:G.S.agora})};
for(const k of ['brutus','mike','george']){const r=[k];
 for(const w of ['facao','cajado']){poe(k);A.z=58.3;G.CFG.meu.branca=w;e.k='meu';e.arma='peixeira';const T=G.tiro(e),h=A.hp;for(let i=0;i<90;i++){A.x=37;A.z=58.3;G.passo(1/30)}r.push(w+' '+T+' golpe '+Math.round(1000-h)+' depois -'+Math.round(h-A.hp))}
 poe(k);A.fogoT=2.5;A.fogoC=e;for(let i=0;i<90;i++)G.passo(1/30);r.push('fogo -'+Math.round(1000-A.hp));
 poe(k);e.k='nihil';e.ce=0;const us=G.usa(e,'e');let sapo=0;for(let i=0;i<40;i++){A.x=37;A.z=56;G.passo(1/30);sapo=Math.max(sapo,A.sapo)}r.push(us+' sapo '+sapo.toFixed(1)+' dano '+Math.round(1000-A.hp));
 poe(k);A.hp=700;A.cura=50;for(let i=0;i<90;i++)G.passo(1/30);r.push('cura de 50 = '+Math.round(A.hp-700));
 o.push(r.join(' | '))}return o.join('\n')}));await b.close()})().catch(e=>{console.log('FALHA',e.message.slice(0,500));process.exit(1)})
