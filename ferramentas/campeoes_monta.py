# uso: python3 campeoes_monta.py [campeões]  -> src/1m.js. Antes, para cada humanoide: campeoes_extrai.py <modelo> e campeoes_assa.py <campeão>
import numpy as np,json,base64,io,sys,os as so
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
D='/tmp/g/dl/';OLD=json.load(open(D+'dados_antigos.json'));T=1024;E=1.5 # E: aumento do atlas em relação às medidas da tabela
B=D+'sinbad-the-ogre/sinbad_blender.zip_x/';DW=D+'dwarf-fixed/';EL='/tmp/g/novos/delf_tex/'
# atlas: material -> (imagem, x,y,l,a) em pixels de T; pele: materiais que a skin não recolore; al: altura no jogo
C={
'brutus':dict(z='orc',al=2.0,at={'*':(D+'orc-3d/orc.zip_x/Orc/orc.png',0,0,1024,512)},tam=(1024,512),pele=['skin'],ganho=1.15),
'lyra':dict(inc={'Head':1.24,'Fist':1.12},z='delf',al=1.86,at={'DarkElfSkin':(EL+'col_body.JPG',0,0,1024,448),'DarkElfCloth':(EL+'DarkElfCloth.jpg',0,448,576,576),'DarkElfHair':(EL+'DarkElfHair.png',576,448,448,320),'DarkElfHorns':(EL+'DarkElfHorns.jpg',576,768,448,256)},pele=['DarkElfSkin','DarkElfHair'],alfa=1,ganho=1.05),
'orin':dict(z='dwarf',al=1.82,at={'body_material':(DW+'b_diff.png',0,0,512,512),'armor_material':(DW+'a_ouro.png',512,0,512,512),'cloth_mat':(DW+'c_diff.png',0,512,512,512),'leather_mat':(DW+'leather_diffuse.png',512,512,512,512)},pele=['body_material'],ganho=1.1),
'nihil':dict(inc={'Head':1.1,'Fist':1.1},z='priest',al=2.02,at={'body':(D+'t2/robe_text.png',0,0,512,512),'helmet':(D+'t2/helmet-text.png',512,0,512,512),'body.002':(D+'t2/body_text.png',0,512,512,512),'gloves':'body.002','glass':'body.002','tunic':(D+'t2/mantle_text.png',512,512,384,384),'stripes':(D+'t2/stripes.png',896,512,128,384),'metal':(D+'t2/ouro.png',512,896,512,128)},pele=[],ganho=1.35),
'kenzo':dict(z='sinbad',al=1.93,at={'Sinbad/Body':(B+'sinbad_body.tga',0,0,512,512),'Sinbad/Teeth':'Sinbad/Body','Sinbad/Eyes':'Sinbad/Body','Sinbad/Clothes':(B+'sinbad_clothes.tga',512,0,512,512),'Sinbad/Spikes':'Sinbad/Clothes','Sinbad/Gold':'Sinbad/Clothes'},tam=(1024,512),pele=['Sinbad/Body','Sinbad/Teeth','Sinbad/Eyes'],ganho=1.0),
'vesper':dict(ds=1,inc={'Head':1.26,'Fist':1.12},z='sintel',al=1.82,at={'*':(D+'sintel.png',0,0,1024,1024)},pele=[],ganho=1.12)}
# Mecha Supremo, feito do zero: mecha/exporta.py /tmp/g/dl/supremo grava a malha e as texturas, e as animações vêm do esqueleto da Vesper
# pbr: além da cor, leva relevo (nm), oclusão/rugosidade/metal (rm) e a máscara (pl), em que 255 é luz acesa
MS=D+'supremo/';C['supremo']=dict(z=MS+'supremo',al=2.1,at={'*':(MS+'cor.png',0,0,1536,1536)},tam=(1536,1536),pele=[],pbr=MS,ganho=1.0)
OLD.setdefault('supremo',OLD['vesper'])
for k_,c_ in C.items():
    if k_!='supremo':c_['pbr']='assado/'+k_+'/';c_['E']=E
G=np.array([[-1,0,0],[0,0,1],[0,1,0.]])
def qm(q):
    x,y,z,w=np.moveaxis(q/np.linalg.norm(q,axis=-1,keepdims=True),-1,0)
    return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
def mq(m):
    K=np.array([[m[0,0]-m[1,1]-m[2,2],0,0,0],[m[0,1]+m[1,0],m[1,1]-m[0,0]-m[2,2],0,0],[m[0,2]+m[2,0],m[1,2]+m[2,1],m[2,2]-m[0,0]-m[1,1],0],[m[2,1]-m[1,2],m[0,2]-m[2,0],m[1,0]-m[0,1],m[0,0]+m[1,1]+m[2,2]]])/3
    w,v=np.linalg.eigh(K);return v[:,-1]
def menor(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);c=a@b;v=np.cross(a,b);V=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+V+V@V/(1+c)
def antigo(k):
    d=OLD[k];b=base64.b64decode(d['d']);nb=len(d['p']);nv,ni=d['nv'],d['ni'];o=0
    def le(t,n):
        nonlocal o;a=np.frombuffer(b,t,n,o);o+=n*a.itemsize;return a
    P=le('<i2',nv*3).reshape(-1,3)/8192;le('<u2',nv*2);le('<u2',ni);cl={}
    for c,(du,n) in d['c'].items():
        a=le('<i2',n*nb*7).reshape(n,nb,7).astype(float);a[...,:3]/=8192;a[...,3:]/=32767;Rg=np.zeros((n,nb,3,3));Tg=np.zeros((n,nb,3));Rl=qm(a[...,3:])
        for i in ordem(d['p']):
            p=d['p'][i]
            if p<0:Rg[:,i]=Rl[:,i];Tg[:,i]=a[:,i,:3]
            else:Rg[:,i]=Rg[:,p]@Rl[:,i];Tg[:,i]=Tg[:,p]+np.einsum('nij,nj->ni',Rg[:,p],a[:,i,:3])
        cl[c]=(du,Rg,Tg)
    N=le('i1',nv*3);si=le('u1',nv*4).reshape(-1,4);sw=le('u1',nv*4).reshape(-1,4)/255
    r=np.array(d['r']);return d,P,si,sw,r[:,:3],qm(r[:,3:]),cl
def ordem(p):
    s=[];f=set()
    while len(s)<len(p):
        for i,q in enumerate(p):
            if i not in f and (q<0 or q in f):s.append(i);f.add(i)
    return s
def uv_atlas(c,U,M,mats):
    # leva as coordenadas de cada material para o retângulo dele no atlas
    tw,th=c.get('tam',(T,T));uo=np.zeros_like(U);U3=U.reshape(-1,3,2).copy();U3-=np.floor(U3.mean(1,keepdims=True));U=U3.reshape(-1,2)
    for mi,m in enumerate(mats):
        r=c['at'].get(m) or c['at']['*']
        if isinstance(r,str):r=c['at'][r]
        f,x,y,w,h=r;e=1.5;q=M==mi;u=np.clip(U[q],0,1);uo[q,0]=(x+np.clip(u[:,0]*w,e,w-e))/tw;uo[q,1]=1-(y+np.clip((1-u[:,1])*h,e,h-e))/th
    return uo
def faz(k):
    c=C[k];z=np.load(c['z']+'.npz');P=z['P']@G.T;N=z['N']@G.T;U=np.load('sintel_uv.npz')['U'] if k=='vesper' else z['U'].copy();W=z['W'];M=z['M'];os=list(z['os']);J={a:G@np.array(b) for a,b in json.loads(str(z['J'])).items()};mats=json.loads(str(z['mats']))
    for b,e in c.get('inc',{}).items():
        for n in [x for x in os if x.startswith(b)]:P=P+W[:,os.index(n)][:,None]*(e-1)*(P-J[n])
    s=c['al']/np.ptp(P[:,1]);y0=P[:,1].min();cx=(J['UpperLegL'][0]+J['UpperLegR'][0])/2;cz=(J['FootL'][2]+J['FootR'][2])/2;off=np.array([cx,y0,cz]);P=(P-off)*s;J={a:(b-off)*s for a,b in J.items()}
    if k=='nihil':
        # a túnica cobre as pernas: tira os pés escondidos e deixa o pano seguir mais o quadril
        q=lambda n:os.index(n);pe=[q(a+l) for a in('UpperLeg','LowerLeg','Foot') for l in 'LR'];W=W.copy();mt=np.array(mats)[M]
        for t,f in (('tunic',1),('metal',1),('stripes',1),('body',.5)):
            z_=mt==t;w=W[z_][:,pe]*f;W[np.ix_(z_,pe)]-=w;W[z_,q('Hips')]+=w.sum(1)
        t=~((np.isin(mt,['body.002','gloves','glass']))&(P[:,1]<.95));t=t.reshape(-1,3).all(1).repeat(3);P,N,U,W,M=P[t],N[t],U[t],W[t],M[t]
    if k=='brutus':
        # o ombro encolhe um pouco debaixo da ombreira, para a pele não furar o metal com o braço abaixado
        pe=np.array(mats)[M]=='skin'
        for l in 'LR':
            j=J['UpperArm'+l];v=P-j;d=np.linalg.norm(v,axis=1);w=np.clip((.42-d)/.2,0,1)*np.clip((v[:,1]+.08)/.12,0,1)*np.clip(np.sign(j[0])*(P[:,0]-j[0]*.6)/.1,0,1)*pe;P=P-v*(w*.34)[:,None]
    if k=='lyra':
        for l in 'LR':
            f=J['Foot'+l];i=os.index('Foot'+l);a=os.index('LowerLeg'+l);w=np.clip((f[1]+.07-P[:,1])/.05,0,1)*W[:,a];W[:,i]+=w;W[:,a]-=w
    # sentido das faces igual ao das normais
    t=P.reshape(-1,3,3);gn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);ru=(gn*N.reshape(-1,3,3).sum(1)).sum(1)<0;ix=np.arange(len(P)).reshape(-1,3);ix[ru]=ix[ru][:,::-1];ix=ix.ravel();P,N,U,W,M=P[ix],N[ix],U[ix],W[ix],M[ix];print(k,'faces viradas',ru.sum())
    # esqueleto: mesma lista de ossos do antigo, com os pés presos à canela
    d,oP,osi,osw,oT,oR,cl=antigo(k);O=d['o'];pa=list(d['p']);id={n:i for i,n in enumerate(O)}
    for l in 'LR':pa[id['Foot'+l]]=id['LowerLeg'+l]
    T0=np.zeros((21,3));R0=np.zeros((21,3,3));filho={'Shoulder':'UpperArm','UpperArm':'LowerArm','LowerArm':'Fist','UpperLeg':'LowerLeg','LowerLeg':'Foot'}
    for n,i in id.items():
        T0[i]=0 if n=='Root' else J[n];A=np.eye(3);b,l=n[:-1],n[-1]
        if b in filho:A=menor(oT[id[filho[b]+l]]-oT[i],J[filho[b]+l]-J[n])
        elif b=='Fist':A=menor(oT[i]-oT[id['LowerArm'+l]],J[n]-J['LowerArm'+l])
        elif b=='Foot':v=J['toe'+l]-J[n];v[1]=0;A=menor(np.array([0,0,-1.]),v)
        R0[i]=A@oR[i]
    # junta vértices iguais
    uo=uv_atlas(c,U,M,mats);at=Image.open(c['pbr']+'cor.png');msk=Image.open(c['pbr']+'pele.png').convert('L');msk=msk.resize((512,512*msk.height//msk.width),Image.BOX if k=='supremo' else Image.NEAREST)
    # cantos do mesmo ponto com quase a mesma normal passam a ter a mesma: menos vértices e nada de emenda na sombra
    gr={}
    for i,q in enumerate(np.round(P*8192).astype(int).tolist()):gr.setdefault(tuple(q),[]).append(i)
    N=N.copy()
    for l in gr.values():
        cs=[]
        for i in l:
            for q in cs:
                if q[0]@N[i]>.9*np.linalg.norm(q[0]):q[0]+=N[i];q[1].append(i);break
            else:cs.append([N[i].copy(),[i]])
        for v,q in cs:N[q]=v/np.linalg.norm(v)
    U=uo;mapa={};V=[];X=[];WN=np.zeros((len(P),21))
    for j,n in enumerate(os):WN[:,id[n]]=W[:,j]
    for i in range(len(P)):
        w=WN[i];t=np.argsort(-w)[:4];ws=w[t]/w[t].sum();wi=np.round(ws*255).astype(int);wi[0]+=255-wi.sum()
        r=(*np.round(P[i]*8192).astype(int),*np.round(N[i]*127).astype(int),*np.round(U[i]*65535).astype(int),*[int(a) if b else 0 for a,b in zip(t,wi)],*wi)
        if r not in mapa:mapa[r]=len(V);V.append(r)
        X.append(mapa[r])
    V=np.array(V);assert len(V)<65536
    VP=V[:,:3]/8192;si=V[:,8:12];sw=V[:,12:16]/255
    nf=lambda P,si,sw,T0,R0,Rg,Tg:sum((np.einsum('vij,vj->vi',(Rg@np.swapaxes(R0,1,2))[si[:,j]],P-T0[si[:,j]])+Tg[si[:,j]])*sw[:,j:j+1] for j in range(4))
    esc=J['Body'][1]/oT[id['Body']][1];clo={}
    for n,(du,Rg,Tg) in cl.items():
        fr=[]
        for f in range(len(Rg)):
            t=np.zeros((21,3))
            for i in ordem(pa):
                p=pa[i];q=O[i]
                if q=='Root':t[i]=0
                elif q=='Body':t[i]=T0[i]+(Tg[f,i]-oT[i])*esc
                else:t[i]=t[p]+Rg[f,p]@R0[p].T@(T0[i]-T0[p])
            ya=nf(oP,osi,osw,oT,oR,Rg[f],Tg[f])[:,1].min();yn=nf(VP,si,sw,T0,R0,Rg[f],t)[:,1].min();t[1:,1]+=ya*esc-yn if n!='morre' else max(0,ya)*esc-yn;t[0]=0
            l=[]
            for i in range(21):
                p=pa[i]
                if p<0:l.append((*t[i],*mq(Rg[f,i])))
                else:l.append((*(Rg[f,p].T@(t[i]-t[p])),*mq(Rg[f,p].T@Rg[f,i])))
            fr.append(l)
        clo[n]=[du,np.array(fr)]
    b=[V[:,:3].astype('<i2').tobytes(),(V[:,6:8]).astype('<u2').tobytes(),np.array(X,'<u2').tobytes()]
    assert abs(V[:,:3]).max()<32767
    for n,(du,f) in clo.items():g=f.copy();g[...,:3]*=8192;g[...,3:]*=32767;b.append(np.round(g).astype('<i2').tobytes())
    b+=[V[:,3:6].astype('i1').tobytes(),V[:,8:12].astype('u1').tobytes(),V[:,12:16].astype('u1').tobytes()]
    q=io.BytesIO();at.save(q,'webp',quality=84,method=6,alpha_quality=60);at.save(k+'.png');h=si[:,0]==id['Head'];h&=sw[:,0]>.8;hb=VP[h]
    o=dict(nv=len(V),ni=len(X),o=O,p=pa,r=[[round(float(x),4) for x in (*T0[i],*mq(R0[i]))] for i in range(21)],c={n:[v[0],len(v[1])] for n,v in clo.items()},h=[[round(float(x),4) for x in hb.min(0)],[round(float(x),4) for x in hb.max(0)]],d=base64.b64encode(b''.join(b)).decode(),t=base64.b64encode(q.getvalue()).decode())
    if c.get('pbr'):
        for n,f,l,ql in (('nm','normal',1024,80),('rm','rm',512,80)):q=io.BytesIO();l=int(l*c.get('E',1));Image.open(c['pbr']+f+'.png').convert('RGB').resize((l,l*at.height//at.width),Image.BOX).save(q,'webp',quality=ql,method=6);o[n]=base64.b64encode(q.getvalue()).decode()
    if 1:q=io.BytesIO();msk.save(q,'webp',lossless=True);o['pl']=base64.b64encode(q.getvalue()).decode();msk.save(k+'_pele.png')
    if c.get('alfa'):o['al']=1
    if c.get('ds'):o['ds']=1
    print(k,'v',o['nv'],'tri',o['ni']//3,'d',len(o['d']),'t',len(o['t']),'pele',len(o.get('pl','')),'nm',len(o.get('nm','')),'rm',len(o.get('rm','')),'cab',o['h'],'pescoço',J['Head'].round(2),'braço',round(float(np.linalg.norm(J['UpperArmR']-J['FistR'])),2));return k,o
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    ks=sys.argv[1:] or list(C)
    with ProcessPoolExecutor(6) as e:n=dict(e.map(faz,ks))
    try:prev=json.load(open('novos.json'))
    except Exception:prev={}
    prev.update(n);json.dump(prev,open('novos.json','w'));o={k:prev.get(k,OLD[k]) for k in OLD}
    open(so.path.join(so.path.dirname(so.path.abspath(__file__)),'../src/1m.js'),'w').write('// ===================== modelos 3D (autores em CREDITOS.md; o supremo tem todos os direitos reservados, veja LICENSE-SUPREMO.md), convertidos para um formato compacto =====================\nconst DADOS='+json.dumps(o,separators=(',',':'),ensure_ascii=False)+';\n')
