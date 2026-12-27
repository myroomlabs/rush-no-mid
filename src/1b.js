// ===================== ilha do Battle Royale: mapa gerado, sempre igual =====================
// m = muro de ruína (3 m), M = parede de dois andares, n = parede com janela em cima, e = escada, g = grama. Os outros códigos são os mesmos do mapa clássico
const LUGARES=[['Vila do Lag',17,17],['Templo do Pixel',48,14],['Mirante do Camper',79,18],['Feira do Loot',15,46],['Praça do Mid',48,46],['Porto do Ping',80,45],['Rancho AFK',18,78],['Forte do Tilt',48,80],['Ruína do Noob',79,77]].map(([n,x,z])=>({n,cx:x,cz:z,x:(x+.5)*C,z:(z+.5)*C}));
// casa de w x h células com an andares cobertos (0 = ruína). A escada encosta numa parede e sobe em duas células; vx e vz espelham a planta. pj = chance de janela
function fazCasa({W,T,LJ,RP,RB,dentro,r,casas_,dentroCasa},x0,z0,w,h,an,vx,vz,pj=.45){const i_=(x,z)=>z*W+x;
    const p=(x,z)=>[x0+(vx?w-1-x:x),z0+(vz?h-1-z:z)],q=(x,z,c,lj=0)=>{const [a,b]=p(x,z);if(!dentro(a,b))return;const i=i_(a,b);T[i]=c;LJ[i]=lj;RP[i]=0;dentroCasa[i]=1},tudo=an===2?3:an;
    for(let z=0;z<h;z++)for(let x=0;x<w;x++){const bx=x===0||x===w-1,bz=z===0||z===h-1;if(bx||bz){const jan=an===2&&!(bx&&bz)&&r()<pj;q(x,z,an===2?jan?'n':'M':'m',an===2&&jan?2:0)}else q(x,z,',',tudo)}
    // portas longe da escada: uma na parede oposta e outra perto do pé dela
    const pz=1+floor(r()*(h-2)),px=1+floor(r()*(w-2));q(w-1,pz,',',tudo);q(px,h-1,',',tudo);
    for(let k=0;k<3;k++)for(const [x,z] of[[w+k,pz],[px,h+k]]){const [a,b]=p(x,z);if(dentro(a,b)&&T[i_(a,b)]==='#')T[i_(a,b)]=','} // abre caminho na frente das portas
    if(an){for(const [z,b] of[[3,0],[2,1.5]]){q(1,z,'e',an===2?2:0);const [a,c]=p(1,z),i=i_(a,c);RP[i]=vz?3:4;RB[i]=b}}
    if(r()<.7)q(w-2,1,'o',an===2?3:an);const [mx,mz]=p(w-2,2),[ex,ez]=p(1,1);casas_.push({an,x:(mx+.5)*C,z:(mz+.5)*C,ex:(ex+.5)*C,ez:(ez+.5)*C});return p}
function mapaIlha(){
  const LJ=new Uint8Array(96*96),RP=new Uint8Array(96*96),RB=new Float32Array(96*96),casas_=[],dentroCasa=new Uint8Array(96*96);
  const W=96,L=96,T=new Array(W*L).fill('g'),r=rng(2027),i_=(x,z)=>z*W+x,dentro=(x,z)=>x>2&&z>2&&x<W-3&&z<L-3,poe=(x,z,c)=>{if(dentro(x,z))T[i_(x,z)]=c};
  // ruído suave em duas escalas
  const gr=n=>{const v=[];for(let i=0;i<(n+2)*(n+2);i++)v.push(r());return(x,z)=>{const a=x/W*n,b=z/L*n,i=floor(a),j=floor(b),s=t=>t*t*(3-2*t),p=s(a-i),q=s(b-j),g=(m,k)=>v[(j+k)*(n+2)+i+m];return lerp(lerp(g(0,0),g(1,0),p),lerp(g(0,1),g(1,1),p),q)}},n1=gr(9),n2=gr(22);
  for(let z=0;z<L;z++)for(let x=0;x<W;x++){const b=min(x,z,W-1-x,L-1-z),v=n1(x,z)*.65+n2(x,z)*.35;if(b<3||v+max(0,(7-b)*.05)>.6)T[i_(x,z)]='#';else if(v<.33&&r()<.55)T[i_(x,z)]='b'}
  // rio de ponta a ponta
  for(let x=3;x<W-3;x++){const m=round_(62+sin(x*.09)*6+sin(x*.23)*2);for(let k=-2;k<=2;k++)poe(x,m+k,'~')}
  // trilhas ligando os lugares
  const trilha=(a,b)=>{const n=Math.ceil(hypot(a.cx-b.cx,a.cz-b.cz)*1.5),s=r()*6;for(let i=0;i<=n;i++){const t=i/n,o=sin(t*PI)*sin(t*7+s)*5,x=round_(lerp(a.cx,b.cx,t)+(abs(a.cz-b.cz)>abs(a.cx-b.cx)?o:0)),z=round_(lerp(a.cz,b.cz,t)+(abs(a.cz-b.cz)>abs(a.cx-b.cx)?0:o));for(let k=-1;k<2;k++)for(let q=-1;q<2;q++)if(dentro(x+k,z+q)&&T[i_(x+k,z+q)]!=='~')poe(x+k,z+q,'.')}};
  for(const [a,b] of[[0,1],[1,2],[0,3],[1,4],[2,5],[3,4],[4,5],[3,6],[4,7],[5,8],[6,7],[7,8]])trilha(LUGARES[a],LUGARES[b]);
  // cobertura solta no mato
  for(let i=0;i<230;i++){const x=floor(r()*W),z=floor(r()*L);if(dentro(x,z)&&'.g'.includes(T[i_(x,z)]))T[i_(x,z)]=r()<.7?'o':'P'}
  const casa=(...a)=>fazCasa({W,T,LJ,RP,RB,dentro,r,casas_,dentroCasa},...a);
  // praças de pedra com quatro casas cada
  LUGARES.forEach((l,li)=>{const R0=li===4?11:9;for(let z=-R0;z<=R0;z++)for(let x=-R0;x<=R0;x++)if(hypot(x,z)<R0+r()*1.4-.7)poe(l.cx+x,l.cz+z,',');
    // ruínas sem teto primeiro, casas de verdade por cima
    if(li===4)for(const [a,b] of[[-3,-11],[-3,6]]){const w=5,h=5,x0=l.cx+a,z0=l.cz+b;for(let z=0;z<h;z++)for(let x=0;x<w;x++)poe(x0+x,z0+z,x===0||z===0||x===w-1||z===h-1?'m':',');const p=1+floor(r()*3);poe(x0+p,z0,',');poe(x0+4-p,z0+h-1,',')}
    for(const [a,b] of[[-8,-8],[2,-8],[-8,2],[2,2]]){const an=r()<.16?0:r()<.5?1:2;casa(l.cx+a,l.cz+b,5+floor(r()*2),6,an,r()<.5,r()<.5)}
    for(let k=0;k<5;k++){const a=r()*2*PI,x=l.cx+round_(cos(a)*(R0-1)),z=l.cz+round_(sin(a)*(R0-1));if(T[i_(x,z)]===','&&!dentroCasa[i_(x,z)]&&![1,-1,W,-W].some(d=>dentroCasa[i_(x,z)+d]))poe(x,z,r()<.5?'P':'o')}
    poe(l.cx,l.cz,',')});
  const H=new Float32Array(W*L);for(let i=0;i<W*L;i++)H[i]=HT[T[i]]||0;
  // tudo que não dá para alcançar a pé vira mata
  const v=new Uint8Array(W*L),f=[i_(LUGARES[4].cx,LUGARES[4].cz)];v[f[0]]=1;while(f.length){const u=f.pop();for(const d of[1,-1,W,-W])if(!v[u+d]&&H[u+d]<=.5){v[u+d]=1;f.push(u+d)}}
  for(let i=0;i<W*L;i++)if(!v[i]&&H[i]<=.5){T[i]='#';H[i]=5;LJ[i]=0}
  return{W,L,T,H,LJ,RP,RB,casas:casas_.filter(c=>T[i_(floor(c.x/C),floor(c.z/C))]!=='#')};
}
function round_(v){return Math.round(v)}
