// Mecha Supremo: código no menu, força, habilidades e bots sem acesso. Para testar o código de verdade: SENHA=... node supremo.js
const {abre}=require('./pw.js');const falhas=[],ok=(n,v,x='')=>{console.log(v?'ok   ':'FALHA',n,x);if(!v)falhas.push(n)};
(async()=>{const {b,p}=await abre({v:{width:390,height:780}});const tem=()=>p.evaluate(()=>RNM.CLASSES.mecha.k.includes('supremo'));
ok('começa escondido',!await tem());
ok('resumo confere com o SHA-256 do Node',await p.evaluate(()=>RNM.resumo('Teste 1'))===(()=>{let h=Buffer.from('rush-no-mid:TESTE1');for(let i=0;i<20000;i++)h=require('crypto').createHash('sha256').update(h).digest();return h.toString('hex')})());
await p.click('#bajuste');await p.fill('#cod','codigo errado');await p.click('#lcod button');ok('código errado não libera',!await tem(),await p.textContent('#codr'));
await p.screenshot({path:'telas/supremo-codigo.jpg',type:'jpeg',quality:88});
if(process.env.SENHA){await p.fill('#cod',process.env.SENHA.toLowerCase());await p.click('#lcod button');ok('código certo libera e já escolhe',await tem()&&await p.evaluate(()=>RNM.CFG.champ)==='supremo');
  await p.reload();await p.waitForFunction(()=>window.RNM&&RNM.S.fase==='menu'&&!document.getElementById('carrega'),{timeout:60000});ok('continua liberado depois de fechar',await tem()&&await p.evaluate(()=>RNM.CFG.champ)==='supremo');await p.evaluate(()=>{RNM.S.direto=1})}
else{await p.click('#volta');await p.evaluate(()=>{RNM.CFG.sup=RNM.CHAVE;RNM.liberaSupremo();RNM.CFG.champ='supremo'});await p.click('#classes [data-c=mecha]');await p.click('#picks [data-k=supremo]')}
await p.evaluate(()=>{for(let i=0;i<3;i++)RNM.desenha(.05)});
for(const [w,h] of [[390,780],[360,640],[844,390],[667,375],[1366,768],[600,800]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(150);const m=await p.evaluate(()=>[document.getElementById('jogar').getBoundingClientRect().bottom|0,document.documentElement.scrollWidth-innerWidth,[...document.querySelectorAll('#picks span')].filter(e=>e.offsetWidth&&e.scrollWidth>e.clientWidth).map(e=>e.textContent).join()]);ok('menu cabe em '+w+'x'+h,m[0]<=h&&m[1]<=0&&!m[2],m.join(' | '));await p.evaluate(()=>{for(let i=0;i<2;i++)RNM.desenha(.05)});await p.screenshot({path:'telas/supremo-menu-'+w+'.jpg',type:'jpeg',quality:88})}
await p.setViewportSize({width:844,height:390});
await p.selectOption('#modo','equipe');await p.evaluate(()=>{RNM.CFG.mapa='selva'});await p.click('#jogar');await p.click('#pronto');
const r=await p.evaluate(()=>{const G=RNM,e=G.EU,o={bots:G.Cs.filter(c=>c.bot&&c.k==='supremo').length,eu:e.k,hp:e.mx};for(let i=0;i<5;i++)G.passo(.03);const A=G.Cs.find(c=>c.time!==e.time);for(const c of G.Cs){c.bot=false;if(c!==e&&c!==A)c.x=c.z=4}
const poe=(z,k='supremo')=>{Object.assign(e,{k,x:37,z:60,y:0,yaw:0,pitch:0,prot:0,hp:300,tc:0,stun:0,rec:0,cq:0,ce:0,ult:100,esc:0,dash:null,emp:null});Object.assign(A,{k:'brutus',x:37,z,y:0,yaw:Math.PI,prot:0,stun:0,arm:0,esc:0,vivo:true,merg:0,emp:null,itens:{},mx:5000,hp:5000})};
const mede=(s,z,t,k)=>{poe(z,k);A.bot=s==='e';A.b.espera=9;const u=G.usa(e,s);for(let i=0;i<t*30;i++){if(s==='x'){A.x=37;A.z=z;e.x=37;e.z=60}G.passo(1/30)}return{u,d:Math.round(5000-A.hp),z:+e.z.toFixed(1),esc:e.esc,a:+Math.hypot(A.x-e.x,A.z-e.z).toFixed(1)}};
o.q=mede('q',56,.5);o.cq=e.cq;o.e=mede('e',57,.5);o.x=mede('x',50,3);poe(56);G.dano(A,100,e);const s=5000-A.hp;poe(56,'george');G.dano(A,100,e);o.forca=s/(5000-A.hp);return o});
ok('nenhum bot usa',r.bots===0);ok('o jogador usa',r.eu==='supremo',r.hp+' de vida');ok('dano 50% maior',Math.abs(r.forca-1.5)<.01,r.forca);
ok('Rasante avança e fere',r.q.u!==false&&r.q.d>=70&&r.q.z<56,JSON.stringify(r.q)+' volta em '+r.cq.toFixed(1)+' s');ok('Escudo V protege e empurra',r.e.esc>0&&r.e.d>=40&&r.e.a>4,JSON.stringify(r.e));ok('Raio Supremo fere sem parar',r.x.d>300,JSON.stringify(r.x));
await b.close();if(falhas.length)process.exit(1)})().catch(e=>{console.log('FALHA',e.message.slice(0,500));process.exit(1)})
