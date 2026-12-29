// ===================== acessórios =====================
// y,z = centro da cabeça; r = raio
const AC_={
  escuros:(y,z,r)=>[['b','#14181c',r*.48,y+.05,z-r*.96,r*.84,.09,.05],['b','#14181c',-r*.48,y+.05,z-r*.96,r*.84,.09,.05],['b','#14181c',0,y+.075,z-r*.96,r*.5,.025,.04],['b','#14181c',r*.98,y+.06,z-r*.4,.025,.03,r*1.2],['b','#14181c',-r*.98,y+.06,z-r*.4,.025,.03,r*1.2],['b','#7fd8ff',r*.6,y+.07,z-r*.96-.027,.05,.02,.01,0,0,.6]],
  grau:(y,z,r)=>[...[1,-1].map(s=>['t','#22262a',s*r*.48,y+.04,z-r*1.02,r*.85,r*.85,.25]),['b','#22262a',0,y+.05,z-r*1.04,r*.3,.02,.02],['b','#22262a',r*.98,y+.05,z-r*.4,.02,.025,r*1.2],['b','#22262a',-r*.98,y+.05,z-r*.4,.02,.025,r*1.2]],
  bigode:(y,z,r,c)=>[1,-1].map(s=>['s',c,s*r*.38,y-r*.38,z-r*1.0,r*.8,r*.3,r*.3,0,0,s*-.35]),
  coroa:(y,z,r)=>{const o=[['t','#ffd23f',0,y+r*.86,z,r*1.75,r*1.75,.9,PI/2]];for(let i=0;i<7;i++){const a=i/7*2*PI;o.push(['k','#ffd23f',cos(a)*r*.86,y+r*1.15,z+sin(a)*r*.86,.07,.17,.07],['h',i%2?'#ff3f6a':'#35c9ff',cos(a)*r*.98,y+r*.88,z+sin(a)*r*.98,.045])}return o},
  cartola:(y,z,r,c)=>[['c',c,0,y+r*.86,z,r*3,.035,r*3],['c',c,0,y+r*1.75,z,r*1.8,r*1.75,r*1.8],['c','#e0263a',0,y+r*1.1,z,r*1.84,.07,r*1.84]],
  bone:(y,z,r,c)=>[['s',c,0,y+r*.42,z+.01,r*2.2,r*1.5,r*2.2],['b',c,0,y+r*.48,z-r*1.35,r*1.5,.035,r*1.1,.12],['s','#ffffff',0,y+r*1.14,z,.05]],
  palha:(y,z,r)=>[['c','#e8c25a',0,y+r*.72,z,r*4,.035,r*4,.05],['f','#f2d274',0,y+r*1.15,z,r*1.9,r*.9,r*1.9],['c','#c8371d',0,y+r*.86,z,r*1.94,.06,r*1.94]],
  moicano:(y,z,r,c)=>[-1.1,-.7,-.3,.1,.5,.9,1.3].map(a=>['k',c,0,y+cos(a)*r*1.15,z+sin(a)*r*1.05,.09,r*1.5,r*.7,a]),
  black:(y,z,r,c)=>[['i',c,0,y+r*.75,z+r*.35,r*3.1,r*2.6,r*2.7],['i',c,r*.95,y+r*.2,z+r*.35,r*1.3],['i',c,-r*.95,y+r*.2,z+r*.35,r*1.3]],
  longo:(y,z,r,c)=>[['s',c,0,y+r*.5,z+r*.25,r*2.3,r*1.7,r*2.1],['s',c,0,y-r*1.1,z+r*1.0,r*2.1,r*3.6,r*.9],['s',c,r*.98,y-r*.5,z+r*.2,r*.55,r*2.4,r*.8],['s',c,-r*.98,y-r*.5,z+r*.2,r*.55,r*2.4,r*.8]],
  fone:(y,z,r,c)=>[['t','#22262a',0,y+r*.1,z,r*2.35,r*2.35,.5],['c',c,r*1.1,y,z,r*.95,.09,r*.95,0,0,PI/2],['c',c,-r*1.1,y,z,r*.95,.09,r*.95,0,0,PI/2],['b','#22262a',r*.9,y-r*.5,z-r*.75,.02,.02,r*1.1,-.2],['s','#ff3f3f',r*.7,y-r*.6,z-r*1.15,.05]],
  chifre:(y,z,r)=>[1,-1].map(s=>['k','#e9dcb8',s*r*.85,y+r*1.0,z,.11,.34,.11,0,0,-s*.45]),
  capa:(y,z,r,c)=>[['b',c,0,.95,.3,.62,.82,.035,-.16],['b',c,0,1.33,.2,.5,.08,.16]],
  asas:(y,z,r,c)=>[1,-1].flatMap(s=>[0,1,2].map(i=>['k',c,s*(.36+i*.05),1.3-i*.17,.3,.2,.75-i*.13,.05,0,0,-s*(1.05+i*.35)])),
  jato:()=>[1,-1].flatMap(s=>[['c','#c9d2d4',s*.13,1.08,.29,.18,.46,.18],['k','#e0452f',s*.13,1.39,.29,.18,.18,.18],['k','#ffb52e',s*.13,.72,.29,.14,.3,.14,PI]])
};
// ===================== modelos com esqueleto =====================
// cabeça de cada modelo: [altura do centro, z, raio], para chapéus e óculos
const CABECA={brutus:[1.62,-.08,.22],lyra:[1.69,-.07,.155],orin:[1.66,-.04,.2],nihil:[1.72,-.07,.15],kenzo:[1.73,-.1,.2],vesper:[1.69,-.04,.135],mike:[1.88,-.06,.2],george:[1.98,-.02,.17],supremo:[1.93,0,.12]};
// quanto os olhos ficam abaixo do centro da cabeça, para os óculos
const DESCE={lyra:.055,vesper:.065,kenzo:.03,orin:.03};
// mãos que vieram abertas: ângulo, em radianos, que os dedos dobram para a palma
const DEDOS={vesper:2.1,nihil:1.2,lyra:1};
function fechaMao(D,k,p,n,si,sw){
  for(const l of 'LR'){const i=D.o.indexOf('Fist'+l),e=D.o.indexOf('LowerArm'+l),at=q=>V(D.r[q][0],D.r[q][1],D.r[q][2]),o=at(i),d=o.clone().sub(at(e)).normalize(),t=V(0,0,-1).addScaledVector(d,d.z).normalize(),h=l==='R'?t.clone().cross(d):d.clone().cross(t),v=V(),vs=[];
    let L=0;for(let j=0;j<D.nv;j++)if(si[j*4]===i&&sw[j*4]>200){v.set(p[j*3],p[j*3+1],p[j*3+2]).divideScalar(8192).sub(o);const a=v.dot(d);vs.push([j,a,v.dot(h),v.dot(t)]);L=max(L,a)}
    const c=L*.5,r=(L-c)/DEDOS[k];for(const [j,a,b,w]of vs){if(a<=c)continue;const f=(a-c)/r,x=c+(r-b)*sin(f),y=r-(r-b)*cos(f),z=w*(1-.3*(a-c)/(L-c));v.copy(o).addScaledVector(d,x).addScaledVector(h,y).addScaledVector(t,z);for(let q=0;q<3;q++)p[j*3+q]=v.getComponent(q)*8192;
      v.set(n[j*3],n[j*3+1],n[j*3+2]);v.applyAxisAngle(d.clone().cross(h),f);for(let q=0;q<3;q++)n[j*3+q]=clamp(v.getComponent(q),-127,127)}}}
const MOD={},V1=V(1,1,1);
function modelo(k){
  if(MOD[k])return MOD[k];const D=DADOS[k],b=atob(D.d),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  const nb=D.p.length;let o=0;const le=(T,n)=>{const a=new T(u.buffer,o,n);o+=n*T.BYTES_PER_ELEMENT;return a};
  const p=le(Int16Array,D.nv*3),uv=le(Uint16Array,D.nv*2),ix=le(Uint16Array,D.ni),clips={};for(const c in D.c)clips[c]={d:D.c[c][0],n:D.c[c][1],a:le(Int16Array,D.c[c][1]*nb*7)};
  const n=le(Int8Array,D.nv*3),si=le(Uint8Array,D.nv*4),sw=le(Uint8Array,D.nv*4),g=new THREE.BufferGeometry(),A=(q,a,s,nz)=>g.setAttribute(q,new THREE.BufferAttribute(a,s,nz));
  if(DEDOS[k])fechaMao(D,k,p,n,si,sw);
  A('position',Float32Array.from(p,x=>x/8192),3);A('normal',Float32Array.from(n,x=>x/127),3);A('uv',Float32Array.from(uv,x=>x/65535),2);A('skinIndex',si,4);A('skinWeight',sw,4,true);g.setIndex(new THREE.BufferAttribute(ix,1));
  // normais suavizadas só para o contorno, para ele não abrir nas quinas
  const gc=new THREE.BufferGeometry(),ns=new Float32Array(D.nv*3),so={};for(const a of['position','skinIndex','skinWeight'])gc.setAttribute(a,g.attributes[a]);gc.setIndex(g.index);
  for(let i=0;i<D.nv;i++){const q=(p[i*3]>>4)+'_'+(p[i*3+1]>>4)+'_'+(p[i*3+2]>>4),a=so[q]||(so[q]=[0,0,0,[]]);for(let j=0;j<3;j++)a[j]+=n[i*3+j];a[3].push(i)}
  for(const q in so){const a=so[q],l=hypot(a[0],a[1],a[2])||1;for(const i of a[3])for(let j=0;j<3;j++)ns[i*3+j]=a[j]/l}gc.setAttribute('normal',new THREE.BufferAttribute(ns,3));
  const rest=D.r.map(r=>new THREE.Matrix4().compose(V(r[0],r[1],r[2]),new THREE.Quaternion(r[3],r[4],r[5],r[6]),V1)),id=Object.fromEntries(D.o.map((x,i)=>[x,i]));
  const M=MOD[k]={k,g,gc,nb,pai:D.p,o:D.o,id,rest,inv:rest.map(m=>m.clone().invert()),clips,mira:null,
    sup:D.o.map(x=>/Abdomen|Torso|Chest|Neck|Head/.test(x)?1:0),bra:D.o.map(x=>/Shoulder|UpperArm|LowerArm|Fist/.test(x)?x.endsWith('L')?1:2:0),peito:D.p[id.ShoulderR]};
  // rotação do pai do tronco no repouso, para inclinar a mira no eixo certo
  const pt=id.Abdomen!=null?id.Abdomen:id.Torso;M.tronco=pt;M.tq=D.p[pt]<0?new THREE.Quaternion():new THREE.Quaternion().setFromRotationMatrix(rest[D.p[pt]]);M.tqi=M.tq.clone().invert();
  // ponta das mãos, no espaço do osso
  M.mao={};for(const l of 'LR'){const i=id['Fist'+l]!=null?id['Fist'+l]:id['LowerArm'+l],v=V(),z=[];for(let j=0;j<D.nv;j++)if(si[j*4]===i&&sw[j*4]>200)z.push(V(p[j*3]/8192,p[j*3+1]/8192,p[j*3+2]/8192).applyMatrix4(M.inv[i]));z.sort((a,b)=>b.lengthSq()-a.lengthSq());const m=z.slice(0,Math.ceil(z.length*(id['Fist'+l]!=null?.8:.35)));for(const q of m)v.add(q);M.mao[l]=[i,v.divideScalar(m.length||1)]}
  preparaMira(M);return M;
}
// ---------- skins: recolorem a textura em matiz, saturação e luz ----------
const IMG={},TXS={},PELE={},RELEVO={};
const abreImg=t=>{const i=new Image();i.src='data:image/webp;base64,'+t;return i.decode().then(()=>i)};
const carregaImgs=()=>Promise.all([...Object.keys(DADOS).filter(k=>PESADO&&DADOS[k].rm).flatMap(k=>['nm','rm'].map(x=>abreImg(DADOS[k][x]).then(i=>{(RELEVO[k]||(RELEVO[k]={}))[x]=i}))),...Object.keys(DADOS).filter(k=>DADOS[k].pl).map(k=>abreImg(DADOS[k].pl).then(i=>{PELE[k]=i})),...Object.keys(DADOS).map(k=>abreImg(DADOS[k].t).then(i=>{IMG[k]=i})),...Object.keys(ARMAS3D).map(k=>abreImg(ARMAS3D[k].t).then(i=>montaArma(k,i)))]);
function textura(k,op){
  const ch=k+(op?JSON.stringify(op):'');if(TXS[ch])return TXS[ch];const I=IMG[k],f=!PESADO&&I.width>1024?.5:op&&TOQUE&&I.width>512?.5:1,W=I.width*f,H=I.height*f; // no celular a textura recolorida vai pela metade, para abrir rápido

  return TXS[ch]=tex(tela(W,H,g=>{g.drawImage(I,0,0,W,H);if(!op)return;
    // com op.p a pele fica como está: pela máscara do modelo, quando ele tem, ou pelo tom
    let P=null;if(op.p&&PELE[k]){const c=tela(W,H,q=>q.drawImage(PELE[k],0,0,W,H),1);P=c.getContext('2d').getImageData(0,0,W,H).data}
    const im=g.getImageData(0,0,W,H),d=im.data;
    for(let i=0;i<d.length;i+=4){if(P&&P[i]>127||!(d[i]|d[i+1]|d[i+2]))continue;const r=d[i]/255,v=d[i+1]/255,b=d[i+2]/255,M=max(r,v,b),m=min(r,v,b),D=M-m;let l=(M+m)/2,s=D?D/(1-abs(2*l-1)):0,h=D?(M===r?((v-b)/D+6)%6:M===v?(b-r)/D+2:(r-v)/D+4)/6:0;
      if(op.p&&!P&&h>.02&&h<.13&&s>.22&&l>.5)continue;if(op.H!=null)h=op.H;h=(h+(op.h||0)+1)%1;s=clamp(s*(op.s==null?1:op.s)+(op.s0||0),0,op.smax||1);l=clamp(l*(op.l||1)+(op.l0||0),0,1);
      const c=(1-abs(2*l-1))*s,x=c*(1-abs(h*6%2-1)),q=l-c/2,t=floor(h*6)%6,R=t===0||t===5?c:t===1||t===4?x:0,Gr=t===1||t===2?c:t===0||t===3?x:0,B=t===3||t===4?c:t===2||t===5?x:0;d[i]=(R+q)*255;d[i+1]=(Gr+q)*255;d[i+2]=(B+q)*255}
    g.putImageData(im,0,0)},!!op));
}
const MATS={};
// ---------- metal realista: só para modelos com relevo e rugosidade próprios (nm e rm) ----------
// céu e chão simples, para o metal ter o que refletir
let REFLEXO=null;
function reflexo(){
  if(REFLEXO)return REFLEXO;const s=new THREE.Scene(),b=(c,f,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(F.b,new THREE.MeshBasicMaterial({color:COR(c).multiplyScalar(f),side:THREE.DoubleSide}));m.position.set(x,y,z);m.scale.set(sx,sy,sz);s.add(m)};
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying float h;void main(){vec3 c=h>0.?mix(vec3(.75,.85,.92),vec3(.2,.38,.62),pow(h,.6)):mix(vec3(.32,.33,.26),vec3(.1,.11,.08),pow(-h,.5));gl_FragColor=vec4(c,1.);}'})));
  b(0xfff0d0,9,-6,12,3,5,.2,5);b(0xe8f4ff,3,11,5,-5,.2,6,4);const p=new THREE.PMREMGenerator(rd);REFLEXO=p.fromScene(s,.03).texture;p.dispose();s.traverse(o=>{if(o.isMesh){o.material.dispose();if(o.geometry!==F.b)o.geometry.dispose()}});return REFLEXO}
function texRelevo(k,x){const ch=k+':'+x;if(TXS[ch])return TXS[ch];const I=RELEVO[k][x],t=tex(tela(I.width,I.height,g=>g.drawImage(I,0,0)));t.colorSpace=THREE.NoColorSpace;return TXS[ch]=t}
// só as luzes do modelo brilham: na máscara elas valem 255
function texLuz(k,map){const P=PELE[k],W=P.width,H=P.height; // 180 é pele que a skin não muda, 255 é luz
  return tex(tela(W,H,g=>{g.drawImage(P,0,0);const m=g.getImageData(0,0,W,H).data;g.drawImage(map.image,0,0,W,H);const im=g.getImageData(0,0,W,H),d=im.data;for(let i=0;i<d.length;i+=4){const q=clamp((m[i]-200)/50,0,1);d[i]*=q;d[i+1]*=q;d[i+2]*=q}g.putImageData(im,0,0)}))}
const COM_LUZ={brutus:1,nihil:1}; // humanoides com olhos ou joias acesos na máscara
function matMetal(k,op,map,cb){const rm=texRelevo(k,'rm');const h=!CAMPEOES[k].robo,aceso=!h||!!(op&&op.e)||COM_LUZ[k],m=new THREE.MeshStandardMaterial({map,normalMap:texRelevo(k,'nm'),roughnessMap:rm,metalnessMap:rm,aoMap:rm,roughness:1,metalness:1,aoMapIntensity:.8,envMap:reflexo(),envMapIntensity:1.05,emissive:aceso?0xffffff:0,emissiveMap:!aceso?null:h&&op&&op.e?map:texLuz(k,map),emissiveIntensity:h&&op&&op.e?op.e:op&&op.e?2.6:1.8,...cb});
  // luz de recorte: um brilho do céu na beirada, mais forte em cima, que destaca o campeão do fundo
  if(h){m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','float bei=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);vec3 cim=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);outgoingLight+=vec3(.55,.72,.9)*bei*(.35+.65*saturate(dot(normal,cim)*.6+.4))*(.12+diffuseColor.rgb)*1.1;\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'beirada'}return m}
function mats(k,op){const ch=k+(op?JSON.stringify(op):'');if(MATS[ch])return MATS[ch];if(op&&!CAMPEOES[k].robo)op={...op,l:op.l==null?1:1+(op.l-1)*.5,s0:(op.s0||0)*.55,smax:.74,e:op.e?.42:0};const map=textura(k,op),cb=DADOS[k].al?{alphaTest:.45,side:THREE.DoubleSide}:DADOS[k].ds?{side:THREE.DoubleSide}:{},n=DADOS[k].rm&&PESADO?matMetal(k,op,map,cb):new THREE.MeshLambertMaterial({...cb,map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:op&&op.e||.22});
  return MATS[ch]={n,dor:new THREE.MeshLambertMaterial({...cb,map,emissive:0xff5030,emissiveIntensity:.8}),some:new THREE.MeshLambertMaterial({map,transparent:true,opacity:.28,depthWrite:false})}}
// nv: nível do campeão que libera a skin. n: nome, c: troca de cores, a: acessórios, pele: mão na primeira pessoa
const SKINS={
  brutus:[{n:'Orc de guerra'},{n:'Operador',c:{H:.27,s:.55,l:.85,p:1},a:[['escuros'],['fone','#3d4a2c']],pele:0x3d4a2c},{n:'Rei de Ouro',c:{H:.12,s0:.5,l:1.35,p:1},a:[['coroa'],['capa','#8f1d2c']],pele:0xc99a2e},{n:'Orc Rubro',c:{H:.98,s0:.45,l:.95,p:1},a:[['chifre'],['capa','#1a1416']],pele:0x8a2430},{n:'Veterano de Guerra',nv:3,c:{H:.08,s:.7,l:.7,p:1},a:[['chifre'],['escuros']],pele:0x6a4a2c},{n:'Titã de Cristal',nv:6,c:{H:.5,s0:.55,l:1.5,p:1,e:.75},a:[['coroa'],['asas','#7af0ff']],pele:0x5fd8e8}],
  lyra:[{n:'Elfa do gelo'},{n:'Patrulha',c:{H:.58,s:.8,p:1},a:[['bone','#1f3f7a'],['escuros']],pele:0x2f4a78},{n:'Rosa Choque',c:{H:.92,s:1.3,l:1.15,p:1},a:[['fone','#35e0ff']],pele:0xc24a86},{n:'Asa Branca',c:{s:.15,l:1.7,p:1},a:[['asas','#ffffff']],pele:0xd8dde0},{n:'Guarda da Mata',nv:3,c:{H:.36,s0:.3,l:.8,p:1},a:[['palha'],['capa','#24492c']],pele:0x2f6a48},{n:'Fênix',nv:6,c:{H:.06,s0:.6,l:1.35,p:1,e:.75},a:[['coroa'],['asas','#ff8a1f']],pele:0xf0761f}],
  orin:[{n:'Anão de ferro'},{n:'Mago do Gelo',c:{H:.52,s:.7,l:1.5,p:1},a:[['coroa']],pele:0x9fd8e8},{n:'Mago da Brasa',c:{H:.03,s:1.1,l:1.05,p:1},a:[['cartola','#2a1512']],pele:0x9a3a1c},{n:'Vovô Tático',c:{H:.25,s:.5,l:.9,p:1},a:[['escuros'],['fone','#22262a'],['jato']],pele:0x4a5638},{n:'Conselheiro',nv:3,c:{H:.8,s0:.25,l:.8,p:1},a:[['cartola','#3a1d4a'],['grau']],pele:0x5f3a78},{n:'Senhor da Aurora',nv:6,c:{H:.45,s0:.5,l:1.5,p:1,e:.75},a:[['coroa'],['capa','#7a4dff']],pele:0x59e0b8}],
  nihil:[{n:'Sacerdote sombrio'},{n:'Praga Verde',c:{H:.3,s0:.4,l:.95},a:[['capa','#1c3a1a']],pele:0x4f8a3a},{n:'Vazio Roxo',c:{H:.77,s0:.45,l:.85},a:[['chifre']],pele:0x6a3f9a},{n:'Ossos de Ouro',c:{H:.12,s0:.55,l:1.2},a:[['coroa'],['escuros']],pele:0xc99a2e},{n:'Coveiro',nv:3,c:{s:.2,l:.55},a:[['cartola','#15181a']],pele:0x3a3f42},{n:'Eclipse',nv:6,c:{H:.99,s0:.6,l:.9,e:.8},a:[['chifre'],['asas','#ff2f4a']],pele:0xc42a3a}],
  kenzo:[{n:'Ogro lutador'},{n:'Dragão Azul',c:{H:.6,s:1.3,p:1},a:[['palha']],pele:0x2f5f9a},{n:'Sensei Praiano',c:{h:.42,s:1.1,l:1.1,p:1},a:[['escuros'],['palha']],pele:0x3f8a7a},{n:'Punho de Fogo',c:{H:.02,s:1.7,p:1},a:[['moicano','#ff7a1f']],pele:0xb03a1a},{n:'Monge da Neve',nv:3,c:{s:.2,l:1.6,p:1},a:[['palha'],['capa','#c8d8e4']],pele:0xc9d4da},{n:'Imperador do Raio',nv:6,c:{H:.14,s0:.7,l:1.45,p:1,e:.75},a:[['coroa'],['asas','#ffe04a']],pele:0xf2cc33}],
  vesper:[{n:'Caçadora'},{n:'Agente',c:{s:0,l:1.1,p:1},a:[['escuros'],['fone','#22262a']],pele:0x3a3a40},{n:'Veneno',c:{H:.32,s:.9,l:1.3,p:1},a:[['capa','#163a1c']],pele:0x2f7a35},{n:'Neon',c:{H:.83,s:1.1,l:1.7,p:1},a:[['asas','#35e0ff']],pele:0xb03fc8},{n:'Corvo',nv:3,c:{H:.6,s:.35,l:.6},a:[['asas','#1c2230']],pele:0x2a3040},{n:'Fantasma',nv:6,c:{H:.47,s0:.5,l:2.1,e:.85},a:[['chifre'],['capa','#bffff0']],pele:0x8af5dc}],
  mike:[{n:'Guarda-costas'},{n:'Camuflado',c:{H:.24,s:.9,l:.8},a:[['bone','#4a5a2a']],pele:0x5a6a35},{n:'Resgate',c:{H:.04,s0:.5,l:1.05},a:[['jato']],pele:0xd85a2a},{n:'Noturno',c:{H:.62,s:.6,l:.42},a:[['cartola','#14181c']],pele:0x2a3350},{n:'Obra Pesada',nv:3,c:{H:.13,s0:.6,l:1.1},a:[['bone','#e8b52e'],['jato']],pele:0xe0a92a},{n:'Núcleo Vivo',nv:6,c:{H:.4,s0:.6,l:1.2,e:.8},a:[['coroa'],['jato']],pele:0x3fe08a}],
  supremo:[{n:'Azul Supremo'},{n:'Rubro',c:{H:.985,s0:.12,p:1},pele:0xb51f2b},{n:'Preto e Ouro',c:{s:.12,l:.45,p:1},pele:0x23262b},{n:'Esmeralda',c:{H:.41,p:1},pele:0x1f9a5c},{n:'Ametista',c:{H:.77,p:1},pele:0x7a35c0}],
  george:[{n:'Batedor'},{n:'Deserto',c:{H:.1,s:1.4,l:1.25},a:[['palha']],pele:0xc2a05a},{n:'Ártico',c:{s:.12,l:1.75},a:[['fone','#2f7fe0']],pele:0xd8e0e4},{n:'Protótipo X',c:{H:.75,s0:.35,l:.8},a:[['asas','#ff7a1f']],pele:0x5f3fa0},{n:'Patrulha Rodoviária',nv:3,c:{H:.62,s0:.35,l:.9},a:[['bone','#1f3f7a'],['escuros']],pele:0x3a5a9a},{n:'Supernova',nv:6,c:{H:.9,s0:.6,l:1.3,e:.8},a:[['asas','#ff5fc8'],['chifre']],pele:0xf04fa8}]
};
// ---------- personagem criado pelo jogador ----------
const CORES={original:['Original',null,'#8a96a0'],vermelho:['Vermelho',{H:.99,s0:.4,p:1},'#c8322d'],laranja:['Laranja',{H:.07,s0:.45,l:1.15,p:1},'#ef7d24'],ouro:['Dourado',{H:.12,s0:.5,l:1.3,p:1},'#e8b52e'],verde:['Verde',{H:.32,s0:.3,p:1},'#3f9a3f'],agua:['Turquesa',{H:.49,s0:.35,l:1.1,p:1},'#2fb3a8'],azul:['Azul',{H:.6,s0:.4,p:1},'#2f6fd8'],roxo:['Roxo',{H:.75,s0:.35,p:1},'#7a45c8'],rosa:['Rosa',{H:.92,s0:.4,l:1.25,p:1},'#ec6aa8'],branco:['Branco',{s:.08,l:1.8,p:1},'#f4f4ee'],preto:['Preto',{s:.2,l:.45,p:1},'#23262b']};
const EDIT={
  base:['Personagem',{brutus:'Orc',lyra:'Elfa',orin:'Anão',nihil:'Sacerdote',kenzo:'Ogro',vesper:'Caçadora',mike:'Robô parrudo',george:'Robô batedor'}],
  corpo:['Corpo',{normal:'Normal',forte:'Fortão',baixo:'Baixinho'}],
  branca:['Arma branca',Object.fromEntries(Object.entries(BRANCAS).map(([k,b])=>[k,b.n]))],
  topo:['Cabelo ou chapéu',{nada:'Nada',moicano:'Moicano',black:'Black power',bone:'Boné',cartola:'Cartola',palha:'Palha',coroa:'Coroa',chifre:'Chifres'}],
  rosto:['Rosto',{nada:'Nada',escuros:'Óculos escuros',grau:'Óculos de grau',bigode:'Bigode',fone:'Fone'}],
  costas:['Costas',{nada:'Nada',capa:'Capa',asas:'Asas',jato:'Jato'}]
};
const EDCOR={cor:'Cor da roupa',ccab:'Cor do chapéu e da capa'};
const MEU0={nome:'Meu herói',base:'brutus',corpo:'normal',branca:'katana',topo:'nada',rosto:'escuros',costas:'capa',cor:'azul',ccab:'vermelho',q:'orin',e:'vesper',x:'george'};
// k: escala do modelo
const CORPOS={normal:{hp:160,vel:1,r:.36,k:1,t:'160 de vida, velocidade normal'},forte:{hp:200,vel:.94,r:.44,k:1.1,t:'200 de vida, mais lento'},baixo:{hp:140,vel:1.07,r:.32,k:.86,t:'140 de vida, mais rápido'}};
// modelo, cores, acessórios e escala de um campeão com a skin dada
function visual(k,s){
  if(k==='meu'){const f=CFG.meu,h=CORES[f.ccab][2],a=[];if(f.topo!=='nada')a.push([f.topo,h]);if(f.rosto!=='nada')a.push([f.rosto,h]);if(f.costas!=='nada')a.push([f.costas,f.costas==='asas'?'#ffffff':h]);return{m:f.base,c:CORES[f.cor][1],a,k:CORPOS[f.corpo].k}}
  const q=SKINS[k][s]||{};return{m:k,c:q.c,a:q.a||[],k:1};
}
const peleDe=(k,s)=>k==='meu'?CFG.meu.cor==='original'?CAMPEOES[CFG.meu.base].pele:COR(CORES[CFG.meu.cor][2]).getHex():((SKINS[k]||[])[s]||{}).pele||CAMPEOES[k].pele;
// transforma a ficha criada em campeão jogável
function aplicaMeu(){const f=CFG.meu,b=CORPOS[f.corpo],m=CAMPEOES[f.base];CAMPEOES.meu={n:f.nome||'Meu herói',c:f.nome||'Meu herói',papel:'feito por você',hp:b.hp,vel:b.vel,h:m.h*b.k,cr:m.cr*b.k,r:b.r,robo:m.robo,q:CAMPEOES[f.q].q,e:CAMPEOES[f.e].e,x:CAMPEOES[f.x].x};HAB.meu={q:HAB[f.q].q,e:HAB[f.e].e,x:HAB[f.x].x}}

// ===================== animação =====================
const quadroDe=(C,u,lp)=>{const x=lp?((u%1)+1)%1*C.n:clamp(u,0,1)*(C.n-1),a=floor(x)%C.n;return[C.a,a,lp?(a+1)%C.n:min(C.n-1,a+1),x-floor(x)]};
const PO=new Float32Array(7),PS=new Float32Array(7);
// mistura em PO a pose do osso i no quadro q, com peso w
function mistura(q,nb,i,w){
  if(w<=0)return;const [A,a,b,f]=q,x=(a*nb+i)*7,y=(b*nb+i)*7;let d=0;for(let j=3;j<7;j++)d+=A[x+j]*A[y+j];const sg=d<0?-1:1;
  for(let j=0;j<3;j++)PS[j]=(A[x+j]*(1-f)+A[y+j]*f)/8192;for(let j=3;j<7;j++)PS[j]=(A[x+j]*(1-f)+A[y+j]*f*sg)/32767;
  if(w>=1){PO.set(PS);return}d=0;for(let j=3;j<7;j++)d+=PO[j]*PS[j];const s2=d<0?-1:1;for(let j=0;j<7;j++)PO[j]=PO[j]*(1-w)+PS[j]*w*(j>2?s2:1);
}
const Q_a=new THREE.Quaternion(),Q_b=new THREE.Quaternion(),Q_x=V(1,0,0),Q_y=V(0,1,0),Q_z=V(0,0,1);
// e: t tempo parado, m peso da corrida, f passada, firme 0..1 (tronco parado para atirar), um [clipe, avanço] de corpo inteiro, gesto 0..1, rec 0..1 recarga, pitch, giro
function anima(g,e){
  const M=g.M,K=M.clips,id=quadroDe(K.idle,(e.t||0)/K.idle.d,1),ru=e.m>0?quadroDe(K.run,e.f||0,1):null,um=e.um?quadroDe(K[e.um[0]],e.um[1],0):null,so=e.gesto>0?quadroDe(K.soco,1-e.gesto,0):null,mi=miraDoBoneco(g,e.curta);
  for(let i=0;i<M.nb;i++){const o=g.ossos[i],br=M.bra[i];
    if(um&&(br||M.sup[i]))mistura(um,M.nb,i,1);else{mistura(id,M.nb,i,1);if(ru)mistura(ru,M.nb,i,e.m*(M.sup[i]?.3*(1-(e.firme||0)):1))}
    o.position.set(PO[0],PO[1],PO[2]);o.quaternion.set(PO[3],PO[4],PO[5],PO[6]).normalize();
    if(br&&!um&&!e.solto){const w=br===1&&so?min(1,e.gesto*3,(1-e.gesto)*5):0,q=mi.q[i];if(w>0){PO.set([0,0,0,0,0,0,1]);mistura(so,M.nb,i,1);Q_b.set(PO[3],PO[4],PO[5],PO[6]).normalize();o.quaternion.copy(q).slerp(Q_b,w)}else{o.quaternion.copy(q);if(br===1&&e.rec>0&&!e.curta)o.quaternion.slerp(M.mira.c.q[i],e.rec)}}
    if(i===M.tronco&&!um){Q_a.setFromAxisAngle(Q_x,(e.pitch||0)*.85);if(e.giro)Q_a.premultiply(Q_b.setFromAxisAngle(Q_y,e.giro));Q_a.premultiply(M.tqi).multiply(M.tq);o.quaternion.premultiply(Q_a)}
  }
  const co=e.coice||0;g.arma.quaternion.copy(mi.gq).multiply(Q_b.setFromAxisAngle(Q_x,co*.07+(e.rec||0)*.4));if(e.rec>0)g.arma.quaternion.multiply(Q_b.setFromAxisAngle(Q_z,-e.rec*.45));g.arma.position.copy(mi.gp).addScaledVector(mi.gz,co*.06);
}
// resolve os dois braços segurando a arma (IK de duas juntas), uma vez por modelo
// quem tem ombro largo segura a arma mais baixo, para não tapar o rosto
const BAIXA={brutus:.2,kenzo:.17,orin:.12,nihil:.05,lyra:.04,vesper:.04,supremo:.1};
// como cada modelo segura a arma. px, py: centro do punho a partir do pulso, para quem tem a mão fechada em peça só (os outros usam o meio da mão)
// l e c: quanto a empunhadura fica para o lado, abaixo e à frente do ombro direito, em braços, na arma longa e na curta; avanca: giro do ombro esquerdo; sobe: altura da palma esquerda sob o cano
const PUNHO={lyra:{l:{x:.62,y:.26,z:.48}},orin:{},nihil:{},vesper:{l:{x:.62,y:.26,z:.52}},brutus:{},kenzo:{},supremo:{px:.014,py:-.094,sobe:.012,avanca:.6,l:{x:.66,y:.28,z:.36}}};
const EMP={l:{x:.62,y:.26,z:.38},c:{x:.3,y:.12,z:.72},avanca:.45,sobe:-.012};
// parte de baixo da arma, da ponta para o punho: onde a mão esquerda pode apoiar, pulando o pente
const SOB_CANO=new Map();
function apoioDe(ge){
  let a=SOB_CANO.get(ge);if(a)return a;a=[];const m=new THREE.Mesh(ge,new THREE.MeshBasicMaterial({side:THREE.DoubleSide})),r=new THREE.Raycaster();
  for(let z=-.36;z<=-.1;z+=.02){let y=null;for(const x of[0,.008,-.008]){r.set(V(x,-1,z),Q_y);const h=r.intersectObject(m)[0];if(h&&(y==null||h.point.y<y))y=h.point.y}if(y!=null)a.push([z*1.38,y*1.38])}
  // pente e punho descem bem mais que o resto
  const ys=a.map(q=>q[1]).sort((p,q)=>q-p),topo=ys[floor(ys.length*.3)]||0,b=a.filter(q=>q[1]>topo-.06);SOB_CANO.set(ge,b);return b}
// braços com dobra certa: o cotovelo dobra no eixo dele e a mão fecha em volta da arma, sem torcer o braço
function preparaPunho(M,ge0){
  const P={...EMP,...PUNHO[M.k]},g=new THREE.Group(),os=ossosDe(M,g),QT=()=>new THREE.Quaternion(),mv=i=>os[i].getWorldPosition(V()),rp=i=>V().setFromMatrixPosition(M.rest[i]),rq=i=>QT().setFromRotationMatrix(M.rest[i]),c=!ge0,t=c?'c':'l',q=P[t],Z=V(0,0,-1),bx=P.px?0:(BAIXA[M.k]||0)*.6;
  // põe o osso na rotação dq, contada a partir do repouso
  const poe=(i,dq)=>{os[i].quaternion.copy(os[i].parent.getWorldQuaternion(QT()).invert().multiply(dq.clone().multiply(rq(i))));g.updateMatrixWorld(true)};
  const base=(d,f)=>{const z=d.clone().normalize(),y=f.clone().addScaledVector(z,-f.dot(z)).normalize();return new THREE.Matrix4().makeBasis(y.clone().cross(z),y,z)},leva=(d0,d,f)=>QT().setFromRotationMatrix(base(d,f).multiply(base(d0,Z).transpose()));
  const B={};for(const l of 'LR'){const A=M.id['UpperArm'+l],C=M.id['LowerArm'+l],F=M.id['Fist'+l],pf=rp(F);
    B[l]={A,C,F,a0:rp(C).sub(rp(A)),b0:pf.clone().sub(rp(C)),m0:P.px?V(P.px*(l==='R'?-1:1),P.py,0):M.mao[l][1].clone().applyMatrix4(M.rest[M.mao[l][0]]).sub(pf)};B[l].d0=P.px?V(0,-1,0):B[l].b0.clone().normalize();B[l].r=B[l].a0.length()+B[l].b0.length()}
  // alvo: centro da mão; dedos e polegar: para onde apontam; po: lado do cotovelo
  const braco=(l,alvo,dedos,polegar,po)=>{const K=B[l],mq=leva(K.d0,dedos,polegar),s=mv(K.A),v=alvo.clone().sub(K.m0.clone().applyQuaternion(mq)).sub(s),a=K.a0.length(),b=K.b0.length(),d=clamp(v.length(),abs(a-b)*1.05+.01,(a+b)*.99);
    v.normalize();const x=(a*a-b*b+d*d)/(2*d),y=sqrt(max(0,a*a-x*x)),n=po.clone().addScaledVector(v,-po.dot(v)).normalize(),E=v.clone().multiplyScalar(x).addScaledVector(n,y),N=v.clone().multiplyScalar(d).sub(E),f=n.negate();poe(K.A,leva(K.a0,E,f));
    // metade do giro do punho vai para o antebraço, para a pele não torcer
    const f2=polegar.clone().addScaledVector(N,-polegar.dot(N)/N.lengthSq()),pe=f.clone().addScaledVector(N,-f.dot(N)/N.lengthSq()).normalize();poe(K.C,leva(K.b0,N,P.px||f2.lengthSq()<.05?f:pe.add(f2.normalize().multiplyScalar(.8))));poe(K.F,mq)};
  const f=quadroDe(M.clips.idle,0,1);for(let i=0;i<M.nb;i++){mistura(f,M.nb,i,1);os[i].position.set(PO[0],PO[1],PO[2]);os[i].quaternion.set(PO[3],PO[4],PO[5],PO[6]).normalize()}g.updateMatrixWorld(true);
  if(P.px)poe(M.id.ShoulderR,QT());{const i=M.id.ShoulderL,w=P.px?rq(i):os[i].getWorldQuaternion(QT());os[i].quaternion.copy(os[i].parent.getWorldQuaternion(QT()).invert().multiply(QT().setFromAxisAngle(Q_y,-P.avanca*(c?.4:1)).multiply(w)));g.updateMatrixWorld(true)}
  const s=mv(B.R.A),r=B.R.r,ge=V(s.x*q.x,s.y-r*q.y-bx,s.z-r*q.z);braco('R',ge,Z,Q_y,V(.6,-1,.2));
  if(c)braco('L',ge.clone().add(V(-.045,-.02,-.01)),Z,Q_y,V(-.6,-1,.2));
  else{const dedos=V(.8,.35,-.45).normalize(),pol=V(-.35,0,-1),mq=leva(B.L.d0,dedos,pol),es=mv(B.L.A),m=B.L.m0.clone().applyQuaternion(mq);let al=null;for(const [z,y]of apoioDe(ge0)){al=ge.clone().add(V(-.01,y+P.sobe,z));if(al.clone().sub(m).distanceTo(es)<B.L.r*.985)break}braco('L',al||ge.clone().add(V(-.045,-.02,-.01)),dedos,pol,V(-.5,-1,0))}
  const pq=os[M.peito].getWorldQuaternion(QT()).invert(),gp=os[M.peito].worldToLocal(ge.clone()),qs={},mq={};for(let i=0;i<M.nb;i++)if(M.bra[i])qs[i]=os[i].quaternion.clone();for(const l of 'LR')mq[l]=os[M.mao[l][0]].getWorldQuaternion(QT()).invert();return{q:qs,gp,mq,gq:pq,gz:V(0,0,1).applyQuaternion(pq)}
}
// pose de mira: uma por modelo na arma curta e uma por arma longa, guardadas depois da primeira vez
function miraDoBoneco(g,curta){const M=g.M;if(!PUNHO[M.k]||curta)return M.mira[curta?'c':'l'];const a=g.arma.geometry;let m=M.porArma.get(a);if(!m)M.porArma.set(a,m=preparaPunho(M,a));return m}
function preparaMira(M){if(PUNHO[M.k]){M.porArma=new Map();M.mira={c:preparaPunho(M,null)};return}const bx=BAIXA[M.k]||0;
  M.mira={};const g=new THREE.Group(),os=ossosDe(M,g),mv=i=>os[i].getWorldPosition(V()),q0=()=>{const f=quadroDe(M.clips.idle,0,1);for(let i=0;i<M.nb;i++){mistura(f,M.nb,i,1);os[i].position.set(PO[0],PO[1],PO[2]);os[i].quaternion.set(PO[3],PO[4],PO[5],PO[6]).normalize()}g.updateMatrixWorld(true)};
  const ponta=l=>M.mao[l][1].clone().applyMatrix4(os[M.mao[l][0]].matrixWorld),gira=(i,de,para)=>{const w=os[i].getWorldQuaternion(new THREE.Quaternion()),p=os[i].parent.getWorldQuaternion(new THREE.Quaternion()).invert();w.premultiply(new THREE.Quaternion().setFromUnitVectors(de.normalize(),para.normalize()));os[i].quaternion.copy(p.multiply(w));g.updateMatrixWorld(true)};
  const alcance=l=>mv(M.id['UpperArm'+l]).distanceTo(mv(M.id['LowerArm'+l]))+mv(M.id['LowerArm'+l]).distanceTo(ponta(l));
  const ik=(l,alvo,lado)=>{const A=M.id['UpperArm'+l],B=M.id['LowerArm'+l],s=mv(A),e=mv(B),h=ponta(l),a=s.distanceTo(e),b=e.distanceTo(h),v=alvo.clone().sub(s),d=clamp(v.length(),abs(a-b)*1.05+.01,(a+b)*.985);v.normalize();const x=(a*a-b*b+d*d)/(2*d),y=sqrt(max(0,a*a-x*x)),po=V(lado*.75,-1,.15);po.addScaledVector(v,-po.dot(v)).normalize();
    const E=s.clone().addScaledVector(v,x).addScaledVector(po,y);gira(A,e.clone().sub(s),E.clone().sub(s));gira(B,ponta(l).sub(mv(B)),s.clone().addScaledVector(v,d).sub(mv(B)))};
  for(const t of 'lc'){q0();const s=mv(M.id.UpperArmR),r=alcance('R'),c=t==='c',p=V(lerp(s.x,0,c?.6:.35),s.y-r*(c?.1:.3)-bx,s.z-r*(c?.82:.5));ik('R',p,1);const m=ponta('R'),ge=m.clone(),es=mv(M.id.UpperArmL),al=c?m.clone().add(V(-.05,-.02,-.02)):ge.clone().add(V(-.01,.045,-.36));
    // a mão esquerda vai até onde o braço alcança no cano
    if(!c){const R_=alcance('L')*.97;while(al.distanceTo(es)>R_&&al.z<ge.z-.05)al.z+=.02}ik('L',al,-1);
    const pq=os[M.peito].getWorldQuaternion(new THREE.Quaternion()).invert(),gp=os[M.peito].worldToLocal(ge.clone()),q={};for(let i=0;i<M.nb;i++)if(M.bra[i])q[i]=os[i].quaternion.clone();const mq={};if(c)for(const l of 'LR')mq[l]=os[M.mao[l][0]].getWorldQuaternion(new THREE.Quaternion()).invert();M.mira[t]={q,gp,mq,gq:pq,gz:V(0,0,1).applyQuaternion(pq)}}
}
function ossosDe(M,top){const os=M.pai.map(()=>new THREE.Bone());M.pai.forEach((p,i)=>(p<0?top:os[p]).add(os[i]));return os}
const ACG={};
// malha completa de um campeão
const ESFERA=new THREE.Sphere(V(0,1,0),2.2);
function boneco(k,time,skin){
  const v=visual(k,skin||0),M=modelo(v.m),mt=mats(v.m,v.c),o=new THREE.Group(),top=new THREE.Group(),ossos=ossosDe(M,top),sk=new THREE.Skeleton(ossos,M.inv),corpo=new THREE.SkinnedMesh(M.g,mt.n),arma=new THREE.Mesh(GARMA.fuzil,MARMA.fuzil.n),fogo=fogoDe(),ac=[],I=new THREE.Matrix4();
  corpo.boundingSphere=ESFERA;top.add(corpo);corpo.bind(sk,I);let cas=null;if(time!=null){cas=new THREE.SkinnedMesh(M.gc,CASCO[time?1:0]);cas.boundingSphere=ESFERA;top.add(cas);cas.bind(sk,I)}
  arma.scale.setScalar(1.38);arma.add(fogo);ossos[M.peito].add(arma);const br=['R','L'].map(l=>{const m=new THREE.Mesh(GARMA.peixeira,MARMA.peixeira.n);m.scale.setScalar(1.3);m.position.copy(M.mao[l][1]);m.visible=false;ossos[M.mao[l][0]].add(m);return m});
  for(const [t,c] of v.a){const costas=t==='capa'||t==='asas'||t==='jato',ch=v.m+t+c,m=new THREE.Mesh(ACG[ch]||(ACG[ch]=monta(AC_[t](CABECA[v.m][0]-(t==='escuros'||t==='grau'?DESCE[v.m]||0:0),CABECA[v.m][1],CABECA[v.m][2],c))),matV),i=costas?M.peito:M.id.Head;m.matrixAutoUpdate=false;m.matrix.copy(M.inv[i]);if(costas&&CAMPEOES[v.m].robo)m.matrix.multiply(M4.makeTranslation(0,.25,.1));ossos[i].add(m);ac.push(m)}
  const sapo=new THREE.Mesh(SAPO,matV);sapo.visible=false;if(PESADO)for(const m of[corpo,arma,sapo]){projeta(m);m.receiveShadow=true}top.scale.setScalar(v.k);o.add(sapo,top);const g={o,top,M,ossos,sk,corpo,cas,arma,br,fogo,sapo,ac,mt,k,curta:null,esc:v.k};anima(g,{t:0,m:0});return g;
}
const soltaBoneco=g=>{cena.remove(g.o);g.sk.dispose()};
