// ===================== som: tiros, recargas, vozes e música gravados, o resto sintetizado =====================
const CFG=Object.assign({champ:'brutus',sens:1,auto:1,som:1,pdl:0,vs:.8,vm:.5,fps:0},(()=>{try{return JSON.parse(localStorage.getItem('rnm.cfg'))||{}}catch(e){return{}}})());
const salva=()=>{try{localStorage.setItem('rnm.cfg',JSON.stringify(CFG))}catch(e){}};
CFG.meu=Object.assign({},MEU0,CFG.meu);CFG.skin=CFG.skin||{};
CFG.kit=Object.assign({prim:'fuzil',sec:'garrucha',itens:{couraca:1},gran:['granada','fumaca']},CFG.kit);
for(const s of'qex')if(!CH.includes(CFG.meu[s]))CFG.meu[s]=MEU0[s];
for(const k in EDIT)if(!EDIT[k][1][CFG.meu[k]])CFG.meu[k]=MEU0[k];
for(const k in EDCOR)if(!CORES[CFG.meu[k]])CFG.meu[k]=MEU0[k];
// ---------- código secreto: aqui só fica o resumo dele, nunca o texto ----------
const CHAVE='2f9917b5177d64587021bb2ae75a4c8e7a5bfeb3fb2effd88d448008424fb942';
// SHA-256 escrito à mão, porque crypto.subtle não existe em página sem https
function sha256(b){
  const K=sha256.K||(sha256.K=(()=>{const p=[];for(let n=2;p.length<64;n++)if(p.every(x=>n%x))p.push(n);const f=(x,e)=>{const q=x**e;return(q-floor(q))*4294967296|0};return{k:p.map(x=>f(x,1/3)),h:p.slice(0,8).map(x=>f(x,.5))}})()),n=b.length,m=new Uint8Array(((n+8>>6)+1)*64),v=new DataView(m.buffer),w=new Int32Array(64),h=[...K.h],g=(x,s)=>x>>>s|x<<32-s;
  m.set(b);m[n]=128;v.setUint32(m.length-4,n*8);
  for(let o=0;o<m.length;o+=64){let [A,B,C_,D,E,F_,G,I]=h;for(let i=0;i<64;i++){if(i<16)w[i]=v.getInt32(o+i*4);else{const x=w[i-15],y=w[i-2];w[i]=w[i-16]+(g(x,7)^g(x,18)^x>>>3)+w[i-7]+(g(y,17)^g(y,19)^y>>>10)}
    const t=I+(g(E,6)^g(E,11)^g(E,25))+(E&F_^~E&G)+K.k[i]+w[i]|0,u=(g(A,2)^g(A,13)^g(A,22))+(A&B^A&C_^B&C_)|0;I=G;G=F_;F_=E;E=D+t|0;D=C_;C_=B;B=A;A=t+u|0}
    [A,B,C_,D,E,F_,G,I].forEach((x,i)=>h[i]=h[i]+x|0)}
  const r=new Uint8Array(32),q=new DataView(r.buffer);h.forEach((x,i)=>q.setInt32(i*4,x));return r}
// repete o cálculo muitas vezes, para dar trabalho a quem tentar adivinhar
const resumo=t=>{let b=new TextEncoder().encode('rush-no-mid:'+t.toUpperCase().replace(/\s+/g,''));for(let i=0;i<20000;i++)b=sha256(b);return[...b].map(x=>x.toString(16).padStart(2,'0')).join('')};
const temSupremo=()=>CFG.sup===CHAVE;
function liberaSupremo(){if(temSupremo()&&!CLASSES.mecha.k.includes('supremo'))CLASSES.mecha.k.push('supremo')}
liberaSupremo();
if(!CH.includes(CFG.champ)&&CFG.champ!=='meu'&&!(CFG.champ==='supremo'&&temSupremo()))CFG.champ='brutus';
let AC=null,MG,NB,MM_,TB=null,TD=0; // TD: atraso que o mp3 ganha ao abrir, medido no primeiro tiro
function abre64(d,ac){const b=atob(d),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Promise((s,n)=>ac.decodeAudioData(u.buffer,s,n))}
function ligaSom(){try{if(!AC){AC=new (window.AudioContext||webkitAudioContext)();MG=AC.createGain();const k=AC.createDynamicsCompressor();MG.connect(k);k.connect(AC.destination);MM_=AC.createGain();MM_.connect(AC.destination);VB||carregaVoz();TB||abre64(TIROS.d,AC).then(x=>{TB=x;const d=x.getChannelData(0),n=x.sampleRate>>1;let i=0;while(i<n&&abs(d[i])<.25)i++;TD=i<n?max(0,i/x.sampleRate-TIROS.t.garrucha[0][0]-.004):0},()=>{});NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1}AC.resume();MG.gain.value=CFG.som?CFG.vs*.625:0;musica()}catch(e){AC=null}}
// ---------- vozes ----------
// ---------- música: uma no menu e outra na luta, trocando aos poucos ----------
const MUS={k:'',n:null,g:null,b:{},abre:{}};
function musica(){
  if(!AC||HEADLESS)return;const k=!CFG.vm?'':S.fase==='vivo'||S.fase==='fim'?'luta':'menu',t=AC.currentTime;MM_.gain.value=CFG.vm;
  if(k===MUS.k)return;if(k&&!MUS.b[k]){if(!MUS.abre[k]){MUS.abre[k]=1;let c=AC;try{c=new (window.OfflineAudioContext||webkitOfflineAudioContext)(2,1,32000)}catch(e){}abre64(MUSICAS[k].d,c).then(x=>{MUS.b[k]=x;musica()},()=>{})}return}
  if(MUS.n){MUS.g.gain.setTargetAtTime(0,t,.5);MUS.n.stop(t+2.5);MUS.n=null}
  MUS.k=k;if(!k)return;const n=AC.createBufferSource(),g=AC.createGain();n.buffer=MUS.b[k];n.loop=true;n.loopStart=.1;n.loopEnd=.1+MUSICAS[k].l;g.gain.setValueAtTime(0,t);g.gain.setTargetAtTime(k==='luta'?.42:.8,t,.7);n.connect(g);g.connect(MM_);n.start(t,.1);MUS.n=n;MUS.g=g}
// ---------- tiros e recargas gravados ----------
let nTiros=0; // quantos sons gravados tocam agora, para vinte pessoas atirando não virarem chiado
let abafa=1; // o silenciador baixa e escurece o som do tiro
function grava(p,k,v=1,tom=1,at=0){if(abafa<1){v*=abafa;tom*=1.25}
  if(!AC||!CFG.som||HEADLESS)return true;if(!TB)return false;if(p&&nTiros>13)return true;const s=saida(p,v);if(!s)return true;const l=TIROS.t[k],[o,d]=l[floor(R()*l.length)],r=tom*(.97+R()*.06),t=AC.currentTime+at,n=AC.createBufferSource();
  n.buffer=TB;n.playbackRate.value=r;s[0].gain.value=s[1];if(p){const q=hypot(p.x-cam.position.x,p.z-cam.position.z);if(q>9){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=max(700,15000/(1+q/9));n.connect(f);f.connect(s[0])}else n.connect(s[0])}else n.connect(s[0]);
  n.start(t,o+TD,d);nTiros++;n.onended=()=>nTiros--;return true}
let VB=null;const VOZ={n:0}; // VB é o áudio já aberto, n é quantas vozes tocam agora
function carregaVoz(){const b=atob(VOZES.d),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);AC.decodeAudioData(u.buffer,x=>{VB=x},()=>{})}
// cada campeão tem um grupo de trechos e um tom próprio
const TIMBRE={brutus:['h1',.88],lyra:['f',1],orin:['h4',.84],nihil:['h4',.72],kenzo:['h2',.96],vesper:['h3',1.1],mike:['r',.82],george:['r',1.2],supremo:['r',1]};
const corpoDe=c=>c.k==='meu'?CFG.meu.base:c.k;
function voz(c,e,v=1){
  if(!AC||!VB||!CFG.som||HEADLESS||c.monstro)return;const k=corpoDe(c),[g,tom]=TIMBRE[k]||TIMBRE.brutus,robo=g==='r',t=AC.currentTime;
  const l=e==='grito'&&robo?VOZES.t.x[k]||VOZES.t.x.george:(VOZES.t[g][e==='grito'?'forca':e]||(e==='morte'?VOZES.t.hm.morte:e==='abate'&&k==='nihil'?VOZES.t.n.abate:null));if(!l)return;
  // ninguém fala por cima de si mesmo, só a morte interrompe
  if(e!=='morte'&&(t<(c.falaAte||0)||VOZ.n>4))return;if(c.som)try{c.som.stop()}catch(_){}
  const s=saida(c===EU||c.x==null?0:c,v*(e==='morte'?1.5:1.1));if(!s)return;let i=floor(R()*l.length);if(l.length>1&&i===c.ult_voz)i=(i+1)%l.length;c.ult_voz=i;
  const [o,d]=l[i],n=AC.createBufferSource(),r=(e==='grito'&&robo?1.15:tom)*(.96+R()*.08);n.buffer=VB;n.playbackRate.setValueAtTime(r,t);let dur=d/r;
  if(robo&&e==='morte'){n.playbackRate.linearRampToValueAtTime(r*.35,t+dur*1.25);dur*=1.5} // a bateria vai acabando
  s[0].gain.value=s[1];n.connect(s[0]);if(robo&&e!=='grito')bipes(c,e);
  n.start(t,o,d);n.stop(t+dur+.05);VOZ.n++;c.som=n;c.falaAte=t+dur+(e==='dor'?.5:.25);n.onended=()=>{VOZ.n--;if(c.som===n)c.som=null}
}
// sonzinhos de robô: sobe quando está bem, desce quando apanha ou desliga
function bipes(c,e){const p=c===EU||c.x==null?0:c,b=corpoDe(c)==='mike'?620:980;if(e==='morte'){nota(p,.5,1.1,b,45,'sawtooth');ruido(p,.5,.5,3200,5,'bandpass',300);return}
  const m=e==='dor'?[1.5,.8]:e==='abate'?[1,1.25,1.7]:[1,1.5,1.2,2];m.forEach((x,i)=>nota(p,.16,.07,b*x,b*x*(e==='dor'?.7:1.12),'square',i*.075))}
// volume e lado conforme a posição em relação à câmera
function onde(p){if(!p)return[1,0];const dx=p.x-cam.position.x,dz=p.z-cam.position.z,d=hypot(dx,dz),y=cam.rotation.y;return[1/(1+d*d/160),d<1?0:clamp((dx*cos(y)-dz*sin(y))/d,-1,1)*.8]}
function saida(p,v){const [g,pn]=onde(p);if(g*v<.012)return null;const a=AC.createGain(),b=AC.createStereoPanner();b.pan.value=pn;a.connect(b);b.connect(MG);return[a,g*v]}
function ruido(p,v,dur,f,q=1,tipo='lowpass',f2){if(!AC||!CFG.som)return;const s=saida(p,v);if(!s)return;const t=AC.currentTime,n=AC.createBufferSource(),b=AC.createBiquadFilter();n.buffer=NB;n.loop=true;b.type=tipo;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+dur);s[0].gain.setValueAtTime(s[1],t);s[0].gain.exponentialRampToValueAtTime(.0008,t+dur);n.connect(b);b.connect(s[0]);n.start(t,R()*.8);n.stop(t+dur)}
function nota(p,v,dur,f,f2,tipo='sine',at=0){if(!AC||!CFG.som)return;const s=saida(p,v);if(!s)return;const t=AC.currentTime+at,o=AC.createOscillator();o.type=tipo;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);s[0].gain.setValueAtTime(.0008,t);s[0].gain.linearRampToValueAtTime(s[1],t+.008);s[0].gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(s[0]);o.start(t);o.stop(t+dur)}
const SOM={
  garrucha:p=>{ruido(p,.7,.16,2600,1,'lowpass',400);nota(p,.5,.09,220,70,'triangle')},matraca:p=>{ruido(p,.5,.09,3600,1,'lowpass',700);nota(p,.3,.05,300,110,'square')},
  bacamarte:p=>{ruido(p,1.1,.35,1700,1,'lowpass',160);nota(p,.9,.2,130,38,'triangle')},fuzil:p=>{ruido(p,.75,.15,3000,1,'lowpass',350);nota(p,.55,.09,170,55,'triangle')},
  trabuco:p=>{ruido(p,1,.28,2000,1,'lowpass',200);nota(p,.8,.16,150,45,'triangle')},besta:p=>{ruido(p,.4,.12,1600,3,'bandpass',500);nota(p,.4,.12,420,120,'triangle')},carabina:p=>{ruido(p,.9,.22,2600,1,'lowpass',260);nota(p,.6,.12,190,60,'triangle')},enxame:p=>{ruido(p,.6,.1,2200,1,'lowpass',300);nota(p,.5,.08,130,60,'square')},rojao:p=>{ruido(p,.9,.5,900,2,'bandpass',2600);nota(p,.7,.2,120,60,'sawtooth')},
  trovao:p=>{ruido(p,1.3,.8,2400,1,'lowpass',120);nota(p,1,.35,110,30,'sawtooth')},peixeira:p=>ruido(p,.3,.13,2500,2,'bandpass',700),
  acerto:()=>nota(0,.22,.06,1500,1100,'square'),cabeca:()=>{nota(0,.35,.12,2300,1500,'square');nota(0,.2,.2,3100,0,'sine')},matei:()=>{nota(0,.3,.12,660);nota(0,.3,.25,990,0,'sine',.09)},
  ai:()=>ruido(0,.5,.12,500),passo:p=>ruido(p,.13,.07,420),rec:p=>{ruido(p,.25,.05,3000,4,'bandpass');setTimeout(()=>ruido(p,.3,.05,1800,4,'bandpass'),260)},seco:()=>ruido(0,.2,.03,4000,5,'bandpass'),
  boom:p=>{ruido(p,2,1.1,900,1,'lowpass',50);nota(p,1.6,.6,90,24,'sine')},bip:p=>nota(p,.5,.08,1350,0,'square'),magia:(p,f=500)=>{nota(p,.35,.3,f,f*2.2,'triangle');ruido(p,.2,.3,f*4,3,'bandpass',f*9)},
  vento:p=>ruido(p,.8,1.4,400,3,'bandpass',1500),agua:p=>ruido(p,1,1.6,300,1,'lowpass',1400),rugido:p=>{nota(p,1.1,.9,120,45,'sawtooth');ruido(p,.6,.8,500,2,'bandpass',180)},
  ouro:()=>{nota(0,.18,.07,1200);nota(0,.18,.12,1700,0,'sine',.06)},rodada:()=>[330,440,554,659].forEach((f,i)=>nota(0,.28,.3,f,0,'triangle',i*.1)),perdeu:()=>[440,370,311,220].forEach((f,i)=>nota(0,.28,.35,f,0,'triangle',i*.14)),clique:()=>nota(0,.12,.04,800,1000,'triangle')
};
// as armas usam a gravação e só caem no som sintetizado enquanto ela não abriu
for(const k in TIROS.t)if(SOM[k]&&k!=='boom'){const f=SOM[k];SOM[k]=p=>{if(!grava(p,k,p?1.7:1.05))return f(p);if(k==='bacamarte')grava(p,'pump',.5,1,.42);else if(k==='trovao')grava(p,'pump',.5,.8,.6)}}
{const b=SOM.boom,r=SOM.rec,g=SOM.rojao;SOM.boom=p=>{grava(p,'boom',2.1)||b(p)};SOM.rojao=p=>{g(p);grava(p,'boominho',.7,1.5)};
// o ar que a arma branca corta e a pancada
SOM.branca=(p,k)=>{if(k==='serra'){ruido(p,.16,.14,1500,5,'bandpass',900);nota(p,.2,.14,92+R()*14,120,'sawtooth');return nota(p,.09,.13,184+R()*20,236,'square')}
  if(k==='espada'||k==='foice'||k==='martelo')return ruido(p,.45,.3,1100,1.6,'bandpass',300);if(k==='cajado'||k==='bastao')return ruido(p,.36,.19,1500,2,'bandpass',480);SOM.peixeira(p)};
SOM.bateu=(p,k)=>{if(k==='serra')return ruido(p,.25,.1,3400,3,'bandpass',2200);if(k==='frigideira'){nota(p,.5,.7,620,600,'sine');return nota(p,.3,.5,1540,1500,'sine')}
  if(k==='martelo'){ruido(p,.8,.22,700,1,'lowpass',120);return nota(p,.6,.2,120,40,'triangle')}if(k==='cajado'||k==='bastao')return ruido(p,.6,.09,900,2,'bandpass',500);ruido(p,.4,.1,3200,2,'bandpass',1500)};
SOM.rec=(p,k)=>{const w=ARMAS[k],T=w?w.rec:1.4;if(!TB||!w)return r(p);if(k==='bacamarte'){for(let i=0;i<3;i++)grava(p,'cart',.8,1.5,.1+i*(T-.8)/3);grava(p,'pump',.7,1,T-.45)}else if(k==='besta')grava(p,'pump',.55,.75,T-.5);else{grava(p,w.slot===2?'recP':'recR',1.7,1,.05);if(T>2.6)grava(p,'recR',1.5,.85,T-1.5)}}}
function fala(t){if(!CFG.som||HEADLESS)return;try{const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';u.pitch=.55;u.rate=1.05;u.volume=.9;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
let HEADLESS=false;

// ===================== efeitos =====================
const NP=320,PT=[];let ptI=0;const ptM=new THREE.InstancedMesh(F.h,bas(0xffffff),NP);ptM.frustumCulled=false;
for(let i=0;i<NP;i++){PT.push({l:0});O3.scale.setScalar(0);O3.updateMatrix();ptM.setMatrixAt(i,O3.matrix);ptM.setColorAt(i,COR(0xffffff))}cena.add(ptM);
function po(x,y,z,n,cor,vel=3,tam=.12,vida=.5,g=6){if(HEADLESS)return;if(n>3)n=Math.ceil(n*Q.po);const c=COR(cor);for(let i=0;i<n;i++){const k=ptI=(ptI+1)%NP,a=R()*2*PI,b=R()*2-1,q=sqrt(1-b*b)*vel*(.3+R()*.7);Object.assign(PT[k],{x,y,z,vx:cos(a)*q,vy:abs(b)*vel*.9,vz:sin(a)*q,l:vida*(.6+R()*.5),L:vida,s:tam*(.6+R()*.8),g});ptM.setColorAt(k,c)}ptM.instanceColor.needsUpdate=true}
function poUp(dt){for(let i=0;i<NP;i++){const p=PT[i];if(p.l<=0&&!p.v)continue;p.l-=dt;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.v=p.l>0;O3.position.set(p.x,p.y,p.z);O3.rotation.set(p.l*9,p.l*7,0);O3.scale.setScalar(p.v?p.s*min(1,p.l/p.L*2):0);O3.updateMatrix();ptM.setMatrixAt(i,O3.matrix)}ptM.instanceMatrix.needsUpdate=true}
let EF=[];
function ef(m,T,up){if(HEADLESS){return}cena.add(m);EF.push({m,t:0,T,up});}
function efUp(dt){EF=EF.filter(e=>{e.t+=dt;if(e.t>=e.T){cena.remove(e.m);return false}e.up&&e.up(e.t/e.T,e.m,dt);return true})}
const TR=[];for(let i=0;i<28;i++){const m=new THREE.Mesh(F.b,brilho(0xffe9a0,.8));m.visible=false;cena.add(m);TR.push(m)}let trI=0;
function rastro(a,b,cor,gr){if(HEADLESS)return;const m=TR[trI=(trI+1)%28];m.material.color.set(cor);m.visible=true;m.userData.t=gr?.16:.07;m.position.copy(a).lerp(b,.5);m.lookAt(b);const l=gr?.038:.025;m.scale.set(l,l,a.distanceTo(b))}
const clarao=new THREE.PointLight(0xffc060,0,9,1.6);cena.add(clarao);
function anel(x,y,z,cor,r,T=.5){const m=new THREE.Mesh(F.t,brilho(cor,.9));m.position.set(x,y,z);m.rotation.x=PI/2;ef(m,T,(k,o)=>{o.scale.set(r*2*k,r*2*k,1.5*(1-k)+.1);o.material.opacity=1-k})}
function bum(x,y,z,cor,r){const m=new THREE.Mesh(F.i,brilho(cor,.9));m.position.set(x,y,z);ef(m,.38,(k,o)=>{o.scale.setScalar(r*2*(1-(1-k)**3));o.material.opacity=.85*(1-k)});po(x,y,z,22,cor,r*2.4,.22,.6);anel(x,y,z,cor,r*1.2,.4)}

// ===================== estado =====================
const S={modo:'bomba',fum:[],fase:'menu',t:0,rod:0,pl:[0,0],atk:0,bomba:null,agora:0,alvo:0,vence:0};
let Cs=[],EU=null,Pj=[],Tr=[],Mu=[];
const DUR={compra:25,vivo:125,bomba:42,planta:3,desarma:5,fim:4.5,pega:.4,salta:.05,levanta:3.5},META=5;
const lvl=()=>min(8,floor(CFG.pdl/100));
// nível dos bots: 'auto' segue o elo nos dois times; nos fixos os aliados ficam no médio e só os inimigos mudam
const NIVEIS={auto:{n:'Pelo seu elo',pdl:1},facil:{n:'Fácil',k:.02,pdl:.5},medio:{n:'Médio',k:.35,pdl:1},dificil:{n:'Difícil',k:.5,pdl:1.5},insano:{n:'Insano',k:.75,pdl:2}};
if(!MODOS[CFG.modo]||MODOS[CFG.modo].oculto)CFG.modo='bomba';
if(!NIVEIS[CFG.nivel])CFG.nivel='auto';
const forca=time=>CFG.nivel==='auto'?lvl()/8:time?NIVEIS[CFG.nivel].k:NIVEIS.medio.k;
const DIF=(time=1)=>{const k=forca(time);return{rea:lerp(.75,.2,k),err:max(.008,lerp(.075,.014,k)),giro:lerp(3.4,10,k),dano:lerp(.5,1,k),cab:lerp(.04,.4,k)}};
const olhoY=c=>c.y+alt(c);
const brancaK=k=>BRANCAS[k==='meu'?CFG.meu.branca:BRANCA_DE[k]]||BRANCAS.faca,brancaDe=c=>brancaK(c.k),armaDe=c=>c.arma==='peixeira'?brancaDe(c):ARMAS[c.arma];
// classe Mecha: corpo de aço, não sangra, não queima e não vira sapo, mas toda cura rende menos
const mecha=c=>CLASSES.mecha.k.includes(c.k),rendeCura=c=>mecha(c)?.6:1;
const inerte=c=>c.caido>0||c.queda>0||c.stun>0||c.sapo>0||c.merg>0||c.encanto>0||c.carga>0; // não atira nem usa habilidade
const frente=c=>{const p=c.pitch+(c.rk||0);return V(-sin(c.yaw)*cos(p),sin(p),-cos(c.yaw)*cos(p))};
const rivais=c=>Cs.filter(e=>e.time!==c.time&&e.vivo),alvos=()=>S.chefe&&S.chefe.vivo?[...Cs,S.chefe]:Cs; // rivais são só jogadores, inimigos e alvos contam o dragão da ilha
const inimigos=c=>alvos().filter(e=>e.time!==c.time&&e.vivo&&!e.balao),amigos=c=>Cs.filter(e=>e.time===c.time&&e.vivo);

function novo(k,time,nick,bot,skin=0){
  const c={id:Cs.length,k,skin,time,nick,bot,a:0,m:0,as:0,ouro:900,ult:0,itens:{},gran:{},ace:{},res:{},rar:{},kits:0,kitT:0,caido:0,degrau:0,volta:0,prim:null,sec:'garrucha',mun:{},vivo:false,x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:0,rk:0,bl:0,passo:0,golpe:0,saca:0,fogo:0};
  c.g=boneco(k,time,skin);c.g.o.visible=false;cena.add(c.g.o);
  const s=new THREE.Mesh(new THREE.CircleGeometry(.5,16),bas(0x0c2a20,{transparent:true,opacity:.4,depthWrite:false}));s.rotation.x=-PI/2;c.sombra=s;cena.add(s);
  const bar=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(tela(256,64,g=>{g.font='700 30px "Barlow Semi Condensed",sans-serif';g.textAlign='center';g.lineWidth=6;g.strokeStyle='#04201c';g.fillStyle=time?'#ffb09c':'#cfeaff';g.strokeText(nick,128,26);g.fillText(nick,128,26);g.fillStyle='#04201c';g.fillRect(40,40,176,20)})),transparent:true,depthWrite:false}));
  bar.scale.set(1.5,.375,1);const f=new THREE.Sprite(new THREE.SpriteMaterial({color:time?0xff4a2a:0x3fb0ff,depthWrite:false}));f.center.set(0,.5);f.renderOrder=2;c.bar=bar;c.barF=f;cena.add(bar,f);
  if(bot)c.b={};Cs.push(c);return c;
}
function limpaTudo(){tiraChefe();tiraBalao();for(const c of Cs){soltaBoneco(c.g);cena.remove(c.sombra,c.bar,c.barF)}for(const m of Tr)cena.remove(m.o);for(const p of Pj)cena.remove(p.o);for(const e of EF)cena.remove(e.m);Cs=[];Pj=[];Tr=[];EF=[];desmuro(true);if(bombaM)bombaM.visible=false;for(const i of S.loot||[])tiraLoot(i);S.loot=null;S.zona=null;zonaM.visible=false}

// ---------- combate ----------
function dano(t,q,src,o={}){
  if(!t.vivo||t.merg>0||t.prot>0||S.fase==='compra'||S.fase==='fim')return;
  if(t.monstro){if(!src)return;if(dist(t,src)>38)q*=.3;if(src.bot)q*=.45}
  else if(src&&src.id>=0&&src.bot&&!S.pleno)q*=t===EU?DIF().dano:S.modo==='br'?(!src.time&&S.eq>1?.42:S.eq>1?.2:.24):.62; // briga entre bots é mais demorada
  if(src&&src!==t&&src.k)q*=CAMPEOES[src.k].forca||1;
  if(t.esc>0){const u=min(t.esc,q);t.esc-=u;q-=u}
  if(t.arm>0&&!o.puro){const u=min(t.arm,q*.45);t.arm-=u;q-=u}
  t.hp-=q;t.dor=.09;t.apanhou=S.agora;if(src&&src!==t){if(src.id>=0)t.quem[src.id]=S.agora;if(src.itens.dente)src.hp=min(src.mx,src.hp+q*.12*rendeCura(src));src.ult=min(100,src.ult+q*.09);
    if(t.b&&!(src.ace&&src.ace.sil&&R()<.5)){t.b.susto=S.agora;t.b.sx=src.x;t.b.sz=src.z}}
  if(src===EU){numero(t.x,olhoY(t)+.35,t.z,Math.round(q),o.cab);HUD.hit=o.cab?.22:.15;HUD.cab=o.cab;(o.cab?SOM.cabeca:SOM.acerto)()}
  if(t===EU&&src){HUD.dor=1;if(src!==t)HUD.setas.push({x:src.x,z:src.z,t:1.1});SOM.ai()}
  if(t.hp>0&&q>=5&&R()<(t===EU?.8:.5))voz(t,'dor',t===EU?.7:1);
  po(t.x,t.y+1.1,t.z,o.cab?7:4,CAMPEOES[t.k].robo?0xffd23f:0xff5a4a,2.5,.08,.4);
  if(t.monstro)return feriu(t,src);
  if(t.hp<=0){if(podeCair(t)){derruba(t,src,o);return}mata(t,t.caido&&t.algozC||src,o)}
}
const MULTI=['','','Dobradinha','Triplete','Quadra','PENTA'];
function mata(t,src,o){
  t.vivo=false;t.caido=0;t.hp=0;t.m++;voz(t,'morte');if(S.modo==='br')morreBR(t,src);if(src&&src!==t&&src.vivo&&R()<(src===EU?.6:.4))setTimeout(()=>{if(src.vivo)voz(src,'abate',.9)},450);t.morreu=S.agora;po(t.x,t.y+1,t.z,14,t.time?0xff6a4a:0x5ec0ff,4,.17,.9,4);anel(t.x,t.y+.1,t.z,t.time?0xff6a4a:0x5ec0ff,2);
  if(S.modo!=='br')t.volta=3.5;if(S.modo==='bomba'){t.prim=null;t.itens={};t.ace={};t.gran={};t.sec='garrucha'}
  if(S.modo==='corrida'&&src&&src!==t){if(o.w==='peixeira'&&t.degrau>0){t.degrau--;t.prim=null}src.degrau++;if(src.degrau<ESCADA.length)daArma(src);if(src===EU&&src.degrau<ESCADA.length)aviso(ESCADA[src.degrau]==='peixeira'?brancaDe(src).n:ARMAS[ESCADA[src.degrau]].n,`Arma ${src.degrau+1} de ${ESCADA.length}`,1.4)}
  if(src&&src!==t){src.a++;src.ouro+=300;src.ult=min(100,src.ult+30);src.seq=(S.agora-(src.ua||-99)<9?src.seq:0)+1;src.ua=S.agora;src.rk_=(src.rk_||0)+1;
    for(const i in t.quem)if(Cs[i]&&+i!==src.id&&S.agora-t.quem[i]<8&&Cs[i].time===src.time){Cs[i].as++;Cs[i].ouro+=150;Cs[i].ult=min(100,Cs[i].ult+12)}
    if(S.modo==='treino');else if(!S.sangue){S.sangue=1;aviso('Primeiro sangue',src.nick,2);fala('Primeiro sangue')}
    else if(src.seq>1){const m=MULTI[min(5,src.seq)];aviso(m,src.nick,2);fala(m)}
    if(src===EU){conta('abate',{w:o.w,cab:o.cab});SOM.matei();numero(t.x,olhoY(t)+.8,t.z,'+300',2)}
    if(S.modo==='treino');else if(R()<.16&&t.bot)chat(t,pick(FALAS.morre));else if(R()<.13&&src.bot)chat(src,pick(FALAS.mata))}
  feed(src,t,o);if(t===EU)HUD.obs=null;
}
// golpe de arma branca
const EFEITO={
  facao(c,e){e.sangT=2.6;e.sangC=c;e.sangF=0},cajado(c,e){e.sangT=2.1;e.sangC=c;e.sangF=1;po(e.x,e.y+1.1,e.z,10,0xff8a1f,3,.16,.4,-1)},
  foice(c,e,q){c.hp=min(c.mx,c.hp+q*.3*rendeCura(c));po(c.x,c.y+1,c.z,5,0x7dffb0,1.6,.1,.5,-1)},
  bastao(c,e){empurra(e,c,8,.18)},
  martelo(c,e){e.stun=max(e.stun,.4);anel(e.x,e.y+.1,e.z,0xffb43a,1.8);if(c===EU)HUD.treme=max(HUD.treme,.5)},
  serra(c,e){e.lento=max(e.lento,.35);po(e.x,e.y+1.1,e.z,2,0xffc040,3,.07,.25,1)},
  frigideira(c,e){e.stun=max(e.stun,.3)}};
function golpeia(c,w){
  c.gesto=min(.4,54/w.rpm);c.lado2=!c.lado2;SOM.branca(c===EU?0:c,w.k);const y=olhoY(c)-.35,l=[];
  for(const e of inimigos(c)){const d=dist(c,e),dx=e.x-c.x,dz=e.z-c.z;if(d>=w.melee||abs(e.y-c.y)>2.2||abs(ang(atan2(-dx,-dz)-c.yaw))>=(w.arco||.8))continue;
    if(d>1&&!e.monstro&&ray(c.x,y,c.z,dx/d,0,dz/d,d)<d-.3)continue;l.push([d,e])} // parede no meio segura o golpe
  l.sort((a,b)=>a[0]-b[0]);if(!w.varre)l.length=min(l.length,1);
  for(const [,e] of l){const co=!e.monstro&&abs(ang(e.yaw-c.yaw))<1,q=co?w.costas||w.dano*1.5:w.dano;dano(e,q,c,{cab:co,w:'peixeira'});if(!e.monstro&&EFEITO[w.k]&&(e.vivo||w.k==='foice'))EFEITO[w.k](c,e,q)}
  if(l.length)SOM.bateu(c===EU?0:c,w.k);
  else{for(const t of Tr)if(t.time!==c.time&&dist(t,c)<w.melee)danoTropa(t,w.dano*1.2,c);for(const t of TORRES)if(t.hp>0&&t.time!==c.time&&dist(t,c)<w.melee+.7)danoTorre(t,w.dano*.8,c)}
  return true;
}
function tiro(c){
  const w=armaDe(c),rd_=raro(c,c.arma).dano;if(c.tc>0||inerte(c)||c.rec>0)return false;c.kitT=0;
  if(w.pente&&!c.mun[c.arma]){recarrega(c);return false}
  c.tc=60/w.rpm/(c.sobre>0?1.6:1);c.tiroT=S.agora;c.invis=c.prot=0;if(w.melee)c.golpe=1;else c.recuo=1;
  if(w.melee)return golpeia(c,w);
  c.mun[c.arma]--;const y0=olhoY(c),o=V(c.x,y0,c.z),mv=hypot(c.vx,c.vz)/5.5,zoom=(c.mira||c.bot)&&w.mira===1,ponto=c.mira&&miraDe(c)>1,tra=c.ace.tracante,cor=tra?c.time?0xff4fd0:0x5dff5a:c.time?0xffa070:0xffeaa0;
  const esp=((zoom?.0006:w.esp)+mv*w.mov*(zoom?.5:1)+c.bl*(zoom?0:1))*(ponto?.6:c.ace.laser&&!zoom?.75:1)+(c.ar?.05:0);
  const bl_=ponto&&c===EU?0:.2,bf_=bl_?.7:1.8,boca=V(c.x+cos(c.yaw)*bl_-sin(c.yaw)*bf_,y0+(bl_?-.18:Math.tan(c.pitch)*bf_-.13),c.z-sin(c.yaw)*bl_-cos(c.yaw)*bf_); // mirando, o rastro sai do meio
  if(w.proj){lanca(c,30,{o:new THREE.Mesh(F.i,bas(0xffcb2e)),esc:.32,r:.3,vida:2.5,g:4,up(p){po(p.x,p.y,p.z,2,0xffa04a,1.2,.16,.45,-1)},fimP(p){explode(p,c,3.4,w.dano*rd_,'rojao')}})}
  const soma=new Map();
  for(let i=0;i<(w.proj?0:w.chumbos||1);i++){
    const d=frente(c),a=R()*2*PI,s=sqrt(R())*esp,lx=cos(c.yaw),lz=-sin(c.yaw);d.x+=lx*cos(a)*s;d.z+=lz*cos(a)*s;d.y+=sin(a)*s;d.normalize();
    let t=ray(o.x,o.y,o.z,d.x,d.y,d.z,130),alvo=null,cab=false,tor=ray.hit&&TORRES.find(q=>q.i===ray.c&&q.hp>0&&q.time!==c.time),bateu=ray.hit;
    for(const e of alvos()){if(e.time===c.time||!e.vivo)continue;const q=acerta(o,d,e,t,1);if(q){t=q.t;alvo=e;cab=q.cab;tor=null;bateu=false}}
    let tp=null;for(const m of Tr){if(m.time===c.time)continue;const q=cil(o,d,m.x,m.z,.4,m.y,m.y+1.2,t);if(q){t=q;tp=m;alvo=null;tor=null;bateu=false}}
    const f=V().copy(o).addScaledVector(d,t);if(i<4)rastro(boca,f,cor,tra);if(tra&&alvo&&!c.time)alvo.visto=max(alvo.visto||0,1.6);
    if(alvo){let q=w.dano*rd_*(cab?(alvo.itens.capacete?1+(w.hs-1)*.5:w.hs):1);if(w.queda)q*=clamp(1.35-t/w.queda,.15,1);const z=soma.get(alvo)||[0,false];soma.set(alvo,[z[0]+q,z[1]||cab])}
    else if(tp)danoTropa(tp,w.dano,c);else if(tor)danoTorre(tor,w.dano,c);
    if(bateu||tor)po(f.x-d.x*.1,f.y-d.y*.1,f.z-d.z*.1,w.chumbos?1:3,0xd9cfa8,2,.06,.3);
  }
  for(const [e,[q,cab]] of soma)dano(e,q,c,{cab,w:c.arma});
  const co_=c.ace.cabo?.67:1;c.rk=min(.16,c.rk+w.coice*co_*(zoom?.4:ponto?.75:1));c.bl=min(.045,c.bl+w.esp*.35);if(c===EU)EU.yaw+=(R()-.5)*w.coice*.5*co_;
  abafa=c.ace.sil?.32:1;SOM[c.arma](c===EU?0:c);abafa=1;if(!HEADLESS&&!c.ace.sil){clarao.position.copy(boca);clarao.intensity=14;c.fogo=.05}
  if(!c.mun[c.arma])recarrega(c);return true;
}
function cil(o,d,x,z,r,y0,y1,mx){const ex=o.x-x,ez=o.z-z,a=d.x*d.x+d.z*d.z,b=ex*d.x+ez*d.z,c=ex*ex+ez*ez-r*r,D=b*b-a*c;if(D<0||a<1e-6)return 0;let t=(-b-sqrt(D))/a;if(t<0){if(c>0)return 0;t=.01}const y=o.y+d.y*t;return t<mx&&y>y0&&y<y1?t:0}
function acerta(o,d,e,mx,inf){if(e.balao)return null;if(e.monstro)return acertaChefe(o,d,e,mx);if(e.merg>0)return null;const h=alt(e),r=(e.sapo>0?.23:CAMPEOES[e.k].cr)*inf,cx=e.x-o.x,cy=e.y+h+.03-o.y,cz=e.z-o.z,b=cx*d.x+cy*d.y+cz*d.z,D=r*r-(cx*cx+cy*cy+cz*cz-b*b);
  if(D>0&&b>0&&b-sqrt(D)<mx)return{t:max(.01,b-sqrt(D)),cab:true};const t=cil(o,d,e.x,e.z,CAMPEOES[e.k].r*inf,e.y+.05,e.y+h-.12,mx);return t?{t,cab:false}:null}
// no Battle Royale a munição acaba: c.res guarda a reserva de cada arma
const RESV={garrucha:36,trabuco:21,matraca:90,bacamarte:18,besta:8,fuzil:60,carabina:60,enxame:90,rojao:4,trovao:10};
// raridade da arma no Battle Royale: 0 comum, 1 rara, 2 lendária. c.rar guarda a de cada arma que a pessoa leva
const RARO=[{n:'',dano:1,pente:1,cor:0xdfe6e2},{n:'rara',dano:1.06,pente:1.2,cor:0x4db4ff},{n:'lendária',dano:1.12,pente:1.35,cor:0xffcb2e}];
const raro=(c,a)=>RARO[c.rar[a]||0],penteDe=(c,a)=>{const p=ARMAS[a].pente||0,q=Math.round(p*raro(c,a).pente);return p&&c.ace.pente?max(q+1,Math.round(q*1.2)):q};
// 1 luneta de sniper, 2 luneta curta, 3 red dot
const miraDe=c=>{const w=armaDe(c);return w.mira!==1&&c.ace.reddot&&w.pente&&!w.proj?3:w.mira||0};
const nomeArma=(a,r)=>ARMAS[a].n+(r?' '+(a==='rojao'?RARO[r].n.slice(0,-1)+'o':RARO[r].n):'');
const seca=(c,a)=>S.modo==='br'&&!c.mun[a]&&!(c.res[a]>0);
function semBala(c){const o=[c.prim,c.sec].find(a=>a&&a!==c.arma&&!seca(c,a))||'peixeira';if(c===EU&&S.agora-(c.avB||-9)>2){c.avB=S.agora;SOM.seco();aviso('',armaDe(c).n+' sem munição',1.6)}troca(c,o)}
function recarrega(c){const w=armaDe(c);if(!w.pente||c.rec>0||c.mun[c.arma]>=penteDe(c,c.arma))return;if(S.modo==='br'&&!(c.res[c.arma]>0)){if(!c.mun[c.arma])semBala(c);else if(c===EU)SOM.seco();return}c.rec=w.rec;c.mira=false;SOM.rec(c===EU?0:c,c.arma)}
function troca(c,a){if(c.caido||!a||a===c.arma||(a!=='peixeira'&&a!==c.prim&&a!==c.sec))return;c.arma=a;c.kitT=0;c.rec=0;c.tc=.35;c.mira=false;c.saca=.3}
function danoTropa(m,q,c){m.hp-=q;po(m.x,m.y+.6,m.z,3,0xffe2b8,2,.07,.3);if(c===EU){HUD.hit=.12;HUD.cab=0;SOM.acerto()}if(m.hp<=0&&!m.fim){m.fim=1;if(c){c.ouro+=50;c.ult=min(100,c.ult+4);if(c===EU){SOM.ouro();numero(m.x,m.y+1.2,m.z,'+50',2)}}}}
function danoTorre(t,q,c){t.hp-=q;if(c===EU){HUD.hit=.12;HUD.cab=0;SOM.acerto();numero(t.x,4,t.z,Math.round(q))}if(t.hp<=0){t.m.geometry=t.g[1];t.o.visible=false;H[t.i]=1.1;bum(t.x,2,t.z,0xffc860,3);SOM.boom(t);S.sombra=1;for(const a of amigos(c))a.ouro+=100;if(S.lol)S.extra[c.time]+=5;aviso('Torre destruída',S.lol?c.time?'+5 pontos para eles':'+5 pontos para o seu time':c.time?'Eles derrubaram a sua':'+100 de ouro pro time',2)}}

// ---------- visão ----------
// há fumaça entre os dois pontos?
function fumado(ax,ay,az,bx,by,bz){const dx=bx-ax,dy=by-ay,dz=bz-az,l=dx*dx+dy*dy+dz*dz||1;return S.fum.some(f=>{const t=clamp(((f.x-ax)*dx+(f.y-ay)*dy+(f.z-az)*dz)/l,0,1);return hypot(ax+dx*t-f.x,ay+dy*t-f.y,az+dz*t-f.z)<f.r*.85})}
function ve(c,e,fov=1.05){
  if(c.cego>0||!e.vivo||e.balao)return false;const d=dist(c,e);
  if(e.merg>0||e.invis>0&&d>2.6)return false;
  if(e.moita&&d>4.5&&!c.moita&&(e.ace.sil||S.agora-(e.tiroT||-9)>1)&&!(e.visto>0))return false;
  if(d>4&&abs(ang(atan2(c.x-e.x,c.z-e.z)-c.yaw))>fov)return false;
  const y=olhoY(c),h=alt(e);if(S.fum.length&&d>1.5&&fumado(c.x,y,c.z,e.x,e.y+h*.8,e.z))return false;return livre(c.x,y,c.z,e.x,e.y+h,e.z)||livre(c.x,y,c.z,e.x,e.y+h*.6,e.z);
}

// ---------- habilidades ----------
function proj(o){o.t=0;o.vida=o.vida||3;if(o.o)cena.add(o.o);Pj.push(o);return o}
const emVolta=(p,r,l)=>l.filter(e=>hypot(e.x-p.x,e.z-p.z)<r&&abs(e.y-p.y)<(LJ?2.6:4)); // na ilha há andares, então a explosão não passa pela laje
const lanca=(c,v,o)=>{const d=frente(c);return proj(Object.assign({c,x:c.x+d.x*.5,y:olhoY(c)-.15+d.y*.5,z:c.z+d.z*.5,vx:d.x*v,vy:d.y*v,vz:d.z*v,r:.3},o))};
const cel=(x,z)=>idx(x,z);
const explode=(p,c,r,d,w)=>{bum(p.x,p.y,p.z,0xff9a3f,r);SOM.boom(p);for(const e of emVolta(p,r+.3,inimigos(c)))dano(e,d*lerp(1,.4,min(1,hypot(e.x-p.x,e.z-p.z)/r)),c,{w})};
function cega(p,c){bum(p.x,p.y,p.z,0xffffff,5);nota(p,1.2,.5,1800,900,'square');for(const e of inimigos(c)){const d=hypot(e.x-p.x,e.z-p.z);if(d<28&&livre(p.x,p.y+.2,p.z,e.x,olhoY(e),e.z)&&(d<3||abs(ang(atan2(e.x-p.x,e.z-p.z)-e.yaw))<1.1)){e.cego=max(e.cego,2.4);if(c===EU)HUD.hit=.15}}}
// ---------- granadas ----------
function jogaGran(c,k){
  if(c.queda||!c.vivo||!c.gran[k]||inerte(c)||S.fase!=='vivo')return false;delete c.gran[k];if(c===EU)conta('gran');c.invis=c.prot=0;c.golpe=1;c.gesto=.45;c.saca=.25;SOM.peixeira(c);
  const vidro=k==='pinga',p=lanca(c,17,{o:new THREE.Mesh(vidro?F.c:F.i,bas(GRAN[k].cor)),esc:.24,r:vidro?.3:.05,vida:vidro?3:k==='granada'?1.5:1.2,g:11,quica:!vidro,fimP(p){
    if(k==='granada')explode(p,c,5,100,'granada');else if(k==='luz')cega(p,c);else if(k==='fumaca')fumaca(p);else fogueira(p,c)}});p.vy+=3;return true}
function fumaca(p){const y=chao(p.x,p.z,p.y+.4,.2),g=new THREE.Group(),f={x:p.x,y:y+1.2,z:p.z,r:.1};S.fum.push(f);ruido(p,.8,1.6,1200,1,'bandpass',300);
  for(let i=0;i<15;i++){const m=new THREE.Mesh(F.i,matFum),a=i*2.4,d=i?1.1+.75*(i%3):0;m.position.set(cos(a)*d,.2+(i%4)*.72,sin(a)*d);m.scale.setScalar(2.3+(i%3)*.5);g.add(m)}
  proj({c:EU,o:g,x:p.x,y,z:p.z,vx:0,vy:0,vz:0,vida:9,r:.1,fantasma:1,up(q){const s=min(1,q.t*2.5,(9-q.t)*1.2);g.scale.setScalar(max(.01,s));g.rotation.y=q.t*.12;f.r=3.1*s},fimP(){S.fum=S.fum.filter(x=>x!==f)}})}
function fogueira(p,c){const y=chao(p.x,p.z,p.y+.4,.2),g=new THREE.Group();ruido(p,1,.5,3500,1,'highpass');SOM.boom(p);for(let i=0;i<13;i++){const m=new THREE.Mesh(LABA,matLaba),a=i*2.4,d=sqrt(i/13)*2.7;m.position.set(cos(a)*d,0,sin(a)*d);m.rotation.y=a;g.add(m)}
  proj({c,o:g,x:p.x,y,z:p.z,vx:0,vy:0,vz:0,vida:6,r:.1,fantasma:1,tq:0,up(q,dt){g.children.forEach((m,i)=>m.scale.set(1.5,(1.4+sin(q.t*15+i)*.4)*min(1,(6-q.t)*2),1.5));if(R()<.5)po(q.x+rnd(-2,2),q.y+.3,q.z+rnd(-2,2),1,0xffb040,1,.12,.6,-3);q.tq-=dt;if(q.tq<=0){q.tq=.5;for(const e of emVolta(q,3,inimigos(c)))dano(e,9,c,{w:'pinga'})}}})}
const matFum=new THREE.MeshLambertMaterial({color:0xd3dad6});
function desmuro(tudo){Mu=Mu.filter(m=>{if(!tudo&&S.agora<m.f)return true;for(const [i,h] of m.c)H[i]=h;if(m.o){cena.remove(m.o)}for(const [i] of m.c)po((i%W+.5)*C,1.2,(floor(i/W)+.5)*C,10,0x93a07c,3,.25,.6);return false})}
const LAMINA=monta([['b','#dfe8ec',0,0,-1.55,.16,.05,1.9],['k','#dfe8ec',0,0,-2.65,.16,.34,.05,-PI/2],['b','#d9a53a',0,0,-.58,.5,.09,.1],['c','#5a3420',0,0,-.38,.07,.32,.07,PI/2]]),ADAGA=monta([['b','#e6eef2',0,0,-.16,.07,.02,.34],['k','#e6eef2',0,0,-.38,.07,.14,.02,-PI/2],['b','#ff3f3f',0,0,.03,.16,.04,.04],['c','#22262a',0,0,.12,.04,.16,.04,PI/2]]),
  MISSIL=monta([['c','#e8edf0',0,0,0,.13,.42,.13,PI/2],['k','#e0452f',0,0,-.29,.13,.17,.13,-PI/2],['b','#e0452f',0,0,.17,.34,.02,.12],['b','#e0452f',0,0,.17,.02,.34,.12]]),PEDRA=monta([['h','#5a4038',0,0,0,2.2],['h','#ff7a1f',.5,-.5,.3,1.5],['h','#ffcb2e',-.5,-.7,-.2,1.2]]),
  GELO=monta([['k','#c9f4ff',0,.42,0,.3,.95,.3],['k','#8fdcf5',.24,.28,.1,.2,.62,.2,.1,0,-.35],['k','#e8fbff',-.22,.25,-.08,.18,.55,.18,0,0,.35]]);
const aponta=(o,x,y,z)=>{const d=hypot(x,z);o.rotation.order='YXZ';o.rotation.set(atan2(y,d),atan2(-x,-z),0)};
// ponto do mapa para onde o campeão está olhando
const miraChao=(c,mx)=>{const d=frente(c),y=olhoY(c),t=max(.5,ray(c.x,y,c.z,d.x,d.y,d.z,mx)-.7);let x=c.x+d.x*t,z=c.z+d.z*t;if(solido(x,z,.1,.2)){x=c.x;z=c.z}return[x,chao(x,z,max(.1,y+d.y*t),.2),z]};
const naFrente=(c,e,a)=>abs(ang(atan2(c.x-e.x,c.z-e.z)-c.yaw))<a;
const HAB={
  brutus:{
    q(c){c.carga=.55;c.atrop={};c.mira=false;c.dash=null;ruido(c,.9,.4,500,1,'lowpass',120);SOM.vento(c)},
    e(c){SOM.rugido(c);c.esc=max(c.esc||0,50);c.escT=max(c.escT||0,5);anel(c.x-sin(c.yaw)*2,c.y+1,c.z-cos(c.yaw)*2,0xffd9a0,7,.5);for(const e of emVolta(c,8,inimigos(c)))if(naFrente(c,e,1)&&livre(c.x,olhoY(c),c.z,e.x,olhoY(e),e.z)){e.stun=max(e.stun,1.2);e.lento=2.5;dano(e,22,c,{w:'e'})}},
    x(c){const g=new THREE.Group();for(let i=0;i<2;i++){const m=new THREE.Mesh(LAMINA,matV);m.rotation.y=i*PI;g.add(m)}c.giro=4;SOM.rugido(c);
      proj({c,o:g,x:c.x,y:c.y,z:c.z,vx:0,vy:0,vz:0,vida:4,r:.1,fantasma:1,tq:0,up(p,dt){if(!c.vivo){p.vida=0;return}p.x=c.x;p.z=c.z;p.y=c.y+.95;g.rotation.y+=dt*15;if(R()<.5)po(p.x+cos(g.rotation.y)*2.2,p.y,p.z+sin(g.rotation.y)*2.2,1,0xfff0c0,1.5,.1,.3,0);p.tq-=dt;if(p.tq<=0){p.tq=.3;ruido(c,.35,.16,1800,2,'bandpass',500);for(const e of emVolta(c,3.1,inimigos(c)))if(livre(c.x,c.y+1.2,c.z,e.x,e.y+1.2,e.z))dano(e,21,c,{w:'x'})}}})}},
  lyra:{
    q(c){const d=frente(c),x=c.x+d.x*1.2,z=c.z+d.z*1.2,s=solido(x,z,c.y,.2),m=new THREE.Mesh(F.t,bas(0x9bd34d));m.rotation.x=PI/2;const px=s?c.x:x,pz=s?c.z:z;m.scale.set(1.3,1.3,.6);
      proj({c,o:m,x:px,y:chao(px,pz,c.y,.2)+.06,z:pz,vx:0,vy:0,vz:0,vida:70,r:.1,fantasma:1,trap:1,up(p){if(p.t<.8)return;const e=emVolta(p,1.15,inimigos(c))[0];if(e){e.preso=2;e.visto=3;dano(e,35,c,{w:'q'});p.vida=0;SOM.magia(p,250);anel(p.x,p.y,p.z,0x9bd34d,2)}}});SOM.magia(c,260)},
    e(c){anel(c.x,c.y+.3,c.z,0xffcb2e,32,.9);for(const e of emVolta(c,34,inimigos(c)))e.visto=4.5;SOM.magia(c,620)},
    x(c){const g=new THREE.Mesh(monta([['c','#8a5a2e',0,0,0,.09,2.4,.09,PI/2],['k','#ffcb2e',0,0,-1.4,.34,.6,.34,-PI/2],['k','#ff5a1f',0,0,1.1,.4,.6,.06,PI/2],['k','#ff5a1f',0,0,1.1,.06,.6,.4,PI/2]]),bas(0xffffff,{vertexColors:true}));g.rotation.order='YXZ';g.rotation.set(c.pitch,c.yaw,0);
      lanca(c,48,{o:g,r:1.1,vida:2.4,fantasma:1,fura:1,ja:{},up(p){po(p.x,p.y,p.z,2,0xffcb2e,1.5,.14,.4,0)},pega(e,p){if(p.ja[e.id])return;p.ja[e.id]=1;dano(e,115,c,{w:'x'})}});SOM.magia(c,340);ruido(c,.8,.5,1800,2,'bandpass',500)}
  },
  orin:{
    q(c){lanca(c,24,{o:new THREE.Mesh(F.i,bas(0xff8a1f)),esc:.5,r:.35,vida:2,g:5,up(p){po(p.x,p.y,p.z,2,0xffc040,1.5,.16,.35,-2)},fimP(p){bum(p.x,p.y,p.z,0xff7a1f,3);SOM.boom(p);for(const e of emVolta(p,3.2,inimigos(c))){dano(e,lerp(55,25,hypot(e.x-p.x,e.z-p.z)/3.2),c,{w:'q'});e.fogoT=2.5;e.fogoC=c}}});SOM.magia(c,300)},
    e(c){anel(c.x,c.y+.2,c.z,0x9fe8ff,7,.6);nota(c,.6,.5,1500,500,'triangle');ruido(c,.6,.7,5000,2,'bandpass',1500);for(let i=0;i<14;i++){const a=i/14*6.28+R()*.3,d=2+R()*4,x=c.x+cos(a)*d,z=c.z+sin(a)*d;if(solido(x,z,c.y,.2))continue;const m=new THREE.Mesh(GELO,matV);m.position.set(x,chao(x,z,c.y+.3,.2),z);m.rotation.y=a;ef(m,1.5,(k,o)=>o.scale.setScalar(1.3*min(1,k*9,(1-k)*5)))}
      for(const e of emVolta(c,7,inimigos(c)))if(livre(c.x,olhoY(c),c.z,e.x,olhoY(e),e.z)){e.preso=max(e.preso,1.6);e.lento=max(e.lento,3);dano(e,28,c,{w:'e'});po(e.x,e.y+.8,e.z,14,0xc9f4ff,2.5,.16,.7)}},
    x(c){const [x,y,z]=miraChao(c,34),m=new THREE.Mesh(PEDRA,matLaba);nota(c,.7,1.1,900,120,'sawtooth');for(let i=0;i<3;i++)setTimeout(()=>S.fase==='vivo'&&anel(x,y+.1,z,0xff5a1f,5,.45),i*330);
      proj({c,o:m,livreM:1,x,y:y+26,z,vx:0,vy:0,vz:0,vida:1.15,r:.1,up(p,dt){p.y=y+26*(1-p.t/1.15);m.position.set(x+(p.y-y)*.35,p.y,z);m.rotation.x+=dt*5;po(m.position.x,p.y+1,z,4,R()<.5?0xffb040:0xff5a1f,2.5,.4,.6,-2)},fimP(){bum(x,y+.6,z,0xff5a1f,5.4);bum(x,y+.6,z,0xffe0a0,3);SOM.boom({x,y,z});for(const e of emVolta({x,y,z},5.2,inimigos(c))){dano(e,lerp(140,70,hypot(e.x-x,e.z-z)/5.2),c,{w:'x'});e.fogoT=3;e.fogoC=c}if(EU&&hypot(EU.x-x,EU.z-z)<16)HUD.treme=max(HUD.treme||0,.6)}})}},
  nihil:{
    q(c){lanca(c,17,{o:new THREE.Mesh(F.i,bas(0x9a4ff0)),esc:.35,r:.35,vida:2,g:9,up(p){po(p.x,p.y,p.z,1,0x9a4ff0,1,.1,.4)},fimP(p){
      const m=new THREE.Mesh(F.c,bas(0x7a3fd0,{transparent:true,opacity:.5,depthWrite:false})),y=chao(p.x,p.z,p.y+.4,.2);SOM.agua(p);bum(p.x,y+.3,p.z,0x9a4ff0,2);
      proj({c,o:m,x:p.x,y:y+.05,z:p.z,vx:0,vy:0,vz:0,vida:5,r:.1,fantasma:1,tq:0,up(q,dt){const s=6.4*min(1,q.t*5,(5-q.t)*3);m.scale.set(s,.06,s);if(R()<.7){const a=R()*6.28,d=R()*3;po(q.x+cos(a)*d,q.y,q.z+sin(a)*d,1,0xc79aff,1.6,.2,.8,-1.5)}
        for(const e of emVolta(q,3.2,inimigos(c)))e.lento=max(e.lento,.4);q.tq-=dt;if(q.tq<=0){q.tq=.5;for(const e of emVolta(q,3.2,inimigos(c)))dano(e,8,c,{w:'q'})}}})}});SOM.magia(c,240)},
    e(c){lanca(c,25,{o:new THREE.Mesh(F.h,bas(0xd070ff)),esc:.45,r:.42,vida:1.5,up(p){po(p.x,p.y,p.z,2,0xd070ff,1.4,.12,.4,0)},pega(e){if(mecha(e)){po(e.x,e.y+1.1,e.z,16,0xffd23f,3.5,.08,.4);dano(e,8,c,{w:'e'});return}e.sapo=2.5;e.mira=false;e.faz=null;po(e.x,e.y+.8,e.z,24,0xd070ff,3.5,.2,.7,1);dano(e,8,c,{w:'e'});nota(e,.7,.12,170,110,'square');nota(e,.7,.16,190,100,'square',.17)}});SOM.magia(c,560)},
    x(c){const [x,y,z]=miraChao(c,20),g=new THREE.Group(),n=new THREE.Mesh(F.s,bas(0x0a0412));n.scale.setScalar(1.5);g.add(n);for(let i=0;i<3;i++){const m=new THREE.Mesh(F.t,brilho([0xb060ff,0x6a3fff,0xff7ae0][i],.9));m.scale.set(2.4+i*.9,2.4+i*.9,1);m.rotation.set(PI/2+(i-1)*.35,i*.4,0);g.add(m)}
      proj({c,o:g,x,y:y+1.3,z,vx:0,vy:0,vz:0,vida:3,r:.1,fantasma:1,tq:0,up(p,dt){g.scale.setScalar(min(1,p.t*4)*(1+sin(p.t*20)*.05));g.rotation.y+=dt*4;const a=R()*6.28,q=2+R()*4;po(p.x+cos(a)*q,p.y+rnd(-.8,1),p.z+sin(a)*q,2,0xb060ff,.8,.16,.5,0);
        for(const e of emVolta(p,7,inimigos(c))){const q=dist(e,p);if(q>1.2&&!(e.merg>0))e.emp={x:(p.x-e.x)/q*4.2,z:(p.z-e.z)/q*4.2,t:.06}}p.tq-=dt;if(p.tq<=0){p.tq=.5;nota(p,.5,.45,90,45,'sawtooth');for(const e of emVolta(p,3.5,inimigos(c)))dano(e,7,c,{w:'x'})}},
        fimP(p){bum(p.x,p.y,p.z,0xb060ff,5);SOM.boom(p);for(const e of emVolta(p,5,inimigos(c)))dano(e,65,c,{w:'x'})}});SOM.rugido(c)}},
  kenzo:{
    q(c){const d=frente(c),q=hypot(d.x,d.z)||1;c.dash={x:d.x/q,z:d.z/q,t:.3,chute:1};c.vy=max(c.vy,2.6);c.ar=true;SOM.vento(c)},
    e(c){for(const a of emVolta(c,9,amigos(c))){a.cura=(a.cura||0)+50;anel(a.x,a.y+.1,a.z,0x6dffb0,1.6,.8);if(a!==c)c.ult=min(100,c.ult+4)}SOM.magia(c,520);nota(c,.3,.5,784,1046);nota(c,.3,.7,988,1318,'sine',.12)},
    x(c){let m=null,md=17;for(const e of inimigos(c)){const d=dist(c,e);if(d<md&&!(e.merg>0||e.invis>0)&&naFrente(c,e,.8)&&livre(c.x,olhoY(c),c.z,e.x,olhoY(e),e.z)){m=e;md=d}}if(!m)return false;
      const ax=c.x-m.x,az=c.z-m.z,q=hypot(ax,az)||1,nx=m.x+ax/q*1.25,nz=m.z+az/q*1.25;po(c.x,c.y+1,c.z,18,0xffd870,3,.18,.5,0);if(!solido(nx,nz,m.y,.3)){c.x=nx;c.z=nz;c.y=chao(nx,nz,m.y+.4,.3)}c.yaw=atan2(c.x-m.x,c.z-m.z);m.stun=max(m.stun,1.3);let n=0;
      proj({c,o:null,x:m.x,y:m.y,z:m.z,vx:0,vy:0,vz:0,vida:1.2,r:.1,fantasma:1,tq:0,up(p,dt){if(!c.vivo||!m.vivo){p.vida=0;return}c.gesto=max(c.gesto||0,.2);p.tq-=dt;if(p.tq<=0&&n<7){p.tq=.14;n++;const f=n===7;po(m.x+rnd(-.3,.3),m.y+rnd(.7,1.5),m.z+rnd(-.3,.3),6,0xffd870,3,.16,.3,0);ruido(m,.6,.09,900,1,'lowpass',200);dano(m,f?40:17,c,{w:'x'});if(f){empurra(m,c,14,.3);bum(m.x,m.y+1,m.z,0xffd870,1.6);SOM.boom(m)}}}})}},
  vesper:{
    q(c){c.merg=.8;c.mira=false;c.rec=0;c.fogoT=c.preso=c.lento=0;po(c.x,c.y+.9,c.z,30,0x3a1420,3,.32,.8,-1);anel(c.x,c.y+.1,c.z,0xc02a3a,2.2);SOM.vento(c)},
    e(c){c.invis=4;SOM.magia(c,700);po(c.x,c.y+1,c.z,20,0xe02a22,3,.14,.6,1)},
    x(c){const ja={};SOM.peixeira(c);ruido(c,.7,.4,4200,3,'bandpass',900);for(let i=0;i<15;i++){const a=c.yaw+(i-7)*.085,p=c.pitch,dx=-sin(a)*cos(p),dy=sin(p),dz=-cos(a)*cos(p),m=new THREE.Mesh(ADAGA,matV);aponta(m,dx,dy,dz);
      proj({c,o:m,esc:1.5,x:c.x+dx*.5,y:olhoY(c)-.2+dy*.5,z:c.z+dz*.5,vx:dx*32,vy:dy*32,vz:dz*32,vida:1.1,r:.25,pega(e){ja[e.id]=(ja[e.id]||0)+1;if(ja[e.id]<=4)dano(e,34,c,{w:'x'})}})}}},
  mike:{
    q(c){const m=new THREE.Mesh(F.t,bas(0xffb03a));lanca(c,36,{o:m,esc:.55,r:.5,vida:.55,up(p){m.rotation.y=p.t*20;rastro(V(c.x,olhoY(c)-.4,c.z),V(p.x,p.y,p.z),0xffb03a)},pega(e){const d=dist(c,e);e.stun=max(e.stun,.9);e.faz=null;if(d>1.6)e.emp={x:(c.x-e.x)/d*24,z:(c.z-e.z)/d*24,t:(d-1.5)/24};dano(e,30,c,{w:'q'});nota(e,.7,.2,900,200,'square')}});nota(c,.5,.25,300,900,'square')},
    e(c){const d=frente(c),a=abs(d.x)>abs(d.z),x=c.x+(a?Math.sign(d.x)*4:0),z=c.z+(a?0:Math.sign(d.z)*4),cc=[];
      for(let i=-1;i<2;i++){const k=cel(x+(a?0:i*C),z+(a?i*C:0));if(k<0||H[k]>1.2)continue;const X=(k%W+.5)*C,Z=(floor(k/W)+.5)*C;if(Cs.some(e=>e.vivo&&abs(e.x-X)<1.5&&abs(e.z-Z)<1.5))continue;if(S.bomba&&abs(S.bomba.x-X)<1.2&&abs(S.bomba.z-Z)<1.2)continue;cc.push([k,H[k]])}
      if(!cc.length)return false;const g=new THREE.Group();for(const [k,h] of cc){H[k]=3.2;const m=new THREE.Mesh(monta([['b','#93a07c',0,1.4,0,1.96,3.2,1.96,0,rnd(-.05,.05)],['b','#6f7d6d',.2,2.9,.1,1.7,.7,1.7,.1,.4],['b','#4cc9c0',0,1.8,.99,.16,1.4,.03],['b','#4cc9c0',0,1.8,-.99,.16,1.4,.03]]),matV);m.position.set((k%W+.5)*C,h,(floor(k/W)+.5)*C);g.add(m);po(m.position.x,.3,m.position.z,9,0x93a07c,4,.25,.6)}
      ef(g,.25,(k,o)=>o.scale.y=k);if(!HEADLESS){const f=EF.pop();EF.push({m:new THREE.Group(),t:0,T:.25,up:k=>g.scale.y=min(1,k*1.05)})}Mu.push({c:cc,f:S.agora+8,o:g});SOM.boom(c)},
    x(c){c.esc=max(c.esc||0,90);c.escT=7;anel(c.x,c.y+.4,c.z,0x7fe8ff,10,.6);anel(c.x,c.y+1.2,c.z,0xffffff,8,.4);bum(c.x,c.y+1,c.z,0x7fe8ff,3);nota(c,1,.6,1200,60,'sawtooth');ruido(c,1,.7,5000,2,'bandpass',300);
      for(const e of emVolta(c,10,inimigos(c)))if(livre(c.x,olhoY(c),c.z,e.x,olhoY(e),e.z)){e.stun=max(e.stun,2);rastro(V(c.x,c.y+1.3,c.z),V(e.x,e.y+1.2,e.z),0xbff6ff);po(e.x,e.y+1.2,e.z,18,0x9ff0ff,3,.13,.7,0);dano(e,55,c,{w:'x'})}}},
  george:{
    q(c){c.acel=3.5;c.lento=0;SOM.magia(c,300);po(c.x,c.y+.6,c.z,20,0xff8a1f,4,.2,.6,-1)},
    e(c){c.sobre=4;c.rec=0;if(ARMAS[c.arma].pente)c.mun[c.arma]=armaDe(c).pente;po(c.x,c.y+1,c.z,20,0xffe03a,3,.14,.6,-1);nota(c,.5,.35,200,1400,'square')},
    x(c){for(let i=0;i<8;i++){const m=new THREE.Mesh(MISSIL,matV),a=c.yaw+rnd(-.9,.9);let alvo=null;
      proj({c,o:m,x:c.x,y:c.y+2,z:c.z,vx:-sin(a)*4,vy:9+R()*3,vz:-cos(a)*4,vida:3.4,r:.45,esc:1.4,up(p,dt){if(p.t>.35){if(!alvo||!alvo.vivo){let md=1e9;for(const e of inimigos(c)){if(e.invis>0||e.merg>0)continue;const d=dist(p,e)*(.7+((e.id*7+i*3)%5)*.15);if(d<md&&d<38&&livre(p.x,p.y,p.z,e.x,e.y+1.2,e.z)){md=d;alvo=e}}}
        let tx=-sin(c.yaw)*20,ty=-6,tz=-cos(c.yaw)*20;if(alvo){tx=alvo.x-p.x;ty=alvo.y+1-p.y;tz=alvo.z-p.z}const q=hypot(tx,ty,tz)||1,k=min(1,dt*6),v=17;p.vx=lerp(p.vx,tx/q*v,k);p.vy=lerp(p.vy,ty/q*v,k);p.vz=lerp(p.vz,tz/q*v,k)}aponta(m,p.vx,p.vy,p.vz);po(p.x,p.y,p.z,1,0xffc070,.8,.18,.5,-1)},
        fimP(p){explode(p,c,2.1,34,'x')}})}ruido(c,1,.8,900,2,'bandpass',2600)}},
  supremo:{
    q(c){const d=frente(c),q=hypot(d.x,d.z)||1,ja=new Set();c.dash={x:d.x/q,z:d.z/q,t:.28};c.vy=max(c.vy,1.6);c.ar=true;c.preso=c.lento=0;SOM.vento(c);nota(c,.4,.3,260,900,'sawtooth');
      proj({c,o:null,x:c.x,y:c.y,z:c.z,vx:0,vy:0,vz:0,vida:.34,r:.1,fantasma:1,up(p){if(!c.vivo){p.vida=0;return}p.x=c.x;p.y=c.y;p.z=c.z;po(c.x,c.y+1,c.z,4,R()<.5?0x35d8ff:0x2f6fff,1.6,.2,.45,0);
        for(const e of emVolta(c,2.3,inimigos(c)))if(!ja.has(e)&&livre(c.x,c.y+1.2,c.z,e.x,e.y+1.2,e.z)){ja.add(e);dano(e,50,c,{w:'q'});if(!e.monstro)empurra(e,c,8,.2);po(e.x,e.y+1.1,e.z,12,0x9ff0ff,3.5,.14,.4,0);SOM.branca(c===EU?0:c,'katana')}}})},
    e(c){c.esc=max(c.esc||0,120);c.escT=max(c.escT||0,6);anel(c.x,c.y+.4,c.z,0x35d8ff,6,.45);anel(c.x,c.y+1.2,c.z,0xffcb2e,5,.35);bum(c.x,c.y+1,c.z,0x35d8ff,2.4);nota(c,.7,.4,320,960,'triangle');
      for(const e of emVolta(c,6,inimigos(c)))if(livre(c.x,olhoY(c),c.z,e.x,olhoY(e),e.z)){dano(e,30,c,{w:'e'});if(!e.monstro){e.stun=max(e.stun,.5);empurra(e,c,15,.32)}}},
    x(c){const g=new THREE.Group();for(const [m,l] of [[bas(0xffffff),.055],[brilho(0x35d8ff,.75),.13],[brilho(0x2f6fff,.4),.24]]){const q=new THREE.Mesh(TUBO,m);q.scale.set(l,l,1);g.add(q)}SOM.rugido(c);nota(c,.9,2.6,180,520,'sawtooth');
      proj({c,o:g,x:c.x,y:c.y,z:c.z,vx:0,vy:0,vz:0,vida:2.6,r:.1,fantasma:1,tq:0,up(p,dt){if(!c.vivo||c.stun>0||c.sapo>0){p.vida=0;return}
        // mira pelos olhos, mas o raio sai do V do peito
        const d=frente(c),y=olhoY(c),l=ray(c.x,y,c.z,d.x,d.y,d.z,60),eu=c===EU,f=eu?1.1:.35,de=V(c.x-sin(c.yaw)*f,c.y+(eu?1.3:1.42),c.z-cos(c.yaw)*f),ate=V(c.x+d.x*l,y+d.y*l,c.z+d.z*l);
        p.x=(de.x+ate.x)/2;p.y=(de.y+ate.y)/2;p.z=(de.z+ate.z)/2;g.position.set(p.x,p.y,p.z);g.lookAt(ate);const s=min(1,p.t*8,(2.6-p.t)*6)*(1+sin(p.t*60)*.12);g.scale.set(eu?s*.45:s,eu?s*.45:s,max(.1,de.distanceTo(ate)));
        po(ate.x-d.x*.2,ate.y-d.y*.2,ate.z-d.z*.2,2,0x9ff0ff,3,.14,.35,0);p.tq-=dt;if(p.tq<=0){p.tq=.13;ruido(c,.35,.14,2600,3,'bandpass',900);if(c===EU)HUD.treme=max(HUD.treme||0,.18);const o=V(c.x,y,c.z);for(const e of inimigos(c))if(acerta(o,d,e,l+.4,1.7))dano(e,16,c,{w:'x'})}}})}}
};
const TUBO=new THREE.CylinderGeometry(1,1,1,10,1,true).rotateX(PI/2);
aplicaMeu();
const matLaba=bas(0xffffff,{vertexColors:true});
const CDM={q:'cq',e:'ce'};
function usa(c,s){
  if(!c.vivo||inerte(c)||S.fase!=='vivo')return false;
  if(s==='x'){if(c.ult<100)return false}else if(c[CDM[s]]>0)return false;
  c.invis=0;
  if(HAB[c.k][s](c)===false)return false;c.kitT=0;
  if(s==='x'){c.ult=0;aviso('',`${c.nick} soltou ${CAMPEOES[c.k].x.n}`,1.6)}else c[CDM[s]]=CAMPEOES[c.k][s].cd*(c.itens.cuia?.75:1);
  if(c===EU){conta('hab');if(s==='x')conta('ult')}c.golpe=1;c.gesto=.5;voz(c,s==='x'?'grito':'forca',.9);return true;
}
function projUp(dt){
  const velhos=Pj;Pj=[];const ficam=velhos.filter(p=>{
    p.t+=dt;let fim=p.t>=p.vida;
    if(!fim&&!p.livreM){if(p.g)p.vy-=p.g*dt;const v=hypot(p.vx,p.vy,p.vz);
      if(v>.01){const q=v*dt;if(!p.fantasma){const y=p.solo?p.y+1:p.y;const t=ray(p.x,y,p.z,p.vx/v,p.vy/v,p.vz/v,q+.2);if(ray.hit&&t<q+.2){if(p.quica){const nx=solido(p.x+p.vx*dt*2,p.z,y,.1),nz=solido(p.x,p.z+p.vz*dt*2,y,.1);if(nx)p.vx*=-.7;if(nz)p.vz*=-.7;if(!nx&&!nz){p.vy=abs(p.vy)*.45;p.vx*=.7;p.vz*=.7}}else{p.x+=p.vx/v*max(0,t-.1);p.y+=p.vy/v*max(0,t-.1);p.z+=p.vz/v*max(0,t-.1);fim=true}}}
        if(!fim){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt}}
      if(!fim&&p.pega||p.fimP&&!p.quica&&!p.livreM)for(const e of inimigos(p.c)){if(e.merg>0)continue;if(hypot(e.x-p.x,e.z-p.z)<p.r+.45&&p.y>e.y-.2-p.r&&p.y<olhoY(e)+.4+p.r){p.pega&&p.pega(e,p);if(!p.fura){fim=true;break}}}}
    if(!fim&&p.up){p.up(p,dt);if(p.t>=p.vida)fim=true}
    if(p.o&&!p.livreM){p.o.position.set(p.x,p.y,p.z);if(p.esc)p.o.scale.setScalar(p.esc)}
    if(p.trap&&p.o)p.o.visible=p.c.time===0||dist(p,EU)<7;
    if(fim){p.fimP&&p.fimP(p);p.o&&cena.remove(p.o);return false}return true});Pj=ficam.concat(Pj);
}

// ---------- corpo: movimento comum ----------
function anda(c,dx,dz,dt){
  if(c.balao)return; // quem leva é o balão
  const w=armaDe(c);let v=5.5*CAMPEOES[c.k].vel*w.vel*(c.itens.bota?1.1:1)*(c.lento>0?.5:1)*(c.invis>0?1.2:1)*(c.acel>0?1.4:1)*(c.embalo>0?1.4:1)*(c.giro>0?1.25:1)*(c.merg>0?1.7:1)*(c.sapo>0?.6:1)*(c.encanto>0?.5:1)*(c.mira?miraDe(c)===3?.75:.5:1)*(c.queda?2.75:1)*(c.caido?.22:1)*(c.kitT>0?.55:1);
  if(c.stun>0||c.preso>0||c.faz)dx=dz=0;const k=min(1,dt*(c.ar?3:12));c.vx+=(dx*v-c.vx)*k;c.vz+=(dz*v-c.vz)*k;
  let mx=c.vx*dt,mz=c.vz*dt;if(c.dash){mx=c.dash.x*30*dt;mz=c.dash.z*30*dt;c.dash.t-=dt;if(c.dash.chute)for(const e of inimigos(c))if(c.dash.chute&&dist(c,e)<1.7&&abs(e.y-c.y)<2&&!(e.merg>0)){c.dash.chute=0;c.dash.t=0;e.stun=max(e.stun,.6);dano(e,48,c,{w:'q'});empurra(e,c,15,.32);bum(e.x,e.y+1,e.z,0xffd870,1.3);SOM.boom(e)}po(c.x,c.y+.4,c.z,2,0xf2e3b8,2,.18,.4,1);if(c.dash.t<=0)c.dash=null}
  if(c.carga>0){c.stun=c.lento=c.preso=0;mx=-sin(c.yaw)*13*dt;mz=-cos(c.yaw)*13*dt;c.vx=mx/dt*.5;c.vz=mz/dt*.5;po(c.x,c.y+.3,c.z,2,0xd9cfa8,3,.2,.5,1);
    for(const e of inimigos(c))if(!c.atrop[e.id]&&dist(c,e)<1.7&&abs(e.y-c.y)<2){c.atrop[e.id]=1;dano(e,42,c,{w:'q'});empurra(e,c,12,.3);e.stun=max(e.stun,.7);SOM.boom(e)}}
  if(c.emp){mx+=c.emp.x*dt;mz+=c.emp.z*dt;c.emp.t-=dt;if(c.emp.t<=0)c.emp=null}
  const r=CAMPEOES[c.k].r+.04,n=Math.ceil(max(abs(mx),abs(mz))/.3)||1;
  for(let i=0;i<n;i++){if(!solido(c.x+mx/n,c.z,c.y,r))c.x+=mx/n;if(!solido(c.x,c.z+mz/n,c.y,r))c.z+=mz/n}
  const g=chao(c.x,c.z,c.y,r);c.vy-=17*dt;if(c.queda){c.para=c.vy<0&&c.y-g<24;c.vy=max(c.vy,c.para?lerp(-6.5,-10.5,clamp((c.y-g-14)/10,0,1)):-10.5)}c.y+=c.vy*dt;if(LJ&&c.vy>0){const tt=teto(c.x,c.z,c.y)-alt(c)-.15;if(c.y>tt){c.y=max(g,tt);c.vy=0}}if(c.y<=g){if(c.ar&&c.vy<-5)SOM.passo(c);c.y=c.vy<-1||c.y<g-.3?lerp(c.y,g,c.ar?1:min(1,dt*18)):g;if(g-c.y<.02)c.y=g;c.vy=0;c.ar=false;if(c.queda)pousa(c)}else if(c.y>g+.08)c.ar=true;
  const s=hypot(c.vx,c.vz);c.passo=(c.passo||0)+s*dt;if(!c.ar&&floor(c.passo/2.1)!==c.pp){c.pp=floor(c.passo/2.1);if(s>2){const pp=c===EU?0:c;SOM.passo(pp);if(CAMPEOES[corpoDe(c)].robo){ruido(pp,.09,.09,1500,7,'bandpass',700);nota(pp,.05,.13,170,300,'sawtooth')}if(tAt(c.x,c.z)==='~')po(c.x,-.05,c.z,5,0xdffffb,2,.09,.35)}}
  c.moita=tAt(c.x,c.z)==='b';
}
const empurra=(e,de,v,t)=>{const d=dist(e,de)||1;e.emp={x:(e.x-de.x)/d*v,z:(e.z-de.z)/d*v,t}};
const pula=c=>{if(c.balao)return salta(c);if(c.caido||c.stun>0||c.preso>0||c.faz)return;if(!c.ar){c.vy=6.1;c.ar=true;c.duplo=1}else if(c.itens.mola&&c.duplo){c.duplo=0;c.vy=6.1;po(c.x,c.y,c.z,10,0xffcb2e,2.5,.12,.4);nota(c===EU?0:c,.3,.15,300,700,'triangle')}};
function estado(c,dt){
  const mergia=c.merg>0;if(c.prot>0&&c!==EU)po(c.x,c.y+1,c.z,1,0xffffff,2,.1,.4,-1);
  for(const k of['tc','stun','preso','lento','invis','visto','cego','dor','cq','ce','saca','golpe','fogo','bolha','sapo','merg','encanto','acel','carga','prot','giro','sobre','gesto','recuo'])c[k]=max(0,(c[k]||0)-dt*(k==='golpe'?(armaDe(c)||0).vg||5:k==='recuo'?9:1));
  c.rk*=Math.exp(-dt*7);c.bl*=Math.exp(-dt*6);c.ult=min(100,c.ult+dt*.55);
  if(mergia){po(c.x,c.y+.5,c.z,3,0x3a1420,1.6,.34,.5,-1);if(!c.merg){anel(c.x,c.y+.1,c.z,0xc02a3a,2);po(c.x,c.y+.9,c.z,20,0x3a1420,3,.3,.6,-1);SOM.vento(c)}}
  if(c.acel>0&&(c.trilha=(c.trilha||0)-dt)<=0){c.trilha=.24;const m=new THREE.Mesh(LABA,matLaba);proj({c,o:m,x:c.x,y:chao(c.x,c.z,c.y+.1,.2),z:c.z,vx:0,vy:0,vz:0,vida:2.6,r:.1,fantasma:1,up(p){m.scale.set(1.1,1+sin(p.t*17)*.25,1.1);for(const e of emVolta(p,1.1,inimigos(c)))if(!(e.fogoT>.9)){e.fogoT=1.4;e.fogoC=c}}})}
  if(c.encanto>0&&R()<.3)po(c.x,olhoY(c)+.3,c.z,1,0xff5f9c,1.2,.14,.7,-2);
  if(c.embalo>0){c.embalo-=dt;if(c.tiroT>S.agora-.3||S.agora-c.apanhou<1)c.embalo=0;else if(hypot(c.vx,c.vz)>3&&R()<.25)po(c.x,c.y+.15,c.z,1,c.time?0xff9a6a:0x7de0ff,1,.14,.45,-1)}
  if(c.rec>0){c.rec-=dt;if(c.rec<=0){const p=penteDe(c,c.arma);if(S.modo==='br'){const a=c.mun[c.arma]||0,q=min(p-a,c.res[c.arma]||0);c.mun[c.arma]=a+q;c.res[c.arma]-=q}else c.mun[c.arma]=p}}
  if(mecha(c))c.fogoT=c.sangT=c.sapo=0;
  if(c.cura>0&&!c.caido){const q=min(c.cura,dt*22);c.cura-=q;c.hp=min(c.mx,c.hp+q*rendeCura(c))}
  if(S.agora-(c.apanhou||-9)>6&&!c.caido&&c.hp<c.mx*.6)c.hp=min(c.mx*.6,c.hp+dt*9*rendeCura(c)); // fora da briga a vida volta até 60%
  if(c.escT>0){c.escT-=dt;if(c.escT<=0)c.esc=0}
  if(c.sangT>0){c.sangT-=dt;c.sq=(c.sq||0)-dt;if(c.sq<=0){c.sq=.5;dano(c,5,c.sangC,{w:'peixeira'});po(c.x,c.y+1,c.z,3,c.sangF?0xff8a1f:0xe0342a,1.6,.1,.4,c.sangF?-2:1)}}
  if(c.fogoT>0){c.fogoT-=dt;c.fq=(c.fq||0)-dt;if(c.fq<=0){c.fq=.5;dano(c,6,c.fogoC,{w:'q'});po(c.x,c.y+1,c.z,4,0xff8a1f,2,.14,.4,-2)}}
}
