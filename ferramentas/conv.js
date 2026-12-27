const {abre,R1,R2}=require('./lib.js');const fs=require('fs');const {execFileSync}=require('child_process');
const L=[['brutus','/1/','Warrior',1.98],['lyra','/1/','Ranger',1.88],['orin','/1/','Wizard',1.98],['nihil','/1/','Cleric',1.98],['kenzo','/1/','Monk',1.94],['vesper','/1/','Rogue',1.88],['mike','/2/','Mike',2.1],['george','/2/','George',2.5]];
(async()=>{const {b,p}=await abre();const out={};
for(const [k,d,n,alt] of L){const r=await p.evaluate(async([d,n,alt])=>{
 const o=await fbx(d+'FBX/'+n+'.fbx');o.updateMatrixWorld(true);const I=()=>new T.Matrix4();
 const bones=[],by={};o.traverse(m=>{if(m.isBone&&!by[m.name]){by[m.name]=m;bones.push(m)}});
 const bind={};o.traverse(m=>{if(m.isSkinnedMesh)m.skeleton.bones.forEach((q,i)=>{bind[q.name]=bind[q.name]||m.skeleton.boneInverses[i].clone().invert()})});
 for(const q of bones)if(!bind[q.name]){let a=q.parent;while(a&&!bind[a.name])a=a.parent;bind[q.name]=a?bind[a.name].clone().multiply(a.matrixWorld.clone().invert()).multiply(q.matrixWorld):q.matrixWorld.clone()}
 const cai=/_end|PoleTarget|Fist\d|Thumb|Weapon|Palm|Ring|Index|Pinky|FootBack/;const fica=bones.filter(q=>!cai.test(q.name));const id={};fica.forEach((q,i)=>id[q.name]=i);
 const anc=q=>{while(q&&!(q.name in id))q=q.parent;return q};
 // vértices na pose de ligação
 const vs=[];o.traverse(m=>{if(!m.isMesh||!m.geometry.attributes.position||!m.geometry.attributes.position.count||/Sword|_Bow|_Staff|_Dagger/.test(m.name))return;let g=m.geometry;const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,ix=g.index;const c=ix?ix.count:P.count;
  let mt,bo=null;if(m.isSkinnedMesh)mt=m.bindMatrix.clone();else{let a=m.parent;while(a&&!a.isBone)a=a.parent;bo=a||by.Head;mt=bind[bo.name].clone().multiply(bo.matrixWorld.clone().invert()).multiply(m.matrixWorld)}
  const nm=new T.Matrix3().getNormalMatrix(mt),flip=mt.determinant()<0;const q=[];
  for(let j=0;j<c;j++){const i=ix?ix.getX(j):j,v=new T.Vector3().fromBufferAttribute(P,i).applyMatrix4(mt),nn=new T.Vector3().fromBufferAttribute(N,i).applyMatrix3(nm).normalize();let w;if(bo)w=[[bo.name,1]];else{w=[];for(let e=0;e<4;e++){const ww=m.geometry.attributes.skinWeight.getComponent(i,e);if(ww>.01)w.push([m.skeleton.bones[m.geometry.attributes.skinIndex.getComponent(i,e)].name,ww])}}q.push({v,n:nn,u:[U.getX(i),U.getY(i)],w})}
  for(let j=0;j<c;j+=3)flip?vs.push(q[j],q[j+2],q[j+1]):vs.push(q[j],q[j+1],q[j+2])});
 let y0=1e9,y1=-1e9;const semAnt=n==='George'?.86:1;for(const q of vs){y0=Math.min(y0,q.v.y);y1=Math.max(y1,q.v.y)}const s=alt/(y1-y0);
 const G=I().makeRotationY(Math.PI).multiply(I().makeScale(s,s,s)).multiply(I().makeTranslation(0,-y0,0)),Gi=G.clone().invert();
 const rest=fica.map(q=>{const m=G.clone().multiply(bind[q.name]),p=new T.Vector3(),r=new T.Quaternion(),e=new T.Vector3();m.decompose(p,r,e);return I().compose(p,r,new T.Vector3(1,1,1))}),bindI={};for(const q of bones)bindI[q.name]=bind[q.name].clone().invert();
 const K=q=>G.clone().multiply(q.matrixWorld).multiply(bindI[q.name]).multiply(Gi);
 const mx=new T.AnimationMixer(o);const acha=res=>{for(const r of res){const a=o.animations.find(a=>r===a.name.replace(/.*\|/,''));if(a)return a}throw n+res};
 const CL={idle:[['Idle_Weapon','Idle'],10],run:[['Run_Weapon','Run'],14],morre:[['Death'],14],soco:[['Punch','Attack'],9]};
 const pose=(a,t)=>{mx.stopAllAction();const c=mx.clipAction(a);c.reset();c.setLoop(T.LoopOnce);c.clampWhenFinished=true;c.play();mx.setTime(Math.min(t,a.duration-1e-4));o.updateMatrixWorld(true)};
 pose(acha(CL.idle[0]),0);const cola={};for(const q of bones){const a=anc(q);if(a&&a!==q)cola[q.name]=K(a).invert().multiply(K(q))}
 const pai=fica.map(q=>{const a=anc(q.parent);return a?id[a.name]:-1});
 let erro=0;const clips={};
 for(const c in CL){const a=acha(CL[c][0]),nf=CL[c][1],lp=c==='idle'||c==='run',fr=[];for(let f=0;f<nf;f++){pose(a,a.duration*f/(lp?nf:nf-1));const A=fica.map((q,i)=>K(q).multiply(rest[i]));fr.push(A.map((m,i)=>{const l=pai[i]<0?m:A[pai[i]].clone().invert().multiply(m),p=new T.Vector3(),r=new T.Quaternion(),e=new T.Vector3();l.decompose(p,r,e);erro=Math.max(erro,Math.abs(e.x-1),Math.abs(e.y-1),Math.abs(e.z-1));return[...p.toArray(),...r.toArray()]}))}clips[c]={d:a.duration,f:fr}}
 // junta vértices iguais
 const mapa=new Map(),V=[],X=[];for(const q of vs){const v=q.v.clone().applyMatrix4(G),nn=q.n.clone().transformDirection(G);const w={};let vv=new T.Vector3(),nv=new T.Vector3(),tot=0;for(const [b,x]of q.w){const a=anc(by[b]);if(!a)continue;const c=cola[b];const t=v.clone(),u=nn.clone();if(c){t.applyMatrix4(c);u.transformDirection(c)}vv.addScaledVector(t,x);nv.addScaledVector(u,x);tot+=x;w[id[a.name]]=(w[id[a.name]]||0)+x}
  if(!tot){vv=v;nv=nn;w[0]=1;tot=1}vv.multiplyScalar(1/tot);nv.normalize();const l=Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,4),S=l.reduce((a,b)=>a+b[1],0);const wi=l.map(x=>Math.round(x[1]/S*255));wi[0]+=255-wi.reduce((a,b)=>a+b,0);
  const r=[...vv.toArray().map(x=>Math.round(x*8192)),...nv.toArray().map(x=>Math.round(x*127)),Math.round((((q.u[0]%1)+1)%1)*65535),Math.round((((q.u[1]%1)+1)%1)*65535),...[0,1,2,3].map(i=>l[i]?+l[i][0]:0),...[0,1,2,3].map(i=>wi[i]||0)],ch=r.join();let i=mapa.get(ch);if(i==null){i=V.length;mapa.set(ch,i);V.push(r)}X.push(i)}
 // centro da cabeça na pose parada
 const hi=id.Head,hb=new T.Box3();for(const r of V)if(r[8]===hi&&r[12]>200)hb.expandByPoint(new T.Vector3(r[0],r[1],r[2]).multiplyScalar(1/8192));
 return{nomes:fica.map(q=>q.name),pai,rest:rest.map(m=>{const p=new T.Vector3(),r=new T.Quaternion();m.decompose(p,r,new T.Vector3());return[...p.toArray(),...r.toArray()]}),clips,V,X,erro,hb:[hb.min.toArray(),hb.max.toArray()]}
},[d,n,alt]);
console.log(k,'verts',r.V.length,'tris',r.X.length/3,'ossos',r.nomes.join(' '),'erro',r.erro.toFixed(4),'cabeça',r.hb.map(v=>v.map(x=>x.toFixed(2))));
 // empacota
 const nb=r.nomes.length,bufs=[];const i16=a=>bufs.push(Buffer.from(Int16Array.from(a).buffer)),u16=a=>bufs.push(Buffer.from(Uint16Array.from(a).buffer)),i8=a=>bufs.push(Buffer.from(Int8Array.from(a).buffer)),u8=a=>bufs.push(Buffer.from(Uint8Array.from(a).buffer));
 i16(r.V.flatMap(v=>v.slice(0,3)));u16(r.V.flatMap(v=>v.slice(6,8)));u16(r.X);
 const cl={};for(const c in r.clips){const {d,f}=r.clips[c];cl[c]=[+d.toFixed(2),f.length];i16(f.flatMap(fr=>fr.flatMap(b=>[...b.slice(0,3).map(x=>Math.round(x*8192)),...b.slice(3).map(x=>Math.round(x*32767))])))}
 i8(r.V.flatMap(v=>v.slice(3,6)));u8(r.V.flatMap(v=>v.slice(8,12)));u8(r.V.flatMap(v=>v.slice(12,16)));
 const tx=(d==='/1/'?R1:R2)+'Textures/'+n+'_Texture.png',w='/tmp/g/conv/'+k+'.webp';execFileSync('python3',['-I','-c','import sys\nfrom PIL import Image\nImage.open(sys.argv[1]).convert("RGB").resize((512,512),Image.LANCZOS).save(sys.argv[2],quality=80,method=6)',tx,w]);
 const f=x=>x.map(q=>q.map(y=>+y.toFixed(4)));out[k]={nv:r.V.length,ni:r.X.length,o:r.nomes,p:r.pai,r:f(r.rest),c:cl,h:f(r.hb),d:Buffer.concat(bufs).toString('base64'),t:fs.readFileSync(w).toString('base64')};
 console.log('  bytes malha',out[k].d.length,'textura',out[k].t.length)}
fs.writeFileSync('/tmp/g/src/1m.js','// ===================== modelos 3D (Quaternius, CC0), convertidos para um formato compacto =====================\nconst DADOS='+JSON.stringify(out)+';\n');await b.close()})()
