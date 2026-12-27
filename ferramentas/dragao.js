// converte o dragão do Quaternius (CC0) para o formato compacto do jogo: ossos soltos, cor por vértice
const fs=require('fs');const L=require('./lib.js');
const dir=process.argv[2]||'/tmp/mon/x/Animated Monster Pack by @Quaternius/FBX/';
(async()=>{const {b,p}=await L.abre();
await p.route('http://c/4/**',r=>r.fulfill({contentType:'application/octet-stream',body:fs.readFileSync(dir+'Dragon.fbx')}));
const r=await p.evaluate(async()=>{
  const ALT=3.3,COR={Main:'b8322c',Wings:'5a2148',Belly:'f0b45a',Claws:'f4e6c2',Eyes:'ffd83a'};
  const o=await fbx('/4/Dragon.fbx');o.updateMatrixWorld(true);let D=null,E=null;o.traverse(m=>{if(m.isMesh)m.name==='Dragon'?D=m:E=m});
  const sk=D.skeleton,bind=sk.boneInverses.map(m=>m.clone().invert()),vs=[],cab=sk.bones.findIndex(q=>/^Head$/i.test(q.name));if(cab<0)throw Error(sk.bones.map(q=>q.name).join());
  for(const m of[D,E]){const g=m.geometry,P=g.attributes.position,N=g.attributes.normal,M=[].concat(m.material),mt=m.bindMatrix.clone(),nm=new T.Matrix3().getNormalMatrix(mt),fl=mt.determinant()<0;
    for(const gr of g.groups)for(let j=gr.start;j<gr.start+gr.count;j+=3)for(const i of fl?[j,j+2,j+1]:[j,j+1,j+2]){const w=[];if(m===E)w.push([cab,1]);else for(let e=0;e<4;e++){const x=g.attributes.skinWeight.getComponent(i,e);if(x>.01)w.push([g.attributes.skinIndex.getComponent(i,e),x])}
      vs.push({v:new T.Vector3().fromBufferAttribute(P,i).applyMatrix4(mt),n:new T.Vector3().fromBufferAttribute(N,i).applyMatrix3(nm).normalize(),c:COR[M[gr.materialIndex].name],w})}}
  let y0=1e9,y1=-1e9,X=0,Z=0;const bx=new T.Box3();for(const q of vs)bx.expandByPoint(q.v);
  const s=ALT/(bx.max.y-bx.min.y),hip=new T.Vector3().setFromMatrixPosition(bind[cab]);
  const G=new T.Matrix4().makeRotationY(Math.PI).multiply(new T.Matrix4().makeScale(s,s,s)).multiply(new T.Matrix4().makeTranslation(-(bx.min.x+bx.max.x)/2,-bx.min.y,0)),Gi=G.clone().invert();
  const piv=bind.map(m=>new T.Vector3().setFromMatrixPosition(G.clone().multiply(m)));
  const mx=new T.AnimationMixer(o),CL={voa:['Dragon_Flying',16,1],bate:['Dragon_Attack',12],sopra:['Dragon_Attack2',16],morre:['Dragon_Death',14]},clips={};let erro=0;
  for(const k in CL){const [n,nf,lp]=CL[k],a=o.animations.find(a=>a.name.endsWith('|'+n)),fr=[];for(let f=0;f<nf;f++){mx.stopAllAction();const c=mx.clipAction(a);c.reset();c.setLoop(T.LoopOnce);c.clampWhenFinished=true;c.play();mx.setTime(Math.min(a.duration*f/(lp?nf:nf-1),a.duration-1e-4));o.updateMatrixWorld(true);
    fr.push(sk.bones.map((q,i)=>{const A=G.clone().multiply(q.matrixWorld).multiply(sk.boneInverses[i]).multiply(Gi),r=new T.Quaternion(),e=new T.Vector3();A.decompose(new T.Vector3(),r,e);erro=Math.max(erro,Math.abs(e.x-1),Math.abs(e.y-1),Math.abs(e.z-1));return[...piv[i].clone().applyMatrix4(A).toArray(),...r.toArray()]}))}clips[k]={d:a.duration,f:fr}}
  const mapa=new Map(),V=[],IX=[];for(const q of vs){const v=q.v.clone().applyMatrix4(G),n=q.n.clone().transformDirection(G),w=q.w.sort((a,b)=>b[1]-a[1]),S=w.reduce((a,b)=>a+b[1],0),wi=w.map(x=>Math.round(x[1]/S*255));wi[0]+=255-wi.reduce((a,b)=>a+b,0);const c=parseInt(q.c,16);
    const l=[...v.toArray().map(x=>Math.round(x*4096)),...n.toArray().map(x=>Math.round(x*127)),c>>16,c>>8&255,c&255,...[0,1,2,3].map(i=>w[i]?w[i][0]:0),...[0,1,2,3].map(i=>wi[i]||0)],h=l.join();let i=mapa.get(h);if(i==null){i=V.length;mapa.set(h,i);V.push(l)}IX.push(i)}
  return{V,IX,clips,erro,piv:piv.map(v=>v.toArray()),cab,nomes:sk.bones.map(q=>q.name),box:[bx.min.applyMatrix4(G).toArray(),bx.max.applyMatrix4(G).toArray()]}});
const bufs=[],i16=a=>bufs.push(Buffer.from(Int16Array.from(a).buffer)),u8=a=>bufs.push(Buffer.from(Uint8Array.from(a).buffer));
i16(r.V.flatMap(v=>v.slice(0,3)));bufs.push(Buffer.from(Uint16Array.from(r.IX).buffer));const c={};for(const k in r.clips){const q=r.clips[k];c[k]=[+q.d.toFixed(2),q.f.length];i16(q.f.flat().flatMap(x=>x.map((y,i)=>Math.max(-32767,Math.min(32767,Math.round(y*(i<3?4096:32767)))))))}
bufs.push(Buffer.from(Int8Array.from(r.V.flatMap(v=>v.slice(3,6))).buffer));u8(r.V.flatMap(v=>v.slice(6,9)));u8(r.V.flatMap(v=>v.slice(9,13)));u8(r.V.flatMap(v=>v.slice(13,17)));
const out={nv:r.V.length,ni:r.IX.length,cab:r.cab,p:r.piv.map(v=>v.map(x=>+x.toFixed(4))),c,d:Buffer.concat(bufs).toString('base64')};
fs.writeFileSync('/tmp/g/src/1d.js','// ===================== dragão da ilha (Quaternius, CC0), convertido por ferramentas/dragao.js =====================\nconst DRAGAO='+JSON.stringify(out)+';\n');
console.log('verts',out.nv,'tris',out.ni/3,'erro escala',r.erro.toFixed(4),'cabeça',r.piv[r.cab].map(x=>x.toFixed(2)),'caixa',JSON.stringify(r.box),'bytes',out.d.length,r.nomes.join(' '));await b.close()})().catch(e=>{console.log('FALHA',e.message);process.exit(1)});
