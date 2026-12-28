// ===================== cash e loja de skins de armas =====================
// O cash é separado do ouro da partida, só se ganha jogando e fica guardado de uma partida para a outra
const CASH={inicio:300,partida:30,abate:4,ajuda:2,vitoria:60,missao:50,nivel:100};
if(!Number.isFinite(CFG.cash)||CFG.cash<0)CFG.cash=CASH.inicio;CFG.cash=floor(CFG.cash);
for(const k of['arT','arS'])if(!CFG[k]||typeof CFG[k]!=='object'||Array.isArray(CFG[k]))CFG[k]={}; // arT: skins de cada arma que a pessoa tem; arS: a que está em uso
for(const a in CFG.arT)if(!Array.isArray(CFG.arT[a]))delete CFG.arT[a];
const ganhaCash=q=>{CFG.cash+=Math.round(q);salva()};
// fim de partida: devolve quanto entrou e a conta, para mostrar no resultado. No Battle Royale quem perde ganha pela colocação
function cashFim(v,br,lug){const l=[[br&&!v?max(5,(BR_N-lug*S.eq)*2):CASH.partida,br&&!v?'pela colocação':'pela partida'],[min(20,EU.a)*CASH.abate+min(10,EU.as)*CASH.ajuda,'por abates e ajudas'],[v?CASH.vitoria:0,'pela vitória']].filter(x=>x[0]);ganhaCash(l.reduce((s,x)=>s+x[0],0));return l}
function compraSk(a,s){if(!(SKARMA[a]||[]).includes(s)||temSk(a,s)||CFG.cash<precoSk(s))return false;CFG.cash-=precoSk(s);(CFG.arT[a]=CFG.arT[a]||[]).push(s);CFG.arS[a]=s;salva();return true}
function usaSk(a,s){if(s&&!temSk(a,s))return false;if(s)CFG.arS[a]=s;else delete CFG.arS[a];salva();return true}
// skin na arma que o jogador segura; os bots ficam com a original
const matDe=(c,a,mt)=>(c===EU&&mt==='n'?matSk(a,skDe(a)):MARMA[a])[mt];
const armaMenu=()=>{if(menuG)menuG.arma.material=matSk('fuzil',skDe('fuzil')).n};

// ---------- vitrine: a arma girando em 3D ----------
const vit=new THREE.Scene(),camV=new THREE.PerspectiveCamera(30,1,.1,30),vitG=new THREE.Group(),LS={aba:'fogo',a:'fuzil',s:'',giro:0,tomba:0,solto:1,t:0};
const vitL=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.5,map:tex(tela(128,128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#fff');q.addColorStop(.45,'#ffffff60');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,128,128)}))}));
{const a=new THREE.DirectionalLight(0xffeccb,3);a.position.set(3,3,-1.5);const b=new THREE.DirectionalLight(0x9fd8ff,1.6);b.position.set(-2,1,3);vitL.position.x=-1.6;vitL.rotation.y=PI/2;vit.add(a,b,new THREE.HemisphereLight(0xe6f6ff,0x54645c,2.3),vitG,vitL)}
function poeVitrine(){const {a,s}=LS,b=ARMAS3D[a].b,m=new THREE.Mesh(GARMA[a],matSk(a,s).n),g=new THREE.Group();m.position.set(0,-(b[1]+b[4])/2,-(b[2]+b[5])/2);g.add(m);if(a==='frigideira'){m.position.y=0;g.rotation.z=PI/2}vitG.clear();vitG.add(g);
  LS.l=b[5]-b[2];LS.h=a==='frigideira'?b[3]-b[0]:b[4]-b[1];LS.larg=b[3]-b[0];vitL.material.color.set(s?RSKIN[ACAB[s].r].cor:'#5f9c8c')}
function desenhaVit(dt,t){const r=$('lpal').getBoundingClientRect(),w=max(60,r.width),h=max(60,r.height),D=3;if(LS.solto)LS.giro=sin(LS.t+=dt*.7)*.55;vitG.rotation.set(0,LS.giro,0);vitG.rotation.z=LS.tomba;
  const H=max(max(LS.h,LS.larg*.5)*1.5,LS.l*1.16*h/w);camV.fov=min(110,2*Math.atan(H*VH/h/2/D)*180/PI);camV.aspect=VW/VH;camV.setViewOffset(VW,VH,VW/2-(r.left+w/2),VH/2-(r.top+h/2),VW,VH);camV.position.set(D,0,0);camV.lookAt(0,0,0);vitL.scale.set(H*w/h*1.5,H*1.7,1);
  rd.setClearColor(0x0a2b26,1);rd.clear();rd.render(vit,camV);rd.setClearColor(0x9fdccb,1)}

// ---------- telas ----------
const donoSk=a=>{const B=BRANCA_G[a];if(!B)return'';const d=Object.keys(BRANCA_DE).filter(k=>BRANCA_DE[k]===B.k&&(k!=='supremo'||temSupremo())).map(k=>CAMPEOES[k].n);return'Arma branca '+(d.length?'de '+d.join(' e de '):'do Meu herói')};
const abaDe=a=>BRANCA_G[a]?'branca':'fogo',armasDa=b=>Object.keys(SKARMA).filter(a=>abaDe(a)===b);
const TOTAL_SK=Object.values(SKARMA).reduce((s,l)=>s+l.length,0),minhas=()=>Object.keys(SKARMA).flatMap(a=>SKARMA[a].filter(s=>temSk(a,s)).map(s=>[a,s]));
function cartaSk(a,s,nome){const q=ACAB[s],R_=q&&RSKIN[q.r],tem=!s||temSk(a,s),uso=skDe(a)===s;return`<button data-a="${a}" data-s="${s}" aria-pressed="${LS.a===a&&LS.s===s}" style="--r:${R_?R_.cor:'#a8cdbb'}"><img src="${fotoSk(a,s)}" alt=""><b>${nome||(q?q.n:'Original')}</b><span>${nome?(q.n):R_?R_.n:'Sem skin'}</span><em>${uso?'Em uso':tem?'Sua':precoSk(s)+' de cash'}</em></button>`}
function pintaLsk(){
  const col=LS.aba==='col',{a,s}=LS,m=minhas();$('lcash').textContent=CFG.cash;
  for(const b of $('labas').children)b.setAttribute('aria-selected',b.dataset.b===LS.aba);$('lcn').textContent=m.length;
  $('larm').hidden=col;if(!col)$('larm').innerHTML=armasDa(LS.aba).map(x=>`<button data-a="${x}" aria-pressed="${x===a}"><img src="${fotoSk(x,skDe(x))}" alt=""><span>${nomeSk(x)}</span></button>`).join('');
  $('lgr').innerHTML=col?m.map(([x,y])=>cartaSk(x,y,nomeSk(x))).join(''):['',...SKARMA[a]].map(y=>cartaSk(a,y)).join('');
  $('lvaz').textContent=col?m.length?`Você tem ${m.length} de ${TOTAL_SK} skins. Cada arma usa uma por vez.`:'Você ainda não tem nenhuma skin. As que comprar aparecem aqui.':'';
  const q=ACAB[s],R_=q&&RSKIN[q.r],tem=!s||temSk(a,s),uso=skDe(a)===s,f=s?precoSk(s)-CFG.cash:0;
  $('lnome').innerHTML=`${nomeSk(a)} <span style="color:${R_?R_.cor:'var(--dim)'}">${q?q.n:'Original'}</span>`;$('ldet').textContent=[q&&R_.n,donoSk(a)].filter(Boolean).join('. ');
  const b=$('lbot');b.disabled=uso||!tem&&f>0;b.textContent=uso?'Em uso':tem?'Usar':f>0?`Faltam ${f} de cash`:`Comprar por ${precoSk(s)}`}
function verSk(a,s){LS.a=a;LS.s=s;LS.solto=1;LS.tomba=0;poeVitrine();pintaLsk()}
function abreLsk(){const a=LS.a;$('menu').hidden=true;$('lsk').hidden=false;$('lrol').scrollTop=0;verSk(a,skDe(a))}
function fechaLsk(){$('lsk').hidden=true;$('menu').hidden=false;pintaMenu()}
$('bloja').onclick=()=>{ligaSom();SOM.clique();abreLsk()};$('lsai').onclick=()=>{SOM.clique();fechaLsk()};
$('labas').onclick=e=>{const b=e.target.closest('button');if(!b)return;SOM.clique();LS.aba=b.dataset.b;$('lrol').scrollTop=0;if(LS.aba==='col'){const m=minhas();if(m.length&&!m.some(([x,y])=>x===LS.a&&y===LS.s))return verSk(...m[0]);return pintaLsk()}const a=abaDe(LS.a)===LS.aba?LS.a:armasDa(LS.aba)[0];verSk(a,a===LS.a?LS.s:skDe(a))};
$('larm').onclick=e=>{const b=e.target.closest('button');if(!b)return;SOM.clique();const x=$('larm').scrollLeft;verSk(b.dataset.a,skDe(b.dataset.a));$('larm').scrollLeft=x};
$('lgr').onclick=e=>{const b=e.target.closest('button');if(!b)return;SOM.clique();verSk(b.dataset.a,b.dataset.s)};
$('lbot').onclick=()=>{const {a,s}=LS;if(!s||temSk(a,s)){if(usaSk(a,s))SOM.clique()}else if(compraSk(a,s))SOM.ouro();pintaLsk()};
// arrastar gira a arma
{const p=$('lpal');let d=null;p.addEventListener('pointerdown',e=>{d=[e.clientX,e.clientY];try{p.setPointerCapture(e.pointerId)}catch(_){}});p.addEventListener('pointermove',e=>{if(!d)return;LS.solto=0;LS.giro+=(e.clientX-d[0])*.011;LS.tomba=clamp(LS.tomba-(e.clientY-d[1])*.008,-.9,.9);d=[e.clientX,e.clientY]});for(const t of['pointerup','pointercancel'])p.addEventListener(t,()=>{d=null})}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('lsk').hidden)fechaLsk()});
