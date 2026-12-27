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
const MAPAS={
  selva:{n:'Selva do Mid',w:'classico'},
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
