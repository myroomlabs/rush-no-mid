// ===================== skins de armas: acabamentos =====================
// Só visual. O desenho é projetado na arma pela posição de cada ponto, então serve em qualquer modelo, sem depender da textura dele
const RSKIN=[{n:'Comum',p:250,cor:'#a8cdbb'},{n:'Rara',p:600,cor:'#5cbcff'},{n:'Épica',p:1200,cor:'#d08bff'},{n:'Lendária',p:2500,cor:'#ffcb2e'}];
const LADO_P=512;
const padrao=f=>tela(LADO_P,LADO_P,g=>f(g,rng(77)));
// desenha repetido nas bordas, para o desenho emendar
const emenda=(g,x,y,f)=>{for(const a of[-LADO_P,0,LADO_P])for(const b of[-LADO_P,0,LADO_P]){g.save();g.translate(x+a,y+b);f();g.restore()}};
const camuflado=(fundo,cores)=>padrao((g,r)=>{g.fillStyle=fundo;g.fillRect(0,0,512,512);for(const c of cores)for(let i=0;i<9;i++){const b=[...Array(7)].map(()=>[(r()-.5)*110,(r()-.5)*60,18+r()*26]);emenda(g,r()*512,r()*512,()=>{g.fillStyle=c;for(const [x,y,q]of b){g.beginPath();g.ellipse(x,y,q*1.4,q*.8,0,0,7);g.fill()}})}});
// células: f recebe a distância até a borda da célula (0 = na borda), a distância ao centro e um número fixo da célula
const celulas=(n,f)=>tela(256,256,g=>{const r=rng(41),p=[...Array(n)].map(()=>[r()*256,r()*256,r()]),im=g.createImageData(256,256),d=im.data;for(let y=0;y<256;y++)for(let x=0;x<256;x++){let a=1e9,b=1e9,s=0;for(const q of p){let u=abs(x-q[0]),v=abs(y-q[1]);if(u>128)u=256-u;if(v>128)v=256-v;const e=u*u+v*v;if(e<a){b=a;a=e;s=q[2]}else if(e<b)b=e}const c=f(sqrt(b)-sqrt(a),sqrt(a),s),i=(y*256+x)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}g.putImageData(im,0,0)});
const escamas=(borda,claro,escuro,n)=>padrao(g=>{const s=512/n;g.fillStyle=borda;g.fillRect(0,0,512,512);for(let j=n*2+1;j>=-1;j--)for(let i=-1;i<=n;i++){const x=(i+(j%2?.5:0)+.5)*s,y=j*s/2,q=g.createLinearGradient(0,y-s*.6,0,y+s*.6);q.addColorStop(0,claro);q.addColorStop(1,escuro);g.fillStyle=q;g.strokeStyle=borda;g.lineWidth=s*.09;g.beginPath();g.moveTo(x,y-s*.62);g.quadraticCurveTo(x+s*.62,y-s*.2,x+s*.48,y+s*.12);g.quadraticCurveTo(x+s*.3,y+s*.5,x,y+s*.62);g.quadraticCurveTo(x-s*.3,y+s*.5,x-s*.48,y+s*.12);g.quadraticCurveTo(x-s*.62,y-s*.2,x,y-s*.62);g.fill();g.stroke()}});
const mescla=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*clamp(t,0,1));
// n nome, r raridade, d desenho, e tamanho do desenho na arma (metros), br brilho próprio, met reflexo, an movimento do desenho por segundo, pulsa, holo muda de cor com o ângulo
const ACAB={
  mato:{n:'Camuflada',r:0,e:.42,d:()=>camuflado('#5c7a3a',['#2f4a24','#8b8a4e','#1d2b1a'])},
  duna:{n:'Duna',r:0,e:.42,d:()=>camuflado('#d3b67e',['#a98552','#ecd9ac','#7d6240'])},
  concreto:{n:'Concreto',r:0,e:.4,d:()=>padrao((g,r)=>{const c=['#8e979b','#5f6a70','#c3cacc','#3b4449'];g.fillStyle=c[0];g.fillRect(0,0,512,512);for(let i=0;i<420;i++){g.fillStyle=c[floor(r()*4)];g.fillRect(floor(r()*32)*16,floor(r()*32)*16,16*(1+floor(r()*3)),16*(1+floor(r()*2)))}})},
  pista:{n:'Listra de Pista',r:0,e:.5,d:()=>padrao(g=>{g.fillStyle='#e9ece6';g.fillRect(0,0,512,512);for(const [c,a,l]of[['#e2502b',0,150],['#20272b',180,60],['#e2502b',270,22]]){g.fillStyle=c;for(let k=-1;k<3;k++){const x=k*512+a;g.beginPath();g.moveTo(x,0);g.lineTo(x+l,0);g.lineTo(x+l-512,512);g.lineTo(x-512,512);g.fill()}}})},
  tigre:{n:'Tigre',r:1,e:.4,d:()=>padrao((g,r)=>{g.fillStyle='#f08a24';g.fillRect(0,0,512,512);g.fillStyle='#ffc46b';for(let i=0;i<8;i++){const w=30+r()*30;emenda(g,i*64+20,r()*512,()=>{g.beginPath();g.ellipse(0,0,w*.5,120,.2,0,7);g.fill()})}g.fillStyle='#1c1512';for(let i=0;i<8;i++)for(let j=0;j<2;j++){const h=120+r()*50,w=17+r()*11,c=(r()-.5)*70;emenda(g,i*64+j*32,j*256+r()*70,()=>{g.beginPath();g.moveTo(-10,-h);g.quadraticCurveTo(c+w,0,12,h);g.quadraticCurveTo(c-w,0,-10,-h);g.fill()})}})},
  mare:{n:'Maré Alta',r:1,e:.5,d:()=>padrao(g=>{const s=128;g.fillStyle='#0f4f86';g.fillRect(0,0,512,512);for(let j=0;j<=9;j++)for(let i=-1;i<=4;i++){const x=(i+(j%2?.5:0))*s+s/2,y=j*s/2+10;for(const [q,c]of[[.5,'#eaf7fb'],[.43,'#1668a8'],[.33,'#eaf7fb'],[.27,'#2c93cf'],[.16,'#eaf7fb'],[.1,'#0f4f86']]){g.fillStyle=c;g.beginPath();g.arc(x,y,s*q*1.02,0,7);g.fill()}}})},
  chita:{n:'Chita',r:1,e:.4,d:()=>padrao((g,r)=>{g.fillStyle='#d42a35';g.fillRect(0,0,512,512);for(let i=0;i<26;i++){const a=r()*7;emenda(g,r()*512,r()*512,()=>{g.rotate(a);g.fillStyle='#1f8a4c';g.beginPath();g.ellipse(0,0,34,12,0,0,7);g.fill();g.strokeStyle='#8fd66a';g.lineWidth=3;g.beginPath();g.moveTo(-28,0);g.lineTo(28,0);g.stroke()})}
    for(const [x,y,s,c,m]of[[110,120,74,'#ffc933','#e2502b'],[360,90,60,'#ff7fb0','#ffe9a8'],[250,300,82,'#fff3df','#f0a51f'],[450,340,62,'#3aa7e8','#fff3df'],[80,400,64,'#ff7fb0','#ffe9a8'],[330,470,54,'#ffc933','#e2502b']])emenda(g,x,y,()=>{for(let k=0;k<6;k++){g.save();g.rotate(k*PI/3);g.fillStyle=c;g.beginPath();g.ellipse(0,-s*.55,s*.33,s*.48,0,0,7);g.fill();g.strokeStyle='#00000030';g.lineWidth=3;g.stroke();g.restore()}g.fillStyle=m;g.beginPath();g.arc(0,0,s*.27,0,7);g.fill()})})},
  calcadao:{n:'Calçadão',r:1,e:.34,d:()=>padrao(g=>{g.fillStyle='#f1eee4';g.fillRect(0,0,512,512);g.fillStyle='#1b1f22';for(let k=-1;k<5;k++){const y=k*128;g.beginPath();for(let x=0;x<=512;x+=8)g.lineTo(x,y+sin(x/512*4*PI)*40);for(let x=512;x>=0;x-=8)g.lineTo(x,y+64+sin(x/512*4*PI)*40);g.fill()}g.strokeStyle='#80808028';g.lineWidth=2;for(let i=0;i<512;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i,512);g.moveTo(0,i);g.lineTo(512,i);g.stroke()}})},
  cobra:{n:'Pele de Cobra',r:1,e:.36,met:1,d:()=>escamas('#16301f','#b9d65a','#2f7a45',10)},
  carbono:{n:'Fibra de Carbono',r:1,e:.3,met:1,d:()=>padrao(g=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const a=(x+y)%4<2,q=g.createLinearGradient(x*32,y*32,x*32+(a?32:0),y*32+(a?0:32));q.addColorStop(0,'#15191c');q.addColorStop(.5,a?'#4a545a':'#353e43');q.addColorStop(1,'#15191c');g.fillStyle=q;g.fillRect(x*32,y*32,32,32)}g.fillStyle='#e02f2f';g.fillRect(0,232,512,34);g.fillRect(0,278,512,10)})},
  grafite:{n:'Grafite',r:2,e:.46,br:.55,d:()=>padrao((g,r)=>{g.fillStyle='#1a1626';g.fillRect(0,0,512,512);const c=['#ff3fa4','#2ee6ff','#ffe23a','#7dff4f','#ff7a2a'];for(let i=0;i<20;i++){const k=c[i%5],s=22+r()*42,p=[...Array(16)].map(()=>[r()*7,s*(.9+r()*1.5),2+r()*8]);emenda(g,r()*512,r()*512,()=>{g.fillStyle=k;g.beginPath();g.ellipse(0,0,s*1.2,s,r()*3,0,7);g.fill();for(const [a,d,q]of p){g.beginPath();g.arc(cos(a)*d,sin(a)*d,q,0,7);g.fill()}g.fillRect(-s*.3,0,s*.16,s*1.9);g.fillRect(s*.35,0,s*.12,s*1.5)})}})},
  circuito:{n:'Circuito',r:2,e:.4,br:1.5,pulsa:1,d:()=>padrao((g,r)=>{g.fillStyle='#0b1f2b';g.fillRect(0,0,512,512);g.fillStyle='#123444';for(let i=0;i<14;i++){const x=floor(r()*16)*32,y=floor(r()*16)*32;emenda(g,x,y,()=>g.fillRect(4,4,88,56))}g.lineWidth=7;g.lineCap='round';g.lineJoin='round';for(let i=0;i<22;i++){let x=0,y=0;const p=[[0,0]];for(let k=0;k<4;k++){const q=floor(r()*4)*32+32,t=k%2;t?y+=r()<.5?q*.5:-q*.5:x+=q;p.push([x,y])}const c=i%4?'#25f0d0':'#ffc93a';emenda(g,floor(r()*16)*32,floor(r()*16)*32,()=>{g.strokeStyle=g.fillStyle=c;g.beginPath();for(const q of p)g.lineTo(...q);g.stroke();for(const q of[p[0],p[4]]){g.beginPath();g.arc(...q,11,0,7);g.fill()}})}})},
  geada:{n:'Geada',r:2,e:.34,br:.35,met:1,d:()=>celulas(34,(b,a,s)=>b<2.2?[245,253,255]:mescla([24,110,190],[170,232,250],s*.75+a/90))},
  raio:{n:'Tempestade',r:2,e:.5,br:1.6,pulsa:1,d:()=>padrao((g,r)=>{const q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,'#241a52');q.addColorStop(.5,'#3c2a8c');q.addColorStop(1,'#241a52');g.fillStyle=q;g.fillRect(0,0,512,512);for(let i=0;i<9;i++){let x=0,y=0;const p=[[0,0]],f=[];for(let k=0;k<9;k++){x+=26+r()*22;y+=(r()-.5)*70;p.push([x,y]);if(r()<.45)f.push([[x,y],[x+22+r()*20,y+(r()-.5)*90]])}emenda(g,r()*512,r()*512,()=>{for(const [c,l]of[['#6a4dff',13],['#dfe8ff',5]]){g.strokeStyle=c;g.lineWidth=l;g.beginPath();for(const q of p)g.lineTo(...q);for(const [a,b]of f){g.moveTo(...a);g.lineTo(...b)}g.stroke()}})}})},
  magma:{n:'Magma',r:3,e:.36,br:2.2,pulsa:1,met:1,d:()=>celulas(30,(b,a,s)=>b<7?mescla([255,226,96],[255,84,10],b/7):b<11?mescla([190,40,8],[38,22,22],(b-7)/4):mescla([38,22,22],[72,46,42],s))},
  dragao:{n:'Escama de Dragão',r:3,e:.34,br:.7,met:2,d:()=>escamas('#6b0f14','#ffe07a','#d1791a',8)},
  galaxia:{n:'Galáxia',r:3,e:.6,br:1.1,an:.012,d:()=>padrao((g,r)=>{g.fillStyle='#0d0a2a';g.fillRect(0,0,512,512);g.globalCompositeOperation='lighter';for(let i=0;i<34;i++){const c=['#5a1fa8','#1b4fc4','#c42a8a','#148fa8'][i%4],s=60+r()*90;emenda(g,r()*512,r()*512,()=>{const q=g.createRadialGradient(0,0,0,0,0,s);q.addColorStop(0,c+'90');q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(-s,-s,s*2,s*2)})}g.globalCompositeOperation='source-over';for(let i=0;i<150;i++){const s=r()<.12?5+r()*3:1.4+r()*2;emenda(g,r()*512,r()*512,()=>{g.fillStyle='#fff';g.beginPath();if(s>4){for(let k=0;k<8;k++){const a=k*PI/4,q=k%2?s*.45:s*2;g.lineTo(cos(a)*q,sin(a)*q)}}else g.arc(0,0,s,0,7);g.fill()})}})},
  prisma:{n:'Prisma',r:3,e:.3,br:.35,met:2,holo:1,d:()=>celulas(40,(b,a,s)=>b<1.6?[255,255,255]:mescla([150,160,176],[232,238,246],s))}
};
// o que cada arma tem na loja. A chave é a do modelo 3D: para as brancas, a faca é 'peixeira'
const SKARMA={
  fuzil:['mato','pista','tigre','chita','grafite','raio','magma','dragao'],
  carabina:['duna','concreto','mare','carbono','circuito','geada','galaxia','prisma'],
  trovao:['mato','duna','cobra','calcadao','geada','raio','galaxia','dragao'],
  matraca:['concreto','pista','chita','tigre','grafite','prisma'],
  bacamarte:['mato','duna','calcadao','tigre','raio','magma'],
  besta:['mato','concreto','cobra','mare','geada','galaxia'],
  enxame:['duna','pista','carbono','cobra','circuito','magma'],
  rojao:['mato','pista','chita','mare','grafite','dragao'],
  garrucha:['concreto','pista','calcadao','tigre','circuito','prisma'],
  trabuco:['duna','concreto','cobra','carbono','raio','dragao'],
  peixeira:['mato','tigre','geada','prisma'],espada:['concreto','mare','raio','dragao'],facao:['mato','cobra','grafite','magma'],cajado:['duna','chita','geada','galaxia'],foice:['concreto','calcadao','raio','magma'],bastao:['pista','tigre','circuito','dragao'],
  adagas:['duna','cobra','grafite','galaxia'],martelo:['pista','carbono','circuito','magma'],serra:['pista','tigre','grafite','magma'],katana:['concreto','mare','geada','prisma'],frigideira:['mato','chita','grafite','dragao']
};
const BRANCA_G=Object.fromEntries(Object.values(BRANCAS).map(b=>[b.g,b])),nomeSk=a=>(BRANCA_G[a]||ARMAS[a]).n;
const temSk=(a,s)=>!!(CFG.arT[a]||[]).includes(s),precoSk=s=>RSKIN[ACAB[s].r].p;
// skin que o jogador usa nesta arma, ou '' para a original
const skDe=a=>{const s=CFG.arS[a];return s&&ACAB[s]&&temSk(a,s)?s:''};
const PADT={},MATSK={},T_SK={value:0};
// só o punho das armas de fogo e o cabo das brancas ficam com a cor original. cb: [z mínimo, y máximo]
const CABO_SK={peixeira:[-.07,9],espada:[-.05,9],facao:[-.055,9],adagas:[-.05,9],katana:[-.07,9],frigideira:[-.09,9],serra:[9,9],cajado:[9,9],foice:[9,9],bastao:[9,9],martelo:[9,9]};
// luz média da textura da arma, para manter os detalhes dela (parafuso, sombra, quina) por cima do desenho
function luzMedia(a){const im=MARMA[a].n.map.image,W=im.width,H=im.height,d=tela(W,H,g=>g.drawImage(im,0,0)).getContext('2d').getImageData(0,0,W,H).data,u=GARMA[a].attributes.uv;let s=0,n=0;for(let i=0;i<u.count;i+=3){const x=clamp(floor(u.getX(i)*W),0,W-1),y=clamp(floor((1-u.getY(i))*H),0,H-1),j=(y*W+x)*4,l=q=>(d[j+q]/255)**2.2;s+=l(0)*.3+l(1)*.59+l(2)*.11;n++}return max(.012,s/n)}
function matSk(a,s){
  if(!s)return MARMA[a];const ch=a+'.'+s;if(MATSK[ch])return MATSK[ch];const q=ACAB[s],pad=PADT[s]||(PADT[s]=tex(q.d(),1)),n=MARMA[a].n.clone(),cb=CABO_SK[a]||[-.05,.02],b=ARMAS3D[a].b,curta=b[5]-b[2]<.65?.62:1; // arma curta leva o desenho menor, para caber mais dele
  n.specular=COR([0x3c4046,0x8a9096,0xd8d2c0][q.met||0]);n.shininess=[38,60,90][q.met||0];
  const U={pad:{value:pad},esc:{value:1/(q.e*curta)},lm:{value:luzMedia(a)},cabo:{value:new THREE.Vector2(...cb)},fx:{value:new THREE.Vector4(q.br||0,q.an||0,q.pulsa||0,q.holo||0)},tempo:T_SK};
  n.onBeforeCompile=h=>{Object.assign(h.uniforms,U);
    h.vertexShader=h.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOb;varying vec3 vNo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOb=position;vNo=normal;');
    h.fragmentShader=h.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vOb;varying vec3 vNo;uniform sampler2D pad;uniform float esc,lm,tempo;uniform vec2 cabo;uniform vec4 fx;float pinta_=1.;')
    .replace('#include <map_fragment>',`vec4 orig=texture2D(map,vMapUv);vec3 w_=pow(abs(vNo)+.001,vec3(4.));w_/=w_.x+w_.y+w_.z;vec3 q_=vOb*esc+vec3(0.,0.,tempo*fx.y);
vec3 cor_=texture2D(pad,q_.zy).rgb*w_.x+texture2D(pad,q_.zx).rgb*w_.y+texture2D(pad,q_.xy).rgb*w_.z;
float det_=clamp(sqrt(dot(orig.rgb,vec3(.3,.59,.11))/lm),.45,1.3);pinta_=1.-smoothstep(cabo.x-.012,cabo.x+.012,vOb.z)*(1.-smoothstep(cabo.y-.012,cabo.y+.012,vOb.y))*(cabo.y>1.?1.:1.-smoothstep(.07,.09,vOb.z));
diffuseColor.rgb*=mix(orig.rgb,cor_*det_,pinta_);`)
    .replace('#include <emissivemap_fragment>',`if(fx.w>.5){float a_=dot(normal,normalize(vViewPosition))*1.6+vOb.z*1.4+vOb.y*2.+tempo*.06;vec3 arco=.5+.5*cos(6.2832*(a_+vec3(0.,.33,.67)));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*arco*1.7,pinta_*.85);}
float viva=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));totalEmissiveRadiance=diffuseColor.rgb*(.12+pinta_*fx.x*smoothstep(.3,.85,viva)*(1.-fx.z*.35*(.5+.5*sin(tempo*2.6-vOb.z*9.))));`)};
  n.customProgramCacheKey=()=>'skin';return MATSK[ch]={...MARMA[a],n};
}
// foto da arma com a skin. Na lista de armas brancas da ficha a foto é quadrada
const fotoSk=(a,s)=>{const k=s?'sk_'+a+'.'+s:a;return FOTO[k]||(FOTO[k]=tiraArma(a,s))};
const fotoBranca=B=>{const s=skDe(B.g),k='b_'+B.k+(s?'.'+s:'');return FOTO[k]||(FOTO[k]=tiraBranca(B.k,s))};
let tiraArma=null,tiraBranca=null;
