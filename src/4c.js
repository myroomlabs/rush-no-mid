// ===================== nível dos campeões e missões do dia =====================
if(!CFG.xp||typeof CFG.xp!=='object')CFG.xp={};
const xpDo=n=>50*n*(n-1),nivelDe=x=>{let n=1;while(x>=xpDo(n+1))n++;return n},nivelC=k=>nivelDe(CFG.xp[k]||0); // total de XP para chegar no nível n
const skinLivre=(k,i)=>!((SKINS[k]||[])[i]||{}).nv||nivelC(k)>=SKINS[k][i].nv;
for(const k in CFG.skin)if(SKINS[k]&&!skinLivre(k,CFG.skin[k]))CFG.skin[k]=0;
function ganhaXP(q){const k=CFG.champ,a=nivelC(k);CFG.xp[k]=(CFG.xp[k]||0)+Math.round(q);const b=nivelC(k);if(b>a){const c=(b-a)*CASH.nivel;CFG.cash+=c;S.cashN=(S.cashN||0)+c}salva();return b>a?b:0}
// ev: o que conta; f: filtro opcional sobre os detalhes do evento
const MISSOES=[
  {t:'Faça 15 abates em qualquer modo',n:15,ev:'abate',xp:80},{t:'Acerte 5 abates na cabeça',n:5,ev:'abate',f:d=>d.cab,xp:90},{t:'Use habilidades 20 vezes',n:20,ev:'hab',xp:60},
  {t:'Solte 3 ultimates',n:3,ev:'ult',xp:70},{t:'Jogue 2 partidas até o fim',n:2,ev:'fim',xp:70},{t:'Vença uma partida',n:1,ev:'fim',f:d=>d.v,xp:100},
  {t:'Faça 4 abates de pistola',n:4,ev:'abate',f:d=>d.w==='garrucha'||d.w==='trabuco',xp:80},{t:'Faça 3 abates de sniper',n:3,ev:'abate',f:d=>d.w==='trovao',xp:90},{t:'Faça 5 abates de escopeta',n:5,ev:'abate',f:d=>d.w==='bacamarte',xp:80},
  {t:'Faça 6 abates de AK ou M4',n:6,ev:'abate',f:d=>d.w==='fuzil'||d.w==='carabina',xp:80},{t:'Derrube 2 com arma branca',n:2,ev:'abate',f:d=>d.w==='peixeira',xp:100},{t:'Jogue 6 granadas',n:6,ev:'gran',xp:60},
  {t:'Fique entre os 10 melhores no Battle Royale',n:1,ev:'fim',f:d=>d.br&&d.lug<=10,xp:90},{t:'Faça 3 abates no Battle Royale',n:3,ev:'abate',f:d=>d.modo==='br',xp:90},{t:'Plante ou desarme o cristal 2 vezes',n:2,ev:'cristal',xp:90},
  ...CH.map(k=>({t:`Faça 8 abates com ${CAMPEOES[k].n}`,n:8,ev:'abate',f:d=>d.k===k,xp:100}))];
const hoje=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
function missoes(){const h=hoje();if(!CFG.mis||CFG.mis.dia!==h||!CFG.mis.l){const r=rng(h),l=[];while(l.length<3){const i=floor(r()*MISSOES.length);if(!l.some(j=>j===i||MISSOES[j].ev===MISSOES[i].ev&&MISSOES[i].ev!=='abate'))l.push(i)}CFG.mis={dia:h,l,p:[0,0,0]};salva()}return CFG.mis}
function conta(ev,d={}){
  if(HEADLESS||S.modo==='treino')return;const m=missoes();d.modo=S.modo;d.k=EU.k;let mudou=0;
  m.l.forEach((i,j)=>{const q=MISSOES[i];if(!q||q.ev!==ev||m.p[j]>=q.n||q.f&&!q.f(d))return;m.p[j]++;mudou=1;if(m.p[j]>=q.n){const n=ganhaXP(q.xp);S.xpM=(S.xpM||0)+q.xp;S.cashM=(S.cashM||0)+CASH.missao;ganhaCash(CASH.missao);some('feed',`<span class="m">Missão cumprida: ${q.t}. +${q.xp} XP e ${CASH.missao} de cash${n?`. Nível ${n}! +${CASH.nivel} de cash`:''}</span>`,'eu',6000);SOM.ouro()}});if(mudou)salva()}
const barra=(v,n)=>`<i class="br"><i style="transform:scaleX(${clamp(v/n,0,1).toFixed(3)})"></i></i>`;
function pintaMissoes(){const m=missoes(),nm=k=>CAMPEOES[k].c||CAMPEOES[k].n;
  $('mil').innerHTML=m.l.map((i,j)=>{const q=MISSOES[i],ok=m.p[j]>=q.n;return`<li class="${ok?'ok':''}"><div><b>${q.t}</b><span>${ok?'Feita':m.p[j]+' de '+q.n}, vale ${q.xp} XP e ${CASH.missao} de cash</span></div>${barra(m.p[j],q.n)}</li>`}).join('');
  $('mic').innerHTML=[...CH,...(temSupremo()?['supremo']:[]),'meu'].map(k=>{const x=CFG.xp[k]||0,n=nivelDe(x),px=(SKINS[k]||[]).find(s=>s.nv>n);return`<li><img src="${foto(k,CFG.skin[k])}" alt=""><div><b>${esc(nm(k))}, nível ${n}</b><span>${px?`${px.n} no nível ${px.nv}`:k==='meu'?'Feito por você':'Todas as skins liberadas'}</span>${barra(x-xpDo(n),xpDo(n+1)-xpDo(n))}</div></li>`}).join('')}

// ===================== treino: a primeira partida, guiada =====================
MODOS.treino={n:'Treino',t:0,livre:1,oculto:1,d:'Aprenda a jogar em um minuto'};
let depoisTreino=null;
const PASSOS=[
  {t:()=>TOQUE?'Deslize o dedo no lado esquerdo da tela para andar':'Ande com W, A, S e D',ini:c=>{S.tr.x=c.x;S.tr.z=c.z;S.tr.d=0},ok:(c,dt)=>(S.tr.d+=hypot(c.vx,c.vz)*dt)>7},
  {t:()=>TOQUE?'Deslize o dedo no lado direito para olhar em volta':'Mexa o mouse para olhar em volta',ini:c=>{S.tr.y=c.yaw;S.tr.d=0},ok:c=>{S.tr.d+=abs(ang(c.yaw-S.tr.y));S.tr.y=c.yaw;return S.tr.d>1.6}},
  {t:()=>TOQUE?'Aponte para um boneco vermelho. O tiro sai sozinho':'Aponte para um boneco vermelho e atire com o botão esquerdo',ini:c=>{S.tr.a=c.a},ok:c=>c.a>S.tr.a,mira:1},
  {t:()=>TOQUE?'Recarregue no botão da seta em círculo':'Aperte R para recarregar',ini:c=>{c.mun[c.arma]=min(c.mun[c.arma],12)},ok:c=>c.rec>0,bot:'br'},
  {t:c=>`Use a habilidade ${CAMPEOES[c.k].q.n}`+(TOQUE?' no botão que pisca':' na tecla Q'),ini:c=>{c.cq=0},ok:c=>c.cq>0,bot:'sq'},
  {t:c=>`Agora ${CAMPEOES[c.k].e.n}`+(TOQUE?', o outro botão':', na tecla E'),ini:c=>{c.ce=0},ok:c=>c.ce>0,bot:'se'},
  {t:()=>TOQUE?'Jogue uma granada nos botões do canto esquerdo':'Jogue uma granada com a tecla 4',ini:c=>{c.gran={granada:1};S.tr.g=1},ok:c=>!c.gran.granada},
  {t:c=>`A ultimate carregou. Solte ${CAMPEOES[c.k].x.n}`+(TOQUE?' no botão grande amarelo':' na tecla X'),ini:c=>{c.ult=100},ok:c=>c.ult<100,cont:c=>{c.ult=100},bot:'sx'},
  {t:()=>`Para fechar, derrube mais 3 bonecos (${min(3,EU.a-(S.tr.a||0))} de 3)`,ini:c=>{S.tr.a=c.a},ok:c=>c.a-S.tr.a>=3,mira:1}];
const ALVOS=[[35,36],[39,37],[33.5,33],[37,30],[40.5,32]];
function novoTreino(){
  S.rod=1;S.fase='vivo';S.t=0;S.bomba=null;S.alvo=0;S.atk=0;S.fum=[];S.visto=[-99,-99];bombaM.visible=false;S.tr={i:-1,fim:0};for(const t of TORRES){t.hp=0;t.time=-1;H[t.i]=1.1;t.m.geometry=t.g[1];t.o.visible=false}S.sombra=1;
  EU.prim='fuzil';EU.sec='garrucha';EU.itens={};EU.ace={};EU.granK=[];equipa(EU);nasce(EU,36,47,0);
  Cs.filter(c=>c.bot).forEach((c,i)=>{c.itens={};c.gran={};c.prim='fuzil';c.sec='garrucha';c.casa=ALVOS[i];alvoNasce(c)});
  if(!HEADLESS){$('loja').hidden=true;$('dica').hidden=false;fala('Bem-vindo ao treino')}proxPasso()}
const alvoNasce=c=>{nasce(c,...c.casa,PI);c.arma='fuzil';c.mun={fuzil:30};c.hp=c.mx=90;c.visto=0};
function proxPasso(){const q=S.tr;q.i++;q.esp=0;for(const b of['br','sq','se','sx'])$(b).classList.remove('pisca');const p=PASSOS[q.i];if(!p){q.fim=2.4;CFG.treinou=1;const n=CFG.ganhouTreino?0:ganhaXP(50);if(!CFG.ganhouTreino){CFG.ganhouTreino=1;salva()}aviso('Treino completo','Você já sabe o que precisa. Boa sorte'+(n?`. ${CAMPEOES[EU.k].n} chegou ao nível ${n}`:''),2.4);SOM.rodada();$('dica').hidden=true;return}p.ini(EU);if(p.bot)$(p.bot).classList.add('pisca')}
function regrasTreino(dt){const q=S.tr;if(q.fim){q.fim-=dt;if(q.fim<=0)saiTreino();return}
  for(const c of Cs)if(!c.vivo){c.volta-=dt;if(c.volta<=0)c.bot?alvoNasce(c):(nasce(c,36,47,0),equipa(c))}
  const p=PASSOS[q.i];if(!q.esp){if(p.ok(EU,dt)){q.esp=.7;SOM.ouro()}else if(p.cont)p.cont(EU)}
  if(q.esp){q.esp-=dt;if(q.esp<=0)return proxPasso()}
  if(!HEADLESS){poe('dt','t',p.t(EU));poe('dn','t',`${q.i+1} de ${PASSOS.length}`);poe('dica','.ok',q.esp>0)}}
// os bonecos só passeiam de um lado para o outro
function botTreino(c,dt){if(!c.casa)return;const v=S.tr.i>7?.55:S.tr.i===2?0:.25;anda(c,sin(S.agora*.8+c.id*2)*v*(solido(c.x+sin(S.agora*.8+c.id*2)*.8,c.z,c.y,.4)?0:1),(c.casa[1]-c.z)*.3,dt);c.yaw=PI}
function saiTreino(){$('dica').hidden=true;for(const b of['br','sq','se','sx'])$(b).classList.remove('pisca');CFG.treinou=1;salva();const f=depoisTreino;depoisTreino=null;if(f)f();else vaiMenu()}
function comecaTreino(depois){depoisTreino=depois||null;const m=CFG.modo;CFG.modo='treino';comecaPartida();CFG.modo=m;travaMouse()}
