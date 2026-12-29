// ===================== three: cena =====================
// px: resolução, som: sombra, viva: sombra dos bonecos, rel: até onde o chão e as paredes têm relevo, tufo: quanto do mato rasteiro aparece, alc: alcance dos enfeites, hud: nitidez da mira e dos números, cas: até onde os bonecos têm contorno, po: partículas
const QUALI={leve:{px:1,som:0,viva:0,rel:0,sm:1024,tufo:.22,alc:.5,hud:1,cas:40,po:.45,fog:.72},medio:{px:1.3,som:1,viva:0,rel:16,sm:2048,tufo:.65,alc:.8,hud:1.5,cas:70,po:.75,fog:.88},alto:{px:1.75,som:1,viva:1,rel:42,sm:4096,tufo:1,alc:1,hud:2,cas:150,po:1,fog:1}};
let Q=QUALI.alto;
const salvo0=(()=>{try{return JSON.parse(localStorage.getItem('rnm.cfg'))||{}}catch(e){return{}}})();
// trava do celular: lá o jogo começa no gráfico leve, sem relevo nem metal nos campeões; quem quiser escolhe Alto nos Ajustes. Vale ao abrir a página
const MOVEL=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
const PESADO=MOVEL?!!salvo0.movel&&salvo0.graf==='alto':salvo0.graf!=='leve'&&!((salvo0.graf||'auto')==='auto'&&salvo0.grafA==='leve');
const cv=$('c'),rd=new THREE.WebGLRenderer({canvas:cv,antialias:salvo0.graf!=='leve',powerPreference:'high-performance'});
rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.PCFSoftShadowMap;rd.shadowMap.autoUpdate=false;rd.autoClear=false;
const cena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(75,1,.06,320);cam.rotation.order='YXZ';
const mao=new THREE.Scene(),camM=new THREE.PerspectiveCamera(58,1,.02,10);
cena.fog=new THREE.Fog(0x9fdccb,38,150);
const V=(x,y,z)=>new THREE.Vector3(x,y,z),COR=c=>new THREE.Color(c);
const sol=new THREE.DirectionalLight(0xffe2ad,3.3);sol.position.set(-26,62,8);sol.target.position.set(W,0,L);sol.position.add(sol.target.position);
sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-52,right:52,top:52,bottom:-52,near:5,far:130});sol.shadow.bias=-.0008;sol.shadow.normalBias=.06;
cena.add(sol,sol.target,new THREE.HemisphereLight(0xcdeeff,0x7d8f50,2.7));
{const a=new THREE.DirectionalLight(0xffe2ad,2.8);a.position.set(-1,2,1);mao.add(a,new THREE.HemisphereLight(0xcfeeff,0x6a7a48,2.2))}

// ---------- geometria montada de peças com cor por vértice ----------
const F={b:new THREE.BoxGeometry(1,1,1),s:new THREE.SphereGeometry(.5,14,10),c:new THREE.CylinderGeometry(.5,.5,1,10),k:new THREE.ConeGeometry(.5,1,10),t:new THREE.TorusGeometry(.5,.13,7,16),
  f:new THREE.CylinderGeometry(.36,.5,1,9),i:new THREE.IcosahedronGeometry(.5,1),h:new THREE.IcosahedronGeometry(.5,0),l:new THREE.ConeGeometry(.5,1,4,1,true)};
for(const k in F)F[k]=F[k].index?F[k].toNonIndexed():F[k];
const M4=new THREE.Matrix4(),Q4=new THREE.Quaternion(),E3=new THREE.Euler();
// peça: [forma, cor, x,y,z, sx,sy,sz, rx,ry,rz, camada]. Com 'cam', grava também a camada de textura de cada peça (cenário)
function monta(ps,cam){
  let n=0;for(const p of ps)n+=F[p[0]].attributes.position.count;
  const P=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*3),A=cam&&new Float32Array(n),v=V(),q=V(),cr=COR();let o=0;
  for(const [f,c,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0,ly=-1] of ps){
    const g=F[f],p=g.attributes.position,m=g.attributes.normal;M4.compose(V(x,y,z),Q4.setFromEuler(E3.set(rx,ry,rz)),V(sx,sy,sz));
    const nm=new THREE.Matrix3().getNormalMatrix(M4);cr.set(c);if(cam)A.fill(ly,o/3,o/3+p.count);
    for(let i=0;i<p.count;i++,o+=3){v.fromBufferAttribute(p,i).applyMatrix4(M4);q.fromBufferAttribute(m,i).applyMatrix3(nm).normalize();v.toArray(P,o);q.toArray(N,o);
      const s=.86+.16*q.y;K[o]=cr.r*s*(q.y<0?.92:1);K[o+1]=cr.g*s;K[o+2]=cr.b*s*(q.y<0?1.08:1)}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(K,3));if(cam)g.setAttribute('cam',new THREE.BufferAttribute(A,1));return g;
}
const matV=new THREE.MeshLambertMaterial({vertexColors:true}),matF=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true});
const matDor=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0xff5030,emissiveIntensity:.9});
const matSome=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.28,depthWrite:false});
const bas=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o));
const brilho=(c,op=1)=>bas(c,{transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false});
const casco=(c,o={})=>{const m=bas(c,Object.assign({side:THREE.BackSide},o));m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*.022;').replace('#include <project_vertex>','#include <project_vertex>\nvec4 fundo=projectionMatrix*(mvPosition-vec4(0.,0.,.16,0.));gl_Position.z=fundo.z/fundo.w*gl_Position.w;')};return m};
const CASCO=[casco(0x1f8fff),casco(0xff3a1c)],VISTO=casco(0xffcb2e,{depthTest:false,depthWrite:false,transparent:true,opacity:.85});

function tela(w,h,fn,le){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d',le?{willReadFrequently:true}:undefined),w,h);return c}
function tex(c,rep){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}

// ===================== modelos =====================
const OLHO=(x,y,z,s=.13,c='#1a1210')=>[['s','#ffffff',x,y,z,s,s*1.15,s*.6],['s',c,x*.94,y,z-s*.24,s*.5,s*.6,s*.3]];
const braco=(c,x,y,z,x2,y2,z2,w=.13)=>{const d=hypot(x2-x,y2-y,z2-z),v=V(x2-x,y2-y,z2-z).normalize(),q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),v),e=new THREE.Euler().setFromQuaternion(q);return[['c',c,(x+x2)/2,(y+y2)/2,(z+z2)/2,w,d,w,e.x,e.y,e.z],['s',c,x2,y2,z2,w*1.35]]};
const SAPO=monta([['s','#62b83a',0,.26,.04,.6,.42,.62],['s','#c9e88a',0,.2,-.1,.46,.3,.42],['s','#62b83a',.15,.47,-.12,.19],['s','#62b83a',-.15,.47,-.12,.19],...OLHO(.15,.5,-.2,.14),...OLHO(-.15,.5,-.2,.14),['b','#2f5f1c',0,.26,-.3,.3,.02,.04],['s','#4f9a2c',.28,.13,.12,.2,.24,.4],['s','#4f9a2c',-.28,.13,.12,.2,.24,.4],['s','#4f9a2c',.2,.05,-.24,.16,.08,.2],['s','#4f9a2c',-.2,.05,-.24,.16,.08,.2]]);
const CALDEIRAO=monta([['s','#39424a',0,.75,0,2,1.4,2],['t','#4f5b64',0,1.3,0,1.75,1.75,1.4,PI/2],['c','#8fe03a',0,1.32,0,1.5,.08,1.5],['s','#b8f56a',.3,1.38,.2,.3],['s','#b8f56a',-.3,1.38,-.1,.22],['k','#39424a',.6,.15,.4,.25,.4,.25,PI],['k','#39424a',-.6,.15,.4,.25,.4,.25,PI],['k','#39424a',0,.15,-.7,.25,.4,.25,PI],['k','#ff7a1f',.3,.2,.1,.4,.7,.4],['k','#ffcb2e',-.3,.2,.2,.35,.6,.35]]);
const LABA=monta([['l','#ff5a1f',0,.35,0,.5,.7,.5],['l','#ffcb2e',.18,.25,.1,.3,.5,.3],['l','#ff8a1f',-.2,.22,-.08,.32,.45,.32]]);
const MAD='#7a4726',LAT='#d9a53a',ACO='#4b555c',RUN='#45e0d2';
// armas: a origem é a mão direita, o cano aponta para -z; BOCA é a ponta do cano
const GARMA={},MARMA={},BOCA={};
function montaArma(k,im){
  const D=ARMAS3D[k],b=atob(D.d),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);let o=0;const le=(T,n)=>{const a=new T(u.buffer,o,n);o+=n*T.BYTES_PER_ELEMENT;return a};
  const p=Float32Array.from(le(Int16Array,D.nv*3),x=>x/16384),uv=le(Uint16Array,D.nv*2),ix=le(Uint16Array,D.ni),n=le(Int8Array,D.nv*3),g=GARMA[k]=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(n,x=>x/127),3));g.setAttribute('uv',new THREE.BufferAttribute(Float32Array.from(uv,x=>x/65535),2));g.setIndex(new THREE.BufferAttribute(ix,1));
  let y=0,q=0;for(let i=0;i<p.length;i+=3)if(p[i+2]<D.b[2]+.015){y+=p[i+1];q++}BOCA[k]=V(0,y/q,D.b[2]);
  const map=new THREE.Texture(im);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;map.needsUpdate=true;const m=x=>new THREE.MeshPhongMaterial(Object.assign({map,specular:0x3c4046,shininess:38},x));
  MARMA[k]={n:m({emissive:0xffffff,emissiveMap:map,emissiveIntensity:.12}),dor:m({emissive:0xff5030,emissiveIntensity:.7}),some:m({transparent:true,opacity:.28,depthWrite:false})};
}
// clarão do disparo: estrela que olha sempre para a câmera
const matBoca=new THREE.SpriteMaterial({map:tex(tela(128,128,g=>{g.translate(64,64);const r=g.createRadialGradient(0,0,2,0,0,40);r.addColorStop(0,'#fffbe0');r.addColorStop(.35,'#ffd25ee0');r.addColorStop(1,'#ff7a1f00');g.fillStyle=r;g.fillRect(-64,-64,128,128);g.fillStyle='#ffe08ad0';for(let i=0;i<6;i++){g.rotate(PI/3);g.beginPath();g.moveTo(-6,0);g.lineTo(0,i%2?-60:-42);g.lineTo(6,0);g.fill()}})),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false});
const fogoDe=()=>{const s=new THREE.Sprite(matBoca);s.visible=false;return s};
const TROPA=['#2f8ff0','#ea4426'].map(c=>monta([['s',c,0,.62,.05,.56,.6,.5],['s','#ffe2b8',0,.62,-.13,.38,.32,.28],...OLHO(.09,.66,-.25,.1),...OLHO(-.09,.66,-.25,.1),['k',c,0,1.0,.08,.4,.4,.38,.2],['s',c,0,.3,0,.42,.36,.36],['s','#6b4a2f',.11,.06,-.03,.15,.12,.22],['s','#6b4a2f',-.11,.06,-.03,.15,.12,.22],['c','#7a4726',.28,.5,-.14,.04,.8,.04],['h','#c9d2d4',.28,.92,-.14,.22]]));
const CRISTAL=monta([['h','#ff4fa0',0,.42,0,.4,.84,.4],['h','#ff8ac4',.17,.22,.08,.2,.44,.2],['h','#d92f86',-.16,.2,-.06,.22,.4,.22],['t',LAT,0,.12,0,.6,.6,.7,PI/2]]);

