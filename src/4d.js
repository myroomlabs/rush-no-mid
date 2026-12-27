// ===================== dragão da ilha: guarda uma arma lendária =====================
CAMPEOES.dragao={n:'Dragão do Mid',papel:'chefão',hp:3000,vel:1,h:3.1,cr:.62,r:1.25}; // fica fora de CH, então ninguém joga com ele
const TOCA=9,ALCANCE=19; // até onde ele sai do ninho e de onde ele enxerga
const ninhoM=monta((()=>{const p=[];for(let i=0;i<16;i++){const a=i/16*2*PI;p.push(['c',i%2?'#6b4a2f':'#7d5a38',cos(a)*2.1,.16,sin(a)*2.1,.24,1.1,.24,PI/2,a+.25*(i%3),0])}for(let i=0;i<26;i++){const a=i*2.4,d=sqrt(i/26)*1.7;p.push(['c',i%4?'#ffcb2e':'#ffe48a',cos(a)*d,.05+(1.7-d)*.13,sin(a)*d,.34,.07,.34,.2*(i%3-1),0,.2*(i%2)])}
  for(const [x,z,r] of[[2.9,1.2,.4],[-2.7,1.7,2],[-1.3,-2.9,1.1],[1.9,-2.6,2.7]]){p.push(['s','#efe6cd',x,.2,z,.42,.38,.46],['b','#2a2320',x+.1,.24,z-.2,.09,.1,.08],['b','#2a2320',x-.1,.24,z-.2,.09,.1,.08],['c','#efe6cd',x+.5,.07,z+.3,.09,.7,.09,PI/2,r,0])}return p})());
let dragM=null;
// abre a malha uma vez. Cada osso fica solto, com posição e giro prontos em cada quadro
function dragaoMalha(){if(dragM)return dragM;const D=DRAGAO,b=atob(D.d),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const nb=D.p.length;let o=0;const le=(T,n)=>{const a=new T(u.buffer,o,n);o+=n*T.BYTES_PER_ELEMENT;return a};
  const p=le(Int16Array,D.nv*3),ix=le(Uint16Array,D.ni),clips={};for(const k in D.c)clips[k]={d:D.c[k][0],n:D.c[k][1],a:le(Int16Array,D.c[k][1]*nb*7)};const n=le(Int8Array,D.nv*3),cr=le(Uint8Array,D.nv*3),si=le(Uint8Array,D.nv*4),sw=le(Uint8Array,D.nv*4),g=new THREE.BufferGeometry(),c=COR(0),cf=new Float32Array(D.nv*3);
  for(let i=0;i<D.nv;i++){c.setRGB(cr[i*3]/255,cr[i*3+1]/255,cr[i*3+2]/255,THREE.SRGBColorSpace);cf[i*3]=c.r;cf[i*3+1]=c.g;cf[i*3+2]=c.b}
  const A=(q,a,s,z)=>g.setAttribute(q,new THREE.BufferAttribute(a,s,z));A('position',Float32Array.from(p,x=>x/4096),3);A('normal',Float32Array.from(n,x=>x/127),3);A('color',cf,3);A('skinIndex',si,4);A('skinWeight',sw,4,true);g.setIndex(new THREE.BufferAttribute(ix,1));
  return dragM={g,clips,nb,inv:D.p.map(v=>new THREE.Matrix4().makeTranslation(-v[0],-v[1],-v[2])),n:new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x3a1210,emissiveIntensity:.5}),dor:new THREE.MeshLambertMaterial({vertexColors:true,emissive:0xa8402a,emissiveIntensity:.55})}}
const QA=new THREE.Quaternion(),QB=new THREE.Quaternion();
function posaDragao(m,k,u){const K=m.M.clips[k],lp=k==='voa',x=lp?(u%1+1)%1*K.n:clamp(u,0,1)*(K.n-1),a=floor(x)%K.n,b=lp?(a+1)%K.n:min(K.n-1,a+1),f=x-floor(x),s=m.liga;
  m.ossos.forEach((o,i)=>{const p=(a*m.M.nb+i)*7,q=(b*m.M.nb+i)*7,A=K.a;QA.set(A[p+3],A[p+4],A[p+5],A[p+6]).normalize();QB.set(A[q+3],A[q+4],A[q+5],A[q+6]).normalize();QA.slerp(QB,f);vp.set(A[p]+(A[q]-A[p])*f,A[p+1]+(A[q+1]-A[p+1])*f,A[p+2]+(A[q+2]-A[p+2])*f).divideScalar(4096);if(s<1){o.position.lerp(vp,s);o.quaternion.slerp(QA,s)}else{o.position.copy(vp);o.quaternion.copy(QA)}})}

// procura uma clareira dentro do primeiro círculo, longe das vilas e sem água nem parede em volta
function achaNinho(){const Z=S.zona?S.zona.pa:{x:W,z:L,r:70};let m=null,mp=-1e9;for(let n=0;n<500;n++){const a=R()*2*PI,d=sqrt(R())*Z.r*.8,cx=floor((Z.x+cos(a)*d)/C),cz=floor((Z.z+sin(a)*d)/C);if(cx<7||cz<7||cx>W-8||cz>L-8)continue;let ruim=0;for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){const q=hypot(i,j);if(q>5.2)continue;const k=(cz+j)*W+cx+i;if(!passa(k)||T[k]==='~'||LJ&&LJ[k]||H[k]>.1)ruim+=q<2.6?20:q<4?3:1}
  let vila=99;for(const l of LUGARES)vila=min(vila,hypot(l.x-(cx+.5)*C,l.z-(cz+.5)*C));const p=-ruim*2+min(vila,26)*.5+R();if(p>mp){mp=p;m=[(cx+.5)*C,(cz+.5)*C]}}return m}
function novoChefe(){tiraChefe();const p=achaNinho();if(!p)return;const [x,z]=p,vida=CAMPEOES.dragao.hp*(S.eq===4?1.9:S.eq===2?1.4:1);
  const c=S.chefe={monstro:1,k:'dragao',id:-1,time:99,nick:'Dragão do Mid',vivo:true,hp:vida,mx:vida,x,z,y:0,cx:x,cz:z,yaw:R()*6,pitch:0,vx:0,vy:0,vz:0,a:0,m:0,as:0,ouro:0,ult:0,itens:{capacete:1},ace:{},gran:{},mun:{},res:{},rar:{},quem:{},arm:0,esc:0,rk:0,bl:0,arma:'peixeira',ata:null,cd:2,t:0,calmo:0,rg:{}};c.y=chao(x,z,.5,.3);
  for(const k of['tc','stun','preso','lento','invis','visto','cego','dor','prot','sapo','merg','encanto','bolha'])c[k]=0;
  c.arma_=poeLoot('arma',pick(['fuzil','fuzil','enxame','trovao','carabina','rojao']),x,z,null,0,null,2);c.arma_.trava=1;
  if(HEADLESS)return;const M=dragaoMalha(),o=new THREE.Group(),ossos=M.inv.map(()=>new THREE.Bone()),sk=new THREE.Skeleton(ossos,M.inv),corpo=new THREE.SkinnedMesh(M.g,M.n);o.add(...ossos,corpo);corpo.frustumCulled=false;corpo.bind(sk,new THREE.Matrix4());
  const ninho=new THREE.Mesh(ninhoM,matV);ninho.position.set(x,c.y,z);const s=new THREE.Mesh(new THREE.CircleGeometry(1.7,20),bas(0x0c2a20,{transparent:true,opacity:.4,depthWrite:false}));s.rotation.x=-PI/2;cena.add(o,ninho,s);c.g={o,M,ossos,sk,corpo,ninho,s,liga:1};posaDragao(c.g,'voa',0)}
function tiraChefe(){const c=S.chefe;if(c&&c.g){cena.remove(c.g.o,c.g.ninho,c.g.s);c.g.sk.dispose()}S.chefe=null}
// cabeça à frente do corpo, então mirar nela vale mais
const cabChefe=c=>[c.x-sin(c.yaw)*.95,c.y+2.85,c.z-cos(c.yaw)*.95];
function acertaChefe(o,d,e,mx){const [x,y,z]=cabChefe(e),cx=x-o.x,cy=y-o.y,cz=z-o.z,b=cx*d.x+cy*d.y+cz*d.z,D=.66*.66-(cx*cx+cy*cy+cz*cz-b*b);if(D>0&&b>0&&b-sqrt(D)<mx)return{t:max(.01,b-sqrt(D)),cab:true};const t=cil(o,d,e.x,e.z,1.15,e.y+.1,e.y+2.7,mx);return t?{t,cab:false}:null}
function feriu(c,src){c.calmo=0;if(src&&src.id>=0){c.bravo=src;c.bravoT=S.agora;if(!src.time&&c.g)c.vistoT=S.agora}if(c.hp>0||!c.vivo)return;
  c.vivo=false;c.hp=0;c.morreu=S.agora;c.ata=null;const i=c.arma_;i.trava=0;i.ok=S.agora+.4;SOM.rugido(c);SOM.boom(c);bum(c.x,1.6,c.z,0xffcb2e,5);anel(c.x,c.y+.2,c.z,0xffcb2e,9,.9);
  [['item','couraca'],['cura','cura',2],['muni','muni'],['muni','muni'],['item',pick(['dente','cuia','mola'])]].forEach(([t,k,n],j)=>{const a=j/5*2*PI,x=c.cx+cos(a)*2.4,z=c.cz+sin(a)*2.4,l=idx(x,z)>=0&&passa(idx(x,z));poeLoot(t,k,l?x:c.cx,l?z:c.cz,n)});
  if(src&&src.id>=0){src.ult=100;if(src===EU)conta('dragao');some('feed',`<span class="${src.time?'b':'a'}">${esc(src.nick)}</span><i>derrubou</i><span class="b">${c.nick}</span>`,src===EU?'eu':'',6000)}
  const perto=EU.vivo&&dist(EU,c)<45;aviso(perto?'O dragão caiu':'',perto?`${nomeDe(i)} liberada no ninho`:`${src&&src.nick||'Alguém'} derrubou o dragão`,3)}
const foto_=c=>({time:99,id:-1,itens:{},ult:0,a:0,ouro:0,x:c.x,z:c.z,y:c.y,nick:c.nick});
// o bot só atira no dragão se foi até lá, se o time dele está nessa briga ou se virou o alvo
function encara(c){const q=S.chefe;return !!(q&&q.vivo&&(c.b.chefe||q.alvo===c&&dist(c,q)<16||q.bravo&&q.bravo.time===c.time&&S.agora-q.bravoT<4&&dist(c,q)<32))}
function vaiChefe(c){const q=S.chefe,b=c.b;if(!q||!q.vivo||!c.time||!c.prim||LV[c.prim]<3||c.hp<c.mx*.75||seca(c,c.prim)||dist(c,q)>65||foraZona(q,S.zona.pa)||!S.zona.n&&S.zona.t>28||R()>.1||Cs.filter(a=>a.b&&a.vivo&&a.b.chefe).length>=4)return false;const t=S.agora+45;for(const a of Cs)if(a.b&&a.time===c.time&&a.prim)a.b.chefe=t;return true}

function chefeUp(dt){const c=S.chefe;if(!c)return;if(!c.vivo)return;c.t+=dt;
  // ele não vira sapo, não é puxado e quase não fica preso
  c.sapo=c.encanto=c.merg=c.prot=c.bolha=0;c.dash=c.emp=null;c.stun=min(c.stun,.5);c.preso=min(c.preso,.6);
  for(const k of['stun','preso','lento','visto','cego','dor','invis'])c[k]=max(0,c[k]-dt);
  if(c.fogoT>0){c.fogoT-=dt;c.fq=(c.fq||0)-dt;if(c.fq<=0){c.fq=.5;dano(c,8,c.fogoC,{});if(!c.vivo)return}}
  if(!S.chefe.avisou&&S.agora>0&&EU.vivo&&!EU.queda&&(c.av=(c.av||0)+dt)>16){c.avisou=1;aviso('',`O dragão guarda uma arma lendária: ${nomeDe(c.arma_)}`,3.4)}
  // quando a zona engole o ninho ele vai embora com a arma
  if(hypot(c.cx-S.zona.x,c.cz-S.zona.z)>S.zona.r+3){c.vivo=false;c.fugiu=1;c.morreu=S.agora;tiraLoot(c.arma_);if(EU.vivo)aviso('','A zona chegou no ninho e o dragão foi embora',2.6);return}
  const doNinho=e=>hypot(e.x-c.cx,e.z-c.cz),bom=e=>e.vivo&&!e.queda&&!e.caido&&!(e.invis>0)&&!(e.merg>0);
  if((c.ve=(c.ve||0)-dt)<=0){c.ve=.25;const v=e=>livre(c.x,c.y+2.6,c.z,e.x,olhoY(e),e.z);let m=null,md=ALCANCE;for(const e of Cs)if(bom(e)){const d=doNinho(e);if(d<md&&v(e)){md=d;m=e}}
    const b=c.bravo;if(b&&bom(b)&&S.agora-c.bravoT<5&&doNinho(b)<42&&(!m||dist(b,c)<md+6)&&v(b))m=b;if(m!==c.alvo&&m&&!c.alvo&&c.calmo>3){SOM.rugido(c);anel(c.x,c.y+.3,c.z,0xff5a2a,5)}c.alvo=m}
  const a=c.alvo;if(!a){c.calmo+=dt;if(c.calmo>7)c.hp=min(c.mx,c.hp+c.mx*.06*dt)}else c.calmo=0;
  const A=c.ata;let ax=0,az=0;if(c.stun>0){c.vx=c.vz=0;return}
  if(a||!A){const q=a||{x:c.cx-sin(c.yaw)*3,z:c.cz-cos(c.yaw)*3};if(a){const g=(A&&A.k==='sopra'?1.1:A?1.8:4)*dt;c.yaw+=clamp(ang(atan2(c.x-q.x,c.z-q.z)-c.yaw),-g,g)}}
  if(A){A.t+=dt;ataca(c,A,dt);if(A.t>=A.T){c.ata=null;c.cd=rnd(.7,1.3)}}
  else{c.cd-=dt;if(a){const d=dist(c,a);if(c.cd<=0){const cerca=Cs.filter(e=>bom(e)&&dist(e,c)<4.6).length;c.ata=cerca&&(cerca>1||R()<.35)&&S.agora-(c.ven||-9)>8?(c.ven=S.agora,{k:'vento',t:0,T:1.4}):d<4.2?{k:'bate',t:0,T:1}:d<13.5&&R()<.65?{k:'sopra',t:0,T:2.5}:{k:'bola',t:0,T:1.1};if(c.ata.k!=='bate')SOM.rugido(c)}
      if(d>3.2&&!c.preso){ax=(a.x-c.x)/d;az=(a.z-c.z)/d}}
    else{const d=doNinho(c);if(d>.6){ax=(c.cx-c.x)/d;az=(c.cz-c.z)/d;c.yaw+=clamp(ang(atan2(-ax,-az)-c.yaw),-3*dt,3*dt)}}}
  const v=3.4*(c.lento>0?.5:1)*dt,nx=c.x+ax*v,nz=c.z+az*v,cabe=(x,z)=>!solido(x,z,c.y,.8)&&hypot(x-c.cx,z-c.cz)<=max(TOCA,doNinho(c));if(ax||az){if(cabe(nx,c.z))c.x=nx;if(cabe(c.x,nz))c.z=nz}c.y=lerp(c.y,chao(c.x,c.z,c.y+.4,.3),min(1,dt*8));
  // ninguém atravessa o corpo dele
  for(const e of Cs)if(e.vivo&&!e.queda&&abs(e.y-c.y)<2.6){const d=dist(e,c);if(d<1.55&&d>.01){const x=c.x+(e.x-c.x)/d*1.55,z=c.z+(e.z-c.z)/d*1.55;if(!solido(x,z,e.y,CAMPEOES[e.k].r)){e.x=x;e.z=z}}}}
const danoMonstro=(c,e,q)=>dano(e,q*(e===EU?lerp(.7,1.15,forca(1)):.75),foto_(c),{});
function ataca(c,A,dt){const passou=t=>A.t>=t&&A.t-dt<t,[bx,by,bz]=cabChefe(c);
  if(A.k==='bate'){if(passou(.42)){SOM.peixeira(c);ruido(c,.8,.25,700,1,'lowpass',150);for(const e of Cs)if(e.vivo&&!e.queda&&dist(e,c)<4.4&&abs(e.y-c.y)<2.6&&naFrente(c,e,.95)){danoMonstro(c,e,44);empurra(e,c,9,.25)}}}
  else if(A.k==='vento'){if(passou(.05))anel(c.x,c.y+.15,c.z,0xff5a2a,6,.6);if(passou(.65)){SOM.vento(c);SOM.boom(c);anel(c.x,c.y+.4,c.z,0xffe0b0,7,.5);po(c.x,c.y+.4,c.z,26,0xf2e3b8,8,.3,.7,1);if(dist(EU,c)<14)HUD.treme=.35;for(const e of Cs)if(e.vivo&&!e.queda&&dist(e,c)<6&&abs(e.y-c.y)<2.6){danoMonstro(c,e,18);empurra(e,c,17,.4);e.lento=max(e.lento,1.2)}}}
  else if(A.k==='sopra'){if(A.t<.7){if(R()<.5)po(bx,by,bz,1,0xffb040,1.2,.16,.4,-1)}else if(A.t<2.2){A.q=(A.q||0)-dt;const fx=-sin(c.yaw),fz=-cos(c.yaw);
        if(!HEADLESS)for(let i=0;i<3;i++){const k=ptI=(ptI+1)%NP,v=rnd(11,15),s=rnd(-.22,.22),x=fx*cos(s)-fz*sin(s),z=fz*cos(s)+fx*sin(s);Object.assign(PT[k],{x:bx+fx*.5,y:by-.15,z:bz+fz*.5,vx:x*v,vy:-2.4+rnd(-.8,.8),vz:z*v,l:.85,L:.85,s:rnd(.2,.42),g:-1});ptM.setColorAt(k,COR(pick([0xff5a1f,0xff9a2a,0xffd24a])));ptM.instanceColor.needsUpdate=true}
        if(A.q<=0){A.q=.25;ruido(c,.9,.35,1100,1,'bandpass',500);for(const e of Cs)if(bomAlvo(e)&&dist(e,c)<13&&naFrente(c,e,.34)&&abs(e.y-c.y)<2.8&&livre(bx,by,bz,e.x,e.y+1,e.z))danoMonstro(c,e,14)}}}
  else if(passou(.55)){const a=c.alvo||c.bravo;if(!a)return;const d=hypot(a.x-bx,a.z-bz)||1,v=19,t=d/v,x=a.x+a.vx*t*.6-bx,z=a.z+a.vz*t*.6-bz,y=a.y+.8-by,l=hypot(x,y,z);SOM.magia(c,220);
    proj({c,o:new THREE.Mesh(F.i,bas(0xff7a1f)),esc:.95,x:bx,y:by,z:bz,vx:x/l*v,vy:y/l*v,vz:z/l*v,r:.4,vida:3.2,up(p){po(p.x,p.y,p.z,2,R()<.5?0xffc040:0xff5a1f,1.6,.24,.4,-1)},fimP(p){bum(p.x,p.y,p.z,0xff7a1f,3);SOM.boom(p);for(const e of emVolta(p,3,Cs.filter(bomAlvo)))danoMonstro(c,e,lerp(40,18,hypot(e.x-p.x,e.z-p.z)/3))}})}}
const bomAlvo=e=>e.vivo&&!e.queda&&!(e.merg>0);

// ---------- desenho ----------
function pintaChefe(dt){const c=S.chefe;if(!c||!c.g)return;const g=c.g,dm=hypot(c.x-cam.position.x,c.z-cam.position.z),tm=S.agora-(c.morreu||0);g.ninho.visible=hypot(c.cx-cam.position.x,c.cz-cam.position.z)<90;const v=dm<110&&(c.vivo||tm<4.5);g.o.visible=v;g.s.visible=v&&!c.fugiu&&tm>=0&&(c.vivo||tm<3.4);if(!v)return;
  const A=c.ata;g.o.position.set(c.x,c.y+(c.fugiu?tm*tm*3+tm*2:!c.vivo?-max(0,tm-3.4)*1.6:0),c.z);g.o.rotation.y=c.yaw;g.s.position.set(c.x,c.y+.03,c.z);g.corpo.material=c.dor>0?g.M.dor:g.M.n;
  g.liga=min(1,dt*14)||1;if(!c.vivo&&!c.fugiu)posaDragao(g,'morre',tm/1.3);else if(A)posaDragao(g,A.k==='bate'?'bate':'sopra',A.k==='sopra'?A.t<.7?A.t/.7*.4:.4+.25*(A.t-.7)/1.5+(A.t>2.2?(A.t-2.2):0):A.t/A.T);else posaDragao(g,'voa',S.agora*(c.fugiu?1.6:.75))}
// barra de vida no alto da tela, só para quem está perto
function barraChefe(g,v){const c=S.chefe;if(!c||!c.vivo||!v.vivo||v.queda||dist(v,c)>(c.alvo||S.agora-(c.bravoT||-9)<6?45:26))return;const P=VW<VH,w=P?min(200,VW-242):min(340,VW*.42),h=13,x=P?VW-w-62:(VW-w)/2,y=P?45:47;g.fillStyle='#04201cd0';g.fillRect(x-3,y-3,w+6,h+6);g.fillStyle='#5a1c18';g.fillRect(x,y,w,h);g.fillStyle='#ff5a2a';g.fillRect(x,y,w*c.hp/c.mx,h);g.font='700 14px "Barlow Semi Condensed",sans-serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#04201c';g.strokeText(c.nick,x+w/2,y+h-2);g.fillStyle='#fff';g.fillText(c.nick,x+w/2,y+h-2)}
// carinha do dragão nos mapas
function carinha(g,x,y,r){g.save();g.translate(x,y);g.scale(r/10,r/10);g.lineJoin='round';g.fillStyle='#ff5a2a';g.strokeStyle='#04201c';g.lineWidth=3;g.beginPath();g.moveTo(-9,-11);g.lineTo(-4,-5);g.lineTo(4,-5);g.lineTo(9,-11);g.lineTo(9,1);g.lineTo(4,10);g.lineTo(-4,10);g.lineTo(-9,1);g.closePath();g.stroke();g.fill();g.fillStyle='#ffe04a';g.fillRect(-6,-1,4,3);g.fillRect(2,-1,4,3);g.restore()}
