// ===================== rodada, bomba, tropinhas, torres =====================
const bombaM=new THREE.Mesh(CRISTAL,matDor.clone());bombaM.material.emissive.set(0xff2f90);bombaM.visible=false;cena.add(bombaM);
const LADO=t=>t===S.atk?1:0; // 1 = base de ataque (sul), 0 = base de defesa (norte)
// quantos jogam: por time nos modos de equipe, metade do total nos de cada um por si. 0 no menu = o que combina com o mapa
const TAM=[1,2,3,5,8,10],porTime=()=>TAM.includes(CFG.nb)?CFG.nb:GRANDE&&!MODOS[S.modo].solo?8:5;
const sorteiaMapa=()=>{const l=Object.values(MAPAS);return pick(CFG.nb>5||CFG.modo==='equipe'&&!CFG.nb?l:l.filter(m=>m.w!=='grande'))}; // a grande só cai no sorteio com gente para encher
const nomeLado=t=>LADO(t)?'T':'CT';
// lugar de cada um na base: duas fileiras desencontradas, e mais duas atrás quando o time é grande
const vaga=(l,i)=>[BASE.x+((i%5)-2)*(l?4.2:3.6),l?BASE.s+(i%2)*2-floor(i/5)*4:BASE.n-(i%2)*2+floor(i/5)*4];
// uma lista de n campeões que só repete depois de usar todos
const elenco=(n,pri)=>{const o=pri?[pri]:[];while(o.length<n){const q=CH.filter(k=>o.length>=8||k!==pri).map(k=>[R(),k]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);o.push(...q)}return o.slice(0,n)};
function preparaPartida(){
  limpaTudo();S.modo=CFG.modo;vaiMundo(S.modo==='br'?'br':S.modo==='treino'?'classico':(MAPAS[CFG.mapa]||sorteiaMapa()).w);const so=MODOS[S.modo].solo;S.rod=0;S.pl=[0,0];S.extra=[0,0];S.atk=so||S.modo==='treino'?0:CFG.lado==='ct'?1:CFG.lado==='sorteio'?+(R()<.5):0;S.sangue=0;S.seg=0;const n=NICKS.slice().sort(()=>R()-.5);
  const N=S.modo==='br'?5:porTime(),ks=elenco(N,CFG.champ);S.meta=S.modo==='equipe'?max(10,N*8):MODOS[S.modo].meta;S.lol=S.modo==='equipe'&&GRANDE;
  S.eq=S.modo==='br'?CFG.eq:1;EU=novo(ks[0],0,'Você',false,CFG.skin[CFG.champ]||0);if(S.modo!=='treino')for(let i=1;i<N;i++)novo(ks[i],so?floor(i/S.eq):0,n.pop(),true,floor(R()*4));
  if(S.modo==='br'){for(let i=5;i<BR_N;i++)novo(CH[(i+floor(R()*3))%CH.length],floor(i/S.eq),n.pop()||'Bot '+i,true,floor(R()*3));return}
  if(S.modo==='treino')for(const k of elenco(5))novo(k,1,n.pop(),true,floor(R()*4));else for(const [i,k] of elenco(N).entries())novo(k,so?i+N:1,n.pop(),true,floor(R()*4));
}
// deixa o campeão inteiro e zerado num ponto do mapa
function nasce(c,x,z,yaw){c.queda=c.balao=0;c.para=false;c.caido=0;c.fz=0;c.x=x;c.z=z;c.y=chao(x,z,.5,.3);c.yaw=yaw;c.pitch=0;c.vx=c.vy=c.vz=0;c.ar=false;c.vivo=true;c.mx=CAMPEOES[c.k].hp;c.hp=c.mx;c.esc=c.escT=c.cura=c.fogoT=c.sangT=0;c.dash=c.emp=null;c.quem={};c.faz=null;c.mira=false;c.rec=0;
  for(const k of['tc','stun','preso','lento','invis','visto','cego','dor','cq','ce','bolha','sapo','merg','encanto','acel','carga','prot','giro','sobre','gesto','recuo'])c[k]=0;c.arm=c.itens.couraca?COURACA:0;c.g.o.visible=true}
const daArma=c=>{const a=ESCADA[min(c.degrau,ESCADA.length-1)],w=ARMAS[a];c.sec=w.slot===2?a:null;c.prim=w.slot===1?a:null;if(w.pente)c.mun[a]=w.pente;c.arma=a;c.rec=0;c.mira=false;c.saca=.3};
const arsenal=c=>MODOS[S.modo].solo?pick(['fuzil','carabina']):LADO(c.time)?'fuzil':'carabina'; // como no CS: T vai de AK, CT vai de M4
const kitBot=c=>{c.prim=c.b.sn?'trovao':pick(['matraca','bacamarte','besta','carabina',arsenal(c),arsenal(c),'enxame','rojao','trovao']);c.sec=pick(['garrucha','trabuco']);const l=Object.keys(ITENS).filter(k=>k!=='kit').sort(()=>R()-.5);c.itens={[l[0]]:1,[l[1]]:1};const g=Object.keys(GRAN).sort(()=>R()-.5);c.granK=[g[0],g[1]];c.ace={};if(R()<.7)c.ace[pick(Object.keys(ACE))]=1};
function equipa(c){if(S.modo==='corrida'){c.itens={};c.ace={};c.gran={};daArma(c);return}c.gran={};for(const g of c.granK||[])c.gran[g]=1;for(const a of[c.prim,c.sec])if(a)c.mun[a]=penteDe(c,a);c.arma=c.prim||c.sec}
// longe e fora da vista dos inimigos, de preferência perto dos aliados
function renasce(c){let m=null,mp=-1e9;const es=inimigos(c),am=amigos(c);for(let i=0;i<(GRANDE?110:46);i++){const k=floor(R()*W*L);if(!passa(k)||T[k]==='~')continue;const x=(k%W+.5)*C,z=(floor(k/W)+.5)*C;let p=0,d=60;for(const e of es){const q=hypot(e.x-x,e.z-z);d=min(d,q);if(q<45&&livre(e.x,olhoY(e),e.z,x,1.3,z))p-=30}p+=min(d,34)*1.5;if(GRANDE)p-=max(0,d-44)*1.6; // no mapa grande ninguém volta longe da briga
    if(am.length)p-=min(...am.map(a=>hypot(a.x-x,a.z-z)))*.25;if(p>mp){mp=p;m=[x,z]}}
  if(c.bot&&S.modo!=='corrida'&&R()<.4)kitBot(c);if(!m)m=vaga(1,2);let yw=0,ml=-1;for(let i=0;i<12;i++){const a=i*PI/6,l=ray(m[0],1.4,m[1],-sin(a),0,-cos(a),40);if(l>ml){ml=l;yw=a}}nasce(c,m[0],m[1],yw);equipa(c); // nasce olhando para o lado mais aberto
  c.prot=2;c.apanhou=-9;c.embalo=GRANDE?7:0;if(c===EU&&CAMPEOES[corpoDe(c)].robo)voz(c,'nasce');if(c.bot)planoBot(c,c.id);else{HUD.obs=null;visorArma('')}}
function novaMM(){
  S.rod=1;S.fase='compra';S.t=S.modo==='corrida'?3:60;S.bomba=null;S.alvo=0;S.fum=[];S.visto=[-99,-99];bombaM.visible=false;for(const t of TORRES){t.hp=0;t.time=-1;H[t.i]=1.1;t.m.geometry=t.g[1];t.o.visible=false}S.onda=6;if(S.lol)for(const t of TORRES){t.time=LADO(0)===+(t.z>L)?0:1;t.hp=t.max=900;H[t.i]=5;t.m.geometry=t.g[0];t.o.visible=true;t.o.material.color.set(t.time?0xff5a3a:0x4db4ff)}S.sombra=1;
  for(const c of CRIST){c.material.color.set(0xffcb2e);c.material.emissive.set(0xffcb2e)}
  if(!EU.granK){const k=CFG.kit;EU.prim=k.prim;EU.sec=k.sec;EU.itens={...k.itens};EU.granK=k.gran.slice();EU.ace={...(k.ace||{reddot:1,tracante:1})}}
  const cont=[0,0];for(const c of Cs){c.vivo=false}
  for(const c of Cs){c.rk_=0;if(c.bot)kitBot(c);if(MODOS[S.modo].solo)renasce(c);else{const l=LADO(c.time),i=cont[c.time]++;if(c.bot&&S.lol){c.b.sn=i%4===1;kitBot(c)}equipa(c);nasce(c,...vaga(l,i),l?0:PI);if(c.bot)planoBot(c,i)}}
  HUD.novaRodada();if(S.modo==='corrida')aviso('Corrida armada','Cada abate troca a sua arma',3);
}
function regrasMM(dt){
  if(S.fase==='compra'){if(S.t<=0)comeca();return}
  if(S.fase==='fim'){if(S.t<=0)fimPartida();return}
  const M=MODOS[S.modo];
  for(const c of Cs)if(!c.vivo){if(c===EU&&!HEADLESS&&!$('loja').hidden)continue;c.volta-=dt;if(c.volta<=0)renasce(c)}
  const val=c=>S.modo==='corrida'?c.degrau:c.a,topo=[...Cs].sort((a,b)=>val(b)-val(a));
  if(M.solo)S.pl=[val(EU),max(...Cs.filter(c=>c!==EU).map(val))];else S.pl=[0,1].map(t=>Cs.reduce((s,c)=>s+(c.time===t?c.a:0),S.extra[t]));
  if(S.lol&&(S.onda-=dt)<=0){S.onda=24;soltaTropas()}
  const meta=S.modo==='corrida'?ESCADA.length:S.meta;if(max(...S.pl)>=meta||S.t<=0){S.campeao=topo[0];S.fase='fim';S.t=3.5;HUD.vel=1;const v=M.solo?S.campeao===EU:S.pl[0]>S.pl[1];aviso(v?'Acabou, você ganhou':'Fim de jogo',M.solo?`${S.campeao.nick} venceu`:`${S.pl[0]} a ${S.pl[1]}`,3.4);(v?SOM.rodada:SOM.perdeu)()}
}
function novaRodada(){
  if(S.modo==='br')return novaBR();if(S.modo==='treino')return novoTreino();if(S.modo!=='bomba')return novaMM();
  S.rod++;if(S.rod===META){S.atk=1-S.atk;for(const c of Cs){c.ouro=1500;c.prim=null;c.itens={};c.ace={}}} // troca de lado
  S.fase='compra';S.t=DUR.compra;S.bomba=null;S.fum=[];S.torre=0;S.alvo=R()<.5?0:1;S.visto=[-99,-99];bombaM.visible=false;
  for(const p of Pj)cena.remove(p.o);Pj=[];desmuro(true);for(const m of Tr)cena.remove(m.o);Tr=[];
  for(const t of TORRES){if(GRANDE&&t.z>L){t.hp=0;t.time=-1;H[t.i]=1.1;t.m.geometry=t.g[1];t.o.visible=false;continue}t.hp=t.max=330;t.time=1-S.atk;H[t.i]=5;t.m.geometry=t.g[0];t.o.visible=true;t.o.material.color.set(t.time?0xff5a3a:0x4db4ff)}S.sombra=1;
  CRIST[0].material.color.set(LADO(0)?0xff5a3a:0x4db4ff);CRIST[0].material.emissive.copy(CRIST[0].material.color);CRIST[1].material.color.set(LADO(0)?0x4db4ff:0xff5a3a);CRIST[1].material.emissive.copy(CRIST[1].material.color);
  const cont=[0,0];
  for(const c of Cs){
    const l=LADO(c.time),i=cont[c.time]++,viveu=c.vivo;c.rk_=0;nasce(c,...vaga(l,i),l?0:PI);
    if(!viveu)c.mun={};c.mun[c.sec]=penteDe(c,c.sec);if(c.prim)c.mun[c.prim]=penteDe(c,c.prim);
    if(c.bot){compraBot(c);planoBot(c,i)}c.arm=c.itens.couraca?COURACA:0;c.arma=c.prim||c.sec;c.g.o.visible=true;
  }
  soltaTropas();
  HUD.novaRodada();
}
function soltaTropas(){for(const time of[0,1])for(let i=0;i<3;i++){const o=new THREE.Mesh(TROPA[time],matV);o.receiveShadow=true;projeta(o);cena.add(o);Tr.push({time,o,x:BASE.x-1+i*1.2,z:LADO(time)?BASE.s-4-i*1.5:BASE.n+6+i*1.5,y:0,hp:60,at:0,yaw:0,fase:R()*6})}}
function compra(c,k){const w=ARMAS[k],it=ITENS[k],g=GRAN[k],ac=ACE[k],p=(w||it||g||ac).preco;if(c.ouro<p||(w&&(c.prim===k||c.sec===k))||(it&&c.itens[k])||(g&&c.gran[k])||(ac&&c.ace[k]))return false;c.ouro-=p;if(ac){const at=[c.prim,c.sec].filter(Boolean),p0=at.map(a=>penteDe(c,a));c.ace[k]=1;at.forEach((a,i)=>{if((c.mun[a]||0)>=p0[i])c.mun[a]=penteDe(c,a)});return true}if(g)c.gran[k]=1;else if(w&&w.slot===2){c.sec=k;c.mun[k]=penteDe(c,k);if(!c.prim)c.arma=k}else if(w){if(c.prim)c.ouro+=floor(ARMAS[c.prim].preco/2);c.prim=c.arma=k;c.mun[k]=penteDe(c,k)}else{c.itens[k]=1;if(k==='couraca')c.arm=80}return true}
function compraBot(c){const g=c.ouro;if(!c.prim){if(g>=4900&&R()<.4)compra(c,pick(['trovao','enxame','rojao']));else if(g>=2700)compra(c,arsenal(c));else if(g>=1200&&R()<.75)compra(c,g>=1900&&R()<.4?'besta':c.k==='brutus'||c.k==='mike'||R()<.3?'bacamarte':'matraca');else if(R()<.4)compra(c,'trabuco')}if(R()<.8)compra(c,'couraca');if(c.ouro>1800)compra(c,pick(['bota','cuia','dente','capacete']));if(c.ouro>900&&R()<.6)compra(c,pick(Object.keys(ACE)));for(let i=0;i<2;i++)if(c.ouro>500&&R()<.6)compra(c,pick(Object.keys(GRAN)))}
function fimRodada(v,pq){
  if(S.fase!=='vivo')return;S.fase='fim';S.t=DUR.fim;S.pl[v]++;S.vence=v;S.seg=v?S.seg+1:0;
  for(const c of Cs){c.faz=null;c.ouro=min(9000,c.ouro+(c.time===v?2900:1900+(v===0?0:min(3,S.seg)*200)));c.ult=min(100,c.ult+14)}
  const mvp=Cs.filter(c=>c.time===v).sort((a,b)=>b.rk_-a.rk_)[0];aviso(v?'Rodada perdida':'Rodada ganha',pq+(mvp&&mvp.rk_?`. Destaque: ${mvp.nick}, ${mvp.rk_} abate${mvp.rk_>1?'s':''}`:''),4.3);(v?SOM.perdeu:SOM.rodada)();
}
function regras(dt){
  S.agora+=dt;S.t-=dt;if(S.modo==='br')return regrasBR(dt);if(S.modo==='treino')return regrasTreino(dt);if(S.modo!=='bomba')return regrasMM(dt);
  if(S.fase==='compra'){if(S.t<=0)comeca();return}
  if(S.fase==='fim'){if(S.t<=0){if(max(...S.pl)>=META)fimPartida();else novaRodada()}return}
  const at=Cs.filter(c=>c.vivo&&c.time===S.atk),de=Cs.filter(c=>c.vivo&&c.time!==S.atk);
  // o ataque espera o grupo chegar para entrar junto
  if(!S.avanca&&!S.bomba){const g=at.filter(c=>c.bot&&(c.b.segue||c.b.site===S.alvo));if(g.filter(c=>dist(c,S.reune)<6).length>=Math.ceil(g.length*.75))S.junto+=dt;if(S.junto>2.5||DUR.vivo-S.t>30){S.avanca=1;for(const c of g)c.b.pensa=0;const l=g.find(c=>!c.time);if(l)chat(l,`todo mundo junto, bora ${BOMBS[S.alvo].n}`)}}
  // plantar / desarmar
  for(const c of Cs)if(c.faz&&(!c.vivo||c.stun>0||!podeFazer(c)||c.faz.k!==podeFazer(c)))c.faz=null;
  for(const c of Cs)if(c.faz){c.faz.t+=dt*(c.itens.kit?2:1);if(c.faz.k==='planta'&&c.faz.t>=DUR.planta){c.faz=null;if(c===EU)conta('cristal');const s=noBomb(c.x,c.z);S.bomba={x:c.x-sin(c.yaw)*.5,z:c.z-cos(c.yaw)*.5,s};if(solido(S.bomba.x,S.bomba.z,c.y,.2)){S.bomba.x=c.x;S.bomba.z=c.z}S.bomba.y=chao(S.bomba.x,S.bomba.z,c.y+.3,.2);S.t=DUR.bomba;S.bip=0;c.ouro+=300;c.ult=min(100,c.ult+15);bombaM.position.set(S.bomba.x,S.bomba.y,S.bomba.z);bombaM.visible=true;aviso(`Cristal plantado no ${BOMBS[s].n}`,S.atk?'Vá desarmar':'Defenda até explodir',2.5);fala('Cristal plantado');for(const x of Cs)if(x.b)x.b.pensa=0;return}
    if(c.faz.k==='desarma'&&c.faz.t>=DUR.desarma){if(c===EU)conta('cristal');c.ouro+=300;bombaM.visible=false;S.bomba=null;fala('Cristal desarmado');fimRodada(c.time,`${c.nick} desarmou o cristal`);return}}
  if(S.bomba){S.bip-=dt;if(S.bip<=0){S.bip=clamp(S.t/22,.12,1);SOM.bip(S.bomba);S.pisca=.12}S.pisca-=dt;bombaM.material.emissiveIntensity=S.pisca>0?2.6:.7;bombaM.rotation.y+=dt*2;
    if(S.t<=0){const b=S.bomba;bum(b.x,1,b.z,0xff4fa0,11);bum(b.x,2,b.z,0xffe0f0,7);SOM.boom(0);bombaM.visible=false;for(const c of Cs)if(c.vivo){const d=dist(c,b);if(d<15)dano(c,400*(1-d/16),null,{puro:1})}HUD.treme=.8;S.bomba=null;fimRodada(S.atk,'O cristal explodiu');return}
    if(!de.length){fimRodada(S.atk,'Time eliminado');return}}
  else{if(!at.length){fimRodada(1-S.atk,'Time eliminado');return}if(!de.length){fimRodada(S.atk,'Time eliminado');return}if(S.t<=0){fimRodada(1-S.atk,'O tempo acabou');return}}
}
function podeFazer(c){if(c.balao)return !c.bot&&S.balao&&S.balao.t>1?'salta':null;if(S.modo==='br')return S.fase==='vivo'&&!inerte(c)&&(caidoPerto(c)?'levanta':!c.bot&&lootTroca(c)?'pega':null);if(S.modo!=='bomba'||S.fase!=='vivo'||c.ar||inerte(c))return null;if(c.time===S.atk)return !S.bomba&&noBomb(c.x,c.z)>=0?'planta':null;return S.bomba&&dist(c,S.bomba)<1.9?'desarma':null}
function comeca(){if(S.modo==='br')return comecaBR();if(S.modo!=='bomba'){S.fase='vivo';S.t=S.lol?450:MODOS[S.modo].t;for(const c of Cs){c.prot=2;c.embalo=GRANDE?8:0}if(S.modo!=='corrida')equipa(EU);HUD.comecou();aviso('Valendo',S.modo==='equipe'?`Você é ${nomeLado(0)}. Primeiro time a ${S.meta}${S.lol?'. Torre vale 5':' abates'}`:MODOS[S.modo].d,2.8);fala('Valendo');nota(0,.3,.5,392,0,'triangle');nota(0,.3,.7,587,0,'triangle',.12);return}
  for(const c of Cs)c.embalo=GRANDE?9:0;S.fase='vivo';S.avanca=0;S.junto=0;S.reune=pick(REUNE[S.alvo]);S.t=DUR.vivo;HUD.comecou();aviso(S.atk?'Defenda':'Ataque',S.atk?'Não deixe plantarem no A nem no B':'Plante o cristal no A ou no B',2.2);fala(S.atk?'Defendam':'Tropinhas liberadas');nota(0,.3,.5,392,0,'triangle');nota(0,.3,.7,587,0,'triangle',.12);if(R()<.7)chat(pick(Cs.filter(c=>c.bot&&!c.time)),pick(FALAS.inicio))}
function tropasUp(dt){
  Tr=Tr.filter(m=>{if(m.hp<=0){po(m.x,.6,m.z,12,m.time?0xea4426:0x2f8ff0,3,.14,.6);cena.remove(m.o);return false}return true});
  if(S.fase!=='vivo')return;
  for(const m of Tr){m.at-=dt;let a=null,d=6;for(const e of Tr)if(e.time!==m.time&&dist(m,e)<d){d=dist(m,e);a=e}for(const e of Cs)if(e.vivo&&e.time!==m.time&&!(e.invis>0)&&dist(m,e)<min(d,4.5)){d=dist(m,e);a=e}
    const dir=LADO(m.time)?-1:1,tq=S.lol&&TORRES.find(t=>t.hp>0&&t.time!==m.time&&dist(t,m)<5);if(S.lol&&(dir<0?m.z<BASE.n+7:m.z>BASE.s-5)){m.hp=0;continue}let vx=clamp(BASE.x-m.x,-1,1)*.4,vz=dir;if(a){vx=(a.x-m.x)/d;vz=(a.z-m.z)/d}
    if(a&&d<1.5){if(m.at<=0){m.at=1;m.bate=.25;if(a.k)dano(a,5,{time:m.time,itens:{},ult:0,id:-1,x:m.x,z:m.z,nick:'Tropinha'});else danoTropa(a,12)}}
    else if(tq&&!a){if(m.at<=0){m.at=1;m.bate=.25;danoTorre(tq,14,{time:m.time})}}
    else if(m.z>BASE.n+6&&dir<0||m.z<BASE.s-4&&dir>0||a){const s=2.6*dt;let ok=0;if(!solido(m.x+vx*s,m.z,0,.35)){m.x+=vx*s}if(!solido(m.x,m.z+vz*s,0,.35)){m.z+=vz*s;ok=1}if(!ok){m.lado=m.lado||(m.x>BASE.x?-1:1);if(!solido(m.x+m.lado*s,m.z,0,.35))m.x+=m.lado*s;else m.lado*=-1}}
    m.yaw=atan2(-vx,-vz);m.bate=max(0,(m.bate||0)-dt);m.y=chao(m.x,m.z,.1,.3);m.fase+=dt*9;m.o.position.set(m.x,m.y+abs(sin(m.fase))*.09,m.z);m.o.rotation.set(-m.bate*2,m.yaw,sin(m.fase)*.09)}
}
function torresUp(dt){for(const t of TORRES){if(t.hp<=0)continue;t.o.rotation.y+=dt;if(S.fase!=='vivo')continue;t.t-=dt;if(t.t>0)continue;t.t=1.15;let a=null,m=15;for(const e of Cs)if(e.vivo&&e.time!==t.time&&!(e.invis>0)&&!(e.moita&&S.agora-(e.tiroT||-9)>1)){const d=dist(t,e);if(d<m&&livre(t.x+(e.x-t.x)/d*1.6,5.4,t.z+(e.z-t.z)/d*1.6,e.x,e.y+1,e.z)){m=d;a=e}}
  if(a){rastro(V(t.x,4.9,t.z),V(a.x,a.y+1,a.z),t.time?0xff5a3a:0x4db4ff);nota(t,.6,.16,900,240,'sawtooth');dano(a,14,{time:t.time,itens:{},ult:0,id:-1,x:t.x,z:t.z,nick:'Torre'})}}}

// ===================== bots =====================
function planoBot(c,i){const b=c.b;Object.assign(b,{alvo:null,cam:[],pensa:0,ver:R()*.2,espera:R()*2,ang:0,ult:{x:0,z:0,t:-99},pref:[1+R()*1.3,1+R()*1.3,1+R()*1.3],estr:0,el:1,raj:0,susto:-99,obj:null,rea:0,exp:0});
  if(LADO(c.time)){b.site=R()<.82?S.alvo:1-S.alvo;if(c.time===0)b.segue=1}else{const p=[0,1,2,0,1];b.site=p[i%5]}}
function pensa(c){ // decide para onde ir
  const b=c.b,atq=LADO(c.time);b.pensa=rnd(.8,1.5);if(S.modo==='br'&&!(b.obj&&b.obj.f==='fuga'&&S.agora<b.obj.ate&&!foraZona(c)))return pensaBR(c);
  if(b.obj&&b.obj.f==='fuga'){if(S.agora<b.obj.ate&&c.hp<c.mx*.55&&!(S.bomba&&!atq&&S.t<18))return;b.obj=null}
  // atirador do time: sobe numa casa, segura a janela um tempo e muda de lugar
  if(b.sn&&c.prim==='trovao'&&NINHOS.length){if(b.obj&&b.obj.f==='posto'&&S.agora<b.obj.ate)return;const l=NINHOS.filter(q=>!Cs.some(o=>o!==c&&o.vivo&&o.time===c.time&&o.b&&o.b.obj&&o.b.obj.x===q.x&&o.b.obj.z===q.z)).sort((p,q)=>dist(p,c)-dist(q,c)).slice(0,2);b.obj={...pick(l),f:'posto',ate:S.agora+rnd(16,26)};return}
  if(S.modo!=='bomba'){const l=inimigos(c).filter(e=>!(e.prot>0));if(!b.obj||b.obj.f!=='caca'||S.agora>b.obj.ate||dist(c,b.obj)<1.5){const e=pick(l.sort((p,q)=>dist(p,c)-dist(q,c)).slice(0,3));b.obj=e?{x:e.x+rnd(-5,5),z:e.z+rnd(-5,5),f:'caca',ate:S.agora+7}:{...pick(MEIO),f:'caca',ate:S.agora+3}}return}
  if(S.bomba){const B=S.bomba;if(atq){if(!b.obj||b.obj.f!=='guarda'){const l=POSTO[B.s];b.obj={...pick(l),f:'guarda'}}}
    else{const outro=Cs.some(o=>o!==c&&o.vivo&&o.time===c.time&&(o.faz||(o.b&&o.b.obj&&o.b.obj.f==='desarma'&&dist(o,B)<dist(c,B))));b.obj=outro&&dist(c,B)<9?(b.obj&&b.obj.f==='cobre'?b.obj:{...pick(POSTO[B.s]),f:'cobre'}):{x:B.x,z:B.z,f:'desarma'}}return}
  if(atq){const s=b.segue?S.alvo:b.site,B=BOMBS[s];if(!S.avanca&&s===S.alvo){if(!b.obj||b.obj.f!=='reune')b.obj={x:S.reune.x+rnd(-2.2,2.2),z:S.reune.z+rnd(-2.2,2.2),f:'reune'};return}const pl=Cs.some(o=>o!==c&&o.vivo&&o.time===c.time&&(o.faz||(o.b&&o.b.obj&&o.b.obj.f==='planta'&&dist(o,B)<dist(c,B))));
    if(pl&&dist(c,B)<12){if(!b.obj||b.obj.f!=='cobre')b.obj={...pick(POSTO[s]),f:'cobre'}}else if(!b.obj||b.obj.f!=='planta'||b.obj.s!==s)b.obj={x:B.x+rnd(-1.6,1.6),z:B.z+rnd(-1.6,1.6),f:'planta',s};return}
  // defesa: roda para o bomb onde viram inimigo
  let s=b.site;const q=S.agora;for(const k of[0,1])if(q-S.visto[k]<7&&q-S.visto[1-k]>4&&s!==k&&b.roda!==k){if(R()<.5){b.site=s=k;b.obj=null}}
  if(!b.obj||(b.obj.f==='posto'&&R()<.05))b.obj={...pick(s===2?MEIO:POSTO[s]),f:'posto'};
}
const segueEncanto=(c,dt)=>{const e=c.encC,d=dist(c,e)||1;c.yaw+=ang(atan2(c.x-e.x,c.z-e.z)-c.yaw)*min(1,dt*6);const v=e.vivo&&d>1.6?1:0;anda(c,(e.x-c.x)/d*v,(e.z-c.z)/d*v,dt)};
function bot(c,dt){
  if(c.caido)return anda(c,0,0,dt);
  if(S.modo==='treino')return botTreino(c,dt);
  if(c.queda)return quedaBot(c,dt);
  if(c.encanto>0)return segueEncanto(c,dt);
  if(c.carga>0){const e=inimigos(c).filter(e=>!c.atrop[e.id]).sort((a,b)=>dist(a,c)-dist(b,c))[0];if(e&&dist(e,c)<16)c.yaw+=clamp(ang(atan2(c.x-e.x,c.z-e.z)-c.yaw),-3*dt,3*dt);return anda(c,0,0,dt)}
  const b=c.b,D=DIF(c.time);let dx=0,dz=0;
  b.ver-=dt;b.pensa-=dt;b.espera-=dt;
  if(b.ver<=0){b.ver=.13+R()*.07;let m=null,md=S.modo!=='br'?GRANDE?b.sn?110:72:60:S.agora-b.susto<3?60:S.pl[1]>10?19:S.pl[1]>5?27:48;for(const e of inimigos(c)){if(e.monstro&&!encara(c))continue;const d=dist(c,e)+(e.caido?22:0)+(e.monstro?6:0);if(d<md&&ve(c,e,S.agora-b.susto<1?1.9:1.05)){m=e;md=d}}
    if(m){if(!c.time)m.vistoT=S.agora;for(const k of[0,1])if(dist(m,BOMBS[k])<17)S.visto[k]=c.time!==S.atk?S.agora:S.visto[k];if(b.alvo!==m){b.alvo=m;b.rea=D.rea*rnd(.7,1.4);b.exp=1;b.cab=R()<D.cab}b.ult={x:m.x,z:m.z,t:S.agora};
      if(R()<.16)habBot(c,m,md);if(md>10&&md<30&&R()<.012)granBot(c)}
    else{if(b.alvo){b.alvo=null;if(R()<.35)granBot(c);b.obj&&b.obj.f==='posto'&&R()<.4&&(b.obj=null)}if(R()<.03)habBot(c,null,99)}}
  if(S.modo==='br'){if(c.arma!=='peixeira'&&seca(c,c.arma))semBala(c);if(c.kits&&!c.kitT&&c.hp<c.mx*.62&&!b.alvo&&S.agora-b.ult.t>1.5&&S.agora-b.susto>1.5)usaKit(c)}const w=armaDe(c);
  if(c.faz&&(!b.alvo||c.faz.t>(c.faz.k==='planta'?1.6:3)))return anda(c,0,0,dt);else if(c.faz&&b.alvo)c.faz=null;
  let olha=null;
  // na ilha, quem está sem arma ou fora da zona não para para brigar de longe
  const foge=S.modo==='br'&&b.alvo&&(!c.prim&&!c.sec&&dist(c,b.alvo)>5||foraZona(c)&&dist(c,b.alvo)>9);
  if(b.alvo&&b.alvo.vivo&&!(c.cego>0)&&!foge){
    const e=b.alvo,d=dist(c,e);b.rea-=dt;b.exp=max(.25,b.exp-dt*.9);
    b.er=(b.er||R()*9)+dt*3;const er=D.err*(1+b.exp*1.6)*(1+hypot(e.vx,e.vz)*.1),ey=e.y+alt(e)*(b.cab?1:.66),y=olhoY(c);
    const ty=atan2(c.x-e.x,c.z-e.z)+sin(b.er*1.7+c.id)*er,tp=atan2(ey-y,d)-c.rk*.8+cos(b.er*2.3)*er*.5;
    const g=D.giro*dt,ay=ang(ty-c.yaw);c.yaw+=clamp(ay,-g,g);c.pitch+=clamp(tp-c.pitch,-g,g);
    if(b.rea<=0&&abs(ay)<.13&&!(e.invis>0&&d>3)&&!(w.melee&&d>w.melee)){b.raj-=dt;if(b.raj>-.0){tiro(c)}else if(b.raj<-rnd(.12,.4)*(d>22?1.5:1))b.raj=w.semi?.3:rnd(.25,.6)*(d<10?1.7:1)}
    b.estr-=dt;if(b.estr<=0){b.estr=rnd(.35,.95);b.el=pick([-1,1,1,-1,0])}
    const s=b.el*(w.mira===1?.4:1),f=c.b.sn&&c.y>2?0:w.melee?(d>w.melee*.6?1:0):c.arma==='bacamarte'&&d>7?1:d>30?.5:d<4?-.5:0,sy=sin(c.yaw),cy=cos(c.yaw);dx=cy*s-sy*f;dz=-sy*s-cy*f;
    if(c.hp<c.mx*.35&&S.agora-(b.fugiu||-99)>14&&!(S.bomba&&!LADO(c.time)&&S.t<18)){b.fugiu=S.agora;const f=refugio(c,e);if(f)b.obj={...f,f:'fuga',ate:S.agora+9}}
    if(b.obj&&b.obj.f==='fuga'&&S.agora<b.obj.ate)[dx,dz]=segue(c,b.obj,dt,.7);
    else if(c.arma!=='peixeira'&&c.rec>0){dx=cy*b.el;dz=-sy*b.el}
  }else{
    if(b.pensa<=0)pensa(c);
    const o=b.obj,ini=S.agora-b.ult.t;
    if(c.mun[c.arma]<penteDe(c,c.arma)*.4&&!c.rec)recarrega(c);
    if(o&&b.espera<=0&&!(c.cego>0)){
      const d=longe(c,o);const alc=o.f==='desarma'||o.f==='levanta'?1.2:.8;
      if(d>alc){[dx,dz]=segue(c,o,dt,alc);if(dx||dz)olha=atan2(-dx,-dz);if(o.f==='planta'){dx*=.82;dz*=.82}
        if(hypot(c.vx,c.vz)<.6){b.preso=(b.preso||0)+dt;if(b.preso>.7){b.preso=0;b.cam=[];b.obj=null;b.pensa=0;c.x+=rnd(-.1,.1)}}else b.preso=0}
      else{b.parado=(b.parado||0)-dt;if(b.parado<=0){b.parado=rnd(1,2.6);const s=o.f==='posto'&&b.site===2?null:S.bomba?S.bomba.s:LADO(c.time)?S.alvo:b.site;const q=S.modo==='br'?[rnd(0,W*C),rnd(0,L*C)]:o.olha||(s==null||s>1?[MEIO[0].x,MEIO[0].z+20]:pick(ENTRA[s]));b.vira=atan2(c.x-q[0],c.z-q[1])}olha=b.vira;
        if((o.f==='planta'||o.f==='desarma'||o.f==='levanta')&&podeFazer(c)&&!Cs.some(e=>e!==c&&e.faz&&e.time===c.time)){c.faz={k:podeFazer(c),t:0}}}
    }
    if(ini<2.2&&S.agora-b.ult.t>=0)olha=atan2(c.x-b.ult.x,c.z-b.ult.z);
    if(S.agora-b.susto<1.2)olha=atan2(c.x-b.sx,c.z-b.sz);
    // torre inimiga no caminho
    if(S.lol||LADO(c.time)&&!S.bomba)for(const t of TORRES)if(t.hp>0&&t.time!==c.time&&dist(t,c)<15&&livre(c.x,olhoY(c),c.z,t.x+(c.x-t.x)*.1,3,t.z+(c.z-t.z)*.1)){olha=atan2(c.x-t.x,c.z-t.z);c.pitch=lerp(c.pitch,atan2(3-olhoY(c),dist(t,c)),dt*6);if(abs(ang(olha-c.yaw))<.1&&w.pente)tiro(c)}
    if(olha!=null){const a=ang(olha-c.yaw);c.yaw+=clamp(a*min(1,dt*7),-7*dt,7*dt)}c.pitch*=1-min(1,dt*3);
  }
  for(const o of Cs)if(o!==c&&o.vivo){const d=dist(c,o);if(d<.95&&d>.01){dx+=(c.x-o.x)/d*.7;dz+=(c.z-o.z)/d*.7}}
  const n=hypot(dx,dz);if(n>1){dx/=n;dz/=n}anda(c,dx,dz,dt);
}
// anda pelo caminho até o; devolve a direção
// distância que não confunde o andar de cima com o de baixo
const longe=(c,o)=>dist(c,o)+(LJ&&abs(c.y-(o.y||0))>1.6?6:0);
function segue(c,o,dt,alc){const b=c.b,d=longe(c,o);if(d<=alc)return[0,0];
  if(b.dest!==o||!b.cam.length||(b.pt=(b.pt||0)-dt)<0){b.dest=o;b.pt=3;b.cam=rota(c.x,c.z,o.x,o.z,b.pref,c.y,o.y||0);if(!b.cam.length)b.cam=[{x:o.x,z:o.z}]}
  while(b.cam.length>1&&(dist(c,b.cam[0])<(b.cam[0].l?.45:.8)||!(LJ&&(c.y>.7||b.cam[0].l||b.cam[1].l))&&reto(c,b.cam[1])))b.cam.shift();
  const p=b.cam[0],q=dist(c,p)||1;if(q<.5&&b.cam.length<2)b.cam=[{x:o.x,z:o.z}];return[(p.x-c.x)/q,(p.z-c.z)/q]}
// esconderijo perto, fora da vista do inimigo
function refugio(c,e){let m=null,md=1e9;const y=olhoY(e),de=dist(c,e);for(let i=0;i<30;i++){const a=R()*6.28,r=rnd(3,15),x=(floor((c.x+cos(a)*r)/C)+.5)*C,z=(floor((c.z+sin(a)*r)/C)+.5)*C,k=idx(x,z);if(k<0||!passa(k))continue;const d=hypot(x-c.x,z-c.z);if(d<md&&hypot(x-e.x,z-e.z)>de*.9&&!livre(e.x,y,e.z,x,1.3,z)){md=d;m={x,z}}}return m}
function granBot(c){const l=Object.keys(c.gran);if(!l.length||(c.time&&R()>.45+forca(1)*.5))return;const u=c.b.ult,d=hypot(u.x-c.x,u.z-c.z);if(d<6||d>32)return;const y=c.yaw,p=c.pitch;c.yaw=atan2(c.x-u.x,c.z-u.z);c.pitch=clamp(d/50-.12,-.05,.5);jogaGran(c,pick(l));c.yaw=y;c.pitch=p}
function habBot(c,e,d){ // quando cada campeão usa cada habilidade
  if(c.time&&R()>.4+forca(1)*.6)return;const x=c.ult>=100,m=c.hp/c.mx,o=c.b.obj;
  switch(c.k){
    case'brutus':if(e&&x&&d<8)return usa(c,'x');if(e&&d<7&&usa(c,'e'))return;if(e&&d<8&&d>2&&naFrente(c,e,.2))usa(c,'q');break;
    case'lyra':if(e&&x&&d>7)return usa(c,'x');if(!e&&o&&dist(c,o)<3)return usa(c,'q');if(!e&&o&&dist(c,o)<24)usa(c,'e');break;
    case'orin':if(e&&x&&d<32)return usa(c,'x');if(e&&d<6.5&&usa(c,'e'))return;if(e&&d<22&&d>4)usa(c,'q');break;
    case'nihil':if(e&&x&&d<20)return usa(c,'x');if(e&&d<17&&usa(c,'e'))return;if(e&&d<19&&d>4)usa(c,'q');break;
    case'kenzo':if(amigos(c).some(a=>dist(a,c)<9&&a.hp<a.mx*.6)&&usa(c,'e'))return;if(e&&x&&d<15&&usa(c,'x'))return;if(e&&d<9&&d>2)usa(c,'q');break;
    case'vesper':if(e&&x&&d<13)return usa(c,'x');if(e&&m<.45&&usa(c,'q'))return;if(e&&m<.55&&usa(c,'e'))return;if(!e&&LADO(c.time)&&o&&dist(c,o)<26)usa(c,'e');break;
    case'mike':if(e&&x&&d<9)return usa(c,'x');if(e&&d<17&&d>4&&usa(c,'q'))return;if(e&&m<.6&&d>7)usa(c,'e');break;
    case'george':if(e&&x&&d<30)return usa(c,'x');if(e&&d<28&&usa(c,'e'))return;if(e&&d<12||!e&&LADO(c.time)&&o&&dist(c,o)<22)usa(c,'q');break;
  }
}
