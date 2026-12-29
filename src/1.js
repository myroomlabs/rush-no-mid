// ===================== dados do jogo =====================
const VERSAO='4.5.0'; // aparece no menu, no carregamento, na partida, na pausa e no Sobre
for(const e of document.querySelectorAll('.ver'))e.textContent=e.dataset.v+VERSAO;
const ARMAS={
  peixeira:{n:'Faca',slot:3,dano:50,rpm:110,melee:2.3,vel:1.14},
  garrucha:{n:'Pistola',slot:2,dano:28,rpm:290,pente:12,rec:1.4,esp:.007,mov:.02,coice:.016,hs:2.3,semi:1,vel:1.04},
  trabuco:{n:'Magnum',slot:2,preco:700,dano:60,rpm:140,pente:7,rec:1.7,esp:.008,mov:.035,coice:.045,hs:2.2,semi:1,vel:1.02,d:'Pistola pesada, bate forte e pula na mão'},
  matraca:{n:'Metralha',slot:1,preco:1200,dano:18,rpm:780,pente:30,rec:2,esp:.015,mov:.012,coice:.009,hs:1.9,vel:1.03,d:'Cospe bala, melhor de perto'},
  bacamarte:{n:'Escopeta',slot:1,preco:1300,dano:13,rpm:88,pente:6,rec:2.4,esp:.05,mov:.01,coice:.05,hs:1.5,chumbos:9,queda:20,vel:1,d:'Um abraço de chumbo à queima-roupa'},
  fuzil:{n:'AK',slot:1,preco:2700,dano:28,rpm:570,pente:30,rec:2.2,esp:.005,mov:.03,coice:.014,hs:2.3,vel:.96,d:'Serve pra tudo'},
  besta:{n:'Besta',slot:1,preco:1900,dano:115,rpm:200,pente:1,rec:1.15,esp:.003,mov:.03,coice:.03,hs:2.2,vel:1.02,d:'Uma flecha por vez, mas cada uma dói muito'},
  carabina:{n:'M4',slot:1,preco:2500,dano:24,rpm:660,pente:30,rec:2.1,esp:.006,mov:.026,coice:.0105,hs:2.1,mira:2,fov:36,vel:.98,d:'Automática, com luneta curta. Pula menos que a AK'},
  enxame:{n:'M60',slot:1,preco:3300,dano:22,rpm:720,pente:75,rec:4.2,esp:.014,mov:.05,coice:.008,hs:1.8,vel:.84,d:'75 balas no pente. Pesada e demora a recarregar'},
  rojao:{n:'RPG',slot:1,preco:3600,dano:100,rpm:55,pente:2,rec:2.8,esp:.004,mov:.02,coice:.07,hs:1,proj:1,vel:.9,d:'Explode onde bater'},
  trovao:{n:'Sniper',slot:1,preco:4200,dano:145,rpm:44,pente:5,rec:3,esp:.05,mov:.06,coice:.07,hs:2.5,mira:1,vel:.88,d:'Na cabeça derruba com um tiro, no corpo quase. Use a mira'}
};
// arma branca de cada campeão (no jogo todas ocupam o lugar 'peixeira'). arco: abertura do golpe para cada lado, varre: acerta todos no arco, costas: dano fixo por trás (sem ele, por trás dói 50% mais)
// g: modelo, jeito: movimento do golpe, vg: velocidade dele, p: posição e giro na tela, maos: onde a mão esquerda segura
const BRANCAS={
  faca:{n:'Faca',dano:50,rpm:110,melee:2.3,vel:1.14,costas:230,g:'peixeira',jeito:'faca',d:'Leve. Por trás, derruba de uma vez'},
  espada:{n:'Espadão',dano:72,rpm:62,melee:2.9,arco:1.1,varre:1,vel:1.05,g:'espada',jeito:'corte',vg:2.6,p:[.24,-.3,-.46,.95,.1,-.12],mao:[0,0,.075],d:'Pesado e largo, acerta todo mundo na frente'},
  facao:{n:'Facão',dano:50,rpm:125,melee:2.4,vel:1.15,g:'facao',jeito:'corte',vg:4.6,p:[.2,-.21,-.42,.6,.12,-.1],d:'Rápido, e o corte fica sangrando'},
  cajado:{n:'Cajado',dano:56,rpm:90,melee:2.9,vel:1.08,g:'cajado',jeito:'cima',vg:3.4,p:[.27,-.36,-.6,1.05,.05,-.1],mao:[0,0,.2],d:'Bate de longe e queima quem leva'},
  foice:{n:'Foice',dano:60,rpm:68,melee:3.1,arco:1.25,varre:1,vel:1.05,g:'foice',jeito:'corte',vg:2.8,p:[.28,-.36,-.62,1.1,-.25,-.1],mao:[0,0,.26],d:'Alcance grande, corta em volta e devolve vida'},
  bastao:{n:'Bastão',dano:50,rpm:138,melee:3,arco:1,vel:1.12,g:'bastao',jeito:'giro',vg:4.4,p:[.2,-.26,-.56,.7,.5,-.2],mao:[0,0,.24],d:'Rápido e comprido, empurra quem leva'},
  adagas:{n:'Adagas',dano:42,rpm:205,melee:2.3,vel:1.18,costas:230,g:'adagas',jeito:'par',vg:6.5,p:[.2,-.17,-.36,.35,.18,-.15],d:'Duas, as mais rápidas. Por trás, derrubam de uma vez'},
  martelo:{n:'Martelo',dano:84,rpm:48,melee:2.8,vel:1.02,g:'martelo',jeito:'cima',vg:2.4,p:[.26,-.34,-.54,1.05,.05,-.1],mao:[0,0,.2],d:'O mais lento e o mais forte, atordoa'},
  serra:{n:'Motosserra',dano:20,rpm:460,melee:2.5,vel:1.04,g:'serra',jeito:'serra',vg:5,p:[.34,-.33,-.5,.34,.78,.06],mao:[-.1,.1,-.24],d:'Segure para serrar sem parar. Prende quem estiver perto'},
  katana:{n:'Katana',dano:60,rpm:98,melee:2.8,vel:1.1,g:'katana',jeito:'corte',vg:4,p:[.22,-.26,-.46,.85,.1,-.15],mao:[0,0,.07],d:'Equilibrada, com bom alcance'},
  frigideira:{n:'Frigideira',dano:52,rpm:92,melee:2.4,vel:1.1,g:'frigideira',jeito:'cima',vg:4,p:[.21,-.22,-.42,.7,.08,-.1],d:'Faz tóin e deixa a pessoa tonta'}
};
for(const k in BRANCAS)Object.assign(BRANCAS[k],{k,slot:3});
const BRANCA_DE={brutus:'espada',lyra:'facao',orin:'cajado',nihil:'foice',kenzo:'bastao',vesper:'adagas',mike:'martelo',george:'serra',supremo:'katana'};
const COURACA=50; // armadura da couraça
const ITENS={
  couraca:{n:'Couraça',preco:650,d:COURACA+' de armadura',i:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z'},
  bota:{n:'Bota ligeira',preco:400,d:'Corre 10% mais',i:'M7 4v9l-2 3v3h14v-2c0-3-6-3-7-6V4z'},
  cuia:{n:'Runa de pressa',preco:800,d:'Q e E voltam 25% mais rápido',i:'M13 3L6 13h5l-1 8 8-11h-6z'},
  capacete:{n:'Capacete',preco:350,d:'Tiro na cabeça dói menos',i:'M4 15a8 8 0 0 1 16 0v3H4zM4 15h16M12 7v5'},
  mola:{n:'Mola no pé',preco:500,d:'Pule de novo no ar',i:'M6 4h12M7 8l10 3M7 13l10-2M7 13l10 3M7 18l10-2M6 21h12'},
  kit:{n:'Alicate',preco:400,d:'Planta e desarma na metade do tempo',i:'M9 3v7l3 3 3-3V3M12 13l-4 8M12 13l4 8'},
  dente:{n:'Dente de vampiro',preco:1000,d:'Cura 12% do dano que causa',i:'M5 5h14c0 5-1 8-3 14l-3-9h-2l-3 9C6 13 5 10 5 5z'}
};
// acessórios valem para todas as armas que a pessoa carrega
const ACE={
  reddot:{n:'Red dot',preco:300,d:'A arma sobe até o olho ao mirar ou ao segurar o tiro no PC, e junta os tiros. Na M4, entra no lugar da luneta',i:'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14M12 11.5a.5.5 0 1 0 0 1 .5.5 0 0 0 0-1M12 2v3M12 19v3M2 12h3M19 12h3'},
  tracante:{n:'Traçante',preco:250,d:'Rastro verde que marca quem você acerta, até atrás da parede',i:'M3 21L14 10M8 21l4-4M3 16l4-4M14 10l1-5 6-2-2 6z'},
  sil:{n:'Silenciador',preco:400,d:'Tiro abafado, e atirar de dentro do mato não entrega você',i:'M3 9h12v6H3zM15 10.500h6M15 13.500h6M6 9v6M9 9v6M12 9v6'},
  pente:{n:'Pente estendido',preco:500,d:'20% mais bala no pente',i:'M8 3h7l2 17-7 1zM9 8h6M10 12h6M10 16h6'},
  cabo:{n:'Punho firme',preco:400,d:'Corta um terço do coice',i:'M3 5h18v4H3zM10 9h5l-1 12h-4z'},
  laser:{n:'Mira laser',preco:300,d:'Feixe vermelho. O tiro sem mirar sai 25% mais junto',i:'M3 9h8v6H3zM11 12h10M16 8l1 1M16 16l1-1M20 8l-1 1M20 16l-1-1'}
};
const GRAN={
  granada:{n:'Granada',preco:300,cor:0x4f8a3a,d:'Explode depois de um segundo e meio',i:'M12 8a6 6 0 1 0 0 12 6 6 0 0 0 0-12M10 8V4h5M15 4l3 3'},
  fumaca:{n:'Fumaça',preco:300,cor:0xc9d2cf,d:'Cortina de 9 s que ninguém enxerga através',i:'M7 18a4 4 0 0 1 0-8 5 5 0 0 1 10-1 4 4 0 0 1 0 9z'},
  luz:{n:'Granada de luz',preco:250,cor:0xfff3a0,d:'Cega quem estiver olhando',i:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2'},
  pinga:{n:'Coquetel de fogo',preco:450,cor:0xff8a1f,d:'Taca fogo no chão por 6 s',i:'M10 3h4v5l3 4v9H7v-9l3-4zM7 15h10'}
};
// bomba = clássico; os outros têm renascimento. solo = cada um por si
const MODOS={
  bomba:{n:'Clássico com cristal',d:'Rodadas de plantar e desarmar'},
  equipe:{n:'Mata-mata em equipe',meta:40,t:360,livre:1,d:'Primeiro time a fechar a meta de abates. Todo mundo renasce'},
  solo:{n:'Todos contra todos',meta:15,t:360,livre:1,solo:1,d:'Primeiro a 15 abates, sem aliados'},
  br:{n:'Battle Royale',solo:1,t:0,d:'20 na ilha, sem arma. Ache equipamento e munição, fuja da zona e seja o último vivo'},
  corrida:{n:'Corrida armada',t:420,solo:1,d:'Cada abate troca sua arma. Ganha quem abater com a última, a arma branca'}
};
const ESCADA=['garrucha','trabuco','matraca','bacamarte','carabina','fuzil','enxame','besta','trovao','rojao','peixeira'];
const IC={giro:'M12 12L20 4M20 4l-1 5M20 4l-5 1M12 12L4 20M4 12a8 8 0 0 1 4-7M20 12a8 8 0 0 1-4 7',gelo:'M12 3v18M4 7.500l16 9M20 7.500l-16 9M9 4l3 3 3-3M9 20l3-3 3 3',meteoro:'M14 10a5 5 0 1 0 0 9 5 5 0 0 0 0-9M9 9L3 3M13 8l-3-5M8 13L3 10',buraco:'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M3 14c2-9 13-12 18-6M21 10c-2 9-13 12-18 6',punho:'M6 11V8a2 2 0 0 1 4 0V6a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v7c0 4-3 6-6 6s-6-2-6-6zM10 8v4M14 7v5',adaga:'M20 4L9 15M20 4l-1 5L11 17M20 4l-5 1L7 13M6 14l4 4M8 16l-4 4',gancho:'M12 3v9M12 12a4 4 0 1 0 4 4M16 16l-3-1M16 16l1-3M9 3h6',raio:'M13 3L6 13h5l-1 8 8-11h-6z',missil:'M14 4c4-1 6 0 6 0s1 2 0 6l-7 7-6-6zM7 11l-3 1 2-4 4-1M13 17l-1 3 4-2 1-4M6 18l-2 2',fogo:'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 3-5 0 2 1 3 2 3 1-3-1-5 1-9z',tiro:'M12 4v4M12 16v4M4 12h4M16 12h4M12 12h.01',pulo:'M12 20V6M6 11l6-6 6 6',rec:'M19 12a7 7 0 1 1-2-5M19 3v5h-5',troca:'M4 8h14l-4-4M20 16H6l4 4',mira:'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14M12 2v6M12 16v6M2 12h6M16 12h6',
  vento:'M5 6h14M7 10h11M9 14h7M11 18h3',some:'M4 12c4-6 12-6 16 0-4 6-12 6-16 0M4 4l16 16',bolha:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M9 8c-1 1-2 2-2 4',nota:'M9 18V5l10-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3M19 16a3 3 0 1 1-3-3',onda:'M3 18c5 0 5-12 12-12 4 0 5 5 1 6 0 4 3 6 5 6z',sol:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',cobra:'M4 19h10a3.500 3.500 0 0 0 0-7h-4a3.500 3.500 0 0 1 0-7h7M17 3v4l3-2z',trap:'M4 15c0-5 4-8 8-8s8 3 8 8M4 15l3-3 2 3 3-3 3 3 2-3 3 3M12 7V4',olho:'M3 12c4-6 14-6 18 0-4 6-14 6-18 0M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4',flecha:'M4 20L20 4M13 4h7v7M4 15v5h5',muro:'M3 20V8h6v12M9 20V4h6v16M15 20V9h6v11z',grito:'M4 9v6h4l5 5V4L8 9zM16 8c2 2 2 6 0 8M19 5c4 4 4 10 0 14',pocao:'M9 3h6M10 3v6l-5 8c-1 2 0 4 2 4h10c2 0 3-2 2-4l-5-8V3M7 15h10',sapo:'M4 15c0-4 3-6 8-6s8 2 8 6-3 5-8 5-8-1-8-5M7 10a2.500 2.500 0 1 1 3-3M17 10a2.500 2.500 0 1 0-3-3M8 15c2 2 6 2 8 0',caldo:'M3 10h18M5 10c-2 6 1 10 7 10s9-4 7-10M9 6V4M13 7V3M17 6V5',coice:'M8 20H5V12a7 7 0 0 1 14 0v8h-3v-8a4 4 0 0 0-8 0z',rastro:'M4 19c4 0 4-4 8-4s4-4 8-4M7 12c-2-3 1-4 0-7 3 2 4 5 2 7M15 7c-1-2 1-3 0-5 3 2 3 4 1 6',corre:'M4 7h7M3 12h8M4 17h7M13 6l6 6-6 6',jato:'M3 9c4-3 6 3 10 0s5 0 8 0M3 15c4-3 6 3 10 0s5 0 8 0',mergulho:'M12 3v10M8 9l4 4 4-4M3 18c3-2 5 2 9 0s6 2 9 0',amor:'M12 20C5 15 3 12 3 9a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3-2 6-9 11z',casca:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 8v8M8 12h8'};
const svg=k=>`<svg class="i" viewBox="0 0 24 24"><path d="${IC[k]||k}"/></svg>`;
// h: altura dos olhos, r: raio do corpo
// classes do menu: para entrar campeão novo, basta pôr a chave dele em k. Só organizam, não mudam força nem vida
const CLASSES={
  tanque:{n:'Tanque',i:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',k:['brutus']},
  atirador:{n:'Atirador',i:'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 2v6M12 16v6M2 12h6M16 12h6',k:['lyra']},
  mago:{n:'Mago',i:'M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z',k:['orin','nihil']},
  assassino:{n:'Assassino',i:'M20 4l-9 9M20 4h-5L7 12l5 5 8-8zM9 15l-5 5M5 13l6 6',k:['vesper']},
  suporte:{n:'Suporte',i:'M12 20C5 15 3 12 3 8.5a4.5 4.5 0 0 1 9-1.5 4.5 4.5 0 0 1 9 1.5C21 12 19 15 12 20z',k:['kenzo']},
  mecha:{n:'Mecha',i:'M5 9h14v10H5zM12 9V4M9 13v2M15 13v2M2 12v4M22 12v4',k:['mike','george']},
  meu:{n:'Meu herói',i:'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-5 4-7 8-7s8 2 8 7',k:['meu']}
};
const classeDe=k=>Object.keys(CLASSES).find(c=>CLASSES[c].k.includes(k))||'tanque';
const CAMPEOES={
  brutus:{n:'Brutus',papel:'tanque',hp:216,vel:.95,h:1.6,cr:0.25,r:.42,pele:0x9a5a28,
    q:{n:'Investida',cd:11,i:'corre',d:'Avança com tudo, atropela e atordoa quem estiver na frente'},
    e:{n:'Grito de guerra',cd:14,i:'grito',d:'Atordoa quem estiver na cara dele e ganha 50 de escudo'},
    x:{n:'Lâmina giratória',i:'giro',d:'Gira a espada por 4 s, corre mais e corta todo mundo em volta'}},
  lyra:{n:'Lyra',papel:'atiradora',hp:156,vel:1.03,h:1.66,cr:0.21,r:.35,pele:0xb9cbe0,
    q:{n:'Arapuca',cd:13,i:'trap',d:'Armadilha que prende quem pisar'},
    e:{n:'Olho de águia',cd:18,i:'olho',d:'Mostra inimigos através das paredes'},
    x:{n:'Flecha certeira',i:'flecha',d:'Cruza o mapa inteiro furando tudo'}},
  orin:{n:'Orin',papel:'mago',hp:150,vel:1,h:1.62,cr:0.23,r:.37,pele:0xc9973f,
    q:{n:'Bola de fogo',cd:9,i:'fogo',d:'Explode e queima quem estiver em volta'},
    e:{n:'Nevasca',cd:14,i:'gelo',d:'Congela no lugar quem estiver por perto'},
    x:{n:'Meteoro',i:'meteoro',d:'Uma pedra em chamas cai do céu onde você mirar'}},
  nihil:{n:'Nihil',papel:'mago sombrio',hp:158,vel:.99,h:1.69,cr:0.21,r:.37,pele:0x8f8f93,
    q:{n:'Poça maldita',cd:12,i:'pocao',d:'Deixa uma poça que envenena e atrasa'},
    e:{n:'Vira sapo',cd:16,i:'sapo',d:'Transforma o inimigo em sapo por 2,5 s'},
    x:{n:'Buraco negro',i:'buraco',d:'Puxa todo mundo em volta e implode'}},
  kenzo:{n:'Kenzo',papel:'suporte',hp:172,vel:1.02,h:1.7,cr:0.24,r:.38,pele:0x5a4636,
    q:{n:'Voadora',cd:9,i:'coice',d:'Salta para onde você olha e joga longe quem acertar'},
    e:{n:'Meditação',cd:17,i:'nota',d:'Cura 50 de você e dos aliados por perto'},
    x:{n:'Mil punhos',i:'punho',d:'Aparece na cara do inimigo e solta uma sequência de socos'}},
  vesper:{n:'Vesper',papel:'assassino',hp:152,vel:1.06,h:1.65,cr:0.21,r:.35,pele:0x7a4f40,
    q:{n:'Passo sombrio',cd:11,i:'vento',d:'Vira fumaça por 0,8 s: rápido e intocável'},
    e:{n:'Sumiço',cd:18,i:'some',d:'Fica invisível por 4 s, até atirar'},
    x:{n:'Leque de adagas',i:'adaga',d:'Arremessa 15 adagas de uma vez'}},
  mike:{n:'MK-80',papel:'guardião',hp:224,vel:.92,h:1.86,cr:.27,r:.5,robo:1,pele:0x6f97a5,
    q:{n:'Gancho',cd:12,i:'gancho',d:'Agarra um inimigo e puxa até você'},
    e:{n:'Barreira',cd:15,i:'muro',d:'Levanta uma parede de pedra por 8 s'},
    x:{n:'Pulso elétrico',i:'raio',d:'Atordoa por 2 s quem estiver perto'}},
  george:{n:'G-30RGE',papel:'assalto',hp:176,vel:1.02,h:1.96,cr:.24,r:.44,robo:1,pele:0x6f8a63,
    q:{n:'Turbo',cd:15,i:'rastro',d:'Corre 40% mais e deixa o chão pegando fogo'},
    e:{n:'Sobrecarga',cd:17,i:'tiro',d:'Atira 60% mais rápido por 4 s'},
    x:{n:'Chuva de mísseis',i:'missil',d:'Oito mísseis que perseguem quem você estiver vendo'}}
};
const CH=Object.keys(CAMPEOES);
// fica fora de CH: bots, sorteios e o Meu herói não usam. Só aparece no menu com o código (ver liberaSupremo). forca multiplica o dano
CAMPEOES.supremo={n:'Supremo',papel:'secreto',hp:420,vel:1.1,h:1.93,cr:.2,r:.4,robo:1,forca:1.5,pele:0x56718f,
  q:{n:'Rasante',cd:4,i:'jato',d:'Avança e corta quem estiver no caminho'},
  e:{n:'Escudo V',cd:8,i:'casca',d:'120 de escudo e empurra quem chegar'},
  x:{n:'Raio Supremo',i:'sol',d:'Raio do peito que atravessa todos'}};
const alt=c=>c.sapo>0?.5:c.caido?.72:CAMPEOES[c.k].h;
const ELOS=['Ferro','Bronze','Prata','Ouro','Platina','Esmeralda','Diamante','Mestre','Desafiante'];
const NICKS=['Dona Neide','Juninho do Lag','Zé AFK','Vovó do Rush','Ping 999','Smurf Confesso','Tia do Zap','Kleber Carregado','Mid ou Feed','Sogra Gamer','Primo do Pro','Cláudio Tilt','Mouse de Bolinha','Só Mais Uma','Camper da Moita','Rei do Loot','Zona Leste','Paraquedas Furado','Bala Perdida','Tio do Lan House','Dedo Nervoso'];
const FALAS={morre:['lag','meu gato pisou no teclado','report mid','cadê o suporte???','tava com a tela suja','minha mãe chamou','isso aí é hack'],mata:['ez','sentiu?','calma que eu carrego','aprendi no youtube','mais um pra conta'],inicio:['bora bora bora','ninguém pega meu farm','rush no mid, confia','quem é o jungle?','hoje eu subo de elo','gl hf']};

// ===================== util =====================
const $=i=>document.getElementById(i), R=Math.random, PI=Math.PI, {sin,cos,abs,min,max,hypot,floor,atan2,sqrt}=Math;
const rnd=(a,b)=>a+R()*(b-a), pick=a=>a[floor(R()*a.length)], clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const ang=a=>{a=(a+PI)%(2*PI);return (a<0?a+2*PI:a)-PI};
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// ===================== mapa: grade de alturas =====================
// # mata fechada  . terra/grama  , piso de pedra  ~ rio  b moita  o bloco baixo  P pilar  t torre  d estrado do bomb B
const C=2;let W=37,L=40,T=new Array(W*L).fill('#'),H=new Float32Array(W*L); // trocados por vaiMundo()
{const f=(x0,y0,x1,y1,c)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)T[y*W+x]=c};
 // bases
 f(12,1,24,5,',');f(10,33,26,38,',');
 // ligação da base de defesa com os bombs
 f(5,3,12,5,'.');f(24,3,31,5,'.');
 // bombs
 f(2,5,11,13,',');f(25,5,34,13,',');
 // meio
 f(16,5,20,34,'.');f(11,10,16,11,'.');f(20,10,25,11,'.');
 // rotas laterais
 f(2,13,5,34,'.');f(31,13,34,34,'.');f(2,32,11,34,'.');f(26,32,34,34,'.');
 // selva
 f(8,13,11,18,'.');f(8,22,12,27,'.');f(10,27,12,33,'.');f(12,24,16,25,'.');
 f(25,13,28,18,'.');f(24,22,28,28,'.');f(25,28,27,33,'.');f(20,26,24,27,'.');
 // rio
 f(2,19,34,21,'~');
 // moitas
 f(2,16,2,18,'b');f(5,22,5,24,'b');f(8,17,8,18,'b');f(11,22,12,22,'b');f(8,26,8,27,'b');f(34,16,34,18,'b');f(31,22,31,24,'b');f(28,17,28,18,'b');f(24,22,25,22,'b');f(28,27,28,28,'b');
 f(16,17,16,18,'b');f(20,22,20,23,'b');f(11,13,11,13,'b');f(25,13,25,13,'b');
 // coberturas
 f(4,7,4,8,'o');f(9,7,9,7,'o');f(8,11,9,11,'o');f(3,12,3,12,'o');f(6,5,6,5,'P');f(11,8,11,8,'P');f(2,9,2,9,'P');
 f(28,8,31,11,'d');f(27,7,27,7,'P');f(32,7,32,7,'P');f(27,12,27,12,'P');f(32,12,32,12,'P');f(30,6,30,6,'o');f(33,10,33,10,'o');f(26,9,26,9,'o');
 f(17,8,17,8,'o');f(19,13,20,13,'o');f(18,16,18,16,'P');f(16,24,16,24,'.');f(18,24,18,24,'P');f(17,28,17,28,'o');f(19,30,20,30,'o');
 f(3,25,3,25,'o');f(4,28,5,28,'o');f(33,25,33,25,'o');f(31,28,32,28,'o');f(10,24,10,24,'o');f(26,25,26,25,'P');f(10,15,10,15,'o');f(26,15,26,15,'o');
 f(10,20,10,20,'o');f(26,20,26,20,'o');
 // torres
 f(8,5,8,5,'t');f(28,5,28,5,'t');
}
// M = parede de dois andares, n = parede com janela em cima, e = escada
const HT={'#':5,m:3,M:6,n:4.1,e:1.5,P:4,t:5,o:1.1,'~':-.4,d:.4};
// casas da ilha: LJ tem um bit por laje (1 = topo a 3 m, 2 = topo a 6 m), RP é para onde a escada sobe (1 +x, 2 -x, 3 +z, 4 -z) e RB a altura do pé dela. No clássico são nulos
let LJ=null,RP=null,RB=null;const DX=[0,1,-1,0,0],DZ=[0,0,0,1,-1],LAJE=.2;
const rampa=(i,x,z)=>{const d=RP[i],a=x/C-i%W,b=z/C-floor(i/W);return RB[i]+1.5*clamp(d===1?a:d===2?1-a:d===3?b:1-b,0,1)};
for(let i=0;i<W*L;i++)H[i]=HT[T[i]]||0;
const idx=(x,z)=>{const a=floor(x/C),b=floor(z/C);return a<0||b<0||a>=W||b>=L?-1:b*W+a};
const hAt=(x,z)=>{const i=idx(x,z);return i<0?5:RP&&RP[i]?rampa(i,x,z):H[i]};
const tAt=(x,z)=>{const i=idx(x,z);return i<0?'#':T[i]};
const BOMBS=[{n:'A',x0:10,x1:16,z0:16,z1:22,x:13,z:19},{n:'B',x0:56,x1:64,z0:16,z1:24,x:60,z:20}];
const noBomb=(x,z)=>BOMBS.findIndex(b=>x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1);

// raio contra a grade; devolve distância, ray.c = célula atingida (-1 = nada)
function ray(ox,oy,oz,dx,dy,dz,mx){
  dx=dx||1e-9;dz=dz||1e-9;
  let cx=floor(ox/C),cz=floor(oz/C),t=0;const sx=dx>0?1:-1,sz=dz>0?1:-1,ax=abs(C/dx),az=abs(C/dz);
  let tx=((dx>0?cx+1:cx)*C-ox)/dx,tz=((dz>0?cz+1:cz)*C-oz)/dz;
  for(let n=0;n<200&&t<mx;n++){
    const fora=cx<0||cz<0||cx>=W||cz>=L,h=fora?5:H[cz*W+cx],tn=min(tx,tz,mx);
    if(LJ&&!fora&&(RP[cz*W+cx]||LJ[cz*W+cx])){const i=cz*W+cx,ya=oy+dy*t,yb=oy+dy*tn;let m=1e9;
      if(RP[i]){const f0=ya-rampa(i,ox+dx*t,oz+dz*t),f1=yb-rampa(i,ox+dx*tn,oz+dz*tn);if(f0<-.001)m=t;else if(f1<0)m=t+(tn-t)*f0/(f0-f1)}
      else if(ya<h-.001)m=t;else if(yb<h)m=(h-oy)/dy;
      for(let k=1;k<3;k++)if(LJ[i]&k){const tp=k*3,bx=tp-LAJE;if(ya>bx&&ya<tp)m=min(m,t);else if(ya>=tp&&yb<tp)m=min(m,(tp-oy)/dy);else if(ya<=bx&&yb>bx)m=min(m,(bx-oy)/dy)}
      if(m<1e8){ray.c=i;ray.hit=true;return m}
    }else{
    if(oy+dy*t<h-.001){ray.c=fora?-1:cz*W+cx;ray.hit=true;return t}
    if(oy+dy*tn<h){ray.c=fora?-1:cz*W+cx;ray.hit=true;return (h-oy)/dy}}
    t=tn;if(tx<tz){cx+=sx;tx+=ax}else{cz+=sz;tz+=az}
    if(fora&&n>4&&oy+dy*t>6)break;
  }
  ray.c=-1;ray.hit=false;return mx;
}
function livre(ax,ay,az,bx,by,bz){const dx=bx-ax,dy=by-ay,dz=bz-az,d=hypot(dx,dy,dz)||1;ray(ax,ay,az,dx/d,dy/d,dz/d,d-.05);return !ray.hit}
const lajeNo=(x,z,y)=>{const i=idx(x,z),m=i<0?0:LJ[i];if(m)for(let k=1;k<3;k++)if(m&k&&k*3>y+.5&&k*3-LAJE<y+1.75)return true;return false};
const teto=(x,z,y)=>{const i=LJ?idx(x,z):-1,m=i<0?0:LJ[i];return m&1&&3-LAJE>y+.8?3-LAJE:m&2&&6-LAJE>y+.8?6-LAJE:1e9}; // altura do forro em cima da cabeça
const solido=(x,z,y,r)=>LJ&&(lajeNo(x-r,z-r,y)||lajeNo(x+r,z-r,y)||lajeNo(x-r,z+r,y)||lajeNo(x+r,z+r,y))||hAt(x-r,z-r)>y+.5||hAt(x+r,z-r)>y+.5||hAt(x-r,z+r)>y+.5||hAt(x+r,z+r)>y+.5;
function chao(x,z,y,r){r*=.8;let g=-9;for(const a of[-r,r])for(const b of[-r,r]){const h=hAt(x+a,z+b);if(h<=y+.5&&h>g)g=h;if(LJ){const i=idx(x+a,z+b),m=i<0?0:LJ[i];if(m&1&&3<=y+.5&&g<3)g=3;if(m&2&&6<=y+.5&&g<6)g=6}}return g<-5?0:g}

// caminho A*
const passa=i=>H[i]<=.5;
// na ilha o caminho tem dois níveis: o chão com as escadas e o andar de cima
function rotaAndar(ax,az,ay,bx,bz,by,pref){const pr=x=>pref?pref[x<W*.35?0:x>W*.64?2:1]:1;
  const N=W*L,nv=(k,i)=>k?LJ[i]&1:H[i]<=.5||RP[i],perto=(x,z,y)=>{const c=idx(x,z);if(c<0)return-1;let k=y>2.2&&!RP[c]?1:0;if(nv(k,c))return k*N+c;for(const k2 of[k,1-k]){let m=1e9,q=-1;for(let a=-6;a<7;a++)for(let b=-6;b<7;b++){const X=c%W+a,Z=floor(c/W)+b;if(X<0||Z<0||X>=W||Z>=L)continue;const i=Z*W+X,d=hypot(a,b);if(d<m&&nv(k2,i)){m=d;q=k2*N+i}}if(q>=0)return q}return-1};
  const s=perto(ax,az,ay),g=perto(bx,bz,by);if(s<0||g<0)return[];
  const G=new Float32Array(2*N).fill(1e9),F=new Float32Array(2*N),P=new Int16Array(2*N).fill(-1),ab=[s],fx=new Uint8Array(2*N),gx=g%N%W,gz=floor(g%N/W);
  const borda=(k,i,d)=>k?3:RP[i]?RP[i]===d?RB[i]+1.5:RP[i]===(d%2?d+1:d-1)?RB[i]:-99:H[i]>.1?.3:0;
  G[s]=0;let achou=s===g;
  while(ab.length){
    const u=ab[0],ul=ab.pop();if(ab.length){let i=0;for(;;){let a=i*2+1;if(a>=ab.length)break;if(a+1<ab.length&&F[ab[a+1]]<F[ab[a]])a++;if(F[ab[a]]>=F[ul])break;ab[i]=ab[a];i=a}ab[i]=ul}
    if(u===g){achou=true;break}if(fx[u])continue;fx[u]=1;const k=u>=N?1:0,i=u%N,ux=i%W,uz=floor(i/W);
    const vai=(v,c)=>{if(fx[v]||G[u]+c>=G[v])return;G[v]=G[u]+c;F[v]=G[v]+hypot(v%N%W-gx,floor(v%N/W)-gz);P[v]=u;let j=ab.length;while(j){const p=j-1>>1;if(F[ab[p]]<=F[v])break;ab[j]=ab[p];j=p}ab[j]=v};
    for(let d=1;d<5;d++){const x=ux+DX[d],z=uz+DZ[d];if(x<0||z<0||x>=W||z>=L)continue;const v=z*W+x,h=borda(k,i,d);if(h<-9)continue;const o=d%2?d+1:d-1;for(let q=0;q<2;q++)if(nv(q,v)&&abs(borda(q,v,o)-h)<.5)vai(q*N+v,pr(x))}
    if(!RP[i])for(const a of[-1,1])for(const b of[-1,1]){const x=ux+a,z=uz+b;if(x<0||z<0||x>=W||z>=L)continue;const v=z*W+x,p=uz*W+x,q=z*W+ux;if(nv(k,v)&&nv(k,p)&&nv(k,q)&&!RP[v]&&!RP[p]&&!RP[q])vai(k*N+v,1.414*pr(x))}
  }
  if(!achou)return[];const o=[];for(let u=g;u!==s&&u>=0;u=P[u]){const i=u%N;o.push({x:(i%W+.5)*C,z:(floor(i/W)+.5)*C,l:u>=N||RP[i]?1:0})}return o.reverse();
}
function rota(ax,az,bx,bz,pref,ay=0,by=0){
  if(LJ)return rotaAndar(ax,az,ay,bx,bz,by,W<90?pref:null);
  let s=idx(ax,az),g=idx(bx,bz);if(s<0||g<0)return[];
  if(!passa(g)){let m=1e9,q=g;for(let i=0;i<W*L;i++)if(passa(i)){const d=hypot(i%W-g%W,floor(i/W)-floor(g/W));if(d<m){m=d;q=i}}g=q}
  const G=new Float32Array(W*L).fill(1e9),F=new Float32Array(W*L),P=new Int16Array(W*L).fill(-1),ab=[s],fx=new Uint8Array(W*L); // ab é um heap pelo menor F
  G[s]=0;const gx=g%W,gz=floor(g/W);
  while(ab.length){
    const u=ab[0],ul=ab.pop();if(ab.length){let i=0;for(;;){let a=i*2+1;if(a>=ab.length)break;if(a+1<ab.length&&F[ab[a+1]]<F[ab[a]])a++;if(F[ab[a]]>=F[ul])break;ab[i]=ab[a];i=a}ab[i]=ul}
    if(u===g)break;if(fx[u])continue;fx[u]=1;
    const ux=u%W,uz=floor(u/W);
    for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;const x=ux+a,z=uz+b;if(x<0||z<0||x>=W||z>=L)continue;const v=z*W+x;if(fx[v]||!passa(v))continue;
      if(a&&b&&(!passa(uz*W+x)||!passa(z*W+ux)))continue;
      const reg=x<13?0:x>W-14?2:1,c=G[u]+(a&&b?1.414:1)*(pref?pref[reg]:1);
      if(c<G[v]){G[v]=c;F[v]=c+hypot(x-gx,z-gz);P[v]=u;let i=ab.length;while(i){const p=i-1>>1;if(F[ab[p]]<=F[v])break;ab[i]=ab[p];i=p}ab[i]=v}}
  }
  if(P[g]<0&&g!==s)return[];
  const o=[];for(let u=g;u!==s&&u>=0;u=P[u])o.push({x:(u%W+.5)*C,z:(floor(u/W)+.5)*C});
  return o.reverse();
}
function reto(a,b){const d=dist(a,b),n=Math.ceil(d/.5);for(let i=1;i<=n;i++){const x=lerp(a.x,b.x,i/n),z=lerp(a.z,b.z,i/n);if(solido(x,z,0,.45))return false}return true}
