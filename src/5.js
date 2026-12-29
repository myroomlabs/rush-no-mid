// ===================== interface =====================
// notebook com tela de toque tem mouse: só vira celular quando o toque é o jeito principal
const TOQUE=matchMedia('(pointer:coarse)').matches||'ontouchstart' in window&&!matchMedia('(any-pointer:fine)').matches;if(TOQUE)document.body.classList.add('touch');
const oc=$('o'),og=oc.getContext('2d');let VW=innerWidth,VH=innerHeight,DPR=1;
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const NUM=[];function numero(x,y,z,t,tp){if(!HEADLESS)NUM.push({p:V(x+rnd(-.2,.2),y,z),t:String(t),tp,l:.8})}
let avT=0;function aviso(a,b,t){if(HEADLESS)return;if(!a&&avT>.3&&$('aviso').firstElementChild.textContent)return;$('aviso').firstElementChild.textContent=a;$('aviso').lastElementChild.textContent=b||'';avT=t||2}
function some(box,html,cls,t){if(HEADLESS)return;const d=document.createElement('div');d.className=cls||'';d.innerHTML=html;$(box).append(d);while($(box).children.length>5)$(box).firstChild.remove();setTimeout(()=>d.remove(),t)}
function feed(s,t,o){const w=o.w==='x'||o.w==='q'||o.w==='e'?(s&&s.k?CAMPEOES[s.k][o.w].n:''):o.w==='zona'?'zona':o.w==='peixeira'&&s&&s.k?brancaDe(s).n:o.w?(ARMAS[o.w]||GRAN[o.w]).n:s&&!s.k?'':'cristal';some('feed',`${s?`<span class="${s.time?'b':'a'}">${esc(s.nick)}</span>`:''}<i>${w}${o.cab?' na cabeça':''}</i><span class="${t.time?'b':'a'}">${esc(t.nick)}</span>`,s===EU||t===EU?'eu':'',5500)}
function chat(c,t){if(c)some('chat',`<span style="color:${c.time?'#ff8a6b':'#46b4ff'}">${esc(c.nick)}:</span> ${esc(t)}`,'',6000)}
const cache={};const poe=(id,k,v)=>{const q=id+k;if(cache[q]!==v){cache[q]=v;const e=$(id);k==='t'?e.textContent=v:k==='h'?e.innerHTML=v:k==='hid'?e.hidden=v:k[0]==='.'?e.classList.toggle(k.slice(1),v):e.style[k]=v}};
const HUD={hit:0,cab:0,dor:0,setas:[],treme:0,obs:null,vel:1,
  novaRodada(){HUD.vel=1;HUD.obs=null;HUD.setas=[];NUM.length=0;abreLoja()},
  comecou(){fechaLoja()},
  monta(){
    for(const [s,k]of[['sq','q'],['se','e'],['sx','x']])$(s).innerHTML=svg(CAMPEOES[EU.k][k].i)+`<em style="display:none"></em><kbd>${k.toUpperCase()}</kbd>`,$(s).setAttribute('aria-label',CAMPEOES[EU.k][k].n);
    for(const k in cache)delete cache[k];
    for(const [id,t]of[['va',0],['vb',1]])$(id).innerHTML=Cs.filter(c=>(c.time?1:0)===t).map(c=>`<img id="v${c.id}" src="${foto(c.k,c.skin)}" alt="${esc(CAMPEOES[c.k].n)}">`).join('');
    const n=Cs.filter(c=>!c.time).length,eq=!MODOS[S.modo].solo&&S.modo!=='treino';$('topo').className=n>8?'mui mt':n>5?'mui':'';$('pa').dataset.l=$('pb').dataset.l=''
  },
  up(dt){
    const c=EU;if(!c)return;const M=MODOS[S.modo],mm=S.modo!=='bomba';poe('va','hid',!!M.solo);poe('vb','hid',!!M.solo);const v=HUD.obs&&HUD.obs.vivo?HUD.obs:c;
    const br=S.modo==='br';poe('pa','hid',br);poe('pb','hid',br);poe('pa','t',S.pl[0]);poe('pb','t',S.pl[1]);if(!M.solo&&$('pa').dataset.l!==nomeLado(0)){$('pa').dataset.l=nomeLado(0);$('pb').dataset.l=nomeLado(1)}const t=max(0,Math.ceil(S.t));poe('topo','hid',S.modo==='treino');poe('feed','hid',S.modo==='treino');poe('tempo','t',S.fase==='fim'?'fim':S.bomba?'0:'+String(t).padStart(2,'0'):`${floor(t/60)}:${String(t%60).padStart(2,'0')}`);poe('tempo','.b',!!S.bomba||br&&!!(S.zona&&S.zona.anda));
    if(br){const z=S.zona,f=c.vivo&&z&&foraZona(c);poe('ouro','t',f?'Você está fora da zona':`${S.eq>1?equipes()+' times, ':''}${vivos()} vivo${vivos()===1?"":"s"}, ${c.a} abate${c.a===1?'':'s'}`);poe('ouro','color',f?'#ff7a5a':'')}else poe('ouro','color','');if(!br)poe('ouro','t',S.modo==='treino'?'':S.modo==='corrida'?`Arma ${min(c.degrau+1,ESCADA.length)} de ${ESCADA.length}`:mm?`Meta: ${S.meta}`:c.ouro+' de ouro');for(const x of Cs)poe('v'+x.id,'.x',!x.vivo);
    poe('hn','t',Math.ceil(v.hp)+(v.esc>0?' + '+Math.ceil(v.esc):''));poe('hp','transform',`scaleX(${(v.hp/v.mx).toFixed(2)})`);poe('hp','background',v.hp/v.mx<.35?'#ff4a2a':'#46d160');poe('ar','transform',`scaleX(${min(1,(v.arm/COURACA)||0).toFixed(2)})`);
    const w=armaDe(v);poe('mun','h',w.pente?`${v.mun[v.arma]||0} <small>/ ${br?v.res[v.arma]||0:w.pente}</small>`:'');poe('an','t',v.rec>0?'Recarregando':v.arma==='peixeira'?brancaDe(v).n:nomeArma(v.arma,br&&v.rar[v.arma]));poe('an','color',br&&v.rar[v.arma]?CSRARO[v.rar[v.arma]]:'');poe('it','t',[...Object.keys(v.itens).map(k=>ITENS[k].n),...(n=>n?[n+(n>1?' acessórios':' acessório')]:[])(Object.keys(v.ace).length)].join(', '));
    for(const [s,k]of[['sq','cq'],['se','ce']]){poe(s,'.on',!(c[k]>0));const e=$(s).children[1];const q=c[k]>0?String(Math.ceil(c[k])):'';if(e.textContent!==q){e.textContent=q;e.style.display=q?'':'none'}}
    {const q=c.ult>=100?'':floor(c.ult)+'%';poe('sx','.act',!q);const e=$('sx').children[1];if(e.textContent!==q){e.textContent=q;e.style.display=q?'':'none'}}
    poe('bz','hid',!(miraDe(c)&&c.vivo&&!c.queda));
    const f=c.vivo&&podeFazer(c);poe('acao','hid',!f);poe('acao','.salta',f==='salta');if(f){poe('acao','t2',0);const s=$('acao').lastElementChild,tx=(f==='salta'?'Pular':f==='levanta'?'Levantar '+caidoPerto(c).nick:f==='pega'?'Pegar '+nomeDe(lootTroca(c)):f==='planta'?'Plantar':'Desarmar')+(TOQUE?'':' (F)');if(s.textContent!==tx)s.textContent=tx;$('acao').firstElementChild.style.transform=`scaleX(${c.faz?c.faz.t/DUR[c.faz.k]:0})`}
    const mo=!c.vivo&&S.fase==='vivo';poe('morto','hid',!mo);if(mo&&(mm||v!==c)){const s=$('morto').firstElementChild,q=br?c.lugar?`${S.eq>1?'Seu time ficou':'Você ficou'} em ${c.lugar}º lugar`:'Seu time ainda está vivo':mm?'Voltando em '+max(0,Math.ceil(c.volta)):'Assistindo '+v.nick;if(s.textContent!==q)s.textContent=q}
    poe('pular','t',(br?'Ver resultado':mm?'Trocar equipamento':'Acelerar')+(TOQUE?'':mm?' (B)':' (Espaço)'));if(mm)poe('pular','hid',S.modo==='corrida'||S.modo==='treino');
    {const kt=br&&c.vivo?c.kits:-1,k=(c.vivo?Object.keys(c.gran):[]).join()+kt;if(HUD.gk!==k){HUD.gk=k;$('gran').innerHTML=(kt>=0?`<button class="sk kit${kt?' on':''}" data-kit="1" aria-label="Usar kit de vida, ${kt} na mochila"><i></i>${svg('M9 4h6v5h5v6h-5v5H9v-5H4V9h5z')}<b>${kt}</b><kbd>H</kbd></button>`:'')+Object.keys(GRAN).map((g,i)=>c.vivo&&c.gran[g]?`<button class="sk on" data-g="${g}" aria-label="${GRAN[g].n}">${svg(GRAN[g].i)}<kbd>${i+4}</kbd></button>`:'').join('')}
      if(kt>=0){const e=$('gran').firstElementChild;e.classList.toggle('usa',c.kitT>0);e.classList.toggle('pede',kt>0&&!c.kitT&&c.hp<c.mx*.45);e.firstElementChild.style.transform=`scaleY(${c.kitT>0?1-c.kitT/CURA_T:0})`}}
    poe('ctl','visibility',c.vivo&&!c.caido&&!c.queda?'':'hidden');poe('gran','visibility',c.queda?'hidden':'');
    if(avT>0){avT-=dt;if(avT<=0){$('aviso').firstElementChild.textContent='';$('aviso').lastElementChild.textContent=''}}
    HUD.hit=max(0,HUD.hit-dt);HUD.dor=max(0,HUD.dor-dt*2);HUD.treme=max(0,HUD.treme-dt);
    desenhaO(v,dt);if((HUD.mt=(HUD.mt||0)-dt)<=0){HUD.mt=.08;minimapa()}
  }
};
const vp=V();
function desenhaO(v,dt){
  const g=og;g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,VW,VH);const x=VW/2,y=VH/2,w=armaDe(v),md_=v===EU&&v.mira?miraDe(v):0,luneta=md_===1||md_===2;
  if(luneta){const r=min(VW,VH)*.46;g.fillStyle='#03110fee';g.beginPath();g.rect(0,0,VW,VH);g.moveTo(x+r,y);g.arc(x,y,r,0,2*PI,true);g.fill();g.strokeStyle='#04201c';g.lineWidth=1.5;g.beginPath();g.moveTo(x-r,y);g.lineTo(x+r,y);g.moveTo(x,y-r);g.lineTo(x,y+r);g.stroke();g.fillStyle='#ff3a1c';g.beginPath();g.arc(x,y,2,0,7);g.fill()}
  else if(md_===3){const s=1+(v.recuo||0)*.5;g.fillStyle='#ff2a1c40';g.beginPath();g.arc(x,y,7*s,0,7);g.fill();g.fillStyle='#ff3a2c';g.beginPath();g.arc(x,y,2.6*s,0,7);g.fill()}
  else if(v.vivo&&!v.queda&&w.mira!==1){const s=5+(hypot(v.vx,v.vz)/5.5*(w.mov||0)+(w.esp||.01)+v.bl+(v.ar?.04:0))*VH*.62,l=8;for(const [c,q]of[['#04201cb0',4.5],['#f3f9e4',2]]){g.strokeStyle=HUD.mira&&q<3?'#ff5a3a':c;g.lineWidth=q;g.beginPath();for(const [a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){g.moveTo(x+a*s,y+b*s);g.lineTo(x+a*(s+l),y+b*(s+l))}g.stroke()}}
  if(HUD.hit>0){g.strokeStyle=HUD.cab?'#ffcb2e':'#fff';g.lineWidth=3;g.beginPath();for(const [a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]]){g.moveTo(x+a*7,y+b*7);g.lineTo(x+a*15,y+b*15)}g.stroke()}
  g.textAlign='center';g.lineJoin='round';if(S.modo==='br')nomesBR(g,v);
  for(let i=NUM.length-1;i>=0;i--){const n=NUM[i];n.l-=dt;if(n.l<=0){NUM.splice(i,1);continue}vp.copy(n.p).project(cam);if(vp.z>1)continue;const X=(vp.x+1)*x,Y=(1-vp.y)*y-(.8-n.l)*50;g.globalAlpha=min(1,n.l*3);g.font=`${n.tp?30:23}px "Protest Strike",Impact,sans-serif`;g.lineWidth=5;g.strokeStyle='#04201c';g.strokeText(n.t,X,Y);g.fillStyle=n.tp===2?'#ffcb2e':n.tp?'#ff5a3a':'#fff';g.fillText(n.t,X,Y);g.globalAlpha=1}
  if(HUD.verde>0){HUD.verde-=dt;g.fillStyle=`rgba(80,255,150,${(HUD.verde*.4).toFixed(2)})`;g.fillRect(0,0,VW,VH)}
  if(S.modo==='br')barraChefe(g,v);
  // direção do dano
  HUD.setas=HUD.setas.filter(s=>(s.t-=dt)>0);for(const s of HUD.setas){const a=-ang(atan2(EU.x-s.x,EU.z-s.z)-EU.yaw),r=min(VW,VH)*.24;g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=min(1,s.t);g.strokeStyle='#ff4a2a';g.lineWidth=9;g.beginPath();g.arc(0,0,r,-PI/2-.3,-PI/2+.3);g.stroke();g.restore()}
  if(HUD.dor>0||v.hp<v.mx*.3&&v.vivo){const q=g.createRadialGradient(x,y,min(VW,VH)*.35,x,y,max(VW,VH)*.62);q.addColorStop(0,'#ff2a1000');q.addColorStop(1,`rgba(220,30,10,${max(HUD.dor*.6,.28).toFixed(2)})`);g.fillStyle=q;g.fillRect(0,0,VW,VH)}
  if(v===EU&&v.cego>0){g.fillStyle=`rgba(255,255,238,${min(1,v.cego/1.2)})`;g.fillRect(0,0,VW,VH)}
  if(v.invis>0){g.fillStyle='#5b2a9a30';g.fillRect(0,0,VW,VH)}
  if(S.fum.some(f=>hypot(cam.position.x-f.x,cam.position.y-f.y,cam.position.z-f.z)<f.r*.95)){g.fillStyle='#ccd4d0ee';g.fillRect(0,0,VW,VH)}
  if(v.prot>0&&v===EU){g.strokeStyle='#ffffffb0';g.lineWidth=6;g.strokeRect(3,3,VW-6,VH-6)}
  if(v.sapo>0){g.fillStyle='#62b83a45';g.fillRect(0,0,VW,VH)}if(v.encanto>0){g.fillStyle='#ff5f9c55';g.fillRect(0,0,VW,VH)}if(v.merg>0){g.fillStyle='#1f9fd070';g.fillRect(0,0,VW,VH)}
  if(v.bolha>0){g.fillStyle='#59e0f050';g.fillRect(0,0,VW,VH)}
  // letras dos bombs flutuando na tela
  if(S.fase!=='fim'&&S.modo==='bomba')for(const [i,b]of BOMBS.entries()){if(S.bomba&&S.bomba.s!==i)continue;const p=S.bomba||b;vp.set(p.x,3,p.z).project(cam);if(vp.z>1||abs(vp.x)>1)continue;const X=(vp.x+1)*x,Y=clamp((1-vp.y)*y,70,VH*.6);if(luneta||hypot(p.x-cam.position.x,p.z-cam.position.z)<8)continue;g.globalAlpha=.85;g.fillStyle=S.bomba?'#ff3f96':'#c8371d';g.beginPath();g.moveTo(X,Y-15);g.lineTo(X+15,Y);g.lineTo(X,Y+15);g.lineTo(X-15,Y);g.fill();g.fillStyle='#fff';g.font='18px "Protest Strike",Impact,sans-serif';g.fillText(b.n,X,Y+6);g.globalAlpha=1}
}
function minimapa(){
  if(S.modo==='br')return minimapaBR();
  const c=$('mapa'),g=c.getContext('2d');if(c.width!==W*8){c.width=W*8;c.height=L*8}g.setTransform(1,0,0,1,0,0);const vira=!LADO(0);if(vira){g.translate(c.width,c.height);g.rotate(PI)}g.drawImage(mapaBase,0,0);
  const pt=(x,z,r,cor)=>{g.fillStyle='#04201c';g.beginPath();g.arc(x*4,z*4,(r+3)*e,0,7);g.fill();g.fillStyle=cor;g.beginPath();g.arc(x*4,z*4,r*e,0,7);g.fill()},e=GRANDE?1.4:1;
  for(const m of Mu)for(const [i]of m.c){g.fillStyle='#93a07c';g.fillRect(i%W*8,floor(i/W)*8,8,8)}
  for(const t of TORRES)if(t.hp>0){g.fillStyle=t.time?'#ff5a3a':'#46b4ff';g.fillRect(t.x*4-7,t.z*4-7,14,14)}
  for(const m of Tr)if(!m.time||Cs.some(a=>a.vivo&&!a.time&&dist(a,m)<20))pt(m.x,m.z,2,m.time?'#ff8a6b':'#9ed8ff');
  if(S.bomba)pt(S.bomba.x,S.bomba.z,9,'#ff4fa0');
  for(const a of Cs){if(!a.vivo)continue;if(a.time&&!(S.agora-(a.vistoT||-9)<1.2||a.visto>0))continue;if(a===EU){g.save();g.translate(a.x*4,a.z*4);g.scale(e,e);g.rotate(-a.yaw);g.fillStyle='#ffcb2e';g.strokeStyle='#04201c';g.lineWidth=3;g.beginPath();g.moveTo(0,-17);g.lineTo(11,12);g.lineTo(0,6);g.lineTo(-11,12);g.closePath();g.stroke();g.fill();g.restore()}else pt(a.x,a.z,8,a.time?'#ff4a2a':'#46b4ff')}
}
// ---------- loja ----------
function abreLoja(){if(S.modo==='br'||S.modo==='treino')return;if(HEADLESS||S.modo==='corrida'||S.fase!=='compra'&&!(MODOS[S.modo].livre&&S.fase==='vivo'&&!EU.vivo)){if(S.modo==='corrida')$('loja').hidden=true;return}pintaLoja();$('loja').hidden=false;$('hud').style.visibility='hidden';$('loja').scrollTop=0;if(document.pointerLockElement)document.exitPointerLock()}
function fechaLoja(){$('loja').hidden=true;$('hud').style.visibility=''}
function pintaLoja(){
  const lv=MODOS[S.modo].livre,at=S.atk===0;$('lt').textContent=lv?'Equipamento':'Loja';$('lo').textContent=lv?'':EU.ouro+' de ouro';
  $('papel').textContent=(lv?MODOS[S.modo].d+'. Tudo de graça: escolha uma arma, uma pistola, três acessórios, dois itens e duas granadas.':at?'Você ataca: plante o cristal no A ou no B e segure até explodir.':'Você defende: segure o A e o B. Se plantarem, desarme.')+(S.rod===1&&!lv?TOQUE?' Dedo esquerdo anda, dedo direito mira, e o tiro sai sozinho quando a mira passa no inimigo.':' WASD anda, mouse atira, Q, E e X são as habilidades, F planta.':'');$('plano').hidden=lv||!at;
  for(const b of $('plano').querySelectorAll('button'))b.setAttribute('aria-checked',+b.dataset.s===S.alvo);
  const item=(k,w,tem,img)=>`<button data-k="${k}" class="${tem?'tem':''}" ${!lv&&!tem&&EU.ouro<w.preco?'disabled':''}>${img?`<img src="${fotoSk(k,skDe(k))}" alt="">`:`<span class="ig">${svg(w.i)}</span>`}<b>${w.n}</b><span>${w.d}</span>${lv?'':`<em>${tem?'Comprado':w.preco}</em>`}</button>`;
  $('ga').innerHTML=Object.entries(ARMAS).filter(([k,w])=>w.preco||lv&&k==='garrucha').map(([k,w])=>item(k,{d:'Pistola básica, rápida no gatilho',...w},EU.prim===k||EU.sec===k,1)).join('');
  $('gc').innerHTML=Object.entries(ACE).map(([k,w])=>item(k,w,EU.ace[k])).join('');
  $('gg').innerHTML=Object.entries(GRAN).map(([k,w])=>item(k,w,lv?EU.granK.includes(k):EU.gran[k])).join('');
  $('gi').innerHTML=Object.entries(ITENS).filter(([k])=>!(lv&&k==='kit')).map(([k,w])=>item(k,w,EU.itens[k])).join('');
}
$('loja').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k){if(MODOS[S.modo].livre){escolhe(b.dataset.k);SOM.clique()}else if(compra(EU,b.dataset.k))SOM.ouro();pintaLoja()}else if(b.dataset.s){S.alvo=+b.dataset.s;SOM.clique();pintaLoja()}});
$('pronto').onclick=()=>{if(S.fase==='compra')comeca();else fechaLoja();travaMouse()};
// nos modos com renascimento tudo é de graça, com limite de 2 itens e 2 granadas
function escolhe(k){const poeL=(l,k,n=2)=>l.includes(k)?l.filter(x=>x!==k):[...l,k].slice(-n);
  if(GRAN[k])EU.granK=poeL(EU.granK,k);else if(ACE[k])EU.ace=Object.fromEntries(poeL(Object.keys(EU.ace),k,3).map(x=>[x,1]));else if(ITENS[k])EU.itens=Object.fromEntries(poeL(Object.keys(EU.itens),k).map(x=>[x,1]));else if(ARMAS[k].slot===2)EU.sec=k;else EU.prim=k;
  CFG.kit={prim:EU.prim,sec:EU.sec,itens:EU.itens,gran:EU.granK,ace:EU.ace};salva();if(EU.vivo){equipa(EU);EU.arm=EU.itens.couraca?COURACA:0}}
// ---------- menu ----------
let menuG=null;
function pintaMenu(){
  const k=CFG.champ,c=CAMPEOES[k],cl=classeDe(k);$('classes').innerHTML=Object.keys(CLASSES).map(x=>`<button role="tab" aria-selected="${x===cl}" aria-label="${CLASSES[x].n}" title="${CLASSES[x].n}" data-c="${x}">${svg(CLASSES[x].i)}<span>${CLASSES[x].n}</span></button>`).join('');$('picks').className=CLASSES[cl].k.length>2?'tres':'';$('picks').innerHTML=CLASSES[cl].k.map(x=>`<button role="radio" aria-checked="${x===k}" data-k="${x}"><img src="${foto(x,CFG.skin[x])}" alt=""><span>${esc(CAMPEOES[x].c||CAMPEOES[x].n)}</span></button>`).join('');
  $('ficha').innerHTML=`<h2>${esc(c.n)}<small>${c.papel}, ${c.hp} de vida, nível ${nivelC(k)}</small></h2><ul>${cl==='mecha'?`<li><span>${svg(CLASSES.mecha.i)}</span><div><b>Corpo de aço.</b> Não sangra, não queima, não vira sapo. Cura rende 40% menos</div></li>`:''}${['q','e','x'].map(s=>`<li><span>${svg(c[s].i)}</span><div><b>${c[s].n}.</b> ${c[s].d}</div></li>`).join('')}<li class="fbr"><img src="${fotoBranca(brancaK(k))}" alt=""><div><b>${brancaK(k).n}.</b> ${brancaK(k).d}</div></li></ul>`;
  $('elo').textContent=`${ELOS[lvl()]}, ${lvl()<8?CFG.pdl%100:CFG.pdl-800} PDL`;
  if(menuG)soltaBoneco(menuG);menuG=boneco(k,null,CFG.skin[k]);$('muda').textContent=k==='meu'?'Editar':'Skins';menuG.o.position.set(39.6,0,52);menuG.o.rotation.y=PI+.35;cena.add(menuG.o);armaMenu();$('bloja').innerHTML=`Loja<i> de skins</i> <b>${CFG.cash}<i> de</i> cash</b>`;
}
$('nivel').innerHTML=Object.entries(NIVEIS).map(([k,v])=>`<option value="${k}">Nível: ${v.n}</option>`).join('');$('nivel').value=CFG.nivel;
$('modo').innerHTML=Object.entries(MODOS).filter(([,v])=>!v.oculto).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('');$('modo').value=CFG.modo;$('modo').onchange=e=>{CFG.modo=e.target.value;salva();vemapa()};
$('qmapa').innerHTML=`<option value="sorteio">Mapa: Sorteado</option>`+Object.entries(MAPAS).map(([k,m])=>`<option value="${k}">Mapa: ${m.n}</option>`).join('');if(!MAPAS[CFG.mapa])CFG.mapa='sorteio';$('qmapa').value=CFG.mapa;$('qmapa').onchange=e=>{CFG.mapa=e.target.value;salva()};
if(![1,2,4].includes(CFG.eq))CFG.eq=1;$('qeq').innerHTML='<option value="1">Sozinho</option><option value="2">Em dupla</option><option value="4">Esquadrão de 4</option>';$('qeq').value=CFG.eq;$('qeq').onchange=e=>{CFG.eq=+e.target.value;salva()};
if(!['t','ct','sorteio'].includes(CFG.lado))CFG.lado='t';if(CFG.nb&&!TAM.includes(CFG.nb))CFG.nb=0;
$('qlado').innerHTML='<option value="t">Lado: T (ataca)</option><option value="ct">Lado: CT (defende)</option><option value="sorteio">Lado: Sorteado</option>';$('qlado').value=CFG.lado;$('qlado').onchange=e=>{CFG.lado=e.target.value;salva()};
$('qbot').onchange=e=>{CFG.nb=+e.target.value;salva()};
const vemapa=()=>{const br=CFG.modo==='br',so=MODOS[CFG.modo].solo;$('qmapa').hidden=$('qbot').hidden=br;$('qeq').hidden=!br;$('qlado').hidden=!!so;
  $('qbot').innerHTML='<option value="0">Bots: ideal do mapa</option>'+TAM.map(n=>`<option value="${n}">${so?n*2+' jogadores':n+' x '+n} (${n*2-1} bot${n>1?'s':''})</option>`).join('');$('qbot').value=CFG.nb||0};vemapa();
$('nivel').onchange=e=>{CFG.nivel=e.target.value;salva()};
const ULT={}; // último campeão usado em cada classe
const escolheCampeao=k=>{ULT[classeDe(k)]=CFG.champ=k;salva();ligaSom();SOM.clique();pintaMenu();if(menuFala&&menuFala.som)try{menuFala.som.stop()}catch(_){}menuFala={k:CFG.champ};voz(menuFala,CAMPEOES[corpoDe(menuFala)].robo?'nasce':'forca',.8)};
$('picks').onclick=e=>{const b=e.target.closest('button');if(b)escolheCampeao(b.dataset.k)};
$('classes').onclick=e=>{const b=e.target.closest('button');if(!b)return;const c=b.dataset.c;escolheCampeao(ULT[c]||CLASSES[c].k[0]);const f=document.querySelector('#classes [aria-selected=true]');if(f&&e.detail===0)f.focus()};
let menuFala=null;
function vaiMenu(){S.fase='menu';limpaTudo();S.modo='bomba';vaiMundo('classico');$('pulo').hidden=$('dica').hidden=true;depoisTreino=null;$('menu').hidden=false;$('hud').hidden=$('loja').hidden=$('opc').hidden=$('fim').hidden=$('cria').hidden=$('lsk').hidden=true;for(const x of ['pausado'])S[x]=false;og.clearRect(0,0,9999,9999);NUM.length=0;pintaMenu();if(document.pointerLockElement)document.exitPointerLock()}
function comecaPartida(){ligaSom();if(menuG){soltaBoneco(menuG);menuG=null}$('menu').hidden=$('fim').hidden=true;$('hud').hidden=false;$('hud').style.visibility='';S.pausado=false;$('feed').innerHTML=$('chat').innerHTML='';preparaPartida();HUD.monta();visorArma('');novaRodada()}
// a ilha é montada na primeira vez e leva um instante, então o botão avisa antes
$('jogar').onclick=$('denovo').onclick=e=>{telaCheia(true);const b=e.currentTarget;if(!CFG.treinou&&!TESTE)return comecaTreino(()=>b.click());if(!TESTE&&(CFG.modo==='br'?!(MUNDOS.br&&MUNDOS.br.G):CFG.mapa!=='selva'&&!(MAPAS[CFG.mapa]&&MUNDOS[MAPAS[CFG.mapa].w]&&MUNDOS[MAPAS[CFG.mapa].w].G))){const t=b.textContent;b.textContent=CFG.modo==='br'?'Montando a ilha':'Montando o mapa';b.disabled=true;setTimeout(()=>{b.textContent=t;b.disabled=false;comecaPartida()},60)}else comecaPartida()};$('trocar').onclick=vaiMenu;$('bmis').onclick=()=>{ligaSom();SOM.clique();pintaMissoes();$('mis').hidden=false;$('mis').scrollTop=0};$('fmis').onclick=()=>{$('mis').hidden=true};$('btre').onclick=()=>{telaCheia(true);comecaTreino()};$('dpula').onclick=saiTreino;$('bsobre').onclick=()=>{ligaSom();SOM.clique();$('sobre').hidden=false};$('fsobre').onclick=()=>{$('sobre').hidden=true};
const tabela=(so,rk)=>[0,1].map(t=>`<div><h3 style="color:var(--${so?'mel':t?'fogo':'azul'})">${so?(t?'O resto':'Os melhores'):t?`Eles (${nomeLado(1)})`:`Seu time (${nomeLado(0)})`}</h3><table><tr><th>Jogador</th><th>Abates</th><th>Mortes</th><th>Ajudas</th></tr>${(so?rk.slice(t?Math.ceil(rk.length/2):0,t?rk.length:Math.ceil(rk.length/2)):Cs.filter(c=>c.time===t).sort((a,b)=>b.a-a.a)).map(c=>`<tr class="${c===EU?'eu':''}"><td><img src="${foto(c.k,c.skin)}" alt="">${esc(c.nick)}</td><td>${c.a}</td><td>${c.m}</td><td>${c.as}</td></tr>`).join('')}</table></div>`).join('');
const rank=()=>[...Cs].sort((a,b)=>S.modo==='corrida'?b.degrau-a.degrau||b.a-a.a:b.a-a.a||a.m-b.m);
function verPlacar(v){if(v&&S.fase==='vivo'&&!S.pausado&&$('loja').hidden)$('ptb').innerHTML=S.modo==='br'?tabelaBR():tabela(MODOS[S.modo].solo,rank());else v=false;$('ptab').hidden=!v}
function fimPartida(){
  verPlacar(false);
  const br=S.modo==='br',lug=br?(EU.lugar||(S.campeao&&!S.campeao.time?1:equipes())):0;S.fase='acabou';const so=MODOS[S.modo].solo,mm=S.modo!=='bomba',v=br?lug===1:so?S.campeao===EU:S.pl[0]>S.pl[1],mvp=[...Cs].sort((a,b)=>b.a*2+b.as-b.m-(a.a*2+a.as-a.m))[0],antes=lvl();const d=v?Math.round((40+(mvp===EU?20:0))*(mm?.6:1)*NIVEIS[CFG.nivel].pdl):br?(lug*S.eq<4||lug===2?18:lug*S.eq<11?6:-8):mm?-10:-20;let xp='';if(!HEADLESS){CFG.pdl=max(0,CFG.pdl+d);S.xpM=S.cashM=S.cashN=0;conta('fim',{v,br,lug:lug*S.eq});const q=Math.round((30+min(20,EU.a)*4+EU.as*2+(v?50:br?max(0,(BR_N-lug*S.eq)*2):0)+(mvp===EU?15:0))),n=ganhaXP(q),cl=cashFim(v,br,lug);if(S.cashM)cl.push([S.cashM,'por missão']);if(S.cashN)cl.push([S.cashN,'pelo nível novo']);$('fc').textContent=`+${cl.reduce((s,x)=>s+x[0],0)} de cash: ${cl.map(x=>x.join(' ')).join(', ')}. Total: ${CFG.cash}.`;xp=`+${q+S.xpM} XP para ${CAMPEOES[EU.k].c||CAMPEOES[EU.k].n}${n?`, que chegou ao nível ${n}${(SKINS[EU.k]||[]).some(s=>s.nv===n)?' e liberou uma skin':''}!`:`, nível ${nivelC(CFG.champ)}.`} `}
  if(HEADLESS)return;$('ft').textContent=v?'Vitória':br?lug+'º lugar':'Derrota';$('ft').style.color=v?'var(--mel)':'var(--fogo)';const rk=[...Cs].sort((a,b)=>S.modo==='corrida'?b.degrau-a.degrau:b.a-a.a);$('fs').textContent=`${so?br?`${EU.a} abate${EU.a===1?'':'s'}`:`Você ficou em ${rk.indexOf(EU)+1}º lugar`:`${S.pl[0]} a ${S.pl[1]}`}. ${d>0?'+':''}${d} PDL. ${lvl()>antes?'Subiu para '+ELOS[lvl()]+'!':lvl()<antes?'Caiu para '+ELOS[lvl()]+'.':ELOS[lvl()]+'.'} ${CFG.nivel==='auto'?'':'Bots no '+NIVEIS[CFG.nivel].n.toLowerCase()+'. '}Craque da partida: ${mvp.nick}. ${xp}`;
  $('placar').innerHTML=S.modo==='br'?tabelaBR():tabela(so,rk);
  $('fim').hidden=false;$('hud').hidden=true;og.clearRect(0,0,VW,VH);fala(v?'Vitória':br?'Fim de jogo':'Derrota');(v?SOM.rodada:SOM.perdeu)();if(document.pointerLockElement)document.exitPointerLock();
}
// ---------- pausa ----------
function pausa(p){if(S.fase==='menu'){$('opc').hidden=!p;$('menu').hidden=p;if(p)pintaOp();return}if(!['compra','vivo','fim'].includes(S.fase))return;S.pausado=p;$('opc').hidden=!p;if(p){pintaOp();if(document.pointerLockElement)document.exitPointerLock()}else if(S.fase==='vivo')travaMouse()}
function pintaOp(){const mn=S.fase==='menu';$('opt').textContent=mn?'Ajustes':'Pausa';$('volta').textContent=mn?'Pronto':'Continuar';$('sair').hidden=mn;$('lcod').hidden=!mn;$('codr').textContent='';$('sens').value=CFG.sens;$('vsom').value=CFG.vs;$('vmus').value=CFG.vm;$('ograf').value=CFG.graf;$('ograf').options[0].textContent=`Automático (${GRAF[CFG.grafA].toLowerCase()})`;for(const [id,k]of[['oauto','auto'],['ofps','fps']])for(const b of $(id).children)b.setAttribute('aria-checked',+b.dataset.v===CFG[k]);
  $('teclas').textContent=TOQUE?'Lado esquerdo da tela anda, lado direito mira. O tiro automático dispara sozinho quando a mira passa no inimigo.':'WASD anda, mouse mira e atira, Q, E e X soltam as habilidades, R recarrega, F planta, desarma e pega arma do chão, 1 a 3 trocam de arma, 4 a 7 jogam granada, H usa um kit de vida no Battle Royale, espaço pula, botão direito usa a luneta ou o red dot, a roda troca de arma, Tab mostra o placar, B abre o equipamento e Esc pausa. O tiro automático só vale no toque.'}
for(const [id,k]of[['oauto','auto'],['ofps','fps']])$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;CFG[k]=+b.dataset.v;$('fps').hidden=!CFG.fps;salva();ligaSom();pintaOp()};
$('ograf').innerHTML=Object.entries({auto:'Automático',leve:'Leve',medio:'Médio',alto:'Alto'}).map(([k,n])=>`<option value="${k}">${n}</option>`).join('');$('ograf').onchange=e=>{CFG.graf=e.target.value;salva();aplicaGraf();$('codr').textContent=(MOVEL?CFG.graf==='alto':CFG.graf!=='leve')!==PESADO?'O visual dos campeões muda quando você abrir o jogo de novo.':'';if(S.pausado)desenha(0)};
$('vsom').oninput=e=>{CFG.vs=+e.target.value;CFG.som=CFG.vs>0?1:0;salva();ligaSom()};$('vsom').onchange=()=>SOM.clique();$('vmus').oninput=e=>{CFG.vm=+e.target.value;salva();ligaSom()};
$('lcod').onsubmit=e=>{e.preventDefault();const t=$('cod').value;if(!t.trim())return;if(resumo(t)!==CHAVE){$('codr').textContent='Esse código não existe.';SOM.seco();return}
  CFG.sup=CHAVE;liberaSupremo();$('cod').value='';$('cod').blur();pausa(false);escolheCampeao('supremo');aviso('Mecha Supremo','Liberado. Ele está na classe Mecha',3)};
$('bajuste').onclick=()=>{ligaSom();SOM.clique();pausa(true)};
$('sens').oninput=e=>{CFG.sens=+e.target.value;salva()};$('pausa').onclick=()=>pausa(true);$('volta').onclick=()=>pausa(false);$('sair').onclick=()=>{S.pausado=false;S.modo==='treino'?saiTreino():vaiMenu()};
function telaCheia(so){if(so&&!TOQUE)return;try{const d=document.documentElement;if(document.fullscreenElement){if(!so)document.exitFullscreen();return}const p=d.requestFullscreen&&d.requestFullscreen();p&&p.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch(e){}}
$('cheia').onclick=()=>telaCheia();
$('pular').onclick=()=>{if(S.modo==='br')return fimPartida();if(S.modo!=='bomba')return abreLoja();HUD.vel=5;$('pular').hidden=true};
addEventListener('visibilitychange',()=>{if(document.hidden&&S.fase==='vivo')pausa(true);if(AC)document.hidden?AC.suspend():AC.resume()});

// ===================== controles =====================
const TEC={},IN={mx:0,mz:0,fogo:false,acao:false,joy:null,olha:new Map()};
const vira=(dx,dy,k)=>{if(!EU||!EU.vivo||S.pausado)return;const s=CFG.sens*k*(EU.mira?miraDe(EU)===3?.65:.28:1);EU.yaw-=dx*s;EU.pitch=clamp(EU.pitch-dy*s,-1.45,1.45)};
$('bf').innerHTML=svg('tiro');$('bj').innerHTML=svg('pulo');$('br').innerHTML=svg('rec');$('bw').innerHTML=svg('troca');$('bz').innerHTML=svg('mira');
// cada aperto vale um tiro, mesmo rápido demais para um quadro ou um pouco antes de a arma estar pronta
const aperta=()=>{IN.fogo=true;IN.seg=0;IN.clique=S.agora+.25};
const mira=()=>{if(miraDe(EU)&&!EU.queda&&!(EU.rec>0)){EU.mira=!EU.mira;SOM.clique()}};
const proxArma=d=>{d=d===-1?-1:1;const l=[EU.prim,EU.sec,'peixeira'].filter(Boolean);troca(EU,l[(l.indexOf(EU.arma)+d+l.length)%l.length])};
if(TOQUE){
  cv.addEventListener('pointerdown',e=>{if(S.fase!=='vivo')return;try{cv.setPointerCapture(e.pointerId)}catch(_){}if(e.clientX<VW*.45&&!IN.joy)IN.joy={id:e.pointerId,x:e.clientX,y:e.clientY,a:e.clientX,b:e.clientY};else IN.olha.set(e.pointerId,[e.clientX,e.clientY])});
  $('bf').addEventListener('pointerdown',e=>{aperta();try{$('bf').setPointerCapture(e.pointerId)}catch(_){}IN.olha.set(e.pointerId,[e.clientX,e.clientY]);e.preventDefault()});
  for(const el of[cv,$('bf')]){
    el.addEventListener('pointermove',e=>{const j=IN.joy;if(j&&j.id===e.pointerId){let x=e.clientX-j.x,y=e.clientY-j.y,d=hypot(x,y),m=52;if(d>m){j.x+=x*(1-m/d);j.y+=y*(1-m/d);x*=m/d;y*=m/d}j.a=j.x+x;j.b=j.y+y;IN.mx=abs(x)>8||abs(y)>8?x/m:0;IN.mz=abs(x)>8||abs(y)>8?y/m:0;return}
      const o=IN.olha.get(e.pointerId);if(o){vira(e.clientX-o[0],e.clientY-o[1],.0062);o[0]=e.clientX;o[1]=e.clientY}});
    for(const t of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(t,e=>{if(IN.joy&&IN.joy.id===e.pointerId){IN.joy=null;IN.mx=IN.mz=0}IN.olha.delete(e.pointerId);if(el===$('bf'))IN.fogo=false})}
  const bt=(id,f)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();if(S.fase==='vivo'&&EU.vivo)f()});
  bt('bj',()=>pula(EU));bt('br',()=>recarrega(EU));bt('bw',proxArma);bt('bz',mira);bt('sq',()=>usa(EU,'q'));bt('se',()=>usa(EU,'e'));bt('sx',()=>usa(EU,'x'));
}else{
  cv.addEventListener('mousedown',e=>{if(S.fase!=='vivo')return;if(e.button===2){if(EU.mira&&IN.miraF){IN.miraF=0;IN.miraT=S.agora;return}IN.miraT=EU.mira?-9:S.agora;return mira()}if(e.button)return;if(!document.pointerLockElement&&!IN.semTrava)travaMouse();else aperta()});
  // botão direito: um toque liga ou desliga a mira, segurar mira só enquanto estiver apertado
  addEventListener('mouseup',e=>{if(!e.button)IN.fogo=false;else if(e.button===2&&EU&&EU.mira&&IN.miraT>0&&S.agora-IN.miraT>.25)mira()});
  addEventListener('mousemove',e=>{IN.cx=e.clientX;if(S.fase==='vivo'&&(document.pointerLockElement||IN.semTrava))vira(clamp(e.movementX,-150,150),clamp(e.movementY,-150,150),.0024)});
  addEventListener('wheel',e=>{const a=performance.now();if(S.fase!=='vivo'||!EU.vivo||S.pausado||!e.deltaY||a-(IN.roda||0)<130)return;IN.roda=a;proxArma(e.deltaY<0?-1:1)});
  for(const [id,k]of[['sq','q'],['se','e'],['sx','x']])$(id).onclick=()=>usa(EU,k);
  document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement){IN.jaTravou=true;return}IN.fogo=false;if(S.fase==='vivo'&&!S.pausado&&!IN.semTrava&&$('loja').hidden)pausa(true)});
}
function travaMouse(){if(TOQUE||IN.semTrava)return;try{const p=cv.requestPointerLock();p&&p.catch&&p.catch(semMouse)}catch(e){semMouse(e)}}
// o navegador recusa por um instante logo depois do Esc. Só desiste de prender o mouse se a página não puder ou se nunca funcionou
function semMouse(e){if(/sandbox/i.test(e&&e.message)||!IN.jaTravou&&(IN.nega=(IN.nega||0)+1)>2)IN.semTrava=true}
addEventListener('contextmenu',e=>e.preventDefault());
$('acao').addEventListener('pointerdown',e=>{IN.acao=true;try{$('acao').setPointerCapture(e.pointerId)}catch(_){}});for(const t of['pointerup','pointercancel'])$('acao').addEventListener(t,()=>IN.acao=false);
$('gran').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b){e.preventDefault();b.dataset.kit?usaKit(EU):jogaGran(EU,b.dataset.g)}});
addEventListener('keydown',e=>{if(e.repeat)return;const k=e.key.toLowerCase();TEC[e.code]=1;if(!EU||S.fase==='menu')return;
  if(k==='tab'){e.preventDefault();return verPlacar(true)}if(k==='escape'||k==='p')return S.fase==='vivo'&&!$('loja').hidden?fechaLoja():pausa(!S.pausado);if(S.pausado)return;
  if(k==='b'&&S.fase==='vivo'&&!EU.vivo&&S.modo==='br')return fimPartida();
  if(k==='b'&&S.fase==='vivo'&&!EU.vivo&&S.modo!=='bomba'){if($('loja').hidden)abreLoja();else{fechaLoja();travaMouse()}return}
  if(k===' '&&S.fase==='vivo'&&!EU.vivo&&S.modo==='bomba'){e.preventDefault();return $('pular').click()}
  if(S.fase==='compra'&&k==='b')return $('loja').hidden?abreLoja():fechaLoja();if(S.fase!=='vivo'||!EU.vivo)return;
  if('qex'.includes(k))usa(EU,k);else if(k==='r')recarrega(EU);else if(k===' '){pula(EU);e.preventDefault()}else if(k==='1')troca(EU,EU.prim);else if(k==='2')troca(EU,EU.sec);else if(k==='3')troca(EU,'peixeira');else if(k==='h')usaKit(EU);else if(k==='g')jogaGran(EU,Object.keys(EU.gran)[0]);else if('4567'.includes(k))jogaGran(EU,Object.keys(GRAN)[k-4])});
addEventListener('keyup',e=>{TEC[e.code]=0;if(e.key==='Tab')verPlacar(false)});addEventListener('blur',()=>{for(const k in TEC)TEC[k]=0;IN.fogo=false;verPlacar(false)});

function jogador(dt){
  const c=EU;HUD.mira=false;if(!c.vivo||S.fase!=='vivo')return;
  if(c.encanto>0)return segueEncanto(c,dt);if(c.carga>0)return anda(c,0,0,dt);
  let x=IN.mx,z=IN.mz;if(TEC.KeyW||TEC.ArrowUp)z=-1;if(TEC.KeyS||TEC.ArrowDown)z=1;if(TEC.KeyA||TEC.ArrowLeft)x=-1;if(TEC.KeyD||TEC.ArrowRight)x=1;const n=hypot(x,z);if(n>1){x/=n;z/=n}
  if(IN.semTrava&&IN.cx!=null){const b=VW*.07;if(IN.cx<b)vira(-9*dt*60,0,.0024);if(IN.cx>VW-b)vira(9*dt*60,0,.0024)}
  const s=sin(c.yaw),k=cos(c.yaw);
  const pf=podeFazer(c),quer=(IN.acao||TEC.KeyF)&&pf;if(quer&&!c.faz&&!c.fz)c.faz={k:pf,t:0};if(!quer)c.faz=null;if(!IN.acao&&!TEC.KeyF)c.fz=0;
  anda(c,k*x+s*z,-s*x+k*z,dt);if(c.faz)return;
  // mira assistida e tiro automático (toque)
  const w=armaDe(c),o=V(c.x,olhoY(c),c.z),d=frente(c),mx=ray(o.x,o.y,o.z,d.x,d.y,d.z,90);let em=null;
  for(const e of alvos())if(e.vivo&&e.time&&!(e.invis>0)&&acerta(o,d,e,mx,TOQUE?1.25:1)&&!(S.fum.length&&fumado(o.x,o.y,o.z,e.x,e.y+1,e.z)))em=e;HUD.mira=!!em;
  if(TOQUE&&!inerte(c)){let b=null,ba=.14;for(const e of alvos()){if(!e.vivo||!e.time||!ve(c,e,.3))continue;const D=dist(c,e),a=abs(ang(atan2(c.x-e.x,c.z-e.z)-c.yaw)),lim=max(ba*.5,min(.2,1.3/D));if(a<lim&&a<ba+.08){ba=a;b=e}}
    if(b){const D=dist(c,b),ay=ang(atan2(c.x-b.x,c.z-b.z)-c.yaw),ap=atan2(b.y+alt(b)*.74-o.y,D)-c.pitch-c.rk*.5,f=min(1,dt*(IN.olha.size?4:6.5));c.yaw+=ay*f;c.pitch+=clamp(ap,-.25,.25)*f}
    if(CFG.auto&&em&&!(c.kitT>0)&&(!w.melee||dist(c,em)<w.melee)&&(w.mira!==1||c.mira)&&!(w.queda&&dist(c,em)>18)&&!(c.invis>0)){em.seg=(em.seg||0)+dt;if(em.seg>.07)tiro(c)}else for(const e of alvos())e.seg=0;
    if(CFG.auto&&!em)for(const m of Tr)if(m.time&&dist(m,c)<24&&cil(o,d,m.x,m.z,.45,m.y,m.y+1.2,mx))tiro(c)}
  if(c.caido)return;// clicar dá um tiro por clique. Segurar passa para o automático, e as semiautomáticas repetem mais devagar
  if(IN.fogo)IN.seg=(IN.seg||0)+dt;
  // no mouse, segurar o esquerdo com red dot também levanta a mira, e soltar abaixa. miraF: quem levantou foi o gatilho
  if(!TOQUE){if(IN.fogo&&IN.seg>.12&&!c.mira&&miraDe(c)===3&&!inerte(c)&&!(c.rec>0)&&!(c.kitT>0)){c.mira=true;IN.miraF=1}else if(!IN.fogo&&IN.miraF){c.mira=false;IN.miraF=0}}
  if(IN.clique>S.agora){if(tiro(c))IN.clique=0}
  else if(IN.fogo&&(TOQUE||IN.seg>.16)&&!(w.semi&&!TOQUE&&S.agora-c.tiroT<84/w.rpm))tiro(c);
  if((HUD.vt=(HUD.vt||0)-dt)<=0){HUD.vt=.2;for(const e of Cs)if(e.time&&ve(c,e,.8))e.vistoT=S.agora;for(const a of Cs)if(a.b&&!a.time&&a.b.alvo)a.b.alvo.vistoT=S.agora}
}

// ===================== arma na mão =====================
const VM=new THREE.Group();mao.add(VM);let vmK='',vmA=null,vmE=null;const bocaFogo=fogoDe();
// mão fechada: palma, quatro dedos em volta do cabo e o polegar. l = 1 direita, -1 esquerda por baixo do cano
const punho=(p,es,x,y,z,l,g=1)=>l>0?[['s',p,x+.012,y-.005,z+.022,.062*g,.1*g,.07*g],...[0,1,2,3].map(i=>['s',i%2?p:es,x-.004,y+.034-i*.024,z-.022,.066*g,.025*g,.036*g]),['s',p,x-.03,y+.036,z+.004,.026*g,.028*g,.07*g]]
  :[['s',p,x-.004,y-.022,z,.082*g,.05*g,.11*g],...[0,1,2,3].map(i=>['s',i%2?p:es,x+.034,y+.006,z-.036+i*.024,.026*g,.056*g,.025*g]),['s',p,x-.038,y+.008,z-.012,.026*g,.056*g,.032*g]];
// onde a mão esquerda segura cada arma
const APOIO={matraca:[0,.045,-.19],bacamarte:[0,.045,-.36],fuzil:[0,.075,-.34],carabina:[0,.075,-.32],enxame:[0,.05,-.36],rojao:[0,.03,-.2],besta:[0,0,-.26],trovao:[0,.03,-.36]};
// peças que aparecem na arma. O trilho é o ponto mais alto da arma perto da mão
const TRILHO={carabina:[.166,-.085]},GACE={}; // na M4, o trilho de baixo da luneta
// com red dot, a M4 perde a luneta que vem no modelo: tira os pedaços soltos acima do trilho e a alça de mira da ponta, que tampava o ponto
let m4R=null;
function modeloArma(k,ace){if(k!=='carabina'||!ace.reddot)return GARMA[k];if(m4R)return m4R;
  const g=GARMA[k],P=g.attributes.position,I=g.index.array,n=P.count,pai=[...Array(n).keys()],raiz=i=>{while(pai[i]!==i)i=pai[i]=pai[pai[i]];return i},vi={},cx={};
  for(let i=0;i<n;i++){const q=[P.getX(i),P.getY(i),P.getZ(i)].map(v=>v.toFixed(4)).join();if(q in vi)pai[raiz(i)]=raiz(vi[q]);else vi[q]=i}
  for(let i=0;i<I.length;i+=3){pai[raiz(I[i])]=raiz(I[i+1]);pai[raiz(I[i+1])]=raiz(I[i+2])}
  for(let i=0;i<n;i++){const c=cx[raiz(i)]||(cx[raiz(i)]=[9,-9,9,-9]),y=P.getY(i),z=P.getZ(i);c[0]=min(c[0],y);c[1]=max(c[1],y);c[2]=min(c[2],z);c[3]=max(c[3],z)}
  const fica=[];for(let i=0;i<I.length;i+=3){const c=cx[raiz(I[i])];if(!(c[0]>.146&&c[1]>.1665&&c[2]>-.19&&c[3]<.07)&&!(c[0]>.135&&c[1]>.18&&c[3]<-.42))fica.push(I[i],I[i+1],I[i+2])}
  m4R=new THREE.BufferGeometry();for(const a in g.attributes)m4R.setAttribute(a,g.attributes[a]);m4R.setIndex(fica);return m4R}
function trilho(k){if(TRILHO[k])return TRILHO[k];const p=GARMA[k].attributes.position;let y=0;const z0=k==='garrucha'||k==='trabuco'?-.02:-.1;for(let i=0;i<p.count;i++)if(abs(p.getX(i))<.03&&abs(p.getZ(i)-z0)<.06)y=max(y,p.getY(i));return TRILHO[k]=[y,z0]}
function pecas(k,ace){const w=ARMAS[k];if(!w||!w.pente)return null;const l=['reddot','sil','cabo','laser'].filter(a=>ace[a]&&!(a==='reddot'&&(w.mira===1||w.proj))&&!(a==='cabo'&&(w.slot!==1||w.proj))&&!(a==='sil'&&(w.proj||k==='besta')));if(!l.length)return null;const id=k+l;if(GACE[id])return GACE[id];
  const [y,z]=trilho(k),b=BOCA[k],P=[],n='#1b1f22',c='#33393d';
  if(l.includes('reddot'))P.push(['b',n,0,y+.006,z,.036,.014,.07],['b',c,.022,y+.036,z-.01,.005,.05,.034],['b',c,-.022,y+.036,z-.01,.005,.05,.034],['b',c,0,y+.063,z-.01,.049,.006,.034],['b',n,0,y+.013,z-.01,.049,.006,.034]);
  if(l.includes('sil'))P.push(['c',n,b.x,b.y,b.z-.075,.042,.17,.042,PI/2],['c',c,b.x,b.y,b.z-.155,.046,.02,.046,PI/2]);
  if(l.includes('cabo')){const q=APOIO[k]||[0,0,-.3];P.push(['b',n,0,q[1]-.012,q[2]-.07,.03,.014,.06],['c',c,0,q[1]-.055,q[2]-.07,.03,.08,.034,.15])}
  if(l.includes('laser'))P.push(['b',n,.03,b.y-.004,b.z*.62,.022,.026,.07],['s','#ff3a2c',.03,b.y-.004,b.z*.62-.036,.014]);
  return GACE[id]=monta(P)}
function visorArma(k){const B=k==='peixeira'?brancaDe(EU):null,id=k+(B?B.k:'')+EU.k+EU.skin+Object.keys(EU.ace)+skDe(B?B.g:k);if(!k||vmK===id){if(!k)vmK='';return}vmK=id;VM.clear();vmA=new THREE.Mesh(B?GARMA[B.g]:modeloArma(k,EU.ace),matDe(EU,B?B.g:k,'n'));const pele=peleDe(EU.k,EU.skin),cr=COR(pele),p='#'+cr.getHexString(),es='#'+cr.clone().multiplyScalar(.8).getHexString(),mg='#'+cr.clone().lerp(COR(0x1c2024),.55).getHexString(),gr=CAMPEOES[EU.k].robo?1.25:1;
  const manga=(a,b)=>{const v=V(...b).sub(V(...a)),d=v.length(),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()));return[['f',mg,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,.115*gr,d,.115*gr,e.x,e.y,e.z],['s',p,...b,.07*gr,.07*gr,.08*gr]]};
  const D=new THREE.Mesh(monta([...punho(p,es,0,0,0,1,gr),...manga([.14,-.24,.46],[.018,-.02,.06])]),matV);VM.add(vmA,D);{const q=pecas(k,EU.ace);if(q)VM.add(new THREE.Mesh(q,matV))}vmE=vmB=null;if(B&&B.k==='adagas'){vmB=new THREE.Group();vmB.add(new THREE.Mesh(GARMA.adagas,matDe(EU,'adagas','n')),new THREE.Mesh(monta([...punho(p,es,0,0,0,1,gr),...manga([-.14,-.24,.46],[-.018,-.02,.06])]),matV));VM.add(vmB)}
  const q=B?B.mao:APOIO[k]||(k==='garrucha'||k==='trabuco'?[-.012,-.045,.004]:null);if(q){vmE=new THREE.Mesh(monta([...punho(p,es,0,0,0,-1,gr),...manga([-.2,-.26,.36],[-.03,-.045,.05])]),matV);vmE.position.set(...q);vmE.userData.q=q;VM.add(vmE)}
  bocaFogo.position.copy(BOCA[k]);bocaFogo.position.z-=.04;VM.add(bocaFogo)}
// feixe do laser: linha fina até onde a mira bate e um ponto no fim
const lasL=new THREE.Mesh(F.b,brilho(0xff2a1c,.5)),lasP=new THREE.Mesh(F.i,bas(0xff3a2c));lasL.visible=lasP.visible=false;cena.add(lasL,lasP);
function laserUp(){const c=EU,w=c&&armaDe(c),v=lasL.visible=lasP.visible=!!(S.fase==='vivo'&&c&&c.vivo&&c.ace.laser&&w.pente&&!w.proj&&!c.queda&&!c.caido&&!(c.rec>0)&&!(c.mira&&miraDe(c)));if(!v)return;const o=V(c.x,olhoY(c),c.z),d=frente(c);let t=ray(o.x,o.y,o.z,d.x,d.y,d.z,60);for(const e of alvos())if(e.vivo&&e.time!==c.time){const q=acerta(o,d,e,t,1);if(q)t=q.t}
  const f=o.clone().addScaledVector(d,t-.03),a=V(c.x+cos(c.yaw)*.16-sin(c.yaw)*.6,o.y-.17,c.z-sin(c.yaw)*.16-cos(c.yaw)*.6);lasL.position.copy(a).lerp(f,.5);lasL.lookAt(f);lasL.scale.set(.006,.006,a.distanceTo(f));lasP.position.copy(f);lasP.scale.setScalar(.03+t*.0035)}
// armas brancas: posição de descanso mais o movimento do golpe. a vai de 0 a 1 e volta
let vmB=null;
function poseBranca(c,w,s,m,sw,ret){const t=1-(c.golpe||0),a=c.golpe>0?t<.4?1-(1-t/.4)**2:1-((t-.4)/.6)**2*(3-2*(t-.4)/.6):0,[x,y,z,rx,ry,rz]=w.p,P=VM.position,O=VM.rotation;VM.scale.setScalar(1);
  P.set(x*(ret?.5:1)+cos(s)*.008*m,y+abs(sin(s))*.012*m-sw*.3-(c.ar?.02:0),z);O.set(rx-sw*.5,ret?max(ry,.12):ry,rz);
  if(w.jeito==='corte'){O.x-=a*rx*.92;O.y+=a*1.15;O.z+=a*.5;P.x-=a*.24;P.y+=a*.13;P.z-=a*.08}
  else if(w.jeito==='cima'){O.x-=a*(rx+.3);P.x-=a*x*.7;P.y+=a*.12;P.z-=a*.16;O.y+=a*.12}
  else if(w.jeito==='giro'){const l=c.lado2?1:-1;O.x-=a*(rx-.1);O.y+=l*a*1.1;O.z+=l*a*.5;P.x-=a*(.1+l*.06);P.y+=a*.1;P.z-=a*.12}
  else if(w.jeito==='serra'){const f=S.agora-(c.tiroT==null?-9:c.tiroT)<.2?1:0;c.srr=(c.srr||0)+(f-(c.srr||0))*.3;P.x-=c.srr*.07;P.y+=c.srr*.05+sin(S.agora*90)*.004*(.3+c.srr);P.z-=c.srr*.1;O.z+=sin(S.agora*70)*.012*(.3+c.srr)}
  if(vmB){const d=c.lado2?a:0,e=c.lado2?0:a;P.z-=e*.24;P.x-=e*.1;O.x-=e*.25;O.y=0;vmB.position.set(-2*x*(ret?.5:1)+e*.1+d*.1,0,e*.24-d*.24);vmB.rotation.set(-d*.25+e*.25,-ry*2,-rz*2)}}
function visorUp(dt){const c=EU;visorArma(c.arma);const w=armaDe(c),fr=c.firme||0,s=c.passo*1.5,m=min(1,hypot(c.vx,c.vz)/5)*(1-fr*.7),t=c.rec>0?1-c.rec/w.rec:0,r=c.rec>0?min(1,t*5,(1-t)*5):0,sw=(c.saca||0)/.3,P_=VW<VH,g=c.golpe,k=c.recuo||0,f=clamp((w.coice||0)/.03,.4,1.8);
  VM.position.set((P_?.1:.17)+cos(s)*.008*m-g*.12,(w.melee?-.15:c.arma==='garrucha'||c.arma==='trabuco'?-.165:-.205)+abs(sin(s))*.012*m-r*.05-sw*.25-(c.ar?.02:0)+k*f*.004,-.4+k*f*.045-g*.16);
  const alvoM=c.mira&&miraDe(c)===3?1:0;c.ads=(c.ads||0)+(alvoM-(c.ads||0))*min(1,dt*14);
  VM.scale.setScalar(c.arma==='rojao'?.7:w.melee?1.1:.85);VM.rotation.set(k*f*.05+(c.rk||0)*.35+r*.3-sw*.6-g*.35,.03+g*.55,r*-.42+g*.35);
  // com o red dot a arma vem para o centro e a janela da mira fica na linha do olho
  if(c.ads>.01){const e=c.ads,s=VM.scale.x;VM.position.lerp(vp.set(0,-(trilho(c.arma)[0]+.038)*s,-.17+k*f*.02),e);VM.rotation.x*=1-e*.8;VM.rotation.y*=1-e;VM.rotation.z*=1-e}
  if(w.p)poseBranca(c,w,s,m,sw,P_);
  // recarga: a mão esquerda desce, troca o pente e volta
  if(vmE){const q=vmE.userData.q,d=r?sin(min(1,t*1.15)*PI):0;vmE.position.set(q[0]-d*.05,q[1]-d*.2,lerp(q[2],-.1,d))}
  bocaFogo.visible=c.fogo>0&&!c.ace.sil;if(bocaFogo.visible){bocaFogo.scale.setScalar((.2+R()*.14)*(1-(c.ads||0)*.62));bocaFogo.material.rotation=R()*6}}

// ===================== desenho dos bonecos =====================
let quadroN=0;
function brancaMao(g,c,v,mt){const b=v&&brancaDe(c),par=b&&b.k==='adagas';g.br[0].visible=v;g.br[1].visible=!!par;if(!v)return;
  const x=.25+(b.p?b.p[3]*.75:0)-(c.golpe||0)*(b.k==='serra'?0:1.5);g.br.forEach((m,i)=>{if(i&&!par)return;m.geometry=GARMA[b.g];m.material=matDe(c,b.g,mt);m.quaternion.copy(g.M.mira.c.mq[i?'L':'R']).multiply(Q_b.setFromAxisAngle(Q_x,x))})}
function pinta(dt){quadroN++;
  const v=HUD.obs;for(const c of Cs)c.firme=lerp(c.firme||0,S.agora-(c.tiroT==null?-9:c.tiroT)<.7||c.mira?1:0,min(1,dt*12));
  for(const c of Cs){
    const g=c.g,dent=c===EU&&c.vivo||c===v&&0;const inv=c.invis>0,tm=S.agora-(c.morreu==null?-9:c.morreu),morto=!c.vivo&&tm>=0&&tm<2.7&&!(c===EU&&!HUD.obs);let vis=c.vivo?(c!==EU||c.queda>0)&&!(c.merg>0):morto;if(vis&&hypot(c.x-cam.position.x,c.z-cam.position.z)>150)vis=false;if(vis&&inv&&c.time&&dist(c,EU)>3.5)vis=false;
    g.o.visible=!!vis;c.sombra.visible=!!vis&&!inv&&!morto;const dm=hypot(c.x-cam.position.x,c.z-cam.position.z);
    const cq=c.queda&&!c.balao&&!morto,bv=vis&&!morto&&!c.balao&&c!==EU&&!inv&&(!c.time||S.agora-(c.vistoT||-9)<.4||c.visto>0)&&!(c===v&&dm<3);c.bar.visible=c.barF.visible=bv;if(!vis)continue;
    const s=hypot(c.vx,c.vz),mt=c.dor>0?'dor':inv?'some':'n',sp=c.sapo>0&&!morto;g.o.position.set(c.x,c.y+(c.bolha>0?.35+sin(S.agora*4)*.08:0)-(morto?max(0,tm-1.9)*1.4:0),c.z);g.o.rotation.y=c.yaw;
    let lado=0;if(s>.6){const a=ang(atan2(-c.vx,-c.vz)-c.yaw);if(abs(a)>1.85)c.tras=1;else if(abs(a)<1.3)c.tras=0;lado=clamp(c.tras?ang(a+PI):a,-1.15,1.15)}c.lado=(c.lado||0)+(lado-(c.lado||0))*min(1,dt*10);c.fase=(c.fase||0)+s*dt/3.1*(c.tras?-1:1); // as pernas seguem o passo e o tronco segue a mira
    if(c.dash&&!c.rolaT)c.rolaT=.45;c.rolaT=max(0,(c.rolaT||0)-dt);
    const caiu=c.caido&&!morto,cai=caiu?.88:morto?clamp(tm/.6,0,1)**2:0,rola=!morto&&c.rolaT>0?-(1-c.rolaT/.45)*2*PI:0;g.top.position.set(0,rola?.85*(1-cos(rola)):cai*.24,rola?-.85*sin(rola):0);c.mrg=lerp(c.mrg||0,cq&&!c.para?1:0,min(1,dt*5));if(cq&&c.para&&!g.par){g.par=new THREE.Mesh(paraM,matV);g.par.scale.set(.62,.72,.62);g.par.position.y=-.35;g.o.add(g.par)}if(g.par){g.par.visible=!!(cq&&c.para);g.par.rotation.z=sin(S.agora*2.2+c.id)*.07}if(c.mrg>.02)g.top.position.set(0,c.mrg*.9,c.mrg*.9);
    g.top.rotation.set(rola||(c.mrg>.02?-1.25*c.mrg:cai*1.5),morto?0:c.giro>0?c.giro*15:c.lado,c.stun>0&&!morto?sin(S.agora*14)*.12:0);const w=armaDe(c)||ARMAS.garrucha;
    if(!sp&&(dm<32||morto||(quadroN+c.id)%(dm<65?2:3)===0))anima(g,{t:morto?0:S.agora+c.id*.7,m:morto?0:c.rolaT>0?1:min(1,s/3.5),f:c.rolaT>0?.3:c.fase,curta:w.slot!==1,firme:c.firme,rec:c.rec>0&&w.rec?min(1,(1-c.rec/w.rec)*5,c.rec/w.rec*5):0,pitch:c.pitch,gesto:c.gesto>0?min(1,c.gesto/.5):0,coice:(c.recuo||0)*clamp((w.coice||0)/.03,.5,1.6),giro:(w.melee?-c.golpe*.9:0)-(c.giro>0?0:c.lado),um:morto?['morre',tm/1.05]:caiu?['morre',.8]:null,solto:c.rolaT>0});
    {const kA=c.arma+Object.keys(c.ace);if(g.kA!==kA){g.kA=kA;const q=pecas(c.arma,c.ace);if(!g.pc){g.pc=new THREE.Mesh(F.b,matV);g.arma.add(g.pc)}g.pc.visible=!!q;if(q)g.pc.geometry=q}}const ga=modeloArma(c.arma,c.ace);if(ga&&g.arma.geometry!==ga){g.arma.geometry=ga;g.fogo.position.copy(BOCA[c.arma]);g.fogo.position.z-=.05}g.fogo.visible=c.fogo>0&&!w.melee&&!morto;if(g.fogo.visible)g.fogo.scale.setScalar(.36+R()*.22);const va=!morto&&!caiu&&!c.queda&&!(c.rolaT>0),bl=c.arma==='peixeira';g.arma.visible=va&&!bl;brancaMao(g,c,va&&bl,mt);g.top.scale.setScalar(g.esc*(c.esc>0?1.08:1));
    g.sapo.visible=sp;g.top.visible=!sp;if(sp){g.sapo.position.y=abs(sin(S.agora*7+c.id))*.22;g.sapo.material=c.dor>0?matDor:matV}
    g.corpo.material=g.mt[mt];g.corpo.castShadow=g.arma.castShadow=PESADO&&mt!=='some';const mv=c.dor>0?matDor:inv?matSome:matV;g.arma.material=matDe(c,MARMA[c.arma]?c.arma:'fuzil',mt);for(const x of g.ac)x.material=mv;g.cas.visible=!inv&&!morto&&(dm<Q.cas||c.visto>0);g.cas.material=c.time&&c.visto>0?VISTO:CASCO[c.time?1:0];g.cas.renderOrder=c.visto>0?5:0;
    if(c.sobre>0&&R()<.4)po(c.x,c.y+1.3,c.z,1,0xffe03a,2,.1,.4,-1);
    c.sombra.position.set(c.x,chao(c.x,c.z,c.y+.1,.2)+.03,c.z);c.sombra.scale.setScalar(CAMPEOES[c.k].r*2.4);
    if(bv){const y=c.y+alt(c)+.7,q=clamp(dm/7,1,4);c.bar.position.set(c.x,y,c.z);c.bar.scale.set(1.5*q*.8,.375*q*.8,1);const w=1.5*q*.8*(172/256),rx=cos(cam.rotation.y),rz=-sin(cam.rotation.y);c.barF.position.set(c.x-rx*w/2,y-.375*q*.8*.281,c.z-rz*w/2);c.barF.scale.set(max(.001,w*c.hp/c.mx),.375*q*.8*.25,1)}
    if(c.lento>0&&R()<.1)po(c.x,c.y+.4,c.z,1,0x9ff5ff,1,.1,.5);if(c.esc>0&&R()<.3)po(c.x,c.y+1,c.z,1,0xffcb2e,2,.1,.5,-1);
  }
}
function camera(dt){
  const c=EU;let v=c;
  if(!c.vivo&&S.fase!=='compra'){if(!HUD.obs||!HUD.obs.vivo){if(S.agora-(c.morreu||0)>1.1||HUD.obs)HUD.obs=c.algoz&&c.algoz.vivo?c.algoz:amigos(c)[0]||Cs.find(e=>e.vivo)||null}v=HUD.obs}else HUD.obs=null;
  let fov=VW>VH?72:88;if(c.vivo&&c.mira&&miraDe(c))fov=miraDe(c)===3?VW>VH?48:60:armaDe(c).fov||20;cam.fov+=(fov-cam.fov)*min(1,dt*16);cam.aspect=VW/VH;cam.updateProjectionMatrix();
  const t=HUD.treme*.12;
  if(c.vivo&&c.queda)return camQueda(c,dt);
  if(v===c&&c.vivo||!v){const y=c.vivo?olhoY(c):c.y+.5;cam.position.set(c.x+rnd(-t,t),y+sin(c.passo*3)*.025*min(1,hypot(c.vx,c.vz)/5)+rnd(-t,t),c.z);cam.rotation.set(c.pitch+(c.rk||0),c.yaw,c.vivo?0:.5)}
  else{const y=olhoY(v)+.55,bx=sin(v.yaw),bz=cos(v.yaw),d=ray(v.x,y,v.z,bx,.12,bz,3.4),q=max(.3,d-.3);const X=v.x+bx*q+cos(v.yaw)*.5,Z=v.z+bz*q-sin(v.yaw)*.5,k=HUD.cv===v?min(1,dt*9):1;HUD.cv=v;cam.position.lerp(vp.set(X,y+q*.12,Z),k);cam.rotation.set(-.1,cam.rotation.y+ang(v.yaw-cam.rotation.y)*k,0)}
}
// área da tela que sobra para o boneco: [x0,y0,x1,y1]
function sobra(){const c=$('cria');if(!c.hidden){const r=c.getBoundingClientRect();return r.top>40?[0,8,VW,r.top]:[0,8,r.left,VH]}const r=$('menu').lastElementChild.getBoundingClientRect();return VW<VH?[0,$('elo').getBoundingClientRect().bottom+4,VW,r.top]:[VW*.24,6,VW,r.top]}
function camMenu(t){const [x0,y0,x1,y1]=sobra(),he=max(110,y1-y0),D=7.3;cam.fov=min(100,2*Math.atan(2.5*VH/he/2/D)*180/PI);cam.aspect=VW/VH;cam.setViewOffset(VW,VH,VW/2-(x0+x1)/2,VH/2-(y0+y1)/2,VW,VH);cam.position.set(39.6+sin(t*.25)*.5,1.6,59.3);cam.lookAt(39.6,1.14,52);menuG.o.rotation.y=PI+.35+sin(t*.6)*.25;anima(menuG,{t,m:0})}

// ===================== laço principal =====================
function passo(dt){
  regras(dt);if(S.fase==='menu'||S.fase==='acabou')return;
  for(const c of Cs)if(c.vivo){estado(c,dt);if(S.fase==='compra')continue;if(c.bot&&S.fase==='vivo'&&!(c.stun>0))bot(c,dt);else if(c.bot)anda(c,0,0,dt)}
  if(S.fase!=='compra'){EU.bot||jogador(dt);projUp(dt);tropasUp(dt)}torresUp(dt);desmuro(false);
}
// ---------- gráfico ----------
const GRAF={auto:'Automático',leve:'Leve',medio:'Médio',alto:'Alto'};
if(!GRAF[CFG.graf])CFG.graf='auto';if(!QUALI[CFG.grafA])CFG.grafA=TOQUE?'medio':'alto';if(MOVEL&&!CFG.movel){CFG.graf='auto';CFG.grafA='leve'} // grafA: o que o automático achou melhor neste aparelho
function aplicaGraf(){Q=QUALI[CFG.graf==='auto'?CFG.grafA:CFG.graf];QL=1;lento=.017;sol.castShadow=!!Q.som;solV.castShadow=!!Q.viva&&PESADO;UC.relM.value=Q.rel||.01;if(sol.shadow.mapSize.x!==Q.sm){sol.shadow.mapSize.set(Q.sm,Q.sm);if(sol.shadow.map){sol.shadow.map.dispose();sol.shadow.map=null}}S.sombra=1;cena.fog.far=150*Q.fog;loT=0;tamanho()}
// some com enfeite longe e troca árvore distante pela versão simples
let loT=0;function enfeites(dt){if((loT-=dt)>0)return;loT=.2;const m=MUNDOS[mundoK],X=cam.position.x,Z=cam.position.z;for(const l of m.lod){const d=hypot(l.x-X,l.z-Z)-l.r,v=d<l.lim*Q.alc,p=!l.b||PESADO&&d<l.perto*Q.alc;l.q.visible=v&&p;if(l.b)l.b.visible=v&&!p;if(l.raro)l.q.count=Math.ceil(l.n*Q.tufo)}}
function tamanho(){VW=innerWidth;VH=innerHeight;DPR=min(devicePixelRatio||1,Q.hud);rd.setPixelRatio(min(devicePixelRatio||1,Q.px)*QL);rd.setSize(VW,VH,false);oc.width=VW*DPR;oc.height=VH*DPR;camM.aspect=VW/VH;camM.updateProjectionMatrix()}
let NQ='',QL=1,ult=0,lento=0,fpN=0,fpT=0,musT=0;addEventListener('resize',tamanho);
function desenha(dt){
  const t=T_SK.value=performance.now()/1000;CRIST.forEach(c=>{c.rotation.y=t*.6});
  if(!$('lsk').hidden)return desenhaVit(dt,t);if(S.modo==='br')desenhaBR(dt);enfeites(dt);if(S.sombra){S.sombra=0;S0.sombra=1}
  for(const m of TR)if(m.visible&&(m.userData.t-=dt)<=0)m.visible=false;clarao.intensity*=Math.exp(-dt*30);
  poUp(dt);efUp(dt);
  if(S.fase==='menu')camMenu(t);else{if(cam.view)cam.clearViewOffset();camera(dt);pinta(dt)}
  sombras();ceuUp(dt,t);rd.clear();rd.render(cena,cam);NQ=rd.info.render.calls+' chamadas, '+rd.info.render.triangles+' triângulos';
  laserUp();if(S.fase!=='menu'&&EU&&EU.vivo&&!(EU.sapo>0||EU.merg>0||EU.encanto>0)&&!EU.queda&&!(EU.mira&&miraDe(EU)<3)){visorUp(dt);rd.clearDepth();rd.render(mao,camM)}
  if(S.fase!=='menu'&&S.fase!=='acabou')HUD.up(dt);
  if(IN.joy&&S.fase==='vivo'&&EU.vivo){const j=IN.joy;og.globalAlpha=.4;og.fillStyle='#06231f';og.beginPath();og.arc(j.x,j.y,56,0,7);og.fill();og.globalAlpha=.8;og.fillStyle='#f3f9e4';og.beginPath();og.arc(j.a,j.b,25,0,7);og.fill();og.globalAlpha=1}
}
function quadro(ms){
  requestAnimationFrame(quadro);const bruto=(ms-ult)/1000;ult=ms;const dt=min(.05,bruto);if(S.fase==='acabou')return;
  // aparelho lento: baixa a resolução aos poucos
  if(bruto<.2&&!TESTE){lento=lento*.97+bruto*.03;if(CFG.graf==='auto'&&lento>.026&&S.fase==='vivo'&&S.agora-(quadro.t||-9)>4){quadro.t=S.agora;const l=['alto','medio','leve'],i=l.indexOf(CFG.grafA);if(i<2){CFG.grafA=l[i+1];salva();aplicaGraf()}else if(QL>.6){QL*=.85;lento=.02;tamanho()}}}
  if(CFG.fps){fpN++;fpT+=bruto;if(fpT>.5){const q=Math.round(fpN/fpT);$('fps').textContent=q+' qps';fpN=fpT=0}}
  $('clica').hidden=TOQUE||IN.semTrava||!!document.pointerLockElement||S.pausado||S.fase!=='vivo'||!EU.vivo||!$('loja').hidden;
  if(!S.pausado&&S.fase!=='menu'){const n=!EU.vivo&&S.fase==='vivo'?HUD.vel:1;for(let i=0;i<n;i++)passo(dt);if(S.fase!=='vivo'){HUD.vel=1;$('pular').hidden=false}}
  if(!S.pausado)desenha(dt);if((musT-=bruto)<0){musT=.4;musica()}
}
// ---------- skins e criador ----------
function fechaCria(){$('cria').hidden=true;$('menu').hidden=false;pintaMenu()}
$('muda').onclick=()=>{ligaSom();SOM.clique();$('menu').hidden=true;$('cria').hidden=false;$('cc').scrollTop=0;pintaCria()};
$('cpronto').onclick=fechaCria;
function pintaCria(){
  const k=CFG.champ;$('ct').textContent=k==='meu'?'Seu personagem':'Skins';
  if(k!=='meu'){$('cc').innerHTML=`<p class="dh">${CAMPEOES[k].n} está no nível ${nivelC(k)}. Partidas e missões do dia dão XP para o campeão que você usar.</p><div class="sks">${SKINS[k].map((s,i)=>{const l=skinLivre(k,i);return`<button data-skin="${i}" ${l?'':'disabled'} class="${(CFG.skin[k]||0)===i?'tem':''}"><img src="${foto(k,i)}" alt=""><b>${s.n}</b>${s.nv?`<span>${l?'Conquistada':`Libera no nível ${s.nv}`}</span>`:''}</button>`}).join('')}</div>`;return}
  const f=CFG.meu,op=(c,o)=>`<div class="chips">${Object.entries(o).map(([v,n])=>`<button data-c="${c}" data-v="${v}" aria-pressed="${f[c]===v}">${n}</button>`).join('')}</div>`;
  $('cc').innerHTML=`<label class="cl">Nome <input id="cnome" maxlength="12" autocomplete="off" value="${esc(f.nome)}"></label>
  <h3>Habilidades</h3>${['q','e','x'].map(s=>`<label class="cl">${s==='x'?'Ultimate':s.toUpperCase()}<select data-h="${s}">${CH.map(c=>`<option value="${c}"${f[s]===c?' selected':''}>${CAMPEOES[c][s].n} (${CAMPEOES[c].c||CAMPEOES[c].n})</option>`).join('')}</select></label><p class="dh">${CAMPEOES[f[s]][s].d}</p>`).join('')}
  ${Object.entries(EDIT).map(([c,[n,o]])=>`<h3>${n}</h3>${op(c,o)}${c==='corpo'?`<p class="dh">${CORPOS[f.corpo].t}</p>`:c==='branca'?`<p class="dh">${BRANCAS[f.branca].d}</p>`:''}`).join('')}
  ${Object.entries(EDCOR).map(([c,n])=>`<h3>${n}</h3><div class="chips">${Object.entries(CORES).filter(([v])=>c==='cor'||v!=='original').map(([v,[r,,h]])=>`<button class="cor" style="background:${v==='original'?'conic-gradient(#c8322d,#e8b52e,#3f9a3f,#2f6fd8,#c8322d)':h}" data-c="${c}" data-v="${v}" aria-pressed="${f[c]===v}" aria-label="${n}: ${r}"></button>`).join('')}</div>`).join('')}
  <button class="bt sec" id="sorte">Sortear tudo</button>`;
}
function mudouMeu(){aplicaMeu();salva();const s=$('cc').scrollTop;pintaCria();$('cc').scrollTop=s;trocaBoneco()}
function trocaBoneco(){const k=CFG.champ;soltaBoneco(menuG);menuG=boneco(k,null,CFG.skin[k]);menuG.o.position.set(39.6,0,52);cena.add(menuG.o);armaMenu()}
$('cc').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;SOM.clique();
  if(b.dataset.skin){CFG.skin[CFG.champ]=+b.dataset.skin;salva();pintaCria();trocaBoneco()}
  else if(b.dataset.c){CFG.meu[b.dataset.c]=b.dataset.v;mudouMeu()}
  else if(b.id==='sorte'){for(const c in EDIT)CFG.meu[c]=pick(Object.keys(EDIT[c][1]));for(const c in EDCOR)CFG.meu[c]=pick(Object.keys(CORES).slice(c==='cor'?0:1));for(const s of'qex')CFG.meu[s]=pick(CH);mudouMeu()}});
$('cc').addEventListener('change',e=>{const h=e.target.dataset.h;if(h){CFG.meu[h]=e.target.value;mudouMeu()}});
$('cc').addEventListener('input',e=>{if(e.target.id==='cnome'){CFG.meu.nome=e.target.value.trim();aplicaMeu();salva()}});

const TESTE=location.hash==='#teste';
$('mvok').onclick=()=>{$('movel').hidden=true;CFG.movel=1;salva()};
function inicia(){$('movel').hidden=!MOVEL||!!CFG.movel||TESTE;fotos();rd.setClearColor(0x9fdccb,1);aplicaGraf();$('fps').hidden=!CFG.fps;vaiMenu();$('carrega').remove();S.sombra=1;if(!TESTE)requestAnimationFrame(quadro)}
if(TESTE)window.RNM={ACAB,SKARMA,RSKIN,CASH,LS,matSk,skDe,temSk,precoSk,compraSk,usaSk,ganhaCash,verSk,armaDe,get VM(){return VM},get vmA(){return vmA},resumo,CHAVE,liberaSupremo,temSupremo,NIVEIS,ARMAS,ITENS,mecha,CLASSES,CAMPEOES,anima,CABECA,modelo,get GRANDE(){return GRANDE},get NINHOS(){return NINHOS},get BASE(){return BASE},vaga,get TORRES(){return TORRES},BRANCAS,brancaDe,troca3(c,k){soltaBoneco(c.g);c.k=k;c.skin=0;c.g=boneco(k,c.time,0);cena.add(c.g.o)},GARMA,ACE,miraDe,salta,novoBalao,compra,escolhe,usaKit,kitsUp,poeLoot,pegaAuto,pegaArma,nomeDe,RARO,penteDe,novoChefe,encara,get LJ(){return LJ},get RP(){return RP},get H(){return H},hAt,solido,chao,ray,teto,rota,RESV,soltaCaixa,derruba,levanta,equipes,vivos,anda,pula,dano,mata,recarrega,podeFazer,MAPAS,TEMAS,BOMBS,passa,get POSTO(){return POSTO},get REUNE(){return REUNE},get ENTRA(){return ENTRA},get MEIO(){return MEIO},comecaTreino,PASSOS,conta,missoes,MISSOES,nivelC,ganhaXP,skinLivre,SOM,MUS,TIROS,MUSICAS,musica,grava,get TB(){return TB},get TD(){return TD},QUALI,aplicaGraf,get Q(){return Q},vaiMundo,MUNDOS,LUGARES,rota,ZONAS,get W(){return W},get T(){return T},voz,VOZES,get AC(){return AC},get VB(){return VB},ligaSom,VOZ,S,CFG,DIF,get Cs(){return Cs},get EU(){return EU},set EU(v){EU=v},IN,TEC,HUD,HAB,CAMPEOES,CH,SKINS,boneco,BOMBS,TORRES,usa,tiro,compra,jogaGran,renasce,GRAN,ARMAS,MODOS,ESCADA,novo,forca,passo,desenha,cam,comeca,comecaPartida,novaRodada,ve,cega(v){HEADLESS=v},rd,cena,sol,solV,get NQ(){return NQ}};
(document.fonts?Promise.race([document.fonts.load('40px "Protest Strike"'),new Promise(r=>setTimeout(r,2500))]):Promise.resolve()).catch(()=>{}).then(()=>Promise.all([carregaImgs(),carregaCamadas()])).then(inicia);
