// ===================== Battle Royale =====================
const BR_N=20,CEU=58;
// [espera, fecha em, raio final, dano por segundo de quem está fora]
const ZONAS=[[70,40,62,2],[45,32,38,4],[35,25,20,7],[28,20,9,11],[20,18,0,16]];
const LV={garrucha:1,trabuco:2,matraca:2,bacamarte:2,besta:3,carabina:4,fuzil:4,enxame:5,rojao:5,trovao:5}; // quanto o bot quer cada arma
const CSRARO=['#f3f9e4','#7fcaff','#ffcb2e'];
const valeArma=(k,r)=>(LV[k]||0)+(r||0)*1.3; // quanto uma arma vale para o bot, já com a raridade
const sorteiaRaro=(a,b)=>{const x=R();return x<b?2:x<a+b?1:0};
const KITS=5,CURA_T=2.2; // quantos kits cabem na mochila e o tempo para usar um
const brilhoM=new THREE.MeshBasicMaterial({color:0xffcb2e,transparent:true,opacity:.3,depthWrite:false,fog:false,blending:THREE.AdditiveBlending});
const pesos=l=>{let s=0;for(const [,p] of l)s+=p;let x=R()*s;for(const [k,p] of l)if((x-=p)<0)return k;return l[0][0]};
const kitM=monta([['b','#f4f7ee',0,.2,0,.62,.4,.44],['b','#2fae5a',0,.41,0,.32,.03,.1],['b','#2fae5a',0,.41,0,.1,.03,.32],['b','#9fb0a6',0,.44,-.2,.2,.05,.05]]);
const couM=monta([['b','#2f6fd8',0,.36,0,.56,.62,.2],['b','#8fbcff',0,.42,-.11,.34,.3,.04],['b','#24549f',.2,.72,0,.12,.18,.2],['b','#24549f',-.2,.72,0,.12,.18,.2]]);
const munM=monta([['b','#5d6b3a',0,.18,0,.6,.36,.34],['b','#7d8f4c',0,.38,0,.64,.06,.38],['b','#e8b23a',-.15,.47,0,.07,.16,.07],['b','#e8b23a',0,.47,0,.07,.16,.07],['b','#e8b23a',.15,.47,0,.07,.16,.07]]);
const cxM=monta([['h','#ffcb2e',0,.35,0,.5],['t','#fff3c0',0,.35,0,.7,.7,.4,PI/2]]);
const aceM=monta([['b','#2a3036',0,.2,0,.56,.32,.36],['b','#b58cff',0,.37,0,.58,.03,.38],['t','#e8dcff',0,.42,0,.24,.24,.3,PI/2],['s','#ff4a3a',0,.42,0,.07]]);
const zonaM=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,72,1,true),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,map:tex(tela(64,256,g=>{const d=g.createLinearGradient(0,0,0,256);d.addColorStop(0,'#8a4dff00');d.addColorStop(.6,'#8a4dff70');d.addColorStop(1,'#d9a6ffd0');g.fillStyle=d;g.fillRect(0,0,64,256);g.fillStyle='#ffffff30';for(let i=0;i<6;i++)g.fillRect(i*11,0,2,256)}),1)}));
zonaM.material.map.repeat.set(40,1);zonaM.visible=false;zonaM.renderOrder=3;cena.add(zonaM);

const nomeDe=i=>i.t==='arma'?nomeArma(i.k,i.rar):i.t==='cura'?i.mun>1?i.mun+' kits de vida':'Kit de vida':i.t==='muni'?'Munição':(ITENS[i.k]||GRAN[i.k]||ACE[i.k]).n;
// y é a altura de quem largou, para a coisa cair no andar certo
function poeLoot(t,k,x,z,mun,y=0,res,rar=0){const i={t,k,x,z,y:max(0,chao(x,z,y+.3,.1)),mun,res,rar,ok:0};S.loot.push(i);if(HEADLESS)return i;
  const g=new THREE.Group(),cor=t==='arma'?RARO[rar].cor:t==='cura'?0x5dff9a:t==='muni'?0xe8a94a:t==='ace'?0xb58cff:t==='item'&&k==='couraca'?0x4d8dff:0xffcb2e,m=new THREE.Mesh(t==='arma'?GARMA[k]:t==='cura'?kitM:t==='muni'?munM:t==='ace'?aceM:k==='couraca'?couM:t==='gran'?F.i:cxM,t==='arma'?MARMA[k].n:t==='gran'?bas(GRAN[k].cor):matV);
  if(t==='arma'){m.scale.setScalar(1.35);m.position.y=.55}else if(t==='gran'){m.scale.setScalar(.34);m.position.y=.4}else m.position.y=.12;
  const d=new THREE.Mesh(F.t,bas(cor));d.rotation.x=PI/2;d.scale.set(1.1,1.1,.25);d.position.y=.05;g.add(m,d);if(rar===2){const l=new THREE.Mesh(F.c,brilhoM);l.scale.set(.22,5,.22);l.position.y=2.6;g.add(l)}g.position.set(x,i.y,z);g.visible=false;i.o=g;i.m=m;cena.add(g);return i}
function tiraLoot(i){i.fim=1;if(i.o)cena.remove(i.o)}
function sorteiaLoot(x,z,y=0,bom=0){const q=pesos([['arma',bom?60:40],['muni',22],['cura',18],['couraca',10],['gran',10],['item',9],['ace',11]]);
  if(q==='arma')poeLoot('arma',pesos(bom?[['carabina',20],['fuzil',24],['besta',10],['enxame',12],['trovao',14],['rojao',6],['bacamarte',14]]:[['garrucha',9],['trabuco',12],['matraca',17],['bacamarte',16],['besta',9],['carabina',12],['fuzil',13],['enxame',5],['trovao',5],['rojao',3]]),x,z,null,y,null,bom?sorteiaRaro(.42,.1):sorteiaRaro(.2,.03));
  else if(q==='muni')poeLoot('muni','muni',x,z,null,y);
  else if(q==='cura')poeLoot('cura','cura',x,z,null,y);else if(q==='gran')poeLoot('gran',pick(Object.keys(GRAN)),x,z,null,y);else if(q==='ace')poeLoot('ace',pick(Object.keys(ACE)),x,z,null,y);else poeLoot('item',q==='couraca'?q:pick(['bota','capacete','cuia','mola','dente']),x,z,null,y)}
const celLivre=(cx,cz,r)=>{for(let n=0;n<60;n++){const x=cx+floor(rnd(-r,r+1)),z=cz+floor(rnd(-r,r+1)),i=z*W+x;if(x>1&&z>1&&x<W-1&&z<L-1&&passa(i)&&T[i]!=='~')return[(x+.5)*C+rnd(-.4,.4),(z+.5)*C+rnd(-.4,.4)]}return[(cx+.5)*C,(cz+.5)*C]};

function novaBR(){
  S.rod=1;S.fase='compra';S.t=25;S.bomba=null;S.alvo=0;S.atk=0;S.fum=[];S.visto=[-99,-99];S.loot=[];S.lt=0;S.campeao=null;S.pl=[0,Cs.length];bombaM.visible=false;
  S.caixas=[];S.tc=38;
  novoChefe();
  // o andar de cima das casas guarda coisa melhor
  for(const q of MUNDOS.br.casas)if(q.an){sorteiaLoot(q.ex,q.ez,3,1);if(q.an===2||R()<.4)sorteiaLoot(q.x,q.z,3,1)}
  for(const l of LUGARES)for(let i=0;i<13;i++)sorteiaLoot(...celLivre(l.cx,l.cz,8));
  for(let i=0;i<52;i++)sorteiaLoot(...celLivre(8+floor(R()*(W-16)),8+floor(R()*(L-16)),4));
  const c0={x:W+rnd(-18,18),z:L+rnd(-18,18)};S.zona={x:W,z:L,r:138,n:0,t:ZONAS[0][0],anda:0,de:null,pa:proxZona({x:c0.x,z:c0.z,r:70},ZONAS[0][2]),dt:1};
  // dois ou três por lugar, para não virar briga de todo mundo no mesmo canto
  novoBalao();
  const vagas=[...LUGARES,...LUGARES].sort(()=>R()-.5);
  for(const c of Cs){c.itens={};c.ace={};c.gran={};c.prim=c.sec=null;c.arma='peixeira';c.res={};c.rar={};c.kits=c.kitT=0;c.vivo=false;c.lugar=0;const ch=S.eq>1&&Cs.find(q=>q.time===c.time);if(ch&&ch!==c){c.cai=celLivre(floor(ch.cai[0]/C),floor(ch.cai[1]/C),4);continue}const l=vagas.pop();c.cai=l?celLivre(l.cx,l.cz,8):celLivre(8+floor(R()*(W-16)),8+floor(R()*(L-16)),4)}
  const l=LUGARES[4];EU.cai=[l.x,l.z];
  if(!HEADLESS){$('pulo').hidden=false;$('hud').style.visibility='hidden';pintaPulo();if(document.pointerLockElement)document.exitPointerLock()}
}
// próximo círculo sempre cabe dentro do atual e o centro cai em lugar que dá para pisar
function proxZona(z,r){let m=null;for(let i=0;i<40;i++){const a=R()*2*PI,d=sqrt(R())*max(0,z.r-r),x=z.x+cos(a)*d,q=z.z+sin(a)*d,k=idx(x,q);if(k>=0&&passa(k)&&T[k]!=='~'){m={x,z:q,r};break}}return m||{x:z.x,z:z.z,r}}
function comecaBR(){
  const vai=!S.direto; // os testes podem cair direto, sem o passeio de balão
  S.fase='vivo';S.t=ZONAS[0][0];if(!HEADLESS){$('pulo').hidden=true;$('hud').style.visibility=''}
  if(S.eq>1)for(const c of Cs)if(c!==EU&&!c.time)c.cai=celLivre(floor(EU.cai[0]/C),floor(EU.cai[1]/C),4);
  for(const c of Cs){const a=R()*2*PI,d=rnd(8,20),x=clamp(c.cai[0]+cos(a)*d,10,W*C-10),z=clamp(c.cai[1]+sin(a)*d,10,L*C-10);nasce(c,x,z,atan2(x-c.cai[0],z-c.cai[1]));c.y=CEU+rnd(0,9);c.queda=1;c.ar=true;c.pitch=c===EU?-.75:0;c.arma='peixeira';c.mun={};c.apanhou=-9;if(c.bot){planoBot(c,c.id);c.b.pref=null;c.b.espera=0}}
  if(vai)embarca();else S.balao=null;
  zonaM.visible=!HEADLESS;visorArma('');if(vai)aviso('Todos a bordo',TOQUE?'Toque em Pular na hora certa. Seu destino é a luz amarela':'Aperte espaço para pular. Seu destino é a luz amarela',3.4);else aviso('Caindo na ilha','Use o direcional para escolher onde pousar',3);fala('Boa sorte');SOM.vento(0);if(CAMPEOES[corpoDe(EU)].robo)voz(EU,'nasce');
}
function pousa(c){c.queda=0;c.para=false;if(c===EU)c.pitch=0;c.vx=c.vz=0;const i=idx(c.x,c.z);if(i<0||T[i]==='#'||(c.bot||!LJ[i])&&(!passa(i)||c.y>.6)){let m=1e9,q=i;for(let k=0;k<W*L;k++)if(passa(k)){const d=hypot((k%W+.5)*C-c.x,(floor(k/W)+.5)*C-c.z);if(d<m){m=d;q=k}}c.x=(q%W+.5)*C;c.z=(floor(q/W)+.5)*C;c.y=chao(c.x,c.z,.5,.3)}c.prot=1.5;anel(c.x,c.y+.1,c.z,0xf2e3b8,2);po(c.x,c.y+.2,c.z,10,0xf2e3b8,3,.2,.5,2);SOM.passo(c===EU?0:c)}
const foraZona=(p,z=S.zona,f=0)=>hypot(p.x-z.x,p.z-z.z)>max(0,z.r-f);
const equipes=()=>new Set(Cs.filter(c=>c.vivo).map(c=>c.time)).size;
const vivos=()=>Cs.reduce((s,c)=>s+(c.vivo?1:0),0);

function regrasBR(dt){
  if(S.fase==='compra'){if(!HEADLESS)$('pt').textContent=max(0,Math.ceil(S.t));if(S.t<=0)comeca();return}
  if(S.fase==='fim'){if(S.t<=0)fimPartida();return}
  const voando=balaoUp(dt),Z=S.zona,E=ZONAS[Z.n];
  if(E){if(!voando)Z.t-=dt;S.t=max(0,Z.t);
    if(!Z.anda){if(Z.t<=0){Z.anda=1;Z.t=E[1];Z.de={x:Z.x,z:Z.z,r:Z.r};aviso('A zona está fechando',foraZona(EU,Z.pa)&&EU.vivo?'Corra para o círculo branco':'',2.6);if(EU.vivo)fala('A zona está fechando')}}
    else{const k=clamp(1-Z.t/E[1],0,1);Z.x=lerp(Z.de.x,Z.pa.x,k);Z.z=lerp(Z.de.z,Z.pa.z,k);Z.r=lerp(Z.de.r,Z.pa.r,k);if(Z.t<=0){Z.n++;Z.anda=0;const p=ZONAS[Z.n];if(p){Z.t=p[0];Z.pa=proxZona(Z,p[2])}}}}
  else S.t=0;
  Z.dt-=dt;if(Z.dt<=0){Z.dt=1;const d=ZONAS[min(Z.n,ZONAS.length-1)][3];for(const c of Cs)if(c.vivo&&!c.queda&&foraZona(c)){dano(c,d,null,{puro:1,w:'zona'});if(c===EU){HUD.dor=.7;SOM.ai()}}}
  // quem caiu perde vida aos poucos até um parceiro levantar
  for(const c of Cs)if(c.vivo&&c.caido){c.hp-=dt*2.4;if(R()<.06)po(c.x,c.y+.4,c.z,1,0xff5a4a,1,.08,.4);if(c.hp<=0)mata(c,c.algozC,{w:c.algozW})}
  caixasUp(dt);kitsUp(dt);chefeUp(dt);
  // pegar as coisas do chão
  for(const c of Cs)if(c.vivo&&!c.queda){if(c.faz&&c.faz.k==='levanta'){const a=caidoPerto(c);if(!a||c.caido)c.faz=null;else{c.faz.t+=dt;a.hp=max(a.hp,1);if(c.faz.t>=DUR.levanta){c.faz=null;c.fz=1;levanta(a,c)}}}else if(c.faz&&c.faz.k==='pega'){c.faz.t+=dt;if(c.faz.t>=DUR.pega){const i=lootTroca(c);c.faz=null;c.fz=1;if(i)pegaArma(c,i)}}}
  if((S.lt-=dt)<=0){S.lt=.12;S.loot=S.loot.filter(i=>!i.fim);for(const c of Cs)if(c.vivo&&!c.queda&&!inerte(c))for(const i of S.loot)if(!i.fim&&abs(i.x-c.x)<1.25&&abs(i.z-c.z)<1.25&&abs(i.y-c.y)<1.4&&S.agora>i.ok)pegaAuto(c,i)}
  S.pl=[EU.a,vivos()];
  if(equipes()<=1){S.campeao=Cs.find(c=>c.vivo)||[...Cs].sort((a,b)=>a.lugar-b.lugar)[0];for(const c of Cs)if(c.time===S.campeao.time)c.lugar=1;S.fase='fim';S.t=4;HUD.vel=1;const v=!S.campeao.time;aviso(v?S.eq>1?'Seu time venceu':'Você é o último vivo':'Fim de jogo',`${S.eq>1?'O time de ':''}${S.campeao.nick} venceu a ilha`,3.8);(v?SOM.rodada:SOM.perdeu)()}
}
const quer=(c,i)=>{const s=ARMAS[i.k].slot===1?'prim':'sec';return !i.trava&&valeArma(i.k,i.rar)>valeArma(c[s],c.rar[c[s]])};
function pegaAuto(c,i){
  if(i.t==='arma'){const s=ARMAS[i.k].slot===1?'prim':'sec';if(!i.trava&&(!c[s]||c.bot&&quer(c,i)||c[s]===i.k&&i.rar>(c.rar[i.k]||0)))pegaArma(c,i);return}
  if(i.t==='muni'){const l=[c.prim,c.sec].filter(a=>a&&(c.res[a]||0)<RESV[a]*2);if(!l.length)return;for(const a of l)c.res[a]=min(RESV[a]*2,(c.res[a]||0)+Math.ceil(RESV[a]*.6));if(c.arma==='peixeira')troca(c,l[0])}
  else if(i.t==='cura'){const n=i.mun||1,q=min(n,KITS-c.kits);if(q<=0)return;c.kits+=q;if(c===EU&&!CFG.viuKit){CFG.viuKit=1;salva();aviso('',`Kit guardado na mochila. ${TOQUE?'Toque na cruz verde':'Aperte H'} para se curar`,3.5)}if(q<n){i.mun=n-q;if(c===EU){SOM.ouro();some('feed','<span class="a">Mochila cheia</span>','eu',2200)}return}}
  else if(i.t==='ace'){if(c.ace[i.k])return;c.ace[i.k]=1}
  else if(i.t==='gran'){if(c.gran[i.k])return;c.gran[i.k]=1}
  else if(i.k==='couraca'){if(c.arm>30)return;c.arm=COURACA;c.itens.couraca=1}
  else{if(c.itens[i.k])return;c.itens[i.k]=1}
  tiraLoot(i);if(c===EU){SOM.ouro();some('feed',`<span class="a">${nomeDe(i)}</span>`,'eu',2200)}
}
// usar um kit leva um tempo, deixa a pessoa lenta e para se ela atirar, trocar de arma ou soltar habilidade
function usaKit(c){if(S.modo!=='br'||S.fase!=='vivo'||!c.vivo||c.queda||inerte(c))return false;if(c.kitT>0){c.kitT=0;return false}
  if(!c.kits||c.hp>=c.mx-4){if(c===EU){SOM.seco();aviso('',c.kits?'Sua vida já está cheia':'Mochila sem kit de vida',1.4)}return false}
  c.kitT=CURA_T;c.mira=false;c.rec=0;ruido(c===EU?0:c,.3,.3,1800,2,'bandpass',900);return true}
function kitsUp(dt){for(const c of Cs)if(c.kitT>0){if(!c.vivo||c.caido){c.kitT=0;continue}c.kitT-=dt;if(R()<.15)po(c.x,c.y+1,c.z,1,0x5dff9a,1,.1,.5,-1);if(c.kitT<=0){c.kitT=0;c.kits--;c.hp=min(c.mx,c.hp+40*rendeCura(c));c.cura=(c.cura||0)+50;anel(c.x,c.y+.1,c.z,0x5dff9a,1.6);if(c===EU){SOM.ouro();HUD.verde=.5}}}}
function pegaArma(c,i){const s=ARMAS[i.k].slot===1?'prim':'sec',v=c[s];if(v)poeLoot('arma',v,c.x,c.z,c.mun[v],c.y,c.res[v],c.rar[v]).ok=S.agora+1.5;tiraLoot(i);c[s]=i.k;c.rar[i.k]=i.rar;if(v===i.k)c.rec=0;c.res[i.k]=i.res==null?RESV[i.k]:i.res;c.mun[i.k]=i.mun==null?penteDe(c,i.k):i.mun;if(s==='prim'||!c.prim){c.arma='';troca(c,i.k)}else if(c.arma===v)troca(c,i.k);if(c===EU){SOM.rec(0);if(i.rar===2)SOM.rodada();some('feed',`<span style="color:${CSRARO[i.rar]}">${nomeDe(i)}</span>`,'eu',2200)}if(!c.arma)c.arma=c.prim||c.sec||'peixeira'}
// arma no chão que a pessoa pode trocar pela dela
function lootTroca(c){let m=null,d=1.9;for(const i of S.loot||[]){if(i.fim||i.trava||i.t!=='arma'||S.agora<i.ok-1.2)continue;const q=hypot(i.x-c.x,i.z-c.z),s=ARMAS[i.k].slot===1?'prim':'sec';if(q<d&&abs(i.y-c.y)<1.4&&c[s]&&(c[s]!==i.k||i.rar!==(c.rar[i.k]||0))){d=q;m=i}}return m}
// ---------- dupla e esquadrão: cair e levantar ----------
const caidoPerto=c=>S.eq>1?Cs.find(a=>a!==c&&a.vivo&&a.caido&&a.time===c.time&&dist(a,c)<1.9&&abs(a.y-c.y)<1.4):null;
const podeCair=t=>S.modo==='br'&&S.eq>1&&!t.caido&&Cs.some(a=>a!==t&&a.time===t.time&&a.vivo&&!a.caido);
function derruba(t,src,o){t.caido=1;t.hp=60;t.algozC=src&&src!==t&&src.k&&!src.monstro?src:null;t.algozW=o.w;t.mira=false;t.kitT=t.rec=t.fogoT=t.sangT=t.esc=t.escT=t.cura=t.giro=t.carga=t.sobre=0;t.faz=null;t.prot=.6;voz(t,'morte');if(src===EU){conta('caiu');SOM.matei()}
  some('feed',`<span class="${t.time?'b':'a'}">${esc(t.nick)}</span><i>${t.time?'caiu':'precisa de ajuda'}</i>`,src===EU||t===EU?'eu':'',5000);if(t===EU)aviso('Você caiu','Aguente firme até um parceiro chegar',2.6);else if(!t.time)aviso('',`${t.nick} caiu. ${TOQUE?'Chegue perto e segure o botão amarelo':'Chegue perto e segure F'}`,2.6);
  for(const a of Cs)if(a.b&&a.time===t.time)a.b.pensa=0}
function levanta(a,c){a.caido=0;a.hp=a.mx*.45;a.prot=1.2;a.apanhou=S.agora;if(a.b){a.b.obj=null;a.b.pensa=0}anel(a.x,a.y+.1,a.z,0x6dffb0,2);if(a===EU||c===EU){SOM.ouro();aviso('',a===EU?`${c.nick} levantou você`:`Você levantou ${a.nick}`,1.8)}}
// ---------- caixa de suprimento ----------
const caixaM=monta([['b','#c8372d',0,.7,0,1.6,1.4,1.6],['b','#f4f7ee',0,.7,0,1.66,.24,1.66],['b','#f4f7ee',0,.7,0,.24,1.46,1.66],['b','#ffcb2e',0,1.44,0,1.7,.1,1.7]]),paraM=(()=>{const p=[['s','#f4f7ee',0,4.6,0,4.4,2,4.4],['s','#ff8a1f',0,4.75,0,3,2,4.3]];for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]])p.push(['b','#e6ddc4',a*.95,3,b*.95,.04,3.2,.04,b*.32,0,-a*.32]);return monta(p)})();
function soltaCaixa(){const Z=S.zona,z=proxZona({x:Z.pa.x,z:Z.pa.z,r:Z.pa.r*.8},1),q={x:z.x,z:z.z,y:48,fim:0,t:0};S.caixas.push(q);aviso('Caixa de suprimento caindo','Arma forte e couraça. Procure a fumaça vermelha',3);if(!HEADLESS){const g=new THREE.Group(),a=new THREE.Mesh(caixaM,matV),b=new THREE.Mesh(paraM,matV),l=new THREE.Mesh(F.c,bas(0xff4a3a,{transparent:true,opacity:.35,depthWrite:false,fog:false}));l.scale.set(.5,60,.5);l.position.y=30;g.add(a,b,l);q.o=g;q.b=b;q.l=l;cena.add(g)}
  for(const c of Cs)if(c.bot&&c.vivo&&c.time&&dist(c,q)<75&&R()<.35)c.b.caixa=q}
function caixasUp(dt){const Z=S.zona;if(!S.balao||S.balao.t>S.balao.T)S.tc-=dt;if(S.tc<=0){S.tc=62;if(Z.pa.r>8&&vivos()>3)soltaCaixa()}
  for(const q of S.caixas){if(q.fim>1)continue;q.t+=dt;if(!q.fim){q.y=max(0,q.y-dt*5);if(!q.y){q.fim=1;q.t=0;bum(q.x,.6,q.z,0xffcb2e,2.4);ruido(q,1,.5,500,1,'lowpass',90);
      const p=[['arma',pick(['enxame','trovao','rojao','fuzil'])],['item','couraca'],['cura','cura'],['cura','cura'],['muni','muni'],['ace',pick(Object.keys(ACE))]];p.forEach(([t,k],i)=>{const a=i/p.length*2*PI,x=q.x+cos(a)*1.3,z=q.z+sin(a)*1.3,l=idx(x,z)>=0&&passa(idx(x,z));poeLoot(t,k,l?x:q.x,l?z:q.z,null,0,null,t==='arma'?sorteiaRaro(.6,.4):0)})}}
    else if(q.t>45){q.fim=2;if(q.o)cena.remove(q.o)}
    if(q.o){q.o.position.set(q.x,q.y,q.z);q.b.visible=!q.fim;q.o.children[0].visible=!q.fim;q.b.rotation.z=sin(q.t*1.3)*.08;if(q.fim===1&&R()<.3)po(q.x,.4,q.z,1,0xff4a3a,1.2,.5,1.6,-2)}}}
function morreBR(t,src){t.lugar=0;if(S.eq>1&&!Cs.some(a=>a.time===t.time&&a.vivo&&!a.caido))for(const a of Cs)if(a.time===t.time&&a.vivo&&a.caido)a.hp=-1; // sem ninguém de pé o time todo sai
  if(!Cs.some(a=>a.time===t.time&&a.vivo)){const l=equipes()+1;for(const a of Cs)if(a.time===t.time)a.lugar=l}
t.volta=1e9;t.algoz=src&&src!==t&&src.k&&!src.monstro?src:null;const p=(a,k,m)=>{const [x,z]=celLivre(floor(t.x/C),floor(t.z/C),1);const y=t.y>1.6;poeLoot(a,k,!y&&hypot(x-t.x,z-t.z)<5?x:t.x+(y?rnd(-.6,.6):0),!y&&hypot(x-t.x,z-t.z)<5?z:t.z+(y?rnd(-.6,.6):0),m,t.y,a==='arma'?t.res[k]:null,a==='arma'?t.rar[k]:0)};
  if(t.prim)p('arma',t.prim);if(t.sec)p('arma',t.sec);if(t.kits)p('cura','cura',t.kits);else if(R()<.4)p('cura','cura');if(R()<.7)p('muni','muni');for(const g in t.gran)if(R()<.5)p('gran',g);for(const g in t.ace)if(R()<.5)p('ace',g);if(t.arm>15)p('item','couraca');
  if(src===EU&&t!==EU)EU.cura=(EU.cura||0)+20;const n=vivos();if(S.eq===1&&(n===10||n===5||n===3))aviso(`Restam ${n}`,'',1.8);else if(S.eq>1&&t.lugar&&equipes()<4&&equipes()>1)aviso(`Restam ${equipes()} times`,'',1.8)}

// ---------- bots na ilha ----------
function pensaBR(c){
  const b=c.b,Z=S.zona,alvoZ=Z.pa&&ZONAS[Z.n]?Z.pa:Z;b.pref=null;
  const para=(x,z,f,t=8)=>{b.obj={x,z,f,ate:S.agora+t}},caminha=d=>{for(let n=0;n<14;n++){const a=R()*2*PI,q=sqrt(R())*alvoZ.r*d,x=alvoZ.x+cos(a)*q,z=alvoZ.z+sin(a)*q,k=idx(x,z);if(k>=0&&passa(k)&&T[k]!=='~')return[x,z]}return[alvoZ.x,alvoZ.z]};
  // 1: a zona manda. Sai a tempo de chegar andando
  const falta=hypot(c.x-alvoZ.x,c.z-alvoZ.z)-alvoZ.r*.85,tempo=Z.anda?0:Z.t;
  if(foraZona(c,Z,3)||falta>0&&falta/4+4>tempo){if(!b.obj||b.obj.f!=='zona'||foraZona(b.obj,alvoZ,1)||dist(c,b.obj)<2){const [x,z]=caminha(.7);para(x,z,'zona',30)}return}
  if(b.obj&&S.agora<b.obj.ate&&longe(c,b.obj)>1&&!(b.obj.i&&b.obj.i.fim)&&b.obj.f!=='zona'&&!(S.eq>1&&amigos(c).some(a=>a.caido&&a!==c)&&b.obj.f!=='levanta'))return;
  // 1b: parceiro caído e time junto
  if(S.eq>1){const k=amigos(c).filter(a=>a!==c&&a.caido&&!foraZona(a)).sort((p,q)=>dist(p,c)-dist(q,c))[0];
    if(k&&dist(k,c)<60&&!Cs.some(a=>a!==c&&a.time===c.time&&a.b&&a.vivo&&a.b.obj&&a.b.obj.f==='levanta'&&S.agora<a.b.obj.ate&&dist(a,k)<dist(c,k))){para(k.x,k.z,'levanta',3);b.obj.y=k.y;b.espera=0;return}
    const li=c.time?Cs.find(a=>a.time===c.time&&a.vivo&&!a.caido):EU.vivo?EU:null;if(li&&li!==c&&dist(li,c)>(c.prim?15:30)){para(li.x+rnd(-5,5),li.z+rnd(-5,5),'time',2.5);b.espera=0;return}}
  if(b.chefe){const q=S.chefe;if(!q||!q.vivo||S.agora>b.chefe||c.hp<c.mx*.4||seca(c,c.arma))b.chefe=0;else{const a=R()*2*PI,r=rnd(6,11);para(q.x+cos(a)*r,q.z+sin(a)*r,'chefe',2.5);b.espera=0;return}}
  if(b.caixa){const q=b.caixa;if(q.fim>1||q.fim&&dist(c,q)<4||foraZona(q,alvoZ))b.caixa=null;else{para(q.x+rnd(-1,1),q.z+rnd(-1,1),'caixa',10);return}}
  // 2: o que vale a pena pegar por perto
  let m=null,mp=0;const semArma=!c.prim;for(const i of S.loot){if(i.fim||i.trava||foraZona(i,alvoZ)&&(Z.n||Z.t<15))continue;const d=dist(c,i);if(d>(semArma?75:34))continue;
    let v=i.t==='arma'?(quer(c,i)?(semArma?60:14)+valeArma(i.k,i.rar)*5:0):i.t==='cura'?(c.kits<3?(c.hp<c.mx*.8?40:16)-c.kits*4:0):i.t==='muni'?([c.prim,c.sec].some(a=>a&&(c.res[a]||0)<RESV[a]*.7)?24:0):i.t==='ace'?(c.ace[i.k]?0:13):i.t==='gran'?(c.gran[i.k]?0:9):i.k==='couraca'?(c.arm>30?0:26):c.itens[i.k]?0:12;
    if(b.evita===i)v=0;v/=8+d+(abs(i.y-c.y)>1.6?8:0);if(v>mp){mp=v;m=i}}
  if(m&&mp>.32){if(b.obj&&b.obj.i===m)b.evita=m;para(m.x,m.z,'loot',14);b.obj.i=m;b.obj.y=m.y;return}
  if(vaiChefe(c))return void(b.pensa=.1);
  // 3: caça quando está armado e sobra pouca gente, senão ronda dentro do próximo círculo
  if(c.prim&&(vivos()<5||R()<.06)){const e=rivais(c).sort((p,q)=>dist(p,c)-dist(q,c))[0];if(e&&!foraZona(e,alvoZ)&&dist(e,c)<70){para(e.x+rnd(-7,7),e.z+rnd(-7,7),'caca',7);return}}
  const [x,z]=caminha(.9);para(x,z,'ronda',16);if(vivos()>4)b.espera=rnd(2,8);
}
function quedaBot(c,dt){if(c.balao)return;const dx=c.cai[0]-c.x,dz=c.cai[1]-c.z,d=hypot(dx,dz)||1,v=min(1,d/4);anda(c,dx/d*v,dz/d*v,dt)}

// ---------- tela ----------
function desenhaBR(dt){
  const m=MUNDOS.br;if(mundoK!=='br')return;const X=cam.position.x,Z=cam.position.z;
  // o sol acompanha a pessoa, porque a sombra não cobre a ilha toda
  if(hypot(sol.target.position.x-X,sol.target.position.z-Z)>14){sol.target.position.set(X,0,Z);sol.position.set(X-26,62,Z+8);S.sombra=1}
  const t=S.agora,z=S.zona;for(const i of S.loot||[])if(i.o){const d=hypot(i.x-X,i.z-Z);i.o.visible=!i.fim&&d<48;if(i.o.visible&&i.t!=='cura'){i.m.rotation.y=t*1.3+i.x}}
  pintaChefe(dt);pintaBalao(dt);if(z){zonaM.position.set(z.x,18,z.z);zonaM.scale.set(max(.01,z.r),40,max(.01,z.r));zonaM.material.map.offset.x=t*.02}
}
function minimapaBR(){
  const c=$('mapa'),g=c.getContext('2d');if(c.width!==224||c.height!==242){c.width=224;c.height=242}const v=HUD.obs||EU,e=2.5,q=e/4,k=(x,z)=>[112+(x-v.x)*e,121+(z-v.z)*e];
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#123f36';g.fillRect(0,0,224,242);g.drawImage(mapaBase,112-v.x*e,121-v.z*e,W*8*q,L*8*q);
  const Z=S.zona;if(Z){const [x,y]=k(Z.x,Z.z);g.fillStyle='#7a3dff59';g.beginPath();g.rect(0,0,224,242);g.arc(x,y,max(0,Z.r*e),0,2*PI,true);g.fill();g.strokeStyle='#d9a6ff';g.lineWidth=4;g.beginPath();g.arc(x,y,max(0,Z.r*e),0,7);g.stroke();
    if(ZONAS[Z.n]){const [a,b]=k(Z.pa.x,Z.pa.z);g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(a,b,max(2,Z.pa.r*e),0,7);g.stroke();if(foraZona(v,Z.pa)){g.setLineDash([8,7]);g.beginPath();g.moveTo(112,121);g.lineTo(a,b);g.stroke();g.setLineDash([])}}}
  for(const i of S.loot||[])if(!i.fim&&hypot(i.x-v.x,i.z-v.z)<26){const [x,y]=k(i.x,i.z);g.fillStyle=i.t==='arma'?CSRARO[i.rar]:i.t==='cura'?'#5dff9a':i.t==='muni'?'#e8a94a':'#8fd0ff';g.fillRect(x-3,y-3,6,6)}
  for(const q of S.caixas||[])if(q.fim<2){const [x,y]=k(q.x,q.z),X=clamp(x,12,212),Y=clamp(y,12,230);g.fillStyle='#ff4a3a';g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(X-7,Y-7,14,14);g.fillRect(X-7,Y-7,14,14)}
  if(S.chefe&&S.chefe.vivo){const [x,y]=k(S.chefe.x,S.chefe.z);carinha(g,clamp(x,14,210),clamp(y,16,228),11)}
  if(EU.queda&&EU.vivo){const [x,y]=k(EU.cai[0],EU.cai[1]),X=clamp(x,12,212),Y=clamp(y,14,230);g.fillStyle='#ffcb2e';g.strokeStyle='#04201c';g.lineWidth=3;g.beginPath();g.moveTo(X,Y);g.lineTo(X-7,Y-12);g.arc(X,Y-14,7,PI*.85,PI*.15);g.closePath();g.stroke();g.fill()}
  for(const a of Cs){if(!a.vivo||a.balao&&a!==v||a!==v&&a.time&&!(S.agora-(a.vistoT||-9)<1.2||a.visto>0))continue;const [x,y]=k(a.x,a.z);if(a===v){g.save();g.translate(x,y);g.rotate(-a.yaw);g.fillStyle='#ffcb2e';g.strokeStyle='#04201c';g.lineWidth=3;g.beginPath();g.moveTo(0,-15);g.lineTo(10,11);g.lineTo(0,5);g.lineTo(-10,11);g.closePath();g.stroke();g.fill();g.restore()}else{const X=a.time?x:clamp(x,10,214),Y=a.time?y:clamp(y,10,232);g.fillStyle=a.time?'#ff4a2a':a.caido?'#ffcb2e':'#46b4ff';g.beginPath();g.arc(X,Y,a.caido?9:7,0,7);g.fill()}}
}
// nome do que está perto, em cima do objeto
function nomesBR(g,v){if(!v.vivo||v.queda)return;g.font='700 15px "Barlow Semi Condensed",sans-serif';g.lineWidth=4;g.strokeStyle='#04201c';for(const i of S.loot||[]){if(i.fim||hypot(i.x-v.x,i.z-v.z)>(i.trava?14:6.5)||abs(i.y-v.y)>1.6)continue;vp.set(i.x,i.y+1.1,i.z).project(cam);if(vp.z>1||abs(vp.x)>1)continue;const X=(vp.x+1)*VW/2,Y=(1-vp.y)*VH/2;const tx=nomeDe(i)+(i.trava?', guardada pelo dragão':'');g.strokeText(tx,X,Y);g.fillStyle=i.t==='arma'?CSRARO[i.rar]:'#f3f9e4';g.fillText(tx,X,Y)}}
// mapa grande para escolher onde cair
function pintaPulo(){const c=$('pm'),g=c.getContext('2d'),n=768;c.width=c.height=n;g.drawImage(mapaBase,0,0,n,n);const e=n/(W*C);g.textAlign='center';g.lineJoin='round';g.font='30px "Protest Strike",Impact,sans-serif';
  for(const l of LUGARES){g.lineWidth=7;g.strokeStyle='#04201c';g.strokeText(l.n,clamp(l.x*e,130,n-130),l.z*e-62);g.fillStyle='#f3f9e4';g.fillText(l.n,clamp(l.x*e,130,n-130),l.z*e-62)}
  if(S.chefe)carinha(g,S.chefe.x*e,S.chefe.z*e,22);
  rotaBalao(g,e);
  const [x,z]=EU.cai;g.fillStyle='#ffcb2e';g.strokeStyle='#04201c';g.lineWidth=6;g.beginPath();g.moveTo(x*e,z*e);g.lineTo(x*e-20,z*e-34);g.arc(x*e,z*e-40,21,PI*.85,PI*.15);g.closePath();g.stroke();g.fill();
  let m=LUGARES[0];for(const l of LUGARES)if(hypot(l.x-x,l.z-z)<hypot(m.x-x,m.z-z))m=l;$('pl').textContent=hypot(m.x-x,m.z-z)<22?m.n:'No mato, perto de '+m.n}
$('pm').addEventListener('click',e=>{const r=$('pm').getBoundingClientRect(),x=clamp((e.clientX-r.left)/r.width*W*C,10,W*C-10),z=clamp((e.clientY-r.top)/r.height*L*C,10,L*C-10);EU.cai=[x,z];SOM.clique();pintaPulo()});
$('pbora').onclick=()=>{if(S.fase==='compra')comeca();travaMouse()};
const rankBR=()=>[...Cs].sort((a,b)=>(a.vivo?0:a.lugar)-(b.vivo?0:b.lugar)||b.a-a.a);
const tabelaBR=()=>{const l=rankBR();return[0,1].map(t=>`<div><h3 style="color:var(--mel)">${t?'11º ao 20º':'Os dez melhores'}</h3><table><tr><th>Jogador</th><th>Lugar</th><th>Abates</th></tr>${l.slice(t*10,t*10+10).map((c,i)=>`<tr class="${c===EU?'eu':''}"><td><img src="${foto(c.k,c.skin)}" alt="">${esc(c.nick)}</td><td>${c.vivo?(S.fase==='acabou'&&c===S.campeao?'1º':'vivo'):c.lugar+'º'}</td><td>${c.a}</td></tr>`).join('')}</table></div>`).join('')};
