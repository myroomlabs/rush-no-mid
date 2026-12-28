// retratos e fotos das armas, tirados com o próprio motor
const FOTO={};let tiraFoto=null;
const foto=(k,s)=>{const i=k==='meu'?'meu'+JSON.stringify(CFG.meu):k+(s||0);return FOTO[i]||(FOTO[i]=tiraFoto(k,s))};
function fotos(){
  const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(28,1,.1,20);s.add(new THREE.HemisphereLight(0xffffff,0x88a070,2.6));const d=new THREE.DirectionalLight(0xffe2ad,3);d.position.set(-2,3,-4);s.add(d);
  rd.setPixelRatio(1);rd.setSize(300,150,false);rd.setClearColor(0,0);
  const tira=(w,h,m)=>{const pr=rd.getPixelRatio();rd.setViewport(0,0,w/pr,h/pr);c.aspect=w/h;c.updateProjectionMatrix();s.add(m);rd.clear();rd.render(s,c);s.remove(m);return tela(w,h,g=>g.drawImage(cv,0,cv.height-h,w,h,0,0,w,h)).toDataURL()};
  tiraFoto=(k,sk)=>{const b=boneco(k,null,sk);b.arma.visible=false;b.top.rotation.y=.12;const y=CAMPEOES[k].h;rd.setClearColor(0,0);const z=clamp(CABECA[visual(k,sk).m][2]/.2,.72,1);c.position.set(-.76*z,y+.13,-2.1*z);c.lookAt(0,y-.02,0);const f=tira(144,144,b.o);b.sk.dispose();rd.setClearColor(0x9fdccb,1);rd.setViewport(0,0,VW,VH);return f};
const limpo=f=>(...a)=>{rd.setClearColor(0,0);const x=f(...a);rd.setClearColor(0x9fdccb,1);rd.setViewport(0,0,VW,VH);return x};
// armas brancas: quadradinho com a arma na diagonal
tiraBranca=limpo((k,sk)=>{const g=BRANCAS[k].g,b=ARMAS3D[g].b,l=b[5]-b[2],m=new THREE.Mesh(GARMA[g],matSk(g,sk).n),o=new THREE.Group(),D=l*1.75;m.position.set(0,-(b[1]+b[4])/2,-(b[2]+b[5])/2);if(k==='frigideira')m.rotation.z=PI/2,m.position.y=0;o.add(m);o.rotation.x=PI/4;c.position.set(D,0,0);c.lookAt(0,0,0);return tira(96,96,o)});
// as outras fotos: arma inteira de lado, um pouco de cima. A frigideira fica de frente e a besta mostra o arco
tiraArma=limpo((k,sk)=>{const b=ARMAS3D[k].b,m=new THREE.Mesh(GARMA[k],matSk(k,sk).n),o=new THREE.Group(),f=k==='frigideira',l=b[5]-b[2],h=f?b[3]-b[0]:k==='besta'?.34:b[4]-b[1],D=max(l*.78,h*2.25)+(f?0:(b[3]-b[0])/2);m.position.set(0,f?0:-(b[1]+b[4])/2,-(b[2]+b[5])/2);o.add(m);if(f)o.rotation.z=PI/2;c.position.set(D,D*(k==='besta'?.5:.1),-D*.12);c.lookAt(0,0,0);return tira(260,92,o)});
}
