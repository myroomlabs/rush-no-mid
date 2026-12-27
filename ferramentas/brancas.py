# junta as armas brancas no mesmo formato compacto das outras. Entrada: os .npz do arma_b.py
import numpy as np,json,base64,io,math
from PIL import Image
E='/tmp/g/br/ex/';T='/tmp/g/oga/x/rpg_characters__nov_2020/RPG Characters - Nov 2020/Textures/'
PAL=np.asarray(Image.open('/tmp/g/br/x/flat/FlatShadedMelee/T_PCL_Palette_c.png').convert('RGB'))
# eixos: para onde vão x, y e z do modelo (o fio fica para baixo e a ponta para -z)
LAM=((0,-1,0),(0,0,-1),(1,0,0));FIO=((-1,0,0),(0,0,-1),(0,-1,0));CHA=((1,0,0),(0,0,-1),(0,1,0));SER=((0,0,-1),(0,1,0),(1,0,0))
# L: comprimento; g: onde a mão segura, a partir de trás
W=dict(espada=dict(e=LAM,L=1.02,g=.09,t=T+'Warrior_Sword_Texture.png'),facao=dict(f='machete',e=FIO,L=.64,g=.14),cajado=dict(e=LAM,L=1.3,g=.4,t=T+'Wizard_Staff_Texture.png'),
foice=dict(e=LAM,L=1.3,g=.34),bastao=dict(e=LAM,L=1.45,g=.4),adagas=dict(f='adaga',e=LAM,L=.44,g=.11,t=T+'Rogue_Dagger_Texture.png'),martelo=dict(e=LAM,L=1.12,g=.28),
serra=dict(e=SER,L=.82,g=.05,y=.5,t=E+'serra_Chainsaw_2_Albedo.png'),katana=dict(e=FIO,L=.95,g=.12),frigideira=dict(e=CHA,L=.5,g=.14))
def bastao():
    P=[];N=[];C=[];S=12
    def tubo(y0,y1,r0,r1,c):
        for i in range(S):
            a,b=i/S*2*math.pi,(i+1)/S*2*math.pi;p=lambda q,r,y:(math.cos(q)*r,y,math.sin(q)*r);n=lambda q:(math.cos(q),0,math.sin(q))
            for q in((a,r0,y0),(b,r1,y1),(b,r0,y0),(a,r0,y0),(a,r1,y1),(b,r1,y1)):P.append(p(*q));N.append(n(q[0]))
            C.extend([c,c])
            for y,r,s in((y0,r0,-1),(y1,r1,1)):
                if r>0:
                    t=[p(a,r,y),p(b,r,y),(0,y,0)];t=t if s<0 else t[::-1]
                    P.extend(t);N.extend([(0,s,0)]*3);C.append(c)
    mad=(122,60,32);our=(222,168,60);cou=(60,38,30)
    tubo(-.72,.72,.02,.02,mad)
    for s in(-1,1):
        tubo(*sorted((s*.73,s*.57)),.028,.028,our);tubo(*sorted((s*.52,s*.5)),.027,.027,our);tubo(*sorted((s*.76,s*.73)),*((.012,.028) if s<0 else (.028,.012)),our)
    tubo(-.3,-.02,.024,.024,cou);tubo(.1,.3,.024,.024,cou)
    return np.array(P,float),np.array(N,float),np.array(C)
def solta(P): # pedaços soltos: um número por triângulo
    k={};n=len(P)//3;pa=list(range(n))
    def f(i):
        while pa[i]!=i:pa[i]=pa[pa[i]];i=pa[i]
        return i
    for i,p in enumerate(map(tuple,np.round(P,3))):
        t=i//3
        if p in k:pa[f(t)]=f(k[p])
        else:k[p]=t
    return np.array([f(i) for i in range(n)])
out={}
for k,w in W.items():
    U=None
    if k=='bastao':P,N,C=bastao()
    else:
        z=np.load(E+w.get('f',k)+'.npz');P,N,U,M=z['P'].astype(float),z['N'].astype(float),z['U'].astype(float),z['M'];ms=json.loads(str(z['mats']))
        if k=='martelo': # vem sem cor: alinha a cabeça e pinta por partes
            # endireita o cabo (vem inclinado) e vira a cabeça para o plano do golpe
            def vira(u,v):
                u=u/np.linalg.norm(u);v=v/np.linalg.norm(v);c=np.cross(u,v);K=np.array([[0,-c[2],c[1]],[c[2],0,-c[0]],[-c[1],c[0],0]]);return np.eye(3)+K+K@K/(1+u@v)
            s=solta(P);cc=max(set(s),key=lambda i:np.ptp(P[np.repeat(s==i,3)][:,1]));q=P[np.repeat(s==cc,3)];ba=q[q[:,1]<q[:,1].min()+2].mean(0);al=q[q[:,1]>q[:,1].max()-2].mean(0)
            R=vira(al-ba,np.array([0,1.,0]));P=(P-ba)@R.T;N=N@R.T;h=P[P[:,1]>P[:,1].max()-3.5][:,[0,2]];v=np.linalg.svd(h-h.mean(0),full_matrices=0)[2][0];a=math.atan2(v[1],v[0]);R=np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]]);P=P@R.T;N=N@R.T
            s=solta(P);ids=list(dict.fromkeys(s));C=np.zeros((len(M),3),int);print('partes',len(ids))
            for i in ids:
                r=np.repeat(s==i,3);lo,hi=P[r].min(0),P[r].max(0);cab=hi[1]-lo[1]<8;C[s==i]=(232,150,36) if cab and r.sum()<1500 else (112,122,134) if cab else (52,58,66)
                print(i,r.sum()//3,lo.round(1),hi.round(1),C[s==i][0])
        elif not w.get('t'):
            C=np.zeros((len(M),3),int);u=(U.reshape(-1,3,2).mean(1))%1
            for i,m in enumerate(ms):
                r=M==i
                C[r]=PAL[np.clip(((1-u[r,1])*PAL.shape[0]).astype(int),0,PAL.shape[0]-1),np.clip((u[r,0]*PAL.shape[1]).astype(int),0,PAL.shape[1]-1)] if m[0].startswith('M_PCL') else (np.array(m[1])**(1/2.2)*255).astype(int)
            if k=='facao':C[(C[:,0]>90)&(C[:,1]<20)]=(74,50,34) # cabo de couro no lugar do vermelho
    R=np.array(w['e'],float);P=P@R;N=N@R # linhas: destino de cada eixo
    lo,hi=P.min(0),P.max(0);s=w['L']/(hi[2]-lo[2]);zg=hi[2]-(hi[2]-lo[2])*w['g'];r=np.abs(P[:,2]-zg);d=P[r<=max(np.sort(r)[24],(hi[2]-lo[2])*.02)]
    o=np.array([(d[:,0].min()+d[:,0].max())/2,(d[:,1].min()+d[:,1].max())/2,zg]);P=(P-o)*s
    if w.get('t'):
        A=Image.open(w['t']).convert('RGB').resize((256,256),Image.LANCZOS)
        if k=='serra':A=A.point(lambda x:min(255,int(x*1.05)))
        Tt=U.reshape(-1,3,2);UV=np.clip(Tt-np.floor(Tt.min(1,keepdims=True)+1e-4),0,1).reshape(-1,2)
    else:
        cs=sorted(set(map(tuple,C.tolist())));A=Image.new('RGB',(16*len(cs),16));ix={c:i for i,c in enumerate(cs)}
        for c,i in ix.items():A.paste(c,(i*16,0,i*16+16,16))
        UV=np.repeat([[(ix[tuple(c)]+.5)/len(cs),.5] for c in C.tolist()],3,0)
    K=np.hstack([np.round(P*16384).astype(int),np.round(N*127).astype(int),np.round(UV*65535).astype(int)]);V,ix=np.unique(K,axis=0,return_inverse=True);ix=ix.reshape(-1)
    b=V[:,:3].astype('<i2').tobytes()+V[:,6:8].astype('<u2').tobytes()+ix.astype('<u2').tobytes()+V[:,3:6].astype('i1').tobytes();bf=io.BytesIO();A.save(bf,'WEBP',quality=82,method=6,lossless=not w.get('t'))
    out[k]=dict(nv=len(V),ni=len(ix),b=[round(float(x),3) for x in[*P.min(0),*P.max(0)]],d=base64.b64encode(b).decode(),t=base64.b64encode(bf.getvalue()).decode());print(k,len(V),'v',len(ix)//3,'tris',(len(out[k]['d'])+len(out[k]['t']))//1024,'KB',out[k]['b'],np.abs(P).max())
open('/tmp/g/src/1e.js','w').write('// ===================== armas brancas 3D (créditos na tela Sobre), geradas por conversor/brancas.py =====================\nObject.assign(ARMAS3D,'+json.dumps(out,separators=(',',':'))+');\n')
