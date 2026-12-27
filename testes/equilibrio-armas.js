// equilíbrio de armas e equipamentos: metade dos bots com X, metade com o padrão, sem habilidades. Parte dos abates de quem usa X (50% = igual)
// os bots jogam com mira de gente boa e dano cheio; com 0 no fim, como bots médios
// node t160.js <arma|item|ace|raro|tudo> <partidas> [mapa] [k1,k2] [1|0]
const {abre}=require('./pw.js');const [,,T='arma',N='4',MP='selva',SO='',HUM='1']=process.argv;(async()=>{const {b,p}=await abre({});
console.log(await p.evaluate(([T,N,MP,SO,HUM])=>{const G=RNM,o=[];if(HUM==='1')G.NIVEIS.medio.k=.9;G.cega(true);G.CFG.auto=0;G.CFG.nivel='medio';G.CFG.modo='equipe';G.CFG.mapa=MP;G.CFG.nb=5;G.CFG.champ='vesper';
const L=SO?SO.split(','):{arma:['garrucha','trabuco','matraca','bacamarte','fuzil','besta','carabina','enxame','rojao','trovao'],item:['couraca','bota','capacete','mola','dente'],ace:Object.keys(G.ACE),raro:['1','2'],tudo:['completo']}[T];
for(const x of L){let a=0,d=0;for(let j=0;j<+N;j++){const X=j%2;G.comecaPartida();G.S.pleno=HUM==='1';G.EU.bot=true;G.EU.b={};G.EU.granK=[];
const poe=()=>{for(const c of G.Cs){const m=c.time===X;c.b.sn=0;c.prim=T==='arma'&&m?x:'fuzil';c.sec='garrucha';if(T==='arma'&&m&&(x==='garrucha'||x==='trabuco')){c.prim=null;c.sec=x}c.itens=T==='item'&&m?{[x]:1}:T==='tudo'&&m?{couraca:1,dente:1}:{};c.ace=T==='ace'&&m?{[x]:1}:T==='tudo'&&m?{laser:1,cabo:1,pente:1}:{};c.rar=T==='raro'&&m?{fuzil:+x}:{};c.gran={};c.granK=[];c.cq=c.ce=9;c.ult=0;if(!c.vivo)c.arm=0}};
poe();G.novaRodada();for(const c of G.Cs)c.vivo&&(c.arma=c.prim||c.sec);let k=0;while(G.S.fase!=='acabou'&&k++<9000){poe();G.passo(1/30)}
for(const c of G.Cs)if(c.time===X)a+=c.a;else d+=c.a}
o.push(T+' '+x+' '+(100*a/(a+d)).toFixed(0)+'% ('+a+' x '+d+')')}return o.join('\n')},[T,N,MP,SO,HUM]));await b.close()})().catch(e=>{console.log('FALHA',e.message.slice(0,500));process.exit(1)})
