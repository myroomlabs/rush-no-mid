import numpy as np,json,base64,io,glob,sys,math
from PIL import Image
E='/tmp/g/arm/ex/';X='/tmp/g/arm/x/'
# d: para onde aponta o cano; L: comprimento no jogo; g: mão (fração a partir de trás, fração a partir de baixo); t: imagens por material
W={
'peixeira':dict(d='+x',L=.36,g=(.22,.5),t={'Knife':X+'m9-knife-pbr/Textures/Knife_albedo.png','Handle':X+'m9-knife-pbr/Textures/Handle_albedo.png'},s=256,gl=[1,1]),
'garrucha':dict(d='+x',L=.27,g=(.2,.45),t={'Pistol':E+'garrucha_Pistol_2_Albedo.png'}),
'trabuco':dict(d='+z',L=.31,g=(.2,.42),t={'Accessories': '/tmp/g/arm/x/de/Export/Textures/Desert Eagle 6_Accessories_BaseColor.png', 'Grip': '/tmp/g/arm/x/de/Export/Textures/Desert Eagle 6_Grip_BaseColor.png', 'Magazine': '/tmp/g/arm/x/de/Export/Textures/Desert Eagle 6_Magazine_BaseColor.png', 'Barrel': '/tmp/g/arm/x/de/Export/Textures/Desert Eagle 6_Barrel_BaseColor.png', 'Slide': '/tmp/g/arm/x/de/Export/Textures/Desert Eagle 6_Slide_BaseColor.png', 'Frame': '/tmp/g/arm/x/de/Export/Textures/Desert Eagle 6_Frame_BaseColor.png', 'Bullets': '/tmp/g/arm/x/de/Export/Textures/Desert Eagle 6_Bullets_BaseColor.png'}),
'matraca':dict(d='+z',L=.48,g=(.13,.35),t={'-':'/tmp/g/arm/scorp.png'}),
'bacamarte':dict(d='-z',L=1.0,g=(.25,.42),c={'Synthetic':(38,40,44),'Wood':(116,72,38)}),
'fuzil':dict(d='+z',L=.92,g=(.285,.33),t={'AK':'/tmp/g/arm/ak.png'}),
'carabina':dict(d='-z',L=.86,g=(.245,.24),t={'-':X+'m4a1-assault-rifle/M4A1/M4A1_Base_Color.png'},l=.9,luneta=1),
'enxame':dict(d='+z',L=1.12,g=(.32,.48),t={'M60TEXTURE':X+'m60-machine-gun/M60TEXT.png'}),
'rojao':dict(d='+x',L=1.15,g=(.56,.22),t={'RPG7':X+'low-poly-rpg7/RPG7.png'},pca=1),
'besta':dict(d='+z',L=.8,g=(.3,.25),t={'body':E+'besta_crossbow_wood_png.png','top':E+'besta_crossbow_details_png.png'},c={'string':(205,196,170),'metal':(70,72,76)},s=256),
'trovao':dict(tom=(.5,.55,.38),d='+x',L=1.2,g=(.27,.3),c={'Material.002':(30,31,34),'Material.004':(38,39,43),'-':(24,25,28),'Material':(26,27,30)},t={'Material.005':E+'trovao_Untitled_1_png.png'})}
out={};only=sys.argv[1:]
for k,w in W.items():
    try:z=np.load(E+k+'.npz')
    except FileNotFoundError:print('falta',k);continue
    P,N,U,M=z['P'].astype(float),z['N'].astype(float),z['U'].astype(float),z['M'];mats=json.loads(str(z['mats']))
    if w.get('pca'):
        q=P[:,:2]-P[:,:2].mean(0);v=np.linalg.svd(q,full_matrices=0)[2][0];v=v*np.sign(v[0]);a=-math.atan2(v[1],v[0]);R=np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]]);P=P@R.T;N=N@R.T
    t={'-z':0,'+z':math.pi,'-x':-math.pi/2,'+x':math.pi/2}[w['d']];R=np.array([[math.cos(t),0,math.sin(t)],[0,1,0],[-math.sin(t),0,math.cos(t)]]);P=P@R.T;N=N@R.T
    lo,hi=P.min(0),P.max(0);s=w['L']/(hi[2]-lo[2]);g=w['g'];o=np.array([(lo[0]+hi[0])/2 if not w.get('cx') else w['cx'],lo[1]+(hi[1]-lo[1])*g[1],hi[2]-(hi[2]-lo[2])*g[0]]);P=(P-o)*s
    # atlas: imagens lado a lado e uma faixa de cores chapadas embaixo
    ti=[m for m in mats if m[0] in w.get('t',{})];n=max(1,len(ti));S=w.get('s',512);A=Image.new('RGB',(S*n,S+16),(60,60,64));sl={}
    for i,m in enumerate(ti):
        im=Image.open(w['t'][m[0]]).convert('RGB').resize((S,S),Image.LANCZOS)
        if w.get('l'):im=im.point(lambda x:min(255,int(x*w['l'])))
        if w.get('tom'):im=Image.merge('RGB',[b.point(lambda x,f=f:int(24+x*f)) for b,f in zip(im.split(),w['tom'])])
        A.paste(im,(i*S,0));sl[m[0]]=i
    cs=[m[0] for m in mats if m[0] not in sl];W_=S*n;H_=S+16;UV=np.zeros_like(U)
    for i,c in enumerate(cs):A.paste(w.get('c',{}).get(c,(60,60,64)),(i*16,S,i*16+16,S+16))
    A.paste((22,23,26),(W_-32,S,W_-16,S+16));A.paste((120,190,215),(W_-16,S,W_,S+16))
    T=U.reshape(-1,3,2);T=T-np.floor(T.min(1,keepdims=True)+1e-4);T=np.clip(T,0,1).reshape(-1,2)
    for j,mi in enumerate(M):
        nm=mats[mi][0];r=slice(j*3,j*3+3)
        if nm in sl:UV[r,0]=(sl[nm]+T[r,0]*(1-2/S)+1/S)*S/W_;UV[r,1]=1-(1-(T[r,1]*(1-2/S)+1/S))*S/H_
        else:UV[r]=[(cs.index(nm)*16+8)/W_,8/H_]
    if w.get('luneta'): # luneta curta por cima do trilho
        yt=P[np.abs(P[:,2]+.02)<.05][:,1].max()+.002;f=[];DZ=-.06
        def tubo(z0,z1,r0,r1,uv,tampa):
            for i in range(12):
                a,b=i/12*2*math.pi,(i+1)/12*2*math.pi;pt=lambda q,r,z:[math.cos(q)*r,yt+math.sin(q)*r,z+DZ];no=lambda q:[math.cos(q),math.sin(q),0]
                f.extend([(pt(a,r0,z0),no(a),uv),(pt(b,r1,z1),no(b),uv),(pt(a,r1,z1),no(a),uv),(pt(a,r0,z0),no(a),uv),(pt(b,r0,z0),no(b),uv),(pt(b,r1,z1),no(b),uv)])
                if tampa:
                    for zz,rr,sg in((z0,r0,1),(z1,r1,-1)):
                        q=[pt(a,rr*.86,zz),pt(b,rr*.86,zz),[0,yt,zz+DZ]]
                        if sg<0:q=q[::-1]
                        f.extend([(x,[0,0,sg],tampa) for x in q])
        esc=[(W_-24)/W_,8/H_];vi=[(W_-8)/W_,8/H_];tubo(.075,-.075,.014,.014,esc,None);tubo(-.07,-.12,.015,.021,esc,vi);tubo(.12,.07,.019,.015,esc,vi)
        for zc in(.03+DZ,-.04+DZ):
            for sx in(-1,1):
                p=[[sx*.008,yt-.035,zc-.01],[sx*.008,yt-.035,zc+.01],[sx*.008,yt,zc+.01],[sx*.008,yt,zc-.01]];q=[p[0],p[2],p[1],p[0],p[3],p[2]]
                if sx<0:q=[p[0],p[1],p[2],p[0],p[2],p[3]]
                f.extend([(x,[sx,0,0],esc) for x in q])
        P=np.vstack([P,[x[0] for x in f]]);N=np.vstack([N,[x[1] for x in f]]);UV=np.vstack([UV,[x[2] for x in f]])
    pi=np.round(P*16384).astype(int);ni=np.round(N*127).astype(int);ui=np.round(UV*65535).astype(int);K=np.hstack([pi,ni,ui]);V,ix=np.unique(K,axis=0,return_inverse=True);ix=ix.reshape(-1)
    b=V[:,:3].astype('<i2').tobytes()+V[:,6:8].astype('<u2').tobytes()+ix.astype('<u2').tobytes()+V[:,3:6].astype('i1').tobytes()
    bf=io.BytesIO();A.save(bf,'WEBP',quality=78,method=6);A.save(f'/tmp/g/arm/ex/_{k}_atlas.png')
    out[k]=dict(nv=len(V),ni=len(ix),b=[round(float(x),3) for x in[*P.min(0),*P.max(0)]],d=base64.b64encode(b).decode(),t=base64.b64encode(bf.getvalue()).decode());print(k,len(V),'v',len(ix)//3,'tris',len(out[k]['d'])//1024,'+',len(out[k]['t'])//1024,'KB',out[k]['b'])
open('/tmp/g/src/1a.js','w').write('// ===================== armas 3D, convertidas para o mesmo formato compacto (créditos na tela Sobre) =====================\nconst ARMAS3D='+json.dumps(out,separators=(',',':'))+';\n')
