// ===================== three: cena =====================
// px: resolução, som: sombra, tufo: quanto do mato rasteiro aparece, alc: alcance dos enfeites, hud: nitidez da mira e dos números, cas: até onde os bonecos têm contorno, po: partículas
const QUALI={leve:{px:1,som:0,sm:1024,tufo:.3,alc:.6,hud:1,cas:40,po:.45,fog:.72},medio:{px:1.3,som:1,sm:1024,tufo:.65,alc:.8,hud:1.5,cas:70,po:.75,fog:.88},alto:{px:1.75,som:1,sm:2048,tufo:1,alc:1,hud:2,cas:150,po:1,fog:1}};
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
// peça: [forma, cor, x,y,z, sx,sy,sz, rx,ry,rz]
function monta(ps){
  let n=0;for(const p of ps)n+=F[p[0]].attributes.position.count;
  const P=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*3),v=V(),q=V(),cr=COR();let o=0;
  for(const [f,c,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0] of ps){
    const g=F[f],p=g.attributes.position,m=g.attributes.normal;M4.compose(V(x,y,z),Q4.setFromEuler(E3.set(rx,ry,rz)),V(sx,sy,sz));
    const nm=new THREE.Matrix3().getNormalMatrix(M4);cr.set(c);
    for(let i=0;i<p.count;i++,o+=3){v.fromBufferAttribute(p,i).applyMatrix4(M4);q.fromBufferAttribute(m,i).applyMatrix3(nm).normalize();v.toArray(P,o);q.toArray(N,o);
      const s=.86+.16*q.y;K[o]=cr.r*s*(q.y<0?.92:1);K[o+1]=cr.g*s;K[o+2]=cr.b*s*(q.y<0?1.08:1)}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(K,3));return g;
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

// ---------- cenário ----------
// cada mapa é montado uma vez e fica num grupo; vaiMundo troca qual está em uso
const O3=new THREE.Object3D();
const detalhe=tex(tela(256,256,(g)=>{const r=rng(3);g.fillStyle='#c8c8c8';g.fillRect(0,0,256,256);for(let i=0;i<2600;i++){const v=170+floor(r()*85),x=r()*256,y=r()*256;g.strokeStyle=`rgba(${v},${v},${v},.5)`;g.lineWidth=1+r()*2;for(const a of[0,-256])for(const b of[0,-256]){g.beginPath();g.moveTo(x+a,y+b);g.lineTo(x+a+r()*12-6,y+b-3-r()*9);g.stroke()}}}),1);
const comDet=(m,esc)=>{m.onBeforeCompile=s=>{s.uniforms.det={value:detalhe};s.fragmentShader='uniform sampler2D det;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>\n diffuseColor.rgb*=.42+.74*texture2D(det,vMapUv*vec2(${esc})).r;`)};return m};

const S0={};
const MUNDOS={classico:{W,L,T,H,tema:'selva',bombs:BOMBS.slice(),entra:[[[7,29],[19,29],[23,21]],[[67,29],[53,29],[50,21]]],reune:[[{x:7,z:47},{x:20,z:47}],[{x:66,z:47},{x:52,z:47}]],meio:[{x:35,z:30},{x:39,z:36},{x:35,z:20}]},br:null},TORRES=[];let mundoK='',agua=null,mapaBase=null;
let BASE={x:37,n:6,s:72},GRANDE=false,NINHOS=[]; // meio e fileiras de nascimento de cada base, trocados por vaiMundo()
function criaMundo(br,tm,gd){
const G=new THREE.Group(),lod=[];cena.add(G);
// lim: distância em que o enfeite some na ilha, que é grande e por isso vai em pedaços de 48 m
// longe: a mesma peça com menos triângulos, usada a partir de 'perto' metros. raro: mato rasteiro que o gráfico leve pode ralear
function inst(g,m,lista,sombra,lim=165,{longe,perto=52,raro}={}){const ped=new Map(),tam=br?32:24;if(raro){const r=rng(lista.length+5);for(let i=lista.length-1;i>0;i--){const j=floor(r()*(i+1));[lista[i],lista[j]]=[lista[j],lista[i]]}}
  for(const l of lista){const k=floor(l[0]/tam)+','+floor(l[2]/tam);ped.has(k)||ped.set(k,[]);ped.get(k).push(l)}
  for(const l of ped.values()){const q=new THREE.InstancedMesh(g,m,l.length);l.forEach((l,i)=>{O3.position.set(l[0],l[1],l[2]);O3.rotation.set(l[5]||0,l[4]||0,0);const s=l[3]||1;Array.isArray(s)?O3.scale.set(...s):O3.scale.setScalar(s);O3.updateMatrix();q.setMatrixAt(i,O3.matrix);q.setColorAt(i,COR(l[6]||0xffffff))});q.castShadow=!!sombra;q.receiveShadow=false;q.computeBoundingSphere();let b=null;
    if(longe){b=new THREE.InstancedMesh(longe,m,l.length);b.instanceMatrix=q.instanceMatrix;b.instanceColor=q.instanceColor;b.castShadow=!!sombra;b.boundingSphere=q.boundingSphere;b.visible=false;G.add(b)}
    const e=q.boundingSphere;lod.push({q,b,x:e.center.x,z:e.center.z,r:e.radius,lim,perto,raro,n:l.length});G.add(q)}}
const PX=48,parede=i=>T[i]==='#',px=br?20:gd?36:48; // na ilha a pintura é a mesma, em tamanho menor
const chaoTela=tela(W*px,L*px,g=>{const w=W*PX,h=L*PX;g.scale(px/PX,px/PX);
  const r=rng(7),blob=(x,y,s,c,a=1)=>{g.globalAlpha=a;g.fillStyle=c;g.beginPath();const n=9,f=r()*6;for(let i=0;i<=n;i++){const t=i/n*2*PI,q=s*(.78+.3*sin(f+i*2.4)*r());g[i?'lineTo':'moveTo'](x+cos(t)*q,y+sin(t)*q)}g.fill();g.globalAlpha=1};
  g.fillStyle=tm.base;g.fillRect(0,0,w,h);
  for(let i=0;i<(br?13000:gd?12500:5200);i++)blob(r()*w,r()*h,6+r()*22,pick(tm.manchas),.35);
  const cel=(f)=>{for(let i=0;i<W*L;i++)f(i,(i%W+.5)*PX,(floor(i/W)+.5)*PX,T[i])};
  const viz=i=>{let n=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(parede(i+a*W+b))n++;return n};
  // terra batida
  for(const [s,c,a] of [[40,tm.terra[0],.8],[34,tm.terra[1],.95],[22,tm.terra[2],.6]])cel((i,x,y,t)=>{if('.oP'.includes(t)&&i>W&&i<W*(L-1)){const v=viz(i);if(v<2)blob(x+(r()-.5)*14,y+(r()-.5)*14,s,c,a);else if(v<4)blob(x,y,s*.62,c,a*.8)}});
  // pedra
  cel((i,x,y,t)=>{if(',dtmMne'.includes(t)){blob(x,y,37,tm.fundoP,.9)}});
  cel((i,x,y,t)=>{if(',dtmMne'.includes(t))for(let a=0;a<2;a++)for(let b=0;b<2;b++){if(r()<.07&&t!=='d')continue;const X=x-PX/2+a*24+(b?6:0),Y=y-PX/2+b*24,c=t==='d'?pick(['#d9c9a0','#cdbb90','#e3d5b0']):pick(tm.piso);
    g.fillStyle=tm.junta;g.beginPath();g.roundRect(X+1,Y+2,22,21,5);g.fill();g.fillStyle=c;g.beginPath();g.roundRect(X+1+r()*2,Y+1+r()*2,20,19,5);g.fill();g.fillStyle='#ffffff30';g.fillRect(X+4,Y+3,13,2)}});
  // leito do rio
  cel((i,x,y,t)=>{if(t==='~')blob(x,y,44,tm.leito[0],.8)});cel((i,x,y,t)=>{if(t==='~')blob(x,y,34,tm.leito[1],.85)});
  cel((i,x,y,t)=>{if(t==='b')blob(x,y,38,tm.moita,.9)});
  // sombra de contato junto das paredes
  cel((i,x,y)=>{if(H[i]>1)for(let k=0;k<3;k++)blob(x,y,34+k*7,tm.sombra,.16)});
  // letras dos bombs
  g.textAlign='center';g.textBaseline='middle';
  if(!br)for(const b of BOMBS){const x=b.x/C*PX,y=b.z/C*PX,s=(b.x1-b.x0)/C*PX*.5;g.strokeStyle='#c8371d';g.lineWidth=9;g.globalAlpha=.85;g.strokeRect(b.x0/C*PX+8,b.z0/C*PX+8,(b.x1-b.x0)/C*PX-16,(b.z1-b.z0)/C*PX-16);g.font=`${s*1.5}px "Protest Strike",Impact,sans-serif`;g.fillStyle='#c8371d';g.fillText(b.n,x,y);g.globalAlpha=1}
});
// ---------- terreno ----------
const agua=(()=>{
  const r=rng(11),rn=[];for(let i=0;i<(W+1)*(L+1)*4;i++)rn.push(r());
  const alto=(x,z)=>x<0||z<0||x>=W||z>=L?5:H[z*W+x],mata=(x,z)=>x<0||z<0||x>=W||z>=L||T[z*W+x]==='#';
  // quina superior da mata: encolhe para dentro da pedra
  const quina=(x,z)=>{let a=0,b=0;for(const i of[-1,0])for(const j of[-1,0])if(mata(x+i,z+j)){a+=i+.5;b+=j+.5}const k=(z*(W+1)+x)*4;return[x*C+a*.42+(rn[k]-.5)*.3,4.1+rn[k+1]*1.7,z*C+b*.42+(rn[k+2]-.5)*.3]};
  const A={p:[],u:[]},B={p:[],c:[]},[c1,c2,c3,c4]=tm.parede.map(COR),cc=COR();
  const qA=(a,b,c,d)=>{for(const q of[a,b,c,a,c,d]){A.p.push(...q);A.u.push(q[0]/(W*C),1-q[2]/(L*C))}};
  const qB=(pts,cs)=>{for(const i of[0,1,2,0,2,3]){B.p.push(...pts[i]);cc.copy(cs[i]);B.c.push(cc.r,cc.g,cc.b)}};
  const var_=(c,k)=>c.clone().multiplyScalar(.86+rn[k%rn.length]*.3);
  for(let z=0;z<L;z++)for(let x=0;x<W;x++){
    const t=T[z*W+x],i=z*W+x;
    if(t==='#'){const a=quina(x,z),b=quina(x,z+1),c=quina(x+1,z+1),d=quina(x+1,z);qB([a,b,c,d],[c3,var_(c3,i),c3,var_(c3,i+9)])}
    else{const y=t==='~'?-.4:t==='d'?.4:0,X=x*C,Z=z*C;qA([X,y,Z],[X,y,Z+C],[X+C,y,Z+C],[X+C,y,Z])}
    for(const [dx,dz,ax,az,bx,bz] of[[0,1,0,1,1,1],[0,-1,1,0,0,0],[1,0,1,1,1,0],[-1,0,0,0,0,1]]){
      const nx=x+dx,nz=z+dz;if(nx<0||nz<0||nx>=W||nz>=L)continue;
      if(t==='#'&&!mata(nx,nz)){
        const y0=min(0,alto(nx,nz)),ka=((z+az)*(W+1)+x+ax)*4,kb=((z+bz)*(W+1)+x+bx)*4;
        const a0=[(x+ax)*C,y0,(z+az)*C],b0=[(x+bx)*C,y0,(z+bz)*C],a2=quina(x+ax,z+az),b2=quina(x+bx,z+bz);
        const md=(o,q,k)=>[lerp(o[0],q[0],.25+rn[k+3]*.5),1.5+rn[k]*1.3,lerp(o[2],q[2],.25+rn[k+3]*.5)],a1=md(a0,a2,ka),b1=md(b0,b2,kb);
        const q=var_(c1,ka+kb),w=var_(c2,ka*3+kb);qB([a0,b0,b1,a1],[c4,c4,q,q]);qB([a1,b1,b2,a2],[q,w,c3,c3]);
      }else if((t==='.'||t==='g'||t===','||t==='b'||t==='d')&&(T[nz*W+nx]==='~'||(t==='d'&&T[nz*W+nx]!=='d'))){
        const y=t==='d'?.4:0,b=t==='d'?0:-.4,k=COR(t==='d'?0xd2c094:0xa5865a);qB([[(x+ax)*C,b,(z+az)*C],[(x+bx)*C,b,(z+bz)*C],[(x+bx)*C,y,(z+bz)*C],[(x+ax)*C,y,(z+az)*C]],[k,k,k,k]);
      }
    }
  }
  const ga=new THREE.BufferGeometry();ga.setAttribute('position',new THREE.Float32BufferAttribute(A.p,3));ga.setAttribute('uv',new THREE.Float32BufferAttribute(A.u,2));ga.computeVertexNormals();
  const ch=new THREE.Mesh(ga,comDet(new THREE.MeshLambertMaterial({map:tex(chaoTela)}),br?'68.,68.':gd?'40.,46.':'26.,28.'));ch.receiveShadow=true;
  const gb=new THREE.BufferGeometry();gb.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));gb.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3));gb.computeVertexNormals();
  const pa=new THREE.Mesh(gb,new THREE.MeshLambertMaterial({vertexColors:true}));pa.castShadow=pa.receiveShadow=true;G.add(ch,pa);
  // fundo além do mapa
  const fora=new THREE.Mesh(new THREE.CircleGeometry(210,40),bas(tm.fora));fora.rotation.x=-PI/2;fora.position.set(W,-.9,L);G.add(fora);
  // água
  const ta=tex(tela(256,256,(g)=>{const q=rng(5);g.fillStyle='#2fb7b0';g.fillRect(0,0,256,256);for(let i=0;i<70;i++){const x=q()*256,y=q()*256,s=14+q()*34;g.strokeStyle=i%3?'#6fe0d0':'#c9fff0';g.globalAlpha=i%3?.5:.7;g.lineWidth=2+q()*3;for(const a of[0,-256,256]){g.beginPath();g.ellipse(x+a,y,s,s*.22,0,q()*.4,2.6);g.stroke()}}}),1);ta.repeat.set(9,br||gd?26:tm===TEMAS.selva?1:10);
  const m=new THREE.Mesh(br||gd||tm!==TEMAS.selva?new THREE.PlaneGeometry(W*C,L*C):new THREE.PlaneGeometry(33*C,3*C),bas(tm===TEMAS.neve?0xe4f6ff:0xffffff,{map:ta,transparent:true,opacity:tm===TEMAS.neve?.5:.72}));m.rotation.x=-PI/2;if(br||gd||tm!==TEMAS.selva)m.position.set(W,-.14,L);else m.position.set(18.5*C,-.14,20.5*C);G.add(m);return ta;
})();

const torres=[];
{
  const r=rng(99),verde=tm.verde,des=tm===TEMAS.deserto,nev=tm===TEMAS.neve;
  const pinho=(k,b)=>monta([['f','#5a4636',0,.8,0,.45,1.8,.45],[k,'#3f7668',0,2.1,0,3.2,b,3.2],[k,'#eef6fa',0,2.5,0,2.5,b*.72,2.5],[k,'#4a8576',0,3.5,0,2.4,b,2.4],[k,'#f6fbfd',0,3.95,0,1.8,b*.72,1.8],[k,'#ffffff',0,4.9,0,1.5,b*.9,1.5]]);
  const cacto=monta([['f','#5f8f45',0,1.5,0,.85,3.2,.85],['s','#6c9f4e',0,3.1,0,.72,.7,.72],['c','#5f8f45',.75,1.5,0,1,.36,.36,0,0,0],['c','#6c9f4e',1.1,2.1,0,.42,1.4,.42],['c','#5f8f45',-.7,1.9,0,.9,.34,.34],['c','#6c9f4e',-1,2.5,0,.4,1.3,.4],['h','#ff7aa8',0,3.5,0,.4]]);
  const rocha=monta([['i','#c98a55',0,.5,0,3.4,2.4,2.8],['i','#dfa86c',.8,1.5,.3,2,2,1.8],['i','#b9784a',-1.1,.4,.6,1.8,1.6,1.7]]),rochaL=monta([['h','#c98a55',0,.5,0,3.5,2.5,2.9],['h','#dfa86c',.8,1.5,.3,2.1,2.1,1.9],['h','#b9784a',-1.1,.4,.6,1.9,1.7,1.8]]);
  const arv=monta([['f','#6b4a2f',0,1.2,0,.6,2.6,.6],['i','#3f8a3c',0,3.4,0,3.4,2.4,3.4],['i','#58a83f',.7,4.4,.3,2.5,1.9,2.5],['i','#4b9a41',-.8,4.1,-.4,2.3,1.8,2.3],['i','#83c74d',0,5.3,0,1.6,1.2,1.6]]);
  const palm=[['f','#8a6a42',0,2.2,0,.34,4.8,.34,0,0,.06]];for(let i=0;i<8;i++){const a=i/8*2*PI;palm.push(['l',i%2?'#5cb04a':'#47983f',cos(a)*1.1-.15,4.55,sin(a)*1.1,.55,2.5,.13,0,-a,-PI/2-.42])}
  const a1=[],a2=[],mt=[],tufo=[],flor=[],cog=[];
  for(let z=-3;z<L+3;z++)for(let x=-3;x<W+3;x++){
    const f=x<0||z<0||x>=W||z>=L,t=f?'#':T[z*W+x],X=(x+.5)*C,Z=(z+.5)*C;
    if(t==='#'){let per=f;for(let a=-1;a<2&&!per;a++)for(let b=-1;b<2;b++){const nx=x+a,nz=z+b;if(nx>=0&&nz>=0&&nx<W&&nz<L&&T[nz*W+nx]!=='#')per=1}
      const e=r()*(br?1.7:1);if(e<(per?.42:.28))a1.push([X+(r()-.5)*.8,3.9,Z+(r()-.5)*.8,.62+r()*.5,r()*7,0,pick(verde)]);else if(e<.52)a2.push([X,3.9,Z,.7+r()*.45,r()*7,0,pick(verde)])}
    else if(t==='b'){for(let i=0;i<15;i++)mt.push([X+(r()-.5)*2,0,Z+(r()-.5)*2,[.8+r()*.5,1.25+r()*.55,.8+r()*.5],r()*7,(r()-.5)*.24,pick([0xffffff,0xd8f5a8,0xb8e8b0])])}
    else if((t==='.'||t==='g')&&r()<(t==='g'?.42:br?.1:.75)){const n=1+floor(r()*3);for(let i=0;i<n;i++)tufo.push([X+(r()-.5)*2,0,Z+(r()-.5)*2,.3+r()*.35,r()*7,0,pick(verde)]);if(r()<.16)flor.push([X+(r()-.5)*1.8,0,Z+(r()-.5)*1.8,.8+r()*.5,r()*7,0,pick([0xffffff,0xffd34d,0xff7aa8,0xb58cff])]);if(r()<.05)cog.push([X+(r()<.5?-.8:.8),0,Z+(r()<.5?-.8:.8),.6+r()*.7,r()*7])}
  }
  const arvL=monta([['l','#6b4a2f',0,1.2,0,.6,2.6,.6],['h','#3f8a3c',0,3.4,0,3.5,2.5,3.5],['h','#58a83f',.7,4.4,.3,2.6,2,2.6],['h','#4b9a41',-.8,4.1,-.4,2.4,1.9,2.4],['h','#83c74d',0,5.3,0,1.7,1.3,1.7]]);
  if(des){inst(rocha,matF,a1.filter((_,i)=>i%3===0).map(l=>[l[0],5.1,...l.slice(2)]),1,165,{longe:rochaL,perto:40});inst(cacto,matF,a1.filter((_,i)=>i%3===1),1);inst(monta(palm),matF,a2.filter((_,i)=>i%3===0),1)}
  else if(nev){inst(pinho('k',2),matF,[...a1,...a2],1)}
  else{inst(arv,matF,a1,1,165,{longe:arvL,perto:gd?26:46});inst(monta(palm),matF,a2,1)}
  const lam=[];for(let i=0;i<5;i++){const a=i/5*2*PI;lam.push(['l',i%2?tm.folha[0]:tm.folha[1],cos(a)*.16,.5,sin(a)*.16,.24,1.05,.07,sin(a)*.3,-a,-cos(a)*.3])}
  const gl=monta(lam);inst(gl,matF,mt,0,br||gd?85:165);inst(gl,matF,tufo,0,55,{raro:1});
  const pet=[['l','#4f9a3c',0,.14,0,.04,.28,.04],['h','#ffd23f',0,.3,0,.09]];for(let i=0;i<5;i++)pet.push(['h','#ffffff',cos(i*1.257)*.09,.29,sin(i*1.257)*.09,.12,.04,.12]);if(!nev)inst(monta(pet),matV,des?flor.filter((_,i)=>i%3===0):flor,0,45,{raro:1});
  if(des||nev){const k=des?'#c9a06a':'#8fa3b5',q=des?'#e0bd86':'#ffffff';inst(monta([['i',k,0,.18,0,.8,.55,.7],['i',q,.1,.36,0,.6,.3,.5],['i',k,.5,.1,.3,.4,.3,.4]]),matF,cog,1)}
  else inst(monta([['f','#efe6cc',0,.22,0,.16,.45,.16],['s','#e0452f',0,.46,0,.56,.36,.56],['s','#fff',.12,.6,.1,.1,.05,.1],['s','#fff',-.13,.6,-.06,.12,.05,.12]]),matV,cog,1);
  // blocos, pilares, torres
  const bl=[],pl=[],cx=[],mu=[];for(let i=0;i<W*L;i++){const X=(i%W+.5)*C,Z=(floor(i/W)+.5)*C;if(T[i]==='o')((i*7)%3?bl:cx).push([X,0,Z,1,floor(r()*4)*PI/2,0,(i*7)%3?tm.pedra:0xffffff]);if(T[i]==='m')mu.push([X,0,Z,1,floor(r()*4)*PI/2,0,tm.pedra]);if(T[i]==='P')pl.push([X,0,Z,1,floor(r()*4)*PI/2,0,tm.pedra]);if(T[i]==='t')torres.push({x:X,z:Z,i,bomb:X<W?0:1,hp:380,max:380,y:4.9,t:0})}
  inst(monta([['b','#8f9a86',0,.5,0,1.92,1,1.92],['b','#a9b498',0,1.02,0,2,.16,2],['b',tm.musgo,.3,1.11,-.2,1.2,.03,1.1,0,.4],['b','#4cc9c0',0,.55,.97,.7,.14,.02],['b','#4cc9c0',0,.55,.97,.14,.6,.02],['b','#4cc9c0',0,.55,-.97,.7,.14,.02],['b','#4cc9c0',0,.55,-.97,.14,.6,.02]]),matV,bl,1);
  const tb=[];for(const s of[-1,1])for(let k=0;k<4;k++){tb.push(['b',k%2?'#b07a42':'#c08a4e',-.72+k*.48,.54,s*.96,.45,1.06,.05],['b',k%2?'#a8733c':'#ba8448',s*.96,.54,-.72+k*.48,.05,1.06,.45])}
  tb.push(['b','#8a5a2e',0,.54,0,1.86,1.04,1.86],['b','#7d4f28',0,.98,.98,2,.18,.06],['b','#7d4f28',0,.12,.98,2,.18,.06],['b','#7d4f28',0,.98,-.98,2,.18,.06],['b','#7d4f28',.98,.98,0,.06,.18,2],['b','#7d4f28',-.98,.98,0,.06,.18,2],['b','#c08a4e',0,1.07,0,1.9,.07,1.9]);inst(monta(tb),matV,cx,1);
  inst(monta([['b','#8a9584',0,.3,0,1.98,.6,1.98],['b','#aab49c',0,2,0,1.5,3.2,1.5],['b','#8a9584',0,3.75,0,1.9,.5,1.9],['b',tm.musgo,.1,4.02,0,1.5,.08,1.5],['b','#4cc9c0',0,2.2,.77,.22,1.5,.03],['b','#4cc9c0',0,2.2,-.77,.22,1.5,.03],['b','#4cc9c0',.77,2.2,0,.03,1.5,.22],['b','#4cc9c0',-.77,2.2,0,.03,1.5,.22]]),matV,pl,1);
  if(mu.length){const p=[['b','#a39d86',0,1.45,0,2,2.9,2],['b','#7f8a72',0,.18,0,2.06,.36,2.06],['b','#c4bd9f',0,2.95,0,2.1,.2,2.1],['b',tm.musgo,.3,3.06,-.3,1.1,.03,1.2,0,.5]];for(const s of[-1,1])for(let k=0;k<5;k++){const q=(k%2?.45:-.45);p.push(['b',k%2?'#b3ac93':'#958f7a',q,.65+k*.48,s*1.0,.8,.38,.06],['b',k%2?'#958f7a':'#b3ac93',s*1.0,.65+k*.48,q,.06,.38,.8])}
    const muL=monta([['b','#a39d86',0,1.5,0,2,3,2],['b','#7f8a72',0,.18,0,2.06,.36,2.06],['b','#c4bd9f',0,2.95,0,2.1,.2,2.1]]),op={longe:muL,perto:gd?20:34};
    // casas: paredes do andar de cima, peitoril das janelas, lajes, telhado e escada
    const alto=[],peit=[],piso=[],telha=[],esc=[],base=[];
    if(LJ)for(let i=0;i<W*L;i++){const X=(i%W+.5)*C,Z=(floor(i/W)+.5)*C,t=T[i],g=floor(r()*4)*PI/2;if(t==='M'){mu.push([X,0,Z,1,g]);alto.push([X,3,Z,1,g])}if(t==='n'){mu.push([X,0,Z,1,g]);peit.push([X,3,Z])}
      const tem2=[1,-1,W,-W,0].some(d=>LJ[i+d]&2);if(LJ[i]&1)(tem2?piso:telha).push([X,3,Z]);if(LJ[i]&2)telha.push([X,6,Z]);
      if(RP[i]){esc.push([X,RB[i],Z,1,[0,-PI/2,PI/2,PI,0][RP[i]]]);if(RB[i])base.push([X,0,Z])}}
    inst(monta(p),matV,mu,1,165,op);
    if(alto.length)inst(monta(p),matV,alto,1,165,op);if(peit.length)inst(monta([['b','#a39d86',0,.5,0,2,1,2],['b','#c4bd9f',0,1.05,0,2.12,.12,2.12]]),matV,peit,1);
    const tab=(a,b,c)=>[['b',a,0,-.1,0,2,.2,2],...[-.75,-.25,.25,.75].map((x,i)=>['b',i%2?b:c,x,.008,0,.47,.016,1.98])];
    if(piso.length)inst(monta(tab('#e2c69a','#a87c4e','#99703f')),matV,piso,1,140);if(telha.length)inst(monta(tab('#e0b48c','#c0694a','#b05c3f')),matV,telha,1);
    if(esc.length){inst(monta([0,1,2,3,4].map(k=>['b',k%2?'#b08a5c':'#9a754a',0,.15*(k+1),.8-k*.4,1.9,.3*(k+1),.4])),matV,esc,1);inst(monta([['b','#8a6a44',0,.75,0,1.9,1.5,2]]),matV,base,1)}}
  const tg=monta([['b','#8f8a72',0,.35,0,2,.7,2],['f','#c9bf9c',0,2.1,0,1.7,3,1.7],['b','#a89a72',0,3.7,0,1.9,.4,1.9],['k','#d9a53a',.8,4.3,.8,.35,1,.35],['k','#d9a53a',-.8,4.3,.8,.35,1,.35],['k','#d9a53a',.8,4.3,-.8,.35,1,.35],['k','#d9a53a',-.8,4.3,-.8,.35,1,.35]]),tr=monta([['b','#8f8a72',0,.35,0,2,.7,2],['h','#c9bf9c',.3,.8,.2,1,.7,.9],['h','#a89a72',-.4,.75,-.3,.8,.7,.8]]);
  for(const t of torres){t.m=new THREE.Mesh(tg,matV);t.m.position.set(t.x,0,t.z);t.m.castShadow=true;t.g=[tg,tr];t.o=new THREE.Mesh(F.h,bas(0xffffff));t.o.position.set(t.x,4.9,t.z);t.o.scale.setScalar(.9);G.add(t.m,t.o)}
}

const mapa=tela(W*8,L*8,(g,w,h)=>{g.drawImage(chaoTela,0,0,w,h);for(let i=0;i<W*L;i++)if(H[i]>1){g.fillStyle=T[i]==='#'?tm.mapa:'#40524a';g.fillRect(i%W*8,floor(i/W)*8,8,8)}if(br)return;g.fillStyle='#c8371d';g.font='34px "Protest Strike",Impact';g.textAlign='center';for(const b of BOMBS)g.fillText(b.n,b.x*4,b.z*4+12)});
return{G,lod,agua,torres,mapa};
}
let POSTO,ENTRA,REUNE,MEIO; // por onde os bots passam em cada mapa, trocados por vaiMundo()
// lugares para segurar em cada bomb
const postos=()=>BOMBS.map(b=>{const o=[];for(let i=0;i<W*L;i++){const x=(i%W+.5)*C,z=(floor(i/W)+.5)*C;if(passa(i)&&T[i]!=='~'&&hypot(x-b.x,z-b.z)<11&&hypot(x-b.x,z-b.z)>3&&!solido(x,z,0,.45)&&livre(x,1.5,z,b.x,1,b.z))o.push({x,z})}return o});
function desmonta(m){cena.remove(m.G);m.G.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry)o.geometry.dispose();const t=o.material&&o.material.map;if(t){t.dispose();o.material.dispose()}});m.G=m.lod=m.agua=m.torres=m.mapa=null}
function vaiMundo(k){
  if(mundoK===k)return;if(!MUNDOS[k])MUNDOS[k]=k==='br'?mapaIlha():Object.values(MAPAS).find(q=>q.w===k).faz();const m=MUNDOS[k],tm=TEMAS[m.tema||'selva'];({W,L,T,H}=m);LJ=m.LJ||null;RP=m.RP||null;RB=m.RB||null;if(m.bombs){BOMBS.splice(0,2,...m.bombs);ENTRA=m.entra;REUNE=m.reune;MEIO=m.meio;POSTO=m.posto||(m.posto=postos())}
  // só o mapa do menu e o atual ficam montados, para não pesar na memória do celular
  for(const q in MUNDOS)if(q!==k&&q!=='classico'&&MUNDOS[q]&&MUNDOS[q].G)desmonta(MUNDOS[q]);if(!m.G)Object.assign(m,criaMundo(k==='br',tm,m.grande));
  cena.fog.color.set(tm.neblina);sol.color.set(tm.sol);if(cena.userData.ceu)cena.userData.ceu.material.color.set(tm.ceu);
  for(const q in MUNDOS)if(MUNDOS[q]&&MUNDOS[q].G)MUNDOS[q].G.visible=q===k;mundoK=k;agua=m.agua;mapaBase=m.mapa;TORRES.length=0;TORRES.push(...m.torres);
  BASE=m.base||{x:37,n:6,s:72};GRANDE=!!m.grande;NINHOS=m.ninho||[];if(S0.cr){S0.cr[0].position.set(BASE.x,4.4,BASE.n-2.6);S0.cr[1].position.set(BASE.x,4.4,BASE.s+3.5)}
  {const q=GRANDE?80:52,k=sol.shadow.camera;if(k.right!==q){k.left=k.bottom=-q;k.right=k.top=q;k.updateProjectionMatrix()}}
  sol.target.position.set(W,0,L);sol.position.set(W-26,62,L+8);S0.sombra=1;
}
S0.sombra=0;vaiMundo('classico');

// ---------- céu ----------
{const s=new THREE.Mesh(new THREE.SphereGeometry(200,24,14),bas(0xffffff,{side:THREE.BackSide,fog:false,depthWrite:false,map:tex(tela(1024,512,(g)=>{const d=g.createLinearGradient(0,0,0,300);d.addColorStop(0,'#2a86c9');d.addColorStop(.55,'#6cc9e0');d.addColorStop(1,'#d6f3d2');g.fillStyle=d;g.fillRect(0,0,1024,512);const r=rng(21);
  for(let n=0;n<13;n++){const x=r()*1024,y=110+r()*110,s=26+r()*40;for(const [dy,c]of[[7,'#a9d9dc'],[0,'#fffbe9']])for(let i=0;i<9;i++){g.fillStyle=c;for(const a of[0,-1024,1024]){g.beginPath();g.ellipse(x+a+(i-4)*s*.5,y+dy-(4-abs(i-4))*s*.12,s*.55,s*(.2+.07*(4-abs(i-4))),0,0,7);g.fill()}}}}))}));s.position.set(W,0,L);s.renderOrder=-1;cena.add(s);cena.userData.ceu=s}

// ---------- cristais das bases ----------
const CRIST=[];for(const [x,z]of[[37,3.4],[37,75.5]]){const m=new THREE.Mesh(F.h,new THREE.MeshLambertMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:.5,flatShading:true}));m.scale.set(2,3.4,2);m.position.set(x,4.4,z);cena.add(m);CRIST.push(m)}S0.cr=CRIST;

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

