// retratos e fotos das armas, tirados com o próprio motor
const FOTO={};let tiraFoto=null;
const foto=(k,s)=>{const i=k==='meu'?'meu'+JSON.stringify(CFG.meu):k+(s||0);return FOTO[i]||(FOTO[i]=tiraFoto(k,s))};
function fotos(){
  const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(28,1,.1,20);s.add(new THREE.HemisphereLight(0xffffff,0x88a070,2.6));const d=new THREE.DirectionalLight(0xffe2ad,3);d.position.set(-2,3,-4);s.add(d);
  rd.setPixelRatio(1);rd.setSize(300,150,false);rd.setClearColor(0,0);
  const tira=(w,h,m)=>{const pr=rd.getPixelRatio();rd.setViewport(0,0,w/pr,h/pr);c.aspect=w/h;c.updateProjectionMatrix();s.add(m);rd.clear();rd.render(s,c);s.remove(m);return tela(w,h,g=>g.drawImage(cv,0,cv.height-h,w,h,0,0,w,h)).toDataURL()};
  tiraFoto=(k,sk)=>{const b=boneco(k,null,sk);b.arma.visible=false;b.top.rotation.y=.12;const y=CAMPEOES[k].h;rd.setClearColor(0,0);const z=clamp(CABECA[visual(k,sk).m][2]/.2,.72,1);c.position.set(-.76*z,y+.13,-2.1*z);c.lookAt(0,y-.02,0);const f=tira(144,144,b.o);b.sk.dispose();rd.setClearColor(0x9fdccb,1);rd.setViewport(0,0,VW,VH);return f};
// armas brancas: quadradinho com a arma na diagonal
for(const k in BRANCAS){const g=BRANCAS[k].g,b=ARMAS3D[g].b,l=b[5]-b[2],m=new THREE.Mesh(GARMA[g],MARMA[g].n),o=new THREE.Group(),D=l*1.75;m.position.set(0,-(b[1]+b[4])/2,-(b[2]+b[5])/2);if(k==='frigideira')m.rotation.z=PI/2,m.position.y=0;o.add(m);o.rotation.x=PI/4;c.position.set(D,0,0);c.lookAt(0,0,0);FOTO['b_'+k]=tira(96,96,o)}
for(const k in GARMA){const b=ARMAS3D[k].b,l=b[5]-b[2],m=new THREE.Mesh(GARMA[k],MARMA[k].n),y=(b[1]+b[4])/2,z=(b[2]+b[5])/2,D=max(l*.6,(b[4]-b[1])*2.5);c.position.set(D*.97,y+D*.12,z-D*.3);c.lookAt(0,y,z);FOTO[k]=tira(260,92,m)}
}
