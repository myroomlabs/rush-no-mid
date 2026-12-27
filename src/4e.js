// ===================== balão que leva todo mundo para a ilha =====================
const BAL_T=21,BAL_Y=60,BAL_V=9.6; // segundos de passeio, altura e velocidade
const vagaB=i=>[(i%5-2)*1.02,(floor(i/5)-1.5)*1.05]; // lugar de cada um no cesto
const cestoM=monta((()=>{const p=[['b','#8a5a2e',0,-.1,0,6,.2,5]];for(let i=0;i<4;i++){const y=.12+i*.26,c=i%2?'#a8713a':'#8f5c2c';p.push(['b',c,0,y,2.5,6.1,.24,.14],['b',c,0,y,-2.5,6.1,.24,.14],['b',c,3,y,0,.14,.24,5],['b',c,-3,y,0,.14,.24,5])}
  p.push(['b','#5a3a1c',0,1.16,2.5,6.3,.12,.24],['b','#5a3a1c',0,1.16,-2.5,6.3,.12,.24],['b','#5a3a1c',3,1.16,0,.24,.12,5.2],['b','#5a3a1c',-3,1.16,0,.24,.12,5.2]);
  for(const [a,b] of[[1,1],[1,-1],[-1,1],[-1,-1]])p.push(['b','#e6ddc4',a*2.75,3.1,b*2.25,.07,4.1,.07,0,0,0],['s','#d9c08a',a*3.12,.45,b*1.2,.5,.8,.5]);p.push(['c','#4a5056',0,4.5,0,1.1,.5,1.1],['b','#4a5056',0,4.3,0,5.6,.1,.1],['b','#4a5056',0,4.3,0,.1,.1,4.6]);return p})());
// lona em gomos coloridos
const lonaM=(()=>{const pf=[[1.5,5.2],[2.6,6.4],[4.6,8.6],[6.3,11.2],[7,13.8],[6.6,16.4],[5,18.7],[2.6,20.1],[0,20.6]],N=20,P=[],K=[],I=[],cs=['#ff5a2a','#f4f7ee','#ffcb2e','#f4f7ee','#2f9fd8'].map(c=>COR(c).clone());
  for(let s=0;s<N;s++)for(let r=0;r<pf.length-1;r++){const a=s/N*2*PI,b=(s+1)/N*2*PI,q=(i,g)=>[cos(g)*pf[i][0],pf[i][1],sin(g)*pf[i][0]],n=P.length/3,c=r===3?cs[4]:cs[s%4];for(const v of[q(r,a),q(r,b),q(r+1,b),q(r+1,a)]){P.push(...v);K.push(c.r,c.g,c.b)}I.push(n,n+2,n+1,n,n+3,n+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();return g})();
const lonaMat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:0x4a2a18,emissiveIntensity:.5});
const luzD=new THREE.Mesh(F.c,new THREE.MeshBasicMaterial({color:0xffcb2e,transparent:true,opacity:.4,depthWrite:false,fog:false}));luzD.visible=false;cena.add(luzD);

function tiraBalao(){if(S.balao&&S.balao.o)cena.remove(S.balao.o);S.balao=null;luzD.visible=false}
// a rota cruza a ilha em linha reta, passando perto do meio
function novoBalao(){tiraBalao();const a=R()*2*PI,dx=cos(a),dz=sin(a),l=rnd(-24,24),m=BAL_V*BAL_T/2;S.balao={t:-1,T:BAL_T,dx,dz,x0:W*C/2-dz*l-dx*m,z0:L*C/2+dx*l-dz*m,x:0,y:BAL_Y,z:0,yaw:atan2(-dx,-dz)};
  if(HEADLESS)return;const o=new THREE.Group(),f=new THREE.Mesh(LABA,matLaba);f.position.y=4.9;o.add(new THREE.Mesh(cestoM,matV),new THREE.Mesh(lonaM,lonaMat),f);o.visible=false;S.balao.f=f;S.balao.o=o;cena.add(o)}
const ondeB=(B,t)=>[B.x0+B.dx*BAL_V*t,B.z0+B.dz*BAL_V*t];
// momento em que a rota passa mais perto de um ponto
const horaB=(B,[x,z])=>((x-B.x0)*B.dx+(z-B.z0)*B.dz)/BAL_V;
function embarca(){const B=S.balao;B.t=0;const lider={};for(const c of Cs){c.balao=1;c.queda=1;c.para=false;c.vx=c.vy=c.vz=0;c.yaw=B.yaw;c.pitch=c===EU?-.22:0;if(!(c.time in lider))lider[c.time]=clamp(horaB(B,c.cai)-rnd(1.4,3),1.6,B.T-1);c.saltaT=min(B.T-.3,lider[c.time]+rnd(0,.9));
    if(!c.time&&c!==EU&&!EU.bot)c.saltaT=99}
  B.hora=clamp(horaB(B,EU.cai)-2,1.5,B.T-1);leva(B)}
function leva(B){[B.x,B.z]=ondeB(B,B.t);B.y=BAL_Y+sin(B.t*.8)*.5+max(0,B.t-B.T)**2*.4;const s=sin(B.yaw),k=cos(B.yaw);Cs.forEach((c,i)=>{if(!c.balao)return;const [a,b]=vagaB(i);c.x=B.x+a*k+b*s;c.z=B.z-a*s+b*k;c.y=B.y;c.vx=c.vz=0;if(c.bot)c.yaw=B.yaw+[.5,-.4,.2,-.7,.9][i%5]+sin(B.t*.7+i)*.25})}
function balaoUp(dt){const B=S.balao;if(!B||B.t<0)return false;B.t+=dt;leva(B);
  if(B.t<=B.T+dt){for(const c of Cs)if(c.balao&&(B.t>=B.T||c.bot&&B.t>=c.saltaT))salta(c);
    if(EU.balao){if(EU.faz&&EU.faz.k==='salta')salta(EU);else if(!B.dito&&B.t>=B.hora){B.dito=1;aviso('Pule agora','Seu destino está logo à frente',2);nota(0,.25,.12,880,0,'triangle');nota(0,.25,.2,1175,0,'triangle',.13)}}
    if((B.fg=(B.fg||0)-dt)<=0){B.fg=rnd(1.6,3);B.lab=.8;ruido(EU.balao?0:B,.4,.8,700,1,'bandpass',300)}}
  B.lab=max(0,(B.lab||0)-dt);
  // quem é do seu time mira onde você estiver indo
  if(EU.queda&&!EU.balao)for(const c of Cs)if(!c.time&&c.bot&&c.queda&&!c.balao&&c!==EU)c.cai=[EU.x+(c.id-2)*3,EU.z+3];
  if(B.t>B.T+7)tiraBalao();return !!S.balao&&B.t<B.T}
function salta(c){const B=S.balao;if(!c.balao||!B)return;c.balao=0;c.faz=null;c.fz=1;c.ar=true;c.vy=5;const [a]=vagaB(c.id),q=a<0?-1:1,k=cos(B.yaw),s=sin(B.yaw);c.x=clamp(c.x+k*q*1.6,10,W*C-10);c.z=clamp(c.z-s*q*1.6,10,L*C-10);c.vx=B.dx*8+k*q*5;c.vz=B.dz*8-s*q*5;po(c.x,c.y+.6,c.z,6,0xffffff,2,.25,.5,0);SOM.vento(c===EU?0:c);
  if(c===EU){aviso('Caindo na ilha','Use o direcional para ir até a luz amarela',2.6);voz(c,'forca');if(!c.time)for(const a of Cs)if(a!==c&&!a.time&&a.balao)a.saltaT=B.t+rnd(.15,1)}}

// ---------- desenho ----------
function pintaBalao(dt){const B=S.balao,q=EU&&EU.vivo&&EU.queda;luzD.visible=!!q;if(q){luzD.position.set(EU.cai[0],35,EU.cai[1]);luzD.scale.set(1.6,70,1.6)}if(!B||!B.o)return;B.o.visible=B.t>=0;B.o.position.set(B.x,B.y,B.z);B.o.rotation.set(sin(B.t*.9)*.012,B.yaw,sin(B.t*.7)*.015);const l=B.lab>0?1:.25;B.f.scale.set(2.4*l,(3+sin(B.t*40)*.5)*l,2.4*l)}
// por cima do ombro: longe no balão, para ver a turma, e perto na queda
let camQ=0;
function camQueda(c,dt){const B=S.balao,b=c.balao&&B,D=b?14:6.5;camQ=b&&B.t<.1?D:lerp(camQ||D,D,min(1,dt*2.5));const x=b?B.x:c.x,y=b?B.y+2.2:c.y+1.5,z=b?B.z:c.z,p=clamp(c.pitch,-1.2,.35);
  const cx=sin(c.yaw)*cos(p),cy=-sin(p),cz=cos(c.yaw)*cos(p);let d=camQ;if(!b&&c.y<9)d=max(1.2,min(d,ray(x,y,z,cx,cy,cz,d+.4)-.3));cam.position.set(x+cx*d,max(y+cy*d,.6),z+cz*d);cam.rotation.set(p,c.yaw,0)}
// linha da rota no mapa de escolher onde cair
function rotaBalao(g,e){const B=S.balao;if(!B)return;const [a,b]=ondeB(B,0),[c,d]=ondeB(B,B.T);g.save();g.lineCap='round';for(const [k,w] of[['#04201c',12],['#ffffff',5]]){g.strokeStyle=k;g.lineWidth=w;g.setLineDash([18,16]);g.beginPath();g.moveTo(a*e,b*e);g.lineTo(c*e,d*e);g.stroke()}g.setLineDash([]);
  const m=.12,x=clamp((a+(c-a)*m)*e,34,734),y=clamp((b+(d-b)*m)*e,40,720);g.translate(x,y);g.lineWidth=5;g.strokeStyle='#04201c';g.fillStyle='#ff5a2a';g.beginPath();g.arc(0,-8,20,PI*.9,PI*.1);g.lineTo(6,20);g.lineTo(-6,20);g.closePath();g.stroke();g.fill();g.fillStyle='#8a5a2e';g.fillRect(-7,24,14,10);g.strokeRect(-7,24,14,10);g.restore()}
