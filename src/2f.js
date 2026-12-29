// ===================== cenário: montagem dos mapas =====================
// cada mapa é montado uma vez e fica num grupo; vaiMundo troca qual está em uso
const MUNDOS={classico:{W,L,T,H,tema:'selva',bombs:BOMBS.slice(),entra:[[[7,29],[19,29],[23,21]],[[67,29],[53,29],[50,21]]],reune:[[{x:7,z:47},{x:20,z:47}],[{x:66,z:47},{x:52,z:47}]],meio:[{x:35,z:30},{x:39,z:36},{x:35,z:20}]},br:null},TORRES=[];let mundoK='',mapaBase=null;
let BASE={x:37,n:6,s:72},GRANDE=false,NINHOS=[]; // meio e fileiras de nascimento de cada base, trocados por vaiMundo()
// peças: [forma, cor, x,y,z, sx,sy,sz, rx,ry,rz, camada]. EP: o desenho da madeira fica em pé
const EP=.5,MADV=LY.madeira+EP,RUNA='#3fe0d2';
const PECA=(()=>{
  const cruzR=(z)=>[['b',RUNA,0,.56,z,.46,.05,.03,0,0,0,-2],['b',RUNA,0,.56,z,.05,.46,.03,0,0,0,-2]];
  const bloco=monta([['b','#ffffff',0,.46,0,1.9,.92,1.9,0,0,0,LY.bloco],['b','#d9d6cc',0,.09,0,2,.18,2,0,0,0,LY.bloco],['b','#f2efe4',0,1.0,0,2,.2,2,0,0,0,LY.bloco],...cruzR(.955),...cruzR(-.955)],1);
  const cx=[['b','#ffffff',0,.54,0,1.86,1.04,1.86,0,0,0,LY.madeira],['b','#e8dcc8',0,1.05,0,1.9,.07,1.9,0,0,0,LY.madeira]];
  for(const s of[-1,1]){for(const y of[.1,.99])cx.push(['b','#b9a58c',0,y,s*.95,2,.17,.09,0,0,0,LY.madeira],['b','#b9a58c',s*.95,y,0,.09,.17,2,0,0,0,LY.madeira]);for(const q of[-1,1])cx.push(['b','#a8957c',q*.93,.54,s*.95,.15,1.06,.1,0,0,0,MADV],['b','#a8957c',s*.95,.54,q*.93,.1,1.06,.15,0,0,0,MADV]);
    cx.push(['b','#ab987f',0,.54,s*.935,1.95,.13,.05,0,0,s*.45,LY.madeira],['b','#ab987f',s*.935,.54,0,.05,.13,1.95,s*.45,0,0,LY.madeira]);for(const q of[-1,1])for(const y of[.1,.99])cx.push(['b','#4a4d50',q*.93,y,s*.99,.2,.2,.03,0,0,0,-1])}
  // coluna: base em dois degraus, fuste de oito lados e capitel
  const col=[['b','#e4e0d4',0,.16,0,1.98,.32,1.98,0,0,0,LY.bloco],['b','#ffffff',0,.44,0,1.76,.26,1.76,0,0,0,LY.bloco],['c','#ffffff',0,2.05,0,1.56,3,1.56,0,.31,0,LY.bloco],['b','#efebdf',0,3.46,0,1.7,.2,1.7,0,0,0,LY.bloco],['b','#ffffff',0,3.74,0,1.96,.4,1.96,0,0,0,LY.bloco],['b','#dcd8cb',0,3.99,0,1.8,.12,1.8,0,0,0,LY.bloco],['t','#e4e0d4',0,.64,0,1.62,1.62,1.3,PI/2,0,0,LY.bloco],['t','#e4e0d4',0,3.3,0,1.58,1.58,1.2,PI/2,0,0,LY.bloco]];
  for(const [x,z,a]of[[0,.775,0],[0,-.775,0],[.775,0,1],[-.775,0,1]]){col.push(['b','#c4c0b4',x,2.1,z,a?.07:.4,1.7,a?.4:.07,0,0,0,LY.bloco]);for(let k=0;k<4;k++)col.push(['b',RUNA,x*1.055,1.5+k*.4,z*1.055,a?.03:k%2?.16:.05,k%2?.05:.24,a?k%2?.16:.05:.03,0,0,0,-2])}
  const mu=[['b','#ffffff',0,1.5,0,2,3,2,0,0,0,LY.muro],['b','#d8d4c8',0,.2,0,2.1,.4,2.1,0,0,0,LY.bloco],['b','#f0ece0',0,2.91,0,2.14,.18,2.14,0,0,0,LY.bloco]];
  // andar de cima: reboco com vigas de madeira
  const viga='#8a7460',quadro=[];for(const s of[-1,1]){for(const q of[-1,1])quadro.push(['b',viga,q*.94,1.5,s*.94,.17,2.9,.17,0,0,0,MADV])}
  const cima=[['b','#ffffff',0,1.5,0,1.94,3,1.94,0,0,0,LY.reboco],['b',viga,0,.13,0,2.1,.26,2.1,0,0,0,LY.madeira],['b',viga,0,2.86,0,2.08,.24,2.08,0,0,0,LY.madeira],...quadro],esc=[];
  for(const s of[-1,1])esc.push(['b',viga,0,1.5,s*.97,.13,2.75,.07,0,0,s*.6,MADV],['b',viga,s*.97,1.5,0,.07,2.75,.13,s*.6,0,0,MADV]);
  // janela: peitoril, batentes finos e verga
  const jan=[['b','#ffffff',0,.5,0,1.94,1,1.94,0,0,0,LY.reboco],['b',viga,0,.13,0,2.1,.26,2.1,0,0,0,LY.madeira],['b','#c9b294',0,1.05,0,2.2,.1,2.2,0,0,0,LY.madeira],['b',viga,0,2.86,0,2.08,.24,2.08,0,0,0,LY.madeira]];for(const s of[-1,1])for(const q of[-1,1])jan.push(['b',viga,q*.95,1.9,s*.95,.12,1.8,.12,0,0,0,MADV]);
  const laje=c=>[['b','#ffffff',0,-.05,0,2,.1,2,0,0,0,c],['b','#a08a74',0,-.15,0,2,.1,2,0,0,0,LY.madeira],['b','#8a7460',0,-.23,0,2,.1,.16,0,0,0,LY.madeira]];
  // beiral inclinado para fora (+z), com testeira
  const beiral=c=>[['b','#ffffff',0,-.12,.3,2.02,.08,.82,.42,0,0,c],['b','#7d6954',0,-.27,.62,2.02,.13,.06,0,0,0,LY.madeira],['b','#7d6954',-.7,-.24,.28,.09,.1,.7,.42,0,0,LY.madeira],['b','#7d6954',.7,-.24,.28,.09,.1,.7,.42,0,0,LY.madeira]];
  const porta=[];for(const s of[-1,1])porta.push(['b',viga,s*.93,1.32,0,.16,2.64,2.08,0,0,0,MADV]);porta.push(['b',viga,0,2.62,0,2,.22,2.12,0,0,0,LY.madeira]);
  // lanterna ao lado da porta, do lado de fora (+z)
  porta.push(['b','#3a3530',.8,2.3,1.2,.05,.05,.32,0,0,0,-1],['b','#2f2b27',.8,2.22,1.34,.2,.04,.2,0,0,0,-1],['b','#ffb84d',.8,2.08,1.34,.13,.22,.13,0,0,0,-2],['b','#2f2b27',.8,1.95,1.34,.18,.04,.18,0,0,0,-1]);
  const degrau=[];for(let k=0;k<5;k++)degrau.push(['b','#e8e0d2',0,.15*(k+1)-.04,.8-k*.4,1.9,.3*(k+1)-.08,.4,0,0,0,LY.muro],['b','#ffffff',0,.3*(k+1)-.04,.78-k*.4,1.96,.08,.46,0,0,0,LY.madeira]);
  const torre=[['b','#e4e0d4',0,.2,0,2,.4,2,0,0,0,LY.bloco],['c','#ffffff',0,.6,0,1.94,.5,1.94,0,0,0,LY.bloco],['f','#ffffff',0,2.1,0,1.76,2.8,1.76,0,0,0,LY.muro],['c','#e8e4d8',0,2.75,0,1.52,.16,1.52,0,0,0,LY.bloco],['c','#ffffff',0,3.66,0,1.96,.44,1.96,0,0,0,LY.bloco],['c','#d9a53a',0,3.92,0,1.6,.1,1.6,0,0,0,-1]];
  for(let k=0;k<6;k++){const a=k/6*2*PI;torre.push(['b','#ffffff',cos(a)*.82,4.05,sin(a)*.82,.34,.4,.3,0,-a,0,LY.bloco],['k','#e3b045',cos(a)*.6,4.4,sin(a)*.6,.18,.8,.18,sin(a)*-.35,0,cos(a)*.35,-1])}for(const [x,z]of[[0,1],[0,-1],[1,0],[-1,0]])torre.push(['b',RUNA,x*.8,1.7,z*.8,x?.1:.12,.7,z?.1:.12,0,0,0,-2]);
  const caida=[['b','#e4e0d4',0,.2,0,2,.4,2,0,0,0,LY.bloco],['c','#ffffff',.1,.6,0,1.8,.5,1.8,.06,0,.05,LY.bloco],['b','#ffffff',.4,.95,.2,.9,.5,.7,.4,.5,.2,LY.muro],['b','#ffffff',-.45,.9,-.3,.7,.6,.6,.2,1.1,.5,LY.muro],['b','#ffffff',-.2,.95,.55,.5,.4,.5,.7,.2,.3,LY.bloco]];
  const m=p=>monta(p,1);
  return{bloco,caixa:m(cx),coluna:m(col),muro:m(mu),cima:m(cima),cimaX:m([...cima,...esc]),janela:m(jan),piso:m(laje(LY.madeira)),telha:m(laje(LY.telha)),beirZ:m(beiral(LY.telha)),beirX:m(beiral(LY.telha+EP)),cume:m([['b','#ffffff',0,.03,0,2.04,.08,2.04,0,0,0,LY.telha]]),porta:m(porta),lampiao:m([['b','#3a3530',0,-.42,0,.03,.4,.03,0,0,0,-1],['b','#2f2b27',0,-.6,0,.2,.05,.2,0,0,0,-1],['b','#ffc061',0,-.73,0,.14,.2,.14,0,0,0,-2],['b','#2f2b27',0,-.85,0,.18,.04,.18,0,0,0,-1]]),degrau:m(degrau),base:m([['b','#ffffff',0,.75,0,1.9,1.5,2,0,0,0,LY.muro]]),torre:m(torre),caida:m(caida),
    murada:m([['b','#ffffff',0,1.4,0,1.96,3.2,1.96,0,rnd(-.05,.05),0,LY.rocha],['b',RUNA,0,1.8,.99,.16,1.4,.03,0,0,0,-2],['b',RUNA,0,1.8,-.99,.16,1.4,.03,0,0,0,-2]])}})();
// ---------- plantas ----------
const PLANTA=(()=>{
  const cp=(n,t)=>copa([[0,4.0,0,1.55],[1.15,4.5,.35,1.2],[-1.1,4.35,-.45,1.2],[.1,5.45,0,1.15],[-.2,4.2,1.1,1],[.3,4.1,-1.2,1]],n,t);
  const fr=n=>{const o=[],r=rng(12);for(let i=0;i<n;i++){const a=i/n*2*PI+r()*.3,k=.8+r()*.4,cs=cos(a),sn=sin(a),lado=[-sn,0,cs],pt=t=>[cs*2.9*t*k+.28,4.75+(t*1.5-t*t*3.1)*k*(.7+r()*.0),sn*2.9*t*k];
      for(let j=0;j<4;j++){const p=pt(j/4),q=pt((j+1)/4),up=nrm(q[0]-p[0],q[1]-p[1],q[2]-p[2]),l=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);o.push(['palma',p,up,lado,1.35,l,nrm(cs*.4,1,sn*.4),.75+.1*j,1,j])}}return o};
  // na folha de palmeira cada pedaço usa um quarto do desenho
  const palma=n=>{const ls=fr(n),g=placas(ls),u=g.attributes.uv;ls.forEach((l,i)=>{const [a,b]=QF.palma;for(let k=0;k<4;k++)u.setY(i*4+k,b+(l[9]+(k>1?1:0))/4*.496+.002)});return g};
  const pinho=(an,gl)=>{const o=[],r=rng(5);for(let i=0;i<an;i++){const t=i/(an-1),y=1.15+t*4.1,R=(1-t)*1.75+.28;for(let k=0;k<gl;k++){const a=k/gl*2*PI+i*1.3+r()*.4,cs=cos(a),sn=sin(a),up=nrm(cs,-.42+t*.3,sn);o.push(['pinho',[cs*.05,y+r()*.15,sn*.05],up,[-sn,0,cs],R*1.15,R,nrm(cs*.7,1,sn*.7),.6+.4*t,1])}}for(let k=0;k<3;k++){const a=k*PI/3;o.push(['pinho',[0,4.9,0],[0,1,0],[cos(a),0,sin(a)],.7,1.1,nrm(cos(a)*.3,1,sin(a)*.3),1,1])}return placas(o)};
  const cc=(x,z,y0,y1,r)=>[[x,y0,z,r*.8],[x,y0+.25,z,r],[x,y1-r,z,r],[x,y1-r*.4,z,r*.86],[x,y1-r*.12,z,r*.5],[x,y1,z,.02]],vd=[.2,.34,.13];
  return{copa:cp(150,1.25),copaL:cp(44,2.1),tronco:tubos([[[0,-.6,0,.42],[.03,.3,0,.27],[0,1.6,.04,.21],[.05,3.4,0,.15],[0,4.8,0,.05]],[[0,2.2,0,.12],[.7,3.4,.2,.07],[1.1,4.3,.35,.03]],[[0,2,0,.12],[-.7,3.3,-.3,.07],[-1,4.1,-.4,.03]]]),
    palma:palma(13),palmaL:palma(8),troncoP:tubos([[[0,-.6,0,.26],[.02,.2,0,.19],[.1,1.6,0,.155],[.2,3.2,0,.14],[.28,4.75,0,.15],[.28,4.95,0,.05]]]),
    pinho:pinho(9,8),pinhoL:pinho(6,5),troncoN:tubos([[[0,-.5,0,.3],[0,.4,0,.2],[0,5,0,.04]]]),
    arbusto:copa([[0,.5,0,.75],[.55,.35,.2,.5],[-.5,.4,-.2,.55]],34,.85,9),
    cacto:tubos([cc(0,0,-.3,3.5,.42),[[.3,1.3,0,.2],[.75,1.45,0,.24],[.95,1.75,0,.24],[1,2.5,0,.22],[1,2.72,0,.16],[1,2.82,0,.02]],[[-.3,1.8,0,.18],[-.7,1.95,0,.21],[-.85,2.2,0,.21],[-.9,2.8,0,.19],[-.9,3,0,.14],[-.9,3.1,0,.02]]],32,-1,vd,8),
    pedraG:pedrona(3,1.9,1.5,1.6),pedraP:pedrona(8,.42,.3,.38,1,LY.rocha+.5),rocha:pedrona(5,.9,.7,.8,2),
    tufo:touceira(9,.42,.3,.016,3),tufoL:touceira(4,.42,.3,.034,3,1),alto:touceira(20,1.08,.34,.021,6,3),altoL:touceira(9,1.08,.34,.04,6,1),
    hera:placas([['hera',[0,0,0],[0,1,0],[1,0,0],2,2.3,[0,.5,1],1]])}})();
const letrasT=tex(tela(1024,512,g=>{const r=rng(44);g.fillStyle='#000';g.fillRect(0,0,1024,512);['A','B'].forEach((n,i)=>{g.save();g.translate(i*512,0);g.strokeStyle=g.fillStyle='#fff';g.lineWidth=20;g.strokeRect(34,34,444,444);g.font='330px "Protest Strike",Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,256,270);g.restore()});
  g.fillStyle='#000';for(let i=0;i<900;i++){g.globalAlpha=.25+r()*.6;g.beginPath();g.ellipse(r()*1024,r()*512,1+r()*9,1+r()*4,r()*3,0,7);g.fill()}}));letrasT.colorSpace=THREE.NoColorSpace;UC.letras.value=letrasT;

function criaMundo(br,tm,gd){
const G=new THREE.Group(),lod=[],tema=tm===TEMAS.deserto?'deserto':tm===TEMAS.neve?'neve':'selva',des=tema==='deserto',nev=tema==='neve',N_=W*L;cena.add(G);
const dentro=(x,z)=>x>=0&&z>=0&&x<W&&z<L,at=(x,z)=>dentro(x,z)?T[z*W+x]:'#',mata=(x,z)=>at(x,z)==='#';
// lim: distância em que o enfeite some. Tudo vai em pedaços de 'tam' células, para o que está longe não custar nada
// longe: a mesma peça com menos triângulos, usada a partir de 'perto' metros. raro: mato rasteiro que o gráfico leve pode ralear
function inst(g,m,lista,sombra,lim=165,{longe,perto=52,raro,tam=br?32:24}={}){if(!lista.length)return;const ped=new Map();if(raro){const r=rng(lista.length+5);for(let i=lista.length-1;i>0;i--){const j=floor(r()*(i+1));[lista[i],lista[j]]=[lista[j],lista[i]]}}
  for(const l of lista){const k=floor(l[0]/tam/C)+','+floor(l[2]/tam/C);ped.has(k)||ped.set(k,[]);ped.get(k).push(l)}const cr=COR();
  for(const l of ped.values()){const q=new THREE.InstancedMesh(g,m,l.length);l.forEach((l,i)=>{O3.position.set(l[0],l[1],l[2]);O3.rotation.set(l[5]||0,l[4]||0,0);const s=l[3]||1;Array.isArray(s)?O3.scale.set(...s):O3.scale.setScalar(s);O3.updateMatrix();q.setMatrixAt(i,O3.matrix);q.setColorAt(i,cr.set(l[6]==null?0xffffff:l[6]))});q.receiveShadow=true;if(sombra){q.castShadow=true;q.layers.enable(2)}q.computeBoundingSphere();let b=null;
    if(longe){b=new THREE.InstancedMesh(longe,m,l.length);b.instanceMatrix=q.instanceMatrix;b.instanceColor=q.instanceColor;b.receiveShadow=true;b.boundingSphere=q.boundingSphere;b.visible=false;if(sombra&&sombra!==2){b.castShadow=true;b.layers.enable(2)}G.add(b)}
    const e=q.boundingSphere;lod.push({q,b,x:e.center.x,z:e.center.z,r:e.radius,lim,perto,raro,n:l.length});G.add(q)}}

const rn=(()=>{const r=rng(11),o=[];for(let i=0;i<(W+1)*(L+1)*4;i++)o.push(r());return o})();
const topoY=(x,z)=>{const a=x/C,b=z/C,i=floor(a),j=floor(b),y=(m,n)=>m<0||n<0||m>W||n>L?4.2:4.15+rn[(n*(W+1)+m)*4+1]*1.7,p=a-i,q=b-j;return lerp(lerp(y(i,j),y(i+1,j),p),lerp(y(i,j+1),y(i+1,j+1),p),q)};
// ---------- máscara do chão, luz ambiente e mapinha ----------
const PM=br?8:16,rm=rng(7),blob=(g,x,y,s,c,a)=>{g.globalAlpha=a;g.fillStyle=c;g.beginPath();const n=10,f=rm()*6;for(let i=0;i<=n;i++){const t=i/n*2*PI,q=s*(.8+.3*sin(f+i*2.4)*rm());g[i?'lineTo':'moveTo'](x+cos(t)*q,y+sin(t)*q)}g.fill();g.globalAlpha=1};
const viz=(x,z)=>{let n=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(mata(x+a,z+b))n++;return n};
const mascT=tela(W*PM,L*PM,g=>{g.fillStyle='#000';g.fillRect(0,0,W*PM,L*PM);const cel=f=>{for(let z=0;z<L;z++)for(let x=0;x<W;x++)f(x,z,(x+.5)*PM,(z+.5)*PM,T[z*W+x])};
  // trilha: cheia no meio da passagem e falhada nas beiradas, onde o mato entra
  for(const [s,a]of[[.72,.45],[.55,.85]])cel((x,z,X,Y,t)=>{if('.oPt'.includes(t)){const v=viz(x,z);if(v<(br?9:3)||rm()<.3)blob(g,X+(rm()-.5)*PM*.7,Y+(rm()-.5)*PM*.7,PM*s*(v?.8:1),'#f00',nev?a*.42:a)}});
  if(!br)cel((x,z,X,Y,t)=>{if(t==='.'&&rm()<.34)blob(g,X+(rm()-.5)*PM,Y+(rm()-.5)*PM,PM*(.22+rm()*.42),'#000',.95)});
  cel((x,z,X,Y,t)=>{if(',dtmMne'.includes(t))blob(g,X,Y,PM*.86,'#0f0',.55)});cel((x,z,X,Y,t)=>{if(',dtmMne'.includes(t)){g.fillStyle='#0f0';g.fillRect(X-PM*.5,Y-PM*.5,PM,PM)}});
  cel((x,z,X,Y,t)=>{if(t==='~')blob(g,X,Y,PM*.95,'#00f',.7)});cel((x,z,X,Y,t)=>{if(t==='~'){g.fillStyle='#00f';g.fillRect(X-PM*.5,Y-PM*.5,PM,PM)}});cel((x,z,X,Y,t)=>{if(t==='b')blob(g,X,Y,PM*.7,'#000',.9)})});
const mascD=mascT.getContext('2d').getImageData(0,0,W*PM,L*PM).data,verde=(x,z)=>{const i=(clamp(floor(z/C*PM),0,L*PM-1)*W*PM+clamp(floor(x/C*PM),0,W*PM-1))*4;return 1-(mascD[i]+mascD[i+1]+mascD[i+2])/255};
const masc=new THREE.CanvasTexture(mascT);masc.flipY=false;masc.anisotropy=4;
// céu visível em cada ponto do chão: parede em volta fecha o canto, telhado escurece por dentro
const aoT=(()=>{const K=4,w=W*K,h=L*K,A=[0,1,2].map(()=>new Float32Array(w*h));for(let z=0;z<h;z++)for(let x=0;x<w;x++){const c=floor(z/K)*W+floor(x/K),i=z*w+x,q=LJ?LJ[c]:0;A[0][i]=T[c]==='~'?0:clamp(H[c]/3,0,1);A[1][i]=q&1?.5:0;if(q&2)A[1][i]=1;A[2][i]=T[c]==='~'?1:0}
  const passa_=(a,r)=>{const b=new Float32Array(w*h),n=2*r+1;for(const eixo of[0,1]){const u=eixo?h:w,v=eixo?w:h,p=eixo?w:1,q=eixo?1:w;for(let j=0;j<v;j++){let s=0;const e=k=>a[clamp(k,0,u-1)*p+j*q];for(let k=-r;k<=r;k++)s+=e(k);for(let k=0;k<u;k++){b[k*p+j*q]=s/n;s+=e(k+r+1)-e(k-r)}}a.set(b)}};
  const perto=A[0].slice();passa_(perto,1);passa_(perto,1);passa_(A[0],4);passa_(A[0],3);passa_(A[1],1);passa_(A[2],2);
  const d=new Uint8Array(w*h*4);for(let i=0;i<w*h;i++){d[i*4]=255*clamp(1.04-A[0][i]*.62-perto[i]*.38,.22,1);d[i*4+1]=A[1][i]*255;d[i*4+2]=A[2][i]*255;d[i*4+3]=255}
  const t=new THREE.DataTexture(d,w,h);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
const cinza=(a,b,t)=>'#'+COR(a).lerp(COR(b),t).getHexString();
const mapa=tela(W*8,L*8,(g,w,h)=>{const r=rng(3);for(let i=0;i<N_;i++){const x=i%W*8,y=floor(i/W)*8,t=T[i],c=t==='~'?tm.leito[1]:',dtmMne'.includes(t)?tm.piso[i%4]:t==='b'?tm.moita:null;for(let a=0;a<2;a++)for(let b=0;b<2;b++){const v=verde(((i%W)+(a+.5)/2)*C,(floor(i/W)+(b+.5)/2)*C);g.fillStyle=c||cinza(tm.terra[1],tm.manchas[floor(r()*5)],clamp(v,0,1));g.fillRect(x+a*4,y+b*4,4,4)}}
  for(let i=0;i<N_;i++)if(H[i]>1){g.fillStyle=T[i]==='#'?tm.mapa:'#40524a';g.fillRect(i%W*8,floor(i/W)*8,8,8)}if(br)return;g.fillStyle='#c8371d';g.font='34px "Protest Strike",Impact';g.textAlign='center';for(const b of BOMBS)g.fillText(b.n,b.x*4,b.z*4+12)});

// ---------- terreno ----------
{
  // quina da mata: para onde a pedra recua, e a altura do topo
  const quina=(x,z)=>{let a=0,b=0;for(const i of[-1,0])for(const j of[-1,0])if(mata(x+i,z+j)){a+=i+.5;b+=j+.5}const k=(z*(W+1)+x)*4;return{x:x*C,z:z*C,a,b,y:4.15+rn[k+1]*1.7,tx:x*C+a*.42+(rn[k]-.5)*.3,tz:z*C+b*.42+(rn[k+2]-.5)*.3}};
  const A=[],R=[],B={p:[],n:[],k:[],c:[]};
  const qA=(a,b,c,d)=>{for(const q of[a,b,c,a,c,d])A.push(...q)},qR=(a,b,c,d)=>{for(const q of[a,b,c,a,c,d])R.push(...q)};
  const qB=(p,cam,cor)=>{const u=V(...p[1]).sub(V(...p[0])),w=V(...p[3]).sub(V(...p[0])),n=u.cross(w).normalize();for(const i of[0,1,2,0,2,3]){B.p.push(...p[i]);B.n.push(n.x,n.y,n.z);B.k.push(...cor);B.c.push(cam)}};
  const NT=br?3:4,NH=br?4:6;
  for(let z=0;z<L;z++)for(let x=0;x<W;x++){
    const t=T[z*W+x],X=x*C,Z=z*C;
    if(t==='#'){const q=[[x,z],[x,z+1],[x+1,z+1],[x+1,z]].map(e=>quina(...e)).map(o=>[o.tx,o.y,o.tz]);qR(...q)}
    else{const y=t==='~'?-.4:t==='d'?.4:0;qA([X,y,Z],[X,y,Z+C],[X+C,y,Z+C],[X+C,y,Z])}
    for(const [dx,dz,ax,az,bx,bz] of[[0,1,0,1,1,1],[0,-1,1,0,0,0],[1,0,1,1,1,0],[-1,0,0,0,0,1]]){
      const nx=x+dx,nz=z+dz;if(!dentro(nx,nz))continue;
      if(t==='#'&&!mata(nx,nz)){
        // face de pedra em malha fina: recua conforme sobe e o ruído abre lascas e degraus, sempre para dentro da parede
        const y0=-.4,qa=quina(x+ax,z+az),qb=quina(x+bx,z+bz),pt=(i,j)=>{const u=i/NT,h=j/NH,cx=lerp(qa.x,qb.x,u),cz=lerp(qa.z,qb.z,u),m=1-abs(2*u-1),ty=lerp(qa.y,qb.y,u),y=y0-.12+(ty-y0+.12)*h;
          let ia=lerp(qa.a,qb.a,u)*(1-m)-dx*m*.8,ib=lerp(qa.b,qb.b,u)*(1-m)-dz*m*.8;const n1=rd3(cx*.55,y*.7,cz*.55),n2=rd3(cx*1.7+9,y*2.1,cz*1.7),f=(h*h*.4+(n1*.55+n2*.22)*(.35+h*.65))*(1-h**6)*min(1,h*4);
          const bx_=cx+ia*f,bz_=cz+ib*f,k=h**6;return[lerp(bx_,lerp(qa.tx,qb.tx,u),k),y,lerp(bz_,lerp(qa.tz,qb.tz,u),k)]};
        for(let i=0;i<NT;i++)for(let j=0;j<NH;j++)qR(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1));
      }else if('.g,bd'.includes(t)&&(T[nz*W+nx]==='~'||(t==='d'&&T[nz*W+nx]!=='d'))){
        const y=t==='d'?.4:0,b=t==='d'?0:-.42,P=[(x+ax)*C,(z+az)*C],Q=[(x+bx)*C,(z+bz)*C],f=t==='d'?.05:0;
        qB([[P[0],b,P[1]],[Q[0],b,Q[1]],[Q[0],y,Q[1]],[P[0],y,P[1]]],t==='d'||t===','?LY.bloco:LY.terra,[.8,.78,.72]);
        if(f)qB([[P[0]+dx*f,y-.12,P[1]+dz*f],[Q[0]+dx*f,y-.12,Q[1]+dz*f],[Q[0]+dx*f,y+.012,Q[1]+dz*f],[P[0]+dx*f,y+.012,P[1]+dz*f]],LY.bloco,[1,1,1]),qB([[P[0]+dx*f,y+.012,P[1]+dz*f],[Q[0]+dx*f,y+.012,Q[1]+dz*f],[Q[0]-dx*.28,y+.012,Q[1]-dz*.28],[P[0]-dx*.28,y+.012,P[1]-dz*.28]],LY.bloco,[1,1,1]);
      }
    }
  }
  const poe=(g,m,s)=>{const q=new THREE.Mesh(g,m);q.receiveShadow=true;if(s){q.castShadow=true;q.layers.enable(2)}G.add(q);return q};
  const ga=new THREE.BufferGeometry();ga.setAttribute('position',new THREE.Float32BufferAttribute(A,3));ga.computeVertexNormals();poe(ga,matChao);
  const g0=new THREE.BufferGeometry();g0.setAttribute('position',new THREE.Float32BufferAttribute(R,3));const gr=solda(g0),n=gr.attributes.position.count;gr.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3).fill(1),3));gr.setAttribute('cam',new THREE.BufferAttribute(new Float32Array(n).fill(LY.rocha),1));poe(gr,matC,1);
  if(B.p.length){const gb=new THREE.BufferGeometry();for(const [k,a,q]of[['position',B.p,3],['normal',B.n,3],['color',B.k,3],['cam',B.c,1]])gb.setAttribute(k,new THREE.Float32BufferAttribute(a,q));poe(gb,matC)}
  // mata além do mapa, na altura do topo da pedra
  {const e=70,x1=W*C,z1=L*C,y=4.2,P=[];for(const [a,b,c,d]of[[-e,-e,x1+e,0],[-e,z1,x1+e,z1+e],[-e,0,0,z1],[x1,0,x1+e,z1]])for(const q of[[a,b],[a,d],[c,d],[a,b],[c,d],[c,b]])P.push(q[0],y,q[1]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();const n=P.length/3;g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3).fill(1),3));g.setAttribute('cam',new THREE.BufferAttribute(new Float32Array(n).fill(LY.rocha),1));poe(g,matC)}
  if(T.includes('~')){const m=new THREE.Mesh(new THREE.PlaneGeometry(W*C,L*C),matAgua);m.rotation.x=-PI/2;m.position.set(W,-.14,L);m.renderOrder=1;G.add(m)}
}

const torres=[];
{
  const r=rng(99),j=()=>r()-.5,tons=nev?[0xffffff,0xe6f0f4,0xd4e2e6]:des?[0xffffff,0xf4e4b8,0xe6d8a8]:[0xffffff,0xe9f5b8,0xc4e6b4,0xfff0a8,0xb4d8a4,0xf6ffd0],capim=nev?[0xa9b6a0,0xc6ccba,0x8fa08c]:des?[0xc8b264,0xb49a4e,0xd8c884]:[0x6f9a34,0x7fab3c,0x5f8c30,0x90b346,0x68963a];
  const a1=[],a2=[],mt=[],tufo=[],flor=[],ped=[],arb=[],rch=[];
  for(let z=-3;z<L+3;z++)for(let x=-3;x<W+3;x++){
    const f=!dentro(x,z),t=f?'#':T[z*W+x],X=(x+.5)*C,Z=(z+.5)*C;
    if(t==='#'){let per=0;for(let a=-1;a<2&&!per;a++)for(let b=-1;b<2;b++)if(!mata(x+a,z+b))per=1;
      const e=r()*(br?1.7:1);if(e<(per||f?.42:.28))a1.push([X+j()*.8,topoY(X,Z)-.15,Z+j()*.8,.62+r()*.5,r()*7,0,pick(tons)]);else if(e<.52)a2.push([X,topoY(X,Z)-.15,Z,.75+r()*.45,r()*7,0,pick(tons)]);
      if(per&&r()<(des?.12:.55))arb.push([X+j()*1.1,topoY(X,Z)-.1,Z+j()*1.1,.55+r()*.6,r()*7,0,pick(tons)]);if(per&&r()<.12)rch.push([X+j()*.7,topoY(X,Z)-.05,Z+j(),.7+r()*.8,r()*7]);if(per&&!des)for(let i=0;i<5;i++){const u=X+j()*1.1,v=Z+j()*1.1;tufo.push([u,topoY(u,v)-.06,v,1+r()*.8,r()*7,0,pick(capim)])}}
    else if(t==='b'){for(let i=0;i<13;i++)mt.push([X+j()*2,0,Z+j()*2,[.9+r()*.5,1.2+r()*.5,.9+r()*.5],r()*7,j()*.2,pick(capim)])}
    else if(t==='.'||t==='g'){const n=t==='g'?8:nev?5:des?5:26;for(let i=0;i<n;i++){const px=X+j()*2,pz=Z+j()*2,v=verde(px,pz);if(r()<v*v*(des||nev?.45:1.1))tufo.push([px,0,pz,(t==='g'?1.05:.62)+r()*.6,r()*7,0,pick(capim)])}
      if(r()<.26){const px=X+j()*1.8,pz=Z+j()*1.8;if(verde(px,pz)>.5)flor.push([px,0,pz,.55+r()*.4,r()*7,0,pick([0xffffff,0xffd34d,0xff8ab0,0xb79cff])])}
      if(r()<.28)ped.push([X+j()*1.9,.02,Z+j()*1.9,.25+r()*r()*.9,r()*7]);
      // pedra maior só encostada na mata, onde não atrapalha andar
      for(const [dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]])if(mata(x+dx,z+dz)&&r()<.2)rch.push([X+dx*1.05+dz*j()*1.4,-.05,Z+dz*1.05+dx*j()*1.4,.3+r()*.4,r()*7])}
    else if(t===','&&!(LJ&&LJ[z*W+x])&&r()<.5&&!des)for(let i=0;i<3;i++)tufo.push([X+j()*2,0,Z+j()*2,.3+r()*.3,r()*7,0,pick(capim)])
  }
  const lp={longe:PLANTA.copaL,perto:br?24:gd?26:30};
  if(des){inst(PLANTA.pedraG,matC,a1.filter((_,i)=>i%3===0).map(l=>[l[0],l[1]+.4,l[2],l[3],l[4]]),1);inst(PLANTA.cacto,matC,a1.filter((_,i)=>i%3===1),1);const p=a2.filter((_,i)=>i%3===0);inst(PLANTA.palma,matFolha,p,1,165,{longe:PLANTA.palmaL,perto:34});inst(PLANTA.troncoP,matC,p.map(l=>[...l.slice(0,6),0xffffff]),1)}
  else if(nev){const p=[...a1,...a2];inst(PLANTA.pinho,matFolha,p,1,165,{longe:PLANTA.pinhoL,perto:30});inst(PLANTA.troncoN,matC,p.map(l=>[...l.slice(0,6),0xffffff]),0,60)}
  else{inst(PLANTA.copa,matFolha,a1,1,165,lp);inst(PLANTA.tronco,matC,a1.map(l=>[...l.slice(0,6),0xffffff]),1,110);inst(PLANTA.palma,matFolha,a2,1,165,{longe:PLANTA.palmaL,perto:34});inst(PLANTA.troncoP,matC,a2.map(l=>[...l.slice(0,6),0xffffff]),1,110)}
  if(!nev)inst(PLANTA.arbusto,matFolha,des?arb.map(l=>[...l.slice(0,6),0xc8b070]):arb,0,br?70:110);inst(PLANTA.rocha,matC,rch,1,90);inst(PLANTA.pedraP,matC,ped,0,38,{raro:1});
  inst(PLANTA.alto,matGrama,mt,2,br||gd?85:110,{longe:PLANTA.altoL,perto:22,tam:8});
  inst(PLANTA.tufo,matGrama,tufo,0,48,{longe:PLANTA.tufoL,perto:12,raro:1,tam:6});
  const pet=[['l','#5a8a34',0,.14,0,.03,.28,.03],['h','#ffd23f',0,.3,0,.07]];for(let i=0;i<6;i++)pet.push(['h','#ffffff',cos(i*1.047)*.075,.29,sin(i*1.047)*.075,.09,.025,.05,0,-i*1.047]);if(!nev)inst(monta(pet),matV,des?flor.filter((_,i)=>i%3===0):flor,0,40,{raro:1});
  // ---------- construções ----------
  const P={bloco:[],caixa:[],coluna:[],muro:[],cima:[],cimaX:[],janela:[],piso:[],telha:[],cume:[],beirZ:[],beirX:[],porta:[],lampiao:[],degrau:[],base:[],hera:[]},gi=()=>floor(r()*4)*PI/2,lj=i=>LJ?LJ[i]:0;
  const D4=[[0,1,0],[1,0,PI/2],[0,-1,PI],[-1,0,-PI/2]],par=(x,z)=>'mMn'.includes(at(x,z)),pt=(x,z)=>{const t=at(x,z);return t===','&&lj(z*W+x)&&((par(x-1,z)&&par(x+1,z)&&!(par(x,z-1)&&par(x,z+1)))||(par(x,z-1)&&par(x,z+1)))};
  // altura do telhado em cima de cada parede ou porta de casa (0 = muro solto)
  const casa=(x,z)=>{if(!LJ||!dentro(x,z)||!(par(x,z)||pt(x,z)))return 0;let h=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(dentro(x+a,z+b)){const q=lj((z+b)*W+x+a);h=max(h,q&2?6:q&1?3:0)}const t=at(x,z);return t==='m'?min(h,3):h};
  for(let i=0;i<N_;i++){const x=i%W,z=floor(i/W),X=(x+.5)*C,Z=(z+.5)*C,t=T[i];
    if(t==='o')((i*7)%3?P.bloco:P.caixa).push([X,0,Z,1,gi()]);if(t==='P')P.coluna.push([X,0,Z,1,gi()]);if(t==='t')torres.push({x:X,z:Z,i,bomb:X<W?0:1,hp:380,max:380,y:4.9,t:0});
    if('mMn'.includes(t))P.muro.push([X,0,Z,1,0]);if(t==='M')((x+z)%3?P.cima:P.cimaX).push([X,3,Z]);if(t==='n')P.janela.push([X,3,Z]);
    if(LJ){const tem2=[1,-1,W,-W,0].some(d=>LJ[i+d]&2);if(LJ[i]&1)(tem2?P.piso:P.telha).push([X,3,Z]);if(LJ[i]&2)P.telha.push([X,6,Z]);for(let k=1;k<3;k++)if(LJ[i]&k&&!pt(x,z)&&t===','&&(x*3+z*2)%7===0)P.lampiao.push([X,k*3,Z]);if(RP[i]){P.degrau.push([X,RB[i],Z,1,[0,-PI/2,PI/2,PI,0][RP[i]]]);if(RB[i])P.base.push([X,0,Z])}
      const h=casa(x,z);if(h){if(par(x,z))P.cume.push([X,h,Z]);for(const [a,b,g]of D4)if(!casa(x+a,z+b)&&!(dentro(x+a,z+b)&&lj((z+b)*W+x+a)))(a?P.beirX:P.beirZ).push([X+a,h,Z+b,1,g])}
      if(pt(x,z)){const g=par(x-1,z)&&par(x+1,z)?(lj((z+1)*W+x)?PI:0):(lj(z*W+x+1)?-PI/2:PI/2);P.porta.push([X,0,Z,1,g])}}
    // hera pendurada nas paredes de fora
    if('mMP'.includes(t)&&!des&&!nev)for(const [a,b,g]of D4){const q=at(x+a,z+b);if(H[(z+b)*W+x+a]<1.2&&!lj((z+b)*W+x+a)&&r()<(t==='P'?.16:.24)){const h=t==='P'?3.5:2.9;P.hera.push([X+a*(t==='P'?.86:1.075),h-1.05*(.75+r()*.0),Z+b*(t==='P'?.86:1.075),[t==='P'?.7:.95,.65+r()*.45,1],g,0,pick(tons)])}}
  }
  for(const k of['bloco','caixa','coluna','muro','cima','cimaX','janela','piso','telha','cume','beirZ','beirX','porta','lampiao','degrau','base'])inst(PECA[k],matC,P[k],k!=='cume');inst(PLANTA.hera,matFolha,P.hera,0,60);
  for(const t of torres){t.m=new THREE.Mesh(PECA.torre,matC);t.m.position.set(t.x,0,t.z);t.m.castShadow=t.m.receiveShadow=true;t.m.layers.enable(2);t.g=[PECA.torre,PECA.caida];t.o=new THREE.Mesh(F.h,bas(0xffffff));t.o.position.set(t.x,4.9,t.z);t.o.scale.setScalar(.9);G.add(t.m,t.o)}
}
return{G,lod,torres,mapa,masc,aoT};
}
let POSTO,ENTRA,REUNE,MEIO; // por onde os bots passam em cada mapa, trocados por vaiMundo()
// lugares para segurar em cada bomb
const postos=()=>BOMBS.map(b=>{const o=[];for(let i=0;i<W*L;i++){const x=(i%W+.5)*C,z=(floor(i/W)+.5)*C;if(passa(i)&&T[i]!=='~'&&hypot(x-b.x,z-b.z)<11&&hypot(x-b.x,z-b.z)>3&&!solido(x,z,0,.45)&&livre(x,1.5,z,b.x,1,b.z))o.push({x,z})}return o});
const FIXAS=new Set([...Object.values(PECA),...Object.values(PLANTA),...Object.values(F)]); // geometrias que servem a todos os mapas
function desmonta(m){cena.remove(m.G);m.G.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry&&!FIXAS.has(o.geometry))o.geometry.dispose()});m.masc.dispose();m.aoT.dispose();m.G=m.lod=m.torres=m.mapa=m.masc=m.aoT=null}
function vaiMundo(k){
  if(mundoK===k)return;if(!MUNDOS[k])MUNDOS[k]=k==='br'?mapaIlha():Object.values(MAPAS).find(q=>q.w===k).faz();const m=MUNDOS[k],tm=TEMAS[m.tema||'selva'];({W,L,T,H}=m);LJ=m.LJ||null;RP=m.RP||null;RB=m.RB||null;if(m.bombs){BOMBS.splice(0,2,...m.bombs);ENTRA=m.entra;REUNE=m.reune;MEIO=m.meio;POSTO=m.posto||(m.posto=postos())}
  // só o mapa do menu e o atual ficam montados, para não pesar na memória do celular
  for(const q in MUNDOS)if(q!==k&&q!=='classico'&&MUNDOS[q]&&MUNDOS[q].G)desmonta(MUNDOS[q]);if(!m.G)Object.assign(m,criaMundo(k==='br',tm,m.grande));
  poeLuz(m.tema||'selva');UC.masc.value=m.masc;UC.aoT.value=m.aoT;UC.aoE.value.set(1/(W*C),1/(L*C));for(let i=0;i<2;i++){const b=BOMBS[i];k==='br'?UC.bz.value[i].set(-9,-9,-8,-8):UC.bz.value[i].set(b.x0,b.z0,b.x1,b.z1)}
  for(const q in MUNDOS)if(MUNDOS[q]&&MUNDOS[q].G)MUNDOS[q].G.visible=q===k;mundoK=k;mapaBase=m.mapa;TORRES.length=0;TORRES.push(...m.torres);
  BASE=m.base||{x:37,n:6,s:72};GRANDE=!!m.grande;NINHOS=m.ninho||[];if(S0.cr){S0.cr[0].position.set(BASE.x,4.4,BASE.n-2.6);S0.cr[1].position.set(BASE.x,4.4,BASE.s+3.5)}
  {const q=GRANDE?82:52,k=sol.shadow.camera;if(k.right!==q){k.left=k.bottom=-q;k.right=k.top=q;k.updateProjectionMatrix()}}
  poeSol(W,L);
}
vaiMundo('classico');

// ---------- cristais das bases ----------
const CRIST=[];for(const [x,z]of[[37,3.4],[37,75.5]]){const m=new THREE.Mesh(F.h,new THREE.MeshLambertMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:.5,flatShading:true}));m.scale.set(2,3.4,2);m.position.set(x,4.4,z);cena.add(m);CRIST.push(m)}S0.cr=CRIST;
