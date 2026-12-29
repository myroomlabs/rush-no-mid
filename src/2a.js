// ===================== cenário: texturas, materiais, céu e plantas =====================
// CAMADAS (1t.js) vira uma pilha de texturas. Cada peça do cenário diz qual camada usa no atributo 'cam', e o desenho é projetado pela posição no mundo, então emenda sozinho de uma peça para a outra
const O3=new THREE.Object3D(),S0={sombra:0};
const NCAM=CAMADAS.length,LY=Object.fromEntries(CAMADAS.map((c,i)=>[c.n,i])),LCOR=PESADO?1024:512,LREL=512;
const pilha=(l,cs)=>{const t=new THREE.DataArrayTexture(new Uint8Array(l*l*4*NCAM),l,l,NCAM);t.format=THREE.RGBAFormat;t.colorSpace=cs;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=PESADO?4:1;return t};
const texCor=pilha(LCOR,THREE.SRGBColorSpace),texRel=PESADO?pilha(LREL,THREE.NoColorSpace):null;
async function carregaCamadas(){
  const abre=async u=>{const i=new Image();i.src=u;await i.decode();return i},c=document.createElement('canvas'),le=(im,w,h)=>{c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.translate(0,h);g.scale(1,-1);g.drawImage(im,0,0,w,h);return g.getImageData(0,0,w,h).data};
  for(let k=0;k<NCAM;k++){texCor.image.data.set(le(await abre(CAMADAS[k].c),LCOR,LCOR),k*LCOR*LCOR*4);
    if(texRel){const l=LREL,d=le(await abre(CAMADAS[k].r),l*3,l),o=texRel.image.data;let q=k*l*l*4;for(let y=0;y<l;y++)for(let x=0;x<l;x++,q+=4){const i=(y*l*3+x)*4;o[q]=d[i];o[q+1]=d[i+l*4];o[q+2]=d[i+l*8];o[q+3]=255}}
    CAMADAS[k].c=CAMADAS[k].r=''}
  texCor.needsUpdate=true;if(texRel)texRel.needsUpdate=true;
}
// ruído que emenda nas bordas: R e G são dois desenhos diferentes de nuvem
const texRuido=(()=>{const N=256,d=new Uint8Array(N*N*4),r=rng(31),camada=(n)=>{const v=[...Array(n*n)].map(()=>r()),s=t=>t*t*(3-2*t);return(x,y)=>{const a=x*n,b=y*n,i=floor(a),j=floor(b),p=s(a-i),q=s(b-j),g=(m,k)=>v[(j+k)%n*n+(i+m)%n];return lerp(lerp(g(0,0),g(1,0),p),lerp(g(0,1),g(1,1),p),q)}};
  for(let c=0;c<2;c++){const o=[4,8,16,32,64].map(camada);for(let y=0;y<N;y++)for(let x=0;x<N;x++){let s=0,a=.5;for(const f of o){s+=f(x/N,y/N)*a;a*=.52}d[(y*N+x)*4+c]=clamp((s/.97-.5)*1.7+.5,0,1)*255}}
  for(let i=3;i<d.length;i+=4)d[i]=255;const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
// ruído 3D barato, para entortar a pedra
const rd3=(x,y,z)=>{const h=(a,b,c)=>{const s=sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-floor(s)},i=floor(x),j=floor(y),k=floor(z),s=t=>t*t*(3-2*t),a=s(x-i),b=s(y-j),c=s(z-k),l=(m,n)=>lerp(h(i,j+m,k+n),h(i+1,j+m,k+n),a);return lerp(lerp(l(0,0),l(1,0),b),lerp(l(0,1),l(1,1),b),c)};

// ---------- luz: o que muda em cada tema ----------
// d: de onde vem o sol. si/hi: força do sol e da luz do céu. ceu: topo, meio, horizonte, sombra da nuvem. nv: quanto de nuvem. tin: tom de cada textura. cob: camada que cobre o que está virado para cima [camada, força, inclinação mínima, sujeira perto do chão]
const LUZ={
  selva:{d:[-.6,.74,.44],sol:0xffe9c4,si:4.6,hc:0xb4d4f2,hg:0x7d8450,hi:2.2,ceu:['#2468b8','#6db2e6','#dcebe4','#9fb4c8'],nv:.5,nb:0xc3dbdc,po:[0xfff2b0,.05,.12],
    tin:{grama:0xa8c290,terra:0xe6d3b4,rocha:0xdfe4d6,telha:0xffe2d2,casca:0xffffff},cob:[LY.grama,.3,.72,.5],chao:[LY.grama,LY.terra,LY.piso,LY.areia],topo:1},
  deserto:{d:[-.66,.66,.42],sol:0xffdcA0,si:4.7,hc:0xd9d6d8,hg:0xb88a56,hi:2,ceu:['#3f7fc0','#a9cbe0','#f6e2bd','#d8b890'],nv:.62,nb:0xf0dcb8,po:[0xffe6b0,.09,.05],
    tin:{grama:0xe8c88c,terra:0xffd9a4,piso:0xffe2b8,rocha:0xffc48c,muro:0xffe0b4,bloco:0xffdcae,reboco:0xffd9ae,telha:0xffd0a8,madeira:0xffe0bc},cob:[LY.areia,.5,.7,.5],chao:[LY.areia,LY.terra,LY.piso,LY.areia],topo:1},
  neve:{d:[-.66,.62,.44],sol:0xfff0d8,si:4,hc:0xb8d2f4,hg:0xb4c2d2,hi:2.1,ceu:['#3a78bc','#9cc6e8','#e9f1f7','#a8bcd4'],nv:.42,nb:0xd9e6f0,po:[0xffffff,.55,.3],
    tin:{grama:0xc4d0c0,terra:0xc4cad8,piso:0xc2ccd8,rocha:0xb6c4d6,muro:0xc6ced8,bloco:0xc2ccd8,reboco:0xd6dce4,telha:0xb8a4a4},cob:[LY.neve,1,.45,.4],chao:[LY.neve,LY.terra,LY.piso,LY.neve],topo:1}};
// a curva só segura o que passa de 60% de claridade, para o sol forte não estourar. Abaixo disso nada muda
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }','vec3 CustomToneMapping( vec3 color ) { color*=toneMappingExposure;return mix(color,.6+.4*(1.-exp(-(color-.6)/.4)),step(.6,color)); }');
rd.toneMapping=THREE.CustomToneMapping;
// duas sombras do mesmo sol: a do cenário (parada, detalhada) e a dos bonecos (refeita a cada quadro, só perto da câmera). A luz 1 não ilumina nada, só empresta a sombra dela para a luz 0
THREE.ShaderChunk.lights_fragment_begin=THREE.ShaderChunk.lights_fragment_begin.replace('RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\t}\n\t#pragma unroll_loop_end\n#endif\n#if ( NUM_RECT','@@');
THREE.ShaderChunk.lights_fragment_begin=THREE.ShaderChunk.lights_fragment_begin.replace('@@',`#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX == 0 ) && ( NUM_DIR_LIGHT_SHADOWS > 1 )
		if(receiveShadow){DirectionalLightShadow viva_=directionalLightShadows[1];directLight.color*=getShadow(directionalShadowMap[1],viva_.shadowMapSize,viva_.shadowBias,viva_.shadowRadius,vDirectionalShadowCoord[1]);}
		#endif
		#if !defined( USE_SHADOWMAP ) || ( UNROLLED_LOOP_INDEX == 0 ) || ( NUM_DIR_LIGHT_SHADOWS < 2 )
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
		#endif
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT`);
const DSOL=V(-.6,.74,.44).normalize();
const solV=new THREE.DirectionalLight(0xffffff,0);solV.castShadow=false;solV.shadow.mapSize.set(1024,1024);Object.assign(solV.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:70});solV.shadow.bias=-.002;solV.shadow.normalBias=.03;cena.add(solV,solV.target);
sol.shadow.autoUpdate=false;sol.shadow.camera.far=230;
for(const [l,n] of[[sol,2],[solV,1]]){const u=l.shadow.updateMatrices;l.shadow.updateMatrices=function(a,b){cam.layers.set(n);u.call(this,a,b)}}
{const f=rd.shadowMap.render;rd.shadowMap.render=function(...a){f.apply(this,a);cam.layers.set(0)}}
const projeta=(...ms)=>{for(const m of ms){m.castShadow=true;m.layers.enable(1)}}; // boneco: entra na sombra viva
function poeSol(x,z){sol.target.position.set(x,0,z);sol.position.copy(DSOL).multiplyScalar(110).add(sol.target.position);S0.sombra=1}
// antes de desenhar: refaz a sombra parada só quando algo mudou, e a viva sempre
function sombras(){
  const p=S0.sombra;S0.sombra=0;if(p)sol.shadow.needsUpdate=true;
  if(solV.castShadow){const f=9,y=cam.rotation.y,q=30/1024,x=cam.position.x-sin(y)*f,z=cam.position.z-cos(y)*f;solV.target.position.set(Math.round(x/q)*q,max(0,cam.position.y-1.6),Math.round(z/q)*q);solV.position.copy(DSOL).multiplyScalar(34).add(solV.target.position)}
  if(p||solV.castShadow)rd.shadowMap.needsUpdate=true;
}

// ---------- materiais ----------
const UC={relM:{value:40},tc:{value:texCor},tr:{value:texRel},esc:{value:CAMADAS.map(c=>1/c.m)},tin:{value:CAMADAS.map(()=>COR(0xffffff))},aoT:{value:null},aoE:{value:new THREE.Vector2()},cob:{value:new THREE.Vector4()},topo:{value:1},ru:{value:texRuido},tempo:{value:0},dsol:{value:DSOL},
  masc:{value:null},cch:{value:new THREE.Vector4()},letras:{value:null},bz:{value:[new THREE.Vector4(),new THREE.Vector4()]},ceuC:{value:COR()},solC:{value:COR()},gelo:{value:0},ver:{value:COR()}};
const GV=`varying vec3 vPw;varying vec3 vNw;`;
const GF=`${GV}uniform sampler2D aoT,ru;uniform vec2 aoE;uniform float tempo;uniform vec3 dsol;
// luz do céu que chega: R canto fechado, G telhado (metade: laje a 3 m; inteiro: telhado a 6 m), B água por perto
vec3 ceuAberto(){vec4 a=texture2D(aoT,vPw.xz*aoE);float c=mix(a.r,1.,smoothstep(.2,4.5,vPw.y));float t=vPw.y<2.85?smoothstep(.2,.45,a.g):vPw.y<5.85?smoothstep(.7,.95,a.g):0.;return c*mix(vec3(1.),vec3(1.02,.82,.62),t);}
`;
const GCAM=`
#ifdef RICO
#define CORTE .12
#define PESO .02
#else
#define CORTE .34
#define PESO .22
#endif
precision highp sampler2DArray;uniform sampler2DArray tc,tr;uniform float esc[${NCAM}];uniform vec3 tin[${NCAM}];
uniform float relM;vec3 nM_;float aoM_;float pertoM_;
// lê a camada c projetada no eixo e (0 x, 1 y, 2 z). vira: gira o desenho 90 graus
vec3 le(int c,int e,bool vira,inout vec3 n,out float ao){
  vec2 u=e==0?vPw.zy:e==1?vPw.xz:vPw.xy;if(vira)u=u.yx;float s=esc[c];
  vec3 r=texture(tc,vec3(u*s,float(c))).rgb*tin[c];
#ifdef RICO
  ao=clamp(dot(r,vec3(.9)),.3,1.);if(pertoM_>0.){vec3 m=texture(tr,vec3(u*s,float(c))).rgb;ao=mix(ao,m.b,pertoM_);vec2 k=(m.rg-.502)*2.3*pertoM_;if(vira)k=k.yx;n+=e==0?vec3(0.,k.y,k.x):e==1?vec3(k.x,0.,k.y):vec3(k.x,k.y,0.);}
#else
  ao=clamp(dot(r,vec3(.9)),.3,1.);
#endif
#ifdef RICO
  if(c==ROCHA_&&pertoM_>.3){float d=texture(tc,vec3(u*s*5.7,float(c))).g;r*=mix(1.,.62+1.25*d,smoothstep(.3,.8,pertoM_));}
#endif
  return r;}
`.replace('ROCHA_',LY.rocha);
const GN=`normal=normalize((viewMatrix*vec4(nM_,0.)).xyz);`;
function mexe(m,{vp='',vb='',fp='',fc='',fn='',fa='',fe='',chave}){
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,UC);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\n${GV}uniform float tempo;uniform sampler2D ru;\n${vp}`).replace('#include <begin_vertex>',`#include <begin_vertex>\n${vb}`).replace('#include <project_vertex>',`#include <project_vertex>
{vec4 q_=vec4(transformed,1.);vec3 n_=normal;
#ifdef USE_INSTANCING
q_=instanceMatrix*q_;n_=mat3(instanceMatrix)*n_;
#endif
vPw=(modelMatrix*q_).xyz;vNw=normalize(mat3(modelMatrix)*n_);}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\n${GF}${fp}`).replace('#include <color_fragment>',`#include <color_fragment>\n${fc}`).replace('#include <normal_fragment_maps>',fn).replace('#include <emissivemap_fragment>',fe).replace('#include <aomap_fragment>',fa)};
  m.customProgramCacheKey=()=>chave+(PESADO?'R':'S');if(PESADO)m.defines={...m.defines,RICO:1};m.userData.fixo=1;return m}
// construção e pedra. cam: camada (com .5 a mais o desenho fica em pé), -1 cor lisa, -2 cor acesa
const matC=mexe(new THREE.MeshLambertMaterial({vertexColors:true}),{chave:'constr',vp:'attribute float cam;flat varying float vCam;',vb:'vCam=cam;',fp:`flat varying float vCam;${GCAM}uniform vec4 cob;uniform float topo;`,
fc:`pertoM_=1.-smoothstep(relM*.6,relM,distance(vPw,cameraPosition));vec3 N=normalize(vNw);nM_=N;aoM_=1.;vec3 g_=abs(N);float mac=texture2D(ru,vPw.xz*.021+vPw.y*.017).r,mic=texture2D(ru,(g_.y>.6?vPw.xz:vec2(vPw.x+vPw.z,vPw.y))*.21).g;
if(vCam>-.5){int c=int(vCam+.01);bool vira=fract(vCam)>.25;vec3 r;float o;
  if(c==${LY.rocha}){vec3 w=pow(g_,vec3(5.));w/=w.x+w.y+w.z;w*=step(CORTE,w);w/=w.x+w.y+w.z;r=vec3(0.);o=0.;vec3 n=vec3(0.);float q;
    if(w.x>CORTE){r+=le(c,0,false,n,q)*w.x;o+=q*w.x;}if(w.y>CORTE){r+=le(c,1,false,n,q)*w.y;o+=q*w.y;}if(w.z>CORTE){r+=le(c,2,false,n,q)*w.z;o+=q*w.z;}nM_=normalize(N+n);
    // a pedra perde o tom em manchas e o topo ganha a cobertura do tema
    r*=.8+.4*texture2D(ru,vec2((vPw.x+vPw.z)*.05,vPw.y*.16)).g;
    float k=vira?0.:topo*smoothstep(.62,.8,N.y+(mic-.5)*.5+(o-.6)*.2);if(k>.01){vec3 n2=N;float q2;vec3 t=le(int(cob.x),1,false,n2,q2);r=mix(r,t,k);o=mix(o,q2,k);nM_=normalize(mix(nM_,n2,k));}
  }else{int e=g_.y>max(g_.x,g_.z)?1:g_.x>g_.z?0:2;vec3 n=N;r=le(c,e,vira,n,o);nM_=normalize(n);
    vec4 a=texture2D(aoT,vPw.xz*aoE);float fora=vPw.y<5.85?1.-smoothstep(.2,.5,a.g)*(vPw.y<2.9||a.g>.7?1.:0.):1.;
    float k=cob.y*fora*smoothstep(cob.z,cob.z+.2,N.y*(.55+.6*mic));if(k>.01){vec3 n2=N;float q2;vec3 t=le(int(cob.x),1,false,n2,q2);r=mix(r,t,k);o=mix(o,q2,k);nM_=normalize(mix(nM_,n2,k));}
    // barro e umidade subindo da base
    r*=1.-cob.w*(1.-smoothstep(0.,.35+mic*.9,vPw.y));}
  r*=.72+.56*mac;diffuseColor.rgb*=r*mix(.45,1.,smoothstep(.1,.75,o));aoM_=mix(.5,1.,o);}`,
fn:GN,fe:'if(vCam<-1.5)totalEmissiveRadiance+=diffuseColor.rgb*.75;',fa:'reflectedLight.indirectDiffuse*=ceuAberto()*aoM_;'});
// chão: a máscara diz onde é terra (R), pedra (G) e leito do rio (B). O resto é o chão do tema
const matChao=mexe(new THREE.MeshLambertMaterial(),{chave:'chao',fp:`${GCAM}uniform sampler2D masc,letras;uniform vec4 cch,bz[2];uniform vec3 ver;`,
fc:`pertoM_=1.-smoothstep(relM*.6,relM,distance(vPw,cameraPosition));nM_=vec3(0.,1.,0.);float mac=texture2D(ru,vPw.xz*.021).r,mic=texture2D(ru,vPw.xz*.13).g;
{vec2 f_=texture2D(ru,vPw.xz*.37).rg-.5;vec4 w=vec4(0.,texture2D(masc,(vPw.xz+f_*.95)*aoE).rgb);w.x=max(0.,1.-w.y-w.z-w.w);vec3 cs[4],ns[4];float os[4],h[4];float mx=0.;
 for(int i=0;i<4;i++){cs[i]=vec3(0.);ns[i]=vec3(0.,1.,0.);os[i]=1.;h[i]=0.;if(w[i]>PESO){vec3 n=vec3(0.,1.,0.);float o;cs[i]=le(int(cch[i]),1,false,n,o);ns[i]=n;os[i]=o;h[i]=w[i]*1.6+(i==2?o*1.1:i==0?mic*.9:o*.5+.15);mx=max(mx,h[i]);}}
 vec3 r=vec3(0.),n=vec3(0.);float o=0.,t=0.;for(int i=0;i<4;i++){float k=max(0.,h[i]-mx+.3)*step(PESO,w[i]);r+=cs[i]*k;n+=ns[i]*k;o+=os[i]*k;t+=k;}r/=t;o/=t;nM_=normalize(n);
 r*=.7+.6*mac;r=mix(r,r*ver,(mic-.35)*.8);
 vec4 a=texture2D(aoT,vPw.xz*aoE);r*=1.-.45*smoothstep(.02,.35,a.b);
 for(int i=0;i<2;i++){vec2 u=(vPw.xz-bz[i].xy)/(bz[i].zw-bz[i].xy);if(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.){float k=texture2D(letras,vec2((u.x+float(i))*.5,1.-u.y)).r*smoothstep(.12,.5,o)*(.55+.6*mic);r=mix(r,vec3(.62,.075,.035),clamp(k,0.,.9));}}
 diffuseColor.rgb=r*mix(.5,1.,smoothstep(.1,.7,o));aoM_=mix(.55,1.,o);}`,fn:GN,fa:'reflectedLight.indirectDiffuse*=ceuAberto()*aoM_;'});
// planta: luz atravessa a folha quando se olha contra o sol
const CONTRA='{vec3 o_=normalize(vPw-cameraPosition);float k_=pow(max(dot(o_,dsol),0.),3.);reflectedLight.directDiffuse*=1.+k_*1.3;reflectedLight.indirectDiffuse*=ceuAberto();}';
const matGrama=mexe(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),{chave:'grama',vp:'varying float vAl;uniform float alcG;',vb:`vAl=clamp(position.y*2.2,0.,1.);
#ifdef USE_INSTANCING
{vec3 b_=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float d_=distance(b_.xz,cameraPosition.xz);transformed*=1.-smoothstep(alcG*.7,alcG,d_);
float v_=texture2D(ru,b_.xz*.012+tempo*vec2(.021,.013)).r-.4;float q_=position.y*position.y;transformed.x+=(v_*.55+sin(tempo*2.6+b_.x*1.7+b_.z)*.035)*q_;transformed.z+=v_*.3*q_;}
#endif`,fp:'varying float vAl;',fc:'diffuseColor.rgb*=(.72+.56*texture2D(ru,vPw.xz*.021).r)*mix(.42,1.,vAl);',fn:'normal=normalize((viewMatrix*vec4(normalize(vec3(vNw.x*.35,1.,vNw.z*.35)),0.)).xyz);',fa:CONTRA});
{const f=matGrama.onBeforeCompile;matGrama.onBeforeCompile=s=>{f(s);s.uniforms.alcG=matGrama.userData.alc};matGrama.userData.alc={value:50}}
const VENTO=`
#ifdef USE_INSTANCING
{vec3 b_=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;float v_=texture2D(ru,b_.xz*.01+tempo*vec2(.02,.012)).r-.4;transformed+=vec3(v_*.5+sin(tempo*1.9+b_.x+b_.y*1.3)*.04,sin(tempo*2.3+b_.z*1.4)*.03,v_*.25)*smoothstep(1.5,5.,position.y);}
#endif`;
// ---------- desenho das folhas ----------
// quatro quadros de 512: galho de folha larga, folha de palmeira, galho de pinheiro com neve e hera
const texFolha=(()=>{const c=tela(1024,1024,g=>{const r=rng(8);
  const folha=(x,y,l,w,a,h,s,v)=>{g.save();g.translate(x,y);g.rotate(a);const q=g.createLinearGradient(0,-w,0,w);q.addColorStop(0,`hsl(${h},${s}%,${v+7}%)`);q.addColorStop(.5,`hsl(${h},${s}%,${v}%)`);q.addColorStop(1,`hsl(${h},${s}%,${v-8}%)`);g.fillStyle=q;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.35,-w,l,0);g.quadraticCurveTo(l*.35,w,0,0);g.fill();g.strokeStyle=`hsla(${h},${s}%,${v+16}%,.55)`;g.lineWidth=1.4;g.beginPath();g.moveTo(0,0);g.lineTo(l*.9,0);g.stroke();g.restore()};
  // galho de folha larga
  g.save();g.beginPath();g.rect(4,4,504,504);g.clip();for(let k=0;k<3;k++)for(let i=0;i<80;i++){const a=r()*2*PI,d=sqrt(r())*(215-k*24),x=256+cos(a)*d,y=256+sin(a)*d;folha(x,y,46+r()*30,15+r()*8,a+(r()-.5)*1.9,82+r()*24,38+r()*18,20+k*7+r()*10)}g.restore();
  // palmeira: nervura no meio, de baixo para cima
  g.save();g.translate(768,508);for(const s of[-1,1])for(let i=0;i<44;i++){const t=i/43,y=-20-t*470,l=(95+130*sin(min(1,t*1.25+.12)*PI*.86))*(1-t*.35);folha(0,y,l,8.5,s>0?-.5-t*.6:PI+.5+t*.6,84+r()*16,42+r()*12,25+r()*13)}g.strokeStyle='#8a8a45';g.lineWidth=8;g.beginPath();g.moveTo(0,0);g.lineTo(0,-490);g.stroke();g.restore();
  // pinheiro com neve
  g.save();g.translate(256,1020);const agulha=(x,y,a,l,neve)=>{for(let i=0;i<l/3.2;i++)for(const s of[-1,1]){const t=i*3.2,b=a+s*(.75+r()*.3),q=22+r()*13,X=x+cos(a)*t,Y=y+sin(a)*t;g.strokeStyle=`hsl(${148+r()*18},${26+r()*12}%,${15+r()*13}%)`;g.lineWidth=2.6;g.beginPath();g.moveTo(X,Y);g.lineTo(X+cos(b)*q,Y+sin(b)*q);g.stroke()}if(neve)for(let i=0;i<l/9;i++){const t=r()*l,q=6+r()*8;g.fillStyle=`rgba(${236+r()*18},${243+r()*10},255,.95)`;g.beginPath();g.ellipse(x+cos(a)*t+(r()-.5)*16,y+sin(a)*t+(r()-.5)*10,q*1.4,q*.8,a,0,7);g.fill()}};
  for(let i=0;i<13;i++){const t=i/12,y=-20-t*420,l=(1-t)*170+55;for(const s of[-1,1])agulha(0,y,-PI/2+s*(1.15-t*.4),l,1)}agulha(0,0,-PI/2,480,1);g.restore();
  // hera pendurada: tufo cheio em cima e ramos soltos descendo
  for(let i=0;i<190;i++){const x=530+r()*470,y=520+r()*r()*110;folha(x,y,24+r()*14,11+r()*5,r()*7,90+r()*24,34+r()*16,15+r()*14)}
  for(let i=0;i<13;i++){let x=545+i*36+r()*22;const l=110+r()*r()*340;for(let y=560;y<560+l;y+=17){x=clamp(x+(r()-.5)*13,535,1000);const v=17+r()*14;for(const s of[-1,1])folha(x,y,19+r()*11,9+r()*4,PI/2+s*(.6+r()*.8),90+r()*28,34+r()*18,v)}}
});const N=1024,d=c.getContext('2d').getImageData(0,0,N,N).data,o=new Uint8Array(d.length);
  // o fundo transparente leva a cor média do quadro, para a borda da folha não escurecer de longe
  const md=[0,1,2,3].map(()=>[0,0,0,0]);for(let i=0;i<d.length;i+=16)if(d[i+3]>200){const p=i/4,q=md[(p%N>=512?1:0)+(p/N>=512?2:0)];q[0]+=d[i];q[1]+=d[i+1];q[2]+=d[i+2];q[3]++}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,j=((N-1-y)*N+x)*4,q=md[(x>=512?1:0)+(y>=512?2:0)],a=d[i+3];for(let k=0;k<3;k++)o[j+k]=a>20?d[i+k]:q[k]/q[3];o[j+3]=a}
  const t=new THREE.DataTexture(o,N,N);t.colorSpace=THREE.SRGBColorSpace;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t})();
const QF={folha:[0,.5],palma:[.5,.5],pinho:[0,0],hera:[.5,0]};
const matFolha=mexe(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map:texFolha,alphaTest:.36,alphaToCoverage:PESADO}),{chave:'folha',vb:VENTO,fn:'normal=normalize((viewMatrix*vec4(normalize(vNw),0.)).xyz);',fc:'diffuseColor.rgb*=1.8;',fa:CONTRA});
// monta placas de folha: cada uma [quadro, centro, direção 'para cima' da placa, direção do lado, largura, altura, normal, tom]
function placas(ls){const n=ls.length,P=new Float32Array(n*12),N=new Float32Array(n*12),K=new Float32Array(n*12),U=new Float32Array(n*8),I=[];
  ls.forEach(([q,c,up,la,w,h,nm,tom=1,base=0],i)=>{const [u,v]=QF[q];[[-.5,0],[.5,0],[.5,1],[-.5,1]].forEach(([a,b],k)=>{const o=i*12+k*3,y=b-(base?0:.5);for(let e=0;e<3;e++){P[o+e]=c[e]+la[e]*a*w+up[e]*y*h;N[o+e]=nm[e];K[o+e]=Array.isArray(tom)?tom[e]:tom}U[i*8+k*2]=u+(a+.5)*.496+.002;U[i*8+k*2+1]=v+b*.496+.002});I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(K,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(I);return g}
const nrm=(x,y,z)=>{const d=hypot(x,y,z)||1;return[x/d,y/d,z/d]},cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// copa: bolas de folha [x,y,z,raio] cobertas de galhos virados para fora
function copa(bolas,n,tam,sem=4,q='folha'){const r=rng(sem),o=[];let y0=99,y1=-99;for(const b of bolas){y0=min(y0,b[1]-b[3]);y1=max(y1,b[1]+b[3])}const R2=bolas.reduce((s,b)=>s+b[3]*b[3],0);
  for(const [x,y,z,R]of bolas){const k=Math.ceil(n*R*R/R2);for(let i=0;i<k;i++){const v=1-2*(i+.5)/k,a=i*2.4+r(),s=sqrt(1-v*v),d=nrm(cos(a)*s,v*.95+.05,sin(a)*s),e=.62+r()*.38,p=[x+d[0]*R*e,y+d[1]*R*e*.85,z+d[2]*R*e];
    const f=nrm(d[0]+(r()-.5)*1.1,d[1]+(r()-.5)*1.1,d[2]+(r()-.5)*1.1),la=nrm(...cruz(f,[r()-.5,r()+.2,r()-.5])),up=cruz(la,f),w=tam*(.8+r()*.45);o.push([q,p,up,la,w,w,nrm(d[0],d[1]+.35,d[2]),(.42+.58*clamp((p[1]-y0)/(y1-y0),0,1))*(.7+.3*e)])}}
  return placas(o)}
// tronco e galhos: canos com casca, de raio r0 a r1
function tubos(ls,lado=8,cam=LY.casca,cor=[1,1,1],gomo=0){const P=[],N=[],K=[],A=[],I=[];for(const pts of ls){const b=P.length/3;pts.forEach(([x,y,z,r],i)=>{for(let k=0;k<=lado;k++){const a=k/lado*2*PI,g=gomo?cos(a*gomo):1,R=gomo?r*(.9+.1*g):r,an=a+(gomo?sin(a*gomo)*.55:0),up=i===pts.length-1?1:i>=pts.length-2?.6:0,e=gomo?.72+.3*g:1;P.push(x+cos(a)*R,y,z+sin(a)*R);N.push(cos(an)*(1-up*.6),up,sin(an)*(1-up*.6));K.push(cor[0]*e,cor[1]*e,cor[2]*e);A.push(cam);if(i&&k<lado){const p=b+(i-1)*(lado+1)+k,q=p+lado+1;I.push(p,q,p+1,q,q+1,p+1)}}})}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setAttribute('cam',new THREE.Float32BufferAttribute(A,1));g.setIndex(I);return g}
// touceira de n folhas de capim com altura h, espalhadas em raio e
function touceira(n,h,e,l,sem,seg=2){const r=rng(sem),P=[],N=[],K=[],I=[];for(let i=0;i<n;i++){const a=r()*2*PI,d=sqrt(r())*e,x=cos(a)*d,z=sin(a)*d,b=r()*2*PI,H=h*(.6+r()*.55),c=H*(.18+r()*.42),w=l*(.75+r()*.5),lx=cos(b)*w,lz=sin(b)*w,fx=-sin(b),fz=cos(b),t0=.85+r()*.3,o=P.length/3;
    for(let k=0;k<=seg;k++){const t=k/seg,y=H*t*(1-.12*t),s=c*t*t,q=1-t*t;for(const m of k===seg?[0]:[-1,1]){P.push(x+fx*s+lx*m*q,y,z+fz*s+lz*m*q);N.push(fx,.3,fz);const v=t0*(.75+.45*t);K.push(v*(1+.12*t),v,v*(1-.25*t))}}
    for(let k=0;k<seg;k++){const p=o+k*2;I.push(p,p+1,p+2);if(k<seg-1)I.push(p+1,p+3,p+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);return g}
// pedra solta: bola amassada
function pedrona(sem,sx,sy,sz,det=2,cam=LY.rocha){const g=new THREE.IcosahedronGeometry(1,det),p=g.attributes.position,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=.72+.5*rd3(v.x*1.3+sem*7,v.y*1.3,v.z*1.3)+.16*rd3(v.x*3.4,v.y*3.4+sem,v.z*3.4);v.multiplyScalar(k);p.setXYZ(i,v.x*sx,max(-.25*sy,v.y*sy),v.z*sz)}
  const s=solda(g);const n=s.attributes.position.count;s.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3).fill(1),3));s.setAttribute('cam',new THREE.BufferAttribute(new Float32Array(n).fill(cam),1));return s}
// junta os pontos iguais para a luz passar lisa de uma face para a outra
function solda(g){const p=g.attributes.position,m=new Map(),P=[],I=[];for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)*200)+','+Math.round(p.getY(i)*200)+','+Math.round(p.getZ(i)*200);let j=m.get(k);if(j==null){j=P.length/3;m.set(k,j);P.push(p.getX(i),p.getY(i),p.getZ(i))}I.push(j)}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setIndex(I);o.computeVertexNormals();return o}

// ---------- água ----------
const matAgua=mexe(new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}),{chave:'agua',fp:'uniform vec3 ceuC,solC;uniform float gelo;',fc:`{vec3 v=normalize(cameraPosition-vPw);vec2 p=vPw.xz;float t=tempo*(1.-gelo*.93);
vec2 a=vec2(texture2D(ru,p*.11+t*vec2(.03,.012)).r,texture2D(ru,p*.12-t*vec2(.022,.02)+.4).g)-.45,b=vec2(texture2D(ru,p*.33-t*vec2(.05,.03)).g,texture2D(ru,p*.31+t*vec2(.04,-.045)).r)-.45;
vec3 n=normalize(vec3((a*.5+b*1.3).x*.4,1.,(a*.5+b*1.3).y*.4));float f=.03+.9*pow(1.-max(dot(n,v),0.),4.),borda=texture2D(aoT,p*aoE).b;
vec3 fundo=mix(mix(vec3(.12,.36,.30),vec3(.012,.17,.18),smoothstep(.45,.95,borda)),vec3(.42,.66,.8),gelo*.8);
float claro=mix(.45,1.,ceuAberto().g);vec3 r=fundo*(.75+1.3*a.x)*claro;r=mix(r,ceuC*claro,clamp(f,0.,.7));
r+=solC*pow(max(dot(reflect(-v,n),dsol),0.),420.)*2.5;
float es=smoothstep(.58,.42,borda+(b.x)*.22+sin(t*1.4+borda*20.)*.015);r=mix(r,vec3(.86,.95,.95)*claro,es*.55);
if(gelo>.5){float rx=abs(texture2D(ru,p*.05).g-.5);r=mix(r,vec3(.86,.94,1.),smoothstep(.02,.0,rx)*.7+smoothstep(.55,.8,a.x+.5)*.35);}
diffuseColor=vec4(r,mix(.82,.95,max(f,gelo)));}`});

// ---------- céu ----------
const UCEU={topo:{value:COR()},meio:{value:COR()},hor:{value:COR()},somb:{value:COR()},solc:{value:COR()},mont:{value:COR()},nv:{value:.5},ru:UC.ru,tempo:UC.tempo,dsol:UC.dsol};
{const s=new THREE.Mesh(new THREE.SphereGeometry(200,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:UCEU,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 vD;uniform vec3 topo,meio,hor,somb,solc,mont,dsol;uniform float nv,tempo;uniform sampler2D ru;
void main(){vec3 d=normalize(vD);float h=d.y,s=max(dot(d,dsol),0.);vec3 c=mix(hor,meio,smoothstep(-.02,.3,h));c=mix(c,topo,smoothstep(.2,.85,h));
c+=solc*(pow(s,6.)*.14+pow(s,48.)*.3+pow(s,900.)*.7)+vec3(1.)*smoothstep(.9991,.9996,s);
if(h>.015){vec2 u=d.xz/(h+.16)*.085;vec2 t=tempo*vec2(.0011,.0006);float a=textureLod(ru,u+t,0.).r,b=textureLod(ru,u*2.7-t*1.7+.3,0.).g,e=${PESADO?'textureLod(ru,u*7.+t*2.,0.).r':'.5'};float n=a*.62+b*.27+e*.13;
 float k=smoothstep(nv,nv+.2,n);vec2 l=normalize(dsol.xz)*.022;float m=textureLod(ru,u+t+l,0.).r*.62+${PESADO?'textureLod(ru,(u+l)*2.7-t*1.7+.3,0.).g':'b'}*.27+e*.13;
 float luz=clamp(.62+(n-m)*3.4-(n-nv)*.55,0.,1.);vec3 q=mix(somb,vec3(1.,.985,.96),luz)+solc*pow(s,10.)*.25;c=mix(c,q,k*smoothstep(.015,.17,h)*.95);}
// serra no horizonte
float az=atan(d.x,d.z)/6.28318;if(h<.2)for(int i=0;i<2;i++){float f=float(i);float m=(.105-f*.045)*(.35+1.2*textureLod(ru,vec2(az*(3.+f*2.),.21+f*.4),0.).r)+.012*textureLod(ru,vec2(az*17.,.6),0.).g;c=mix(c,mix(hor,mont,.34+f*.24),smoothstep(m+.0025,m-.0025,h));}
gl_FragColor=vec4(c,1.);}`}));s.renderOrder=-1;s.frustumCulled=false;cena.add(s);cena.userData.ceu=s}
// clarão do sol na vista: some atrás de parede
const CLSOL=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(tela(256,256,g=>{const r=g.createRadialGradient(128,128,0,128,128,128);for(const [a,o]of[[0,.9],[.03,.6],[.08,.34],[.18,.18],[.38,.07],[.68,.02],[1,0]])r.addColorStop(a,`rgba(255,244,220,${o})`);g.fillStyle=r;g.fillRect(0,0,256,256)})),blending:THREE.AdditiveBlending,depthTest:false,depthWrite:false,transparent:true,fog:false,toneMapped:false}));CLSOL.scale.setScalar(120);CLSOL.renderOrder=9;cena.add(CLSOL);
// poeira, pólen ou neve no ar
const matAr=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{cor:{value:COR()},v:{value:new THREE.Vector4()},tempo:UC.tempo,px:{value:1}},vertexShader:`uniform vec4 v;uniform float tempo,px;varying float vA;void main(){vec3 p=position*22.;p.x+=tempo*v.x+sin(tempo*.7+position.y*40.)*.5;p.y-=tempo*v.y*(.7+position.x*.6);p.z+=tempo*v.x*.6+cos(tempo*.6+position.x*40.)*.5;p=mod(p-cameraPosition,22.)-11.;vA=v.w*(1.-smoothstep(7.,11.,length(p)));vec4 q=viewMatrix*vec4(p+cameraPosition,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(v.z*px/-q.z,1.,14.);}`,
fragmentShader:'uniform vec3 cor;varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(cor,vA*smoothstep(.5,.15,d));}'});
const AR=(()=>{const r=rng(17),p=new Float32Array(360*3).map(()=>r()),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,matAr);m.frustumCulled=false;cena.add(m);return m})();
const srgb=c=>COR(c).convertLinearToSRGB(),HEMI=cena.children.find(o=>o.isHemisphereLight);
function poeLuz(tema){const l=LUZ[tema];DSOL.set(...l.d).normalize();sol.color.set(l.sol);sol.intensity=l.si;HEMI.color.set(l.hc);HEMI.groundColor.set(l.hg);HEMI.intensity=l.hi;cena.fog.color.set(l.nb);
  UCEU.topo.value.copy(srgb(l.ceu[0]));UCEU.meio.value.copy(srgb(l.ceu[1]));UCEU.hor.value.copy(srgb(l.nb));UCEU.somb.value.copy(srgb(l.ceu[3]));UCEU.solc.value.copy(srgb(l.sol));UCEU.mont.value.copy(srgb({selva:0x4f7f78,deserto:0xb5855c,neve:0x7f98b8}[tema]));UCEU.nv.value=l.nv;
  CAMADAS.forEach((c,i)=>UC.tin.value[i].set(l.tin[c.n]||0xffffff));UC.cob.value.set(...l.cob);UC.cch.value.set(...l.chao);UC.ceuC.value.set(l.ceu[1]);UC.solC.value.set(l.sol);UC.gelo.value=tema==='neve'?1:0;UC.ver.value.set(tema==='selva'?0xffe9a0:0xffffff);
  matAr.uniforms.cor.value.copy(srgb(l.po[0]));matAr.uniforms.v.value.set(tema==='neve'?.5:tema==='deserto'?1.1:.25,tema==='neve'?1.1:.04,tema==='neve'?26:7,tema==='neve'?.85:.4);AR.geometry.setDrawRange(0,Math.round(360*(tema==='neve'?1:.45)))}
const MAOL=[mao.children.find(o=>o.isDirectionalLight),mao.children.find(o=>o.isHemisphereLight)]; // a arma na mão escurece junto com quem está na sombra
let clT=0,clV=0,clA=0;
function ceuUp(dt,t){UC.tempo.value=t;cena.userData.ceu.position.copy(cam.position);matAr.uniforms.px.value=cv.height/cam.getFilmHeight()*cam.getFocalLength()*.012;
  // o clarão confere a cada instante se o sol está à vista e acende ou apaga aos poucos
  if((clT-=dt)<=0){clT=.08;const p=cam.position;ray(p.x,p.y,p.z,DSOL.x,DSOL.y,DSOL.z,40);clA=ray.hit?0:1}clV=lerp(clV,clA,min(1,dt*9));MAOL[0].intensity=.95+1.95*clV;MAOL[1].intensity=1.75+.45*clV;CLSOL.position.copy(DSOL).multiplyScalar(150).add(cam.position);CLSOL.material.opacity=clV*.75;CLSOL.visible=clV>.02}
