// ===================== mapas do clássico e dos mata-matas =====================
// todos têm o mesmo esqueleto: 37x40 células, base de defesa em cima, de ataque embaixo e o meio nas colunas 16 a 20, por onde andam as tropinhas
const TEMAS={
  selva:{musgo:'#6fa545',pedra:0xffffff,base:'#6d9c3f',manchas:['#7fae45','#5f9040','#8cb94c','#588a43','#76a63e'],terra:['#9b7d49','#c39a5c','#d3ae6e'],junta:'#4f5b45',piso:['#b7b295','#a9a78d','#c3bea0','#9fa08a'],fundoP:'#7c8a63',leito:['#c9b27a','#4d9b8c'],moita:'#3f7a35',
    parede:[0x95a08a,0xb0b890,0x6fae45,0x6d8274],folha:['#62b043','#3f8f3a'],verde:[0xffffff,0xe6f7c0,0xc9f0d0,0xfff2b0,0xb9e0c0],fora:0x4f8a45,mapa:'#123f36',neblina:0x9fdccb,ceu:0xffffff,sol:0xffe2ad,sombra:'#1d4a3c'},
  deserto:{musgo:'#e0bd86',pedra:0xffd6a4,base:'#dcb873',manchas:['#e6c684','#d2ab60','#ecd092','#cda257','#dfbd78'],terra:['#b98f55','#e4c48a','#f0d6a2'],junta:'#8d7448',piso:['#dcc095','#cfae7f','#e6cfa6','#c3a073'],fundoP:'#b89a66',leito:['#e8cf98','#3f9f96'],moita:'#a08a3a',
    parede:[0xc98a55,0xdfa86c,0xf0c98a,0x9c6640],folha:['#c9b04a','#a08c38'],verde:[0xffffff,0xfff0c8,0xf2dcb0,0xffe6a8],fora:0xd2ab66,mapa:'#6b4a2c',neblina:0xf4dfb4,ceu:0xffeacb,sol:0xffd9a0,sombra:'#7a5230'},
  neve:{musgo:'#ffffff',pedra:0xd4e4f4,base:'#e3ecf1',manchas:['#f2f7fa','#d3e0e8','#ffffff','#c9d8e2','#eaf1f5'],terra:['#a9b9c6','#c6d3dc','#d9e3ea'],junta:'#5d6f80',piso:['#a8b8c6','#96a8b8','#b9c7d3','#8b9dae'],fundoP:'#8496a6',leito:['#bfe0ee','#7fc2e0'],moita:'#5f8f86',
    parede:[0x7d92a6,0x9fb4c6,0xf6fafc,0x5b6e82],folha:['#8fb9a4','#5f9484'],verde:[0xffffff,0xe6f4ff,0xd6eaf4,0xf4ffff],fora:0xc6d7e2,mapa:'#34495c',neblina:0xd3e5f0,ceu:0xe6f1ff,sol:0xfff0dc,sombra:'#52708a'}
};
// pega um desenho por retângulos e devolve o mapa pronto; o que não dá para alcançar a pé fica fechado
function mapaDe(tema,des,x){const W=37,L=40,T=new Array(W*L).fill('#'),f=(x0,y0,x1,y1,c)=>{for(let y=y0;y<=y1;y++)for(let a=x0;a<=x1;a++)T[y*W+a]=c};
  f(12,1,24,5,',');f(10,33,26,38,',');f(4,3,12,5,'.');f(24,3,32,5,'.');f(16,5,20,34,'.');des(f);f(8,5,8,5,'t');f(28,5,28,5,'t');
  const H=new Float32Array(W*L);for(let i=0;i<W*L;i++)H[i]=HT[T[i]]||0;return{W,L,T,H,tema,...x}}
// selva grande: 57x66 células, 3 vezes a área das outras. A metade de cima é desenhada e a de baixo é o espelho dela, para nenhum lado levar vantagem
function mapaGrande(){const W=57,L=66,N=W*L,T=new Array(N).fill('#'),LJ=new Uint8Array(N),RP=new Uint8Array(N),RB=new Float32Array(N),casas_=[],dentroCasa=new Uint8Array(N),NINHO=[],i_=(x,z)=>z*W+x;
  const f=(x0,y0,x1,y1,c)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)T[i_(x,y)]=T[i_(x,L-1-y)]=c};
  // base, meio reto de ponta a ponta, duas rotas longas nas beiradas e o rio que cruza tudo
  f(20,1,36,7,',');f(25,8,31,32,'.');f(4,9,24,11,'.');f(32,9,52,11,'.');f(2,2,9,8,',');f(47,2,54,8,',');f(3,9,7,32,'.');f(49,9,53,32,'.');
  // ruína da esquerda (A) e terraço da direita (B)
  f(10,13,18,20,',');f(13,12,15,12,'.');f(8,16,9,18,'.');f(12,21,14,21,'.');f(19,15,24,16,'.');
  f(38,13,47,20,',');f(41,12,43,12,'.');f(48,15,48,17,'.');f(40,21,42,21,'.');f(32,18,37,19,'.');
  // trilhas fechadas da selva, para quem quer rushar sem cruzar a mira do sniper
  f(8,22,24,23,'.');f(9,24,11,30,'.');f(15,24,24,30,',');f(32,22,48,23,'.');f(45,24,47,30,'.');f(32,24,41,30,',');
  f(2,31,54,32,'~');
  // coberturas: meio (a coluna 28 fica livre para as tropinhas)
  f(26,12,26,12,'t');f(30,21,30,21,'t');f(30,14,31,14,'o');f(25,17,26,17,'o');f(31,17,31,17,'P');f(25,21,25,21,'P');f(26,25,27,25,'o');f(31,26,31,26,'P');f(30,29,30,29,'o');f(25,29,25,29,'o');f(23,6,23,6,'P');f(33,6,33,6,'P');
  f(3,15,3,15,'o');f(7,19,7,20,'m');f(4,23,4,23,'o');f(6,27,6,27,'o');f(3,29,3,29,'P');f(3,19,3,21,'b');f(7,25,7,28,'b');
  f(53,14,53,14,'o');f(50,17,50,17,'o');f(49,20,49,21,'m');f(52,24,52,24,'o');f(53,28,53,28,'P');f(53,18,53,20,'b');f(49,26,49,28,'b');
  f(10,13,10,15,'m');f(16,20,18,20,'m');f(18,13,18,13,'m');f(12,13,12,13,'P');f(16,17,16,17,'o');f(10,19,11,19,'o');f(15,14,15,14,'o');
  f(41,15,44,18,'d');f(38,13,38,15,'m');f(39,16,39,16,'P');f(46,19,46,19,'P');f(40,20,40,20,'o');f(46,14,46,14,'o');f(45,17,45,17,'o');
  f(19,9,19,9,'o');f(12,11,12,11,'P');f(37,11,37,11,'o');f(45,9,45,9,'P');f(12,23,12,23,'o');f(16,22,18,22,'b');f(9,26,9,28,'b');f(11,29,11,29,'o');f(44,23,44,23,'P');f(38,22,40,22,'b');f(47,25,47,27,'b');f(45,29,45,29,'o');f(21,16,22,16,'b');f(34,18,35,18,'b');
  f(10,32,10,32,'o');f(22,32,22,32,'P');f(35,32,35,32,'o');f(44,32,44,32,'P');f(16,32,16,32,'o');f(50,32,50,32,'o');f(5,32,5,32,'P');
  // casas de dois andares: quatro na ponta das rotas longas e quatro de olho no rio e no meio
  for(const [k,x0,z0,olha] of[[0,3,2,[10,66]],[1,17,24,[57,64]]])for(const vx of[false,true])for(const vz of[false,true]){const s=rng(70+k*9+(vx?1:0)),M={W,T,LJ,RP,RB,dentro:(x,z)=>x>0&&z>0&&x<W-1&&z<L-1,r:s,casas_,dentroCasa},w=5,h=6,p=fazCasa(M,vx?W-x0-w:x0,vz?L-z0-h:z0,w,h,2,vx,vz,.9),[a,b]=p(w-2,h-2),[ox,oz]=olha;
    NINHO.push({x:(a+.5)*C,z:(b+.5)*C,y:3,olha:[vx?W*C-ox:ox,k?66:vz?20:112]})}
  const H=new Float32Array(N);for(let i=0;i<N;i++)H[i]=HT[T[i]]||0;
  return{W,L,T,H,LJ,RP,RB,ninho:NINHO,grande:1,tema:'selva',base:{x:57,n:6,s:126},
    bombs:[{n:'A',x0:22,x1:30,z0:30,z1:38,x:26,z:34},{n:'B',x0:82,x1:90,z0:30,z1:38,x:86,z:34}],entra:[[[17,34],[26,44],[42,32]],[[97,32],[82,44],[70,37]]],reune:[[{x:11,z:72},{x:21,z:58}],[{x:103,z:72},{x:93,z:56}]],meio:[{x:57,z:52},{x:57,z:66},{x:57,z:80}]}}
const MAPAS={
  selva:{n:'Selva do Mid',w:'classico'},
  grande:{n:'Selva Grande',w:'grande',faz:mapaGrande},
  deserto:{n:'Vila do Deserto',w:'deserto',faz:()=>mapaDe('deserto',f=>{
    // bomb A: praça murada à esquerda. bomb B: terraço à direita
    f(3,10,13,18,',');f(4,5,6,10,'.');f(13,12,16,14,'.');f(2,18,5,34,'.');f(2,31,11,34,'.');f(9,18,11,28,'.');f(9,26,16,28,'.');f(5,22,9,23,'.');
    f(25,6,34,14,',');f(20,9,25,10,'.');f(31,14,34,34,'.');f(26,31,34,34,'.');f(26,14,28,27,'.');f(20,25,28,27,'.');f(28,20,31,21,'.');
    f(9,20,28,20,'~');f(16,20,20,20,'~');
    // muros de feira, caixotes e colunas
    f(5,12,5,14,'m');f(6,12,6,12,'m');f(11,16,12,16,'m');f(11,11,11,11,'P');f(6,16,6,16,'o');f(10,13,10,13,'o');f(3,17,3,17,'o');f(8,10,8,10,'o');
    f(28,9,31,12,'d');f(26,8,26,9,'m');f(33,13,34,13,'m');f(27,12,27,12,'P');f(32,7,32,7,'P');f(30,7,30,7,'o');f(33,10,33,10,'o');f(29,14,29,14,'o');f(26,12,26,12,'o');
    f(16,8,16,8,'o');f(20,13,20,13,'o');f(16,17,16,17,'m');f(20,17,20,17,'m');f(16,23,16,23,'P');f(20,29,20,29,'P');f(16,30,16,31,'o');
    f(4,25,4,25,'o');f(2,28,2,28,'m');f(9,24,9,24,'o');f(33,24,33,24,'o');f(31,28,31,28,'m');f(28,23,28,23,'o');f(27,17,27,17,'o');f(11,22,11,22,'o');
    f(2,20,2,22,'b');f(34,17,34,19,'b');f(9,28,10,28,'b');f(25,25,26,25,'b');f(3,10,3,11,'b');f(34,30,34,31,'b');f(16,26,16,26,'b');f(20,22,20,23,'b')
  },{bombs:[{n:'A',x0:14,x1:20,z0:26,z1:32,x:17,z:29},{n:'B',x0:56,x1:64,z0:18,z1:26,x:60,z:22}],entra:[[[7,38],[21,38],[29,26]],[[66,29],[54,30],[46,20]]],reune:[[{x:7,z:50},{x:21,z:50}],[{x:66,z:50},{x:54,z:48}]],meio:[{x:35,z:30},{x:39,z:36},{x:35,z:20}]})},
  neve:{n:'Pico Gelado',w:'neve',faz:()=>mapaDe('neve',f=>{
    // lago congelado no meio, com uma ilhota
    f(12,15,24,24,'~');f(17,17,19,22,'.');f(16,5,20,14,'.');f(16,25,20,34,'.');
    f(2,6,10,14,',');f(10,10,16,11,'.');f(2,14,4,34,'.');f(7,14,9,30,'.');f(4,19,12,20,'.');f(9,29,16,30,'.');f(2,32,11,34,'.');
    f(26,6,34,14,',');f(20,8,26,9,'.');f(32,14,34,34,'.');f(26,14,29,22,'.');f(24,19,32,20,'.');f(24,22,26,31,'.');f(20,29,26,30,'.');f(26,32,34,34,'.');f(26,31,27,32,'.');
    f(9,8,9,8,'P');f(3,7,3,7,'o');f(2,11,2,11,'o');f(8,12,8,12,'o');f(5,13,5,13,'o');f(10,13,10,13,'m');f(6,6,6,6,'o');
    f(28,8,31,11,'d');f(27,7,27,7,'P');f(33,12,33,12,'P');f(33,8,33,8,'o');f(26,11,26,11,'o');f(30,13,31,13,'o');
    f(16,16,16,16,'P');f(20,23,20,23,'P');f(16,22,16,22,'o');f(20,17,20,17,'o');f(13,18,13,18,'m');f(23,21,23,21,'m');f(13,23,13,23,'o');f(23,16,23,16,'o');
    f(16,8,16,8,'o');f(20,12,20,12,'o');f(16,27,16,27,'o');f(20,31,20,31,'o');
    f(3,17,3,17,'o');f(2,23,2,23,'m');f(4,28,4,28,'o');f(33,18,33,18,'o');f(34,24,34,24,'m');f(32,29,32,29,'o');f(8,17,8,17,'o');f(8,25,8,25,'o');f(27,17,27,17,'o');f(25,26,25,26,'o');
    f(2,16,2,18,'b');f(7,22,7,24,'b');f(34,20,34,22,'b');f(29,15,29,16,'b');f(9,14,9,14,'b');f(26,28,26,29,'b');f(16,13,16,13,'b');f(20,26,20,26,'b');f(4,24,4,25,'b')
  },{bombs:[{n:'A',x0:8,x1:16,z0:16,z1:24,x:12,z:20},{n:'B',x0:56,x1:64,z0:16,z1:24,x:60,z:20}],entra:[[[6,29],[16,29],[23,21]],[[66,29],[55,29],[49,17]]],reune:[[{x:6,z:50},{x:17,z:52}],[{x:66,z:50},{x:50,z:50}]],meio:[{x:35,z:28},{x:39,z:48},{x:35,z:14}]})}
};
