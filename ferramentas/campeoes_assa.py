# uso: python3 campeoes_assa.py <campeão> [tamanho]  -> assado/<campeão>/{cor,normal,rm,pele}.png
# Põe a malha cheia no atlas do jogo e tira dela, no Cycles: relevo (com os mapas do autor original), oclusão, quinas gastas e variação de superfície.
# Depois pinta por cima da cor original conforme o material: pele, couro, pano, metal, pedra, cabelo.
import sys,os,re,json,time,numpy as np
from PIL import Image;from scipy.ndimage import gaussian_filter;Image.MAX_IMAGE_PIXELS=None
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from campeoes_monta import C,uv_atlas
D='/tmp/g/dl/';X='/tmp/g/tex/';k=sys.argv[1];L=int(sys.argv[2]) if len(sys.argv)>2 and sys.argv[2].isdigit() else 1536;c=C[k];SAI=f'assado/{k}/';os.makedirs(SAI,exist_ok=True)
S_=D+'sinbad-the-ogre/sinbad_blender.zip_x/';OR=D+'orc-3d/orc.zip_x/Orc/orc.png'
TIPO=['pele','couro','pano','metal','pedra','cabelo','olho','misto','sintel']
# material: tipo, cor (arquivo ou RGB), relevo do autor, brilho do autor, força do relevo tirado da cor, força do detalhe
R={
'brutus':{'skin':('pele',OR,0,0,.9,1),'leather':('couro',OR,0,0,1.1,1),'metal':('pedra',OR,0,0,.8,1.2),'pants':('pano',OR,0,0,1,1)},
'lyra':{'DarkElfSkin':('pele',X+'delf/col_body_JPG.jpg',X+'delf/DarkElfSkinNormal_jpg.jpg',X+'delf/DarkElfSkinSpec_JPG.jpg',.15,.35),'DarkElfCloth':('misto',X+'delf/DarkElfCloth_jpg.jpg',X+'delf/DarkElfClothNormal_jpg.jpg',X+'delf/DarkElfClothSpec_jpg.jpg',1.1,.8),'DarkElfHair':('cabelo',X+'delf/DarkElfHair_png.png',0,0,.9,0),'DarkElfHorns':('couro',X+'delf/DarkElfHorns_jpg.jpg',X+'delf/DarkElfHornsNormal_JPG.jpg',X+'delf/DarkElfHornsSpec_jpg.jpg',.8,.6)},
'orin':{'body_material':('pele',X+'dwarf/b_diff.png',X+'dwarf/b_normal.png',X+'dwarf/b_spec.png',.5,.5),'armor_material':('metal','ouro',X+'dwarf/n002_png_001.png',X+'dwarf/a_spec.png',0,.6),'cloth_mat':('pano',X+'dwarf/c_diff.png',X+'dwarf/c_normal.png',X+'dwarf/c_spec.png',.3,.5),'leather_mat':('couro',X+'dwarf/leather_diffuse.png',X+'dwarf/leather_normal.png',X+'dwarf/leather_specular.png',.4,.5)},
'nihil':{'body':('pano',X+'priest/robe_text_png.png',X+'priest/robe_normal_png.png',0,.5,.8),'helmet':('metal',X+'priest/helmet_text_png.png',X+'priest/helmet_normal.png',0,.8,1),'body.002':('couro',X+'priest/body_high_png.png',X+'priest/body_normal_png_001.png',0,.5,.6),'gloves':('couro',X+'priest/body_high_png.png',X+'priest/body_normal_png_001.png',0,.5,.6),'glass':('couro',X+'priest/body_high_png.png',X+'priest/body_normal_png_001.png',0,.5,.6),'tunic':('pano',X+'priest/mantle_text.png',X+'priest/mantle_normal_png.png',0,.5,.7),'stripes':('pano',X+'priest/stripes_png.png',X+'priest/stripes_normal.png',0,.5,.5),'metal':('metal',(.42,.225,.045),0,0,0,1)},
'kenzo':{'Sinbad/Body':('pele',S_+'sinbad_body.tga',0,0,4,1),'Sinbad/Teeth':('olho',S_+'sinbad_body.tga',0,0,0,0),'Sinbad/Eyes':('olho',S_+'sinbad_body.tga',0,0,0,0),'Sinbad/Clothes':('misto',S_+'sinbad_clothes.tga',0,0,1.5,.4),'Sinbad/Spikes':('metal',S_+'sinbad_clothes.tga',0,0,0,.6),'Sinbad/Gold':('metal',S_+'sinbad_clothes.tga',0,0,1,.6)},
'vesper':{'SintelMaterial':('sintel',X+'sintel/Sintel.png',0,0,.7,.35),'Hair':('cabelo',X+'sintel/Sintel.png',0,0,.4,1)}}[k]
def pinta():
    q=np.load(SAI+'cru.npz');ler=lambda n:q[n].astype(np.float32);cor=ler('cor');A=ler('A');Bz=ler('B');E=ler('E');nr=ler('nr');cheio=cor[...,3]>.5;H,W=cheio.shape;px=W/1536
    borra=lambda x,r:gaussian_filter(x.astype(np.float32),r,truncate=3)
    def espalha(x):
        # completa em volta de cada pedaço, para a costura não aparecer
        x=x.copy();ok=cheio.copy()
        for _ in range(int(14*px)+2):
            s=np.zeros_like(x);n=np.zeros(ok.shape,np.float32)
            for dy,dx in((0,1),(0,-1),(1,0),(-1,0),(1,1),(-1,-1),(1,-1),(-1,1)):
                m=np.roll(ok,(dy,dx),(0,1));s+=np.where(m[...,None],np.roll(x,(dy,dx),(0,1)),0);n+=m
            nv=(n>0)&~ok;x[nv]=s[nv]/n[nv][:,None];ok|=nv
        x[~ok]=x[cheio].mean(0);return x
    cor,A,Bz2,E,nr=[espalha(np.nan_to_num(x[...,:3])) for x in(cor,A,Bz,E,nr)];tid=np.round(Bz2[...,2]*16-.5).astype(int);T_={t:tid==i for i,t in enumerate(TIPO)}
    ao,qi,cima=A[...,0],A[...,1],A[...,2];gr,fi=Bz2[...,0]-.5,Bz2[...,1]-.5;sm=lambda x,a,b:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
    c=np.clip(cor*c_ganho,0,1);s8=c**(1/2.2);r,g,b=np.moveaxis(s8,-1,0);mx,mn=s8.max(-1),s8.min(-1);sat=(mx-mn)/np.maximum(mx,.02)
    # materiais misturados numa textura só: separa pela cor
    ouro=(r>.5)&(g>r*.68)&(b<r*.62)&(sat>.4);mi=T_['misto']
    if k=='lyra':T_['metal']|=mi&ouro;T_['couro']|=mi&~ouro
    if k=='kenzo':T_['metal']|=mi&ouro&(b<r*.45);T_['pano']|=mi&~T_['metal']&(mx>.52);T_['couro']|=mi&~T_['metal']&(mx<=.52)
    si=T_['sintel']
    if si.any():
        pl=(r>.62)&(g>r*.6)&(g<r*.93)&(b<r*.9)&(b>r*.5)&(r-b>.07)|(r>.6)&(g<.75)&(g>.4)&(b>.4)&(r-b>.12);ol=si&(mn>.75);plc=si&(b>r*1.04)&(mx>.45)&~ol
        T_['pele']|=si&pl&~ol;T_['olho']|=ol;T_['metal']|=plc;re=si&~pl&~ol&~plc;T_['pano']|=re&(mx<.27);T_['couro']|=re&(mx>=.27)
    M_={t:np.clip(borra(m*1.,.8*px),0,1) for t,m in T_.items()}
    # relevo: ganho e curvatura (crista clara, vale escuro)
    n=nr*2-1;n[...,:2]*=RELEVO.get(k,1);n[...,2]=np.maximum(n[...,2],.05);n/=np.linalg.norm(n,axis=-1,keepdims=True)
    curv=sum(w*(np.gradient(borra(n[...,0],s_*px),axis=1)*-1+np.gradient(borra(n[...,1],s_*px),axis=0))*s_*px for s_,w in((1,1.),(3,.9),(8,.7)));curv=np.clip(curv*-1*SINAL,-1,1)
    borda=1-sm(qi,.25,.62)
    forca=lambda **kw:sum(M_[t]*v for t,v in kw.items())
    # sombra que aprofunda a cor em vez de só escurecer
    som=1-ao*.999;lum=c.mean(-1,keepdims=True);c=c**(1+.55*som[...,None]*(1-M_['olho'][...,None]));c*=(1-.52*som*(1-M_['olho']*.6))[...,None]
    c*=(1+curv*forca(pele=.7,couro=1.1,pano=.9,metal=1.3,pedra=1.2,cabelo=.6))[...,None].clip(.35,1.9)
    c*=(1+gr*forca(pele=.3,couro=.4,pano=.25,metal=.35,pedra=.7)+fi*forca(pele=.07,couro=.25,pano=.05,metal=.25,pedra=.5))[...,None].clip(.4,1.7)
    c*=(.87+.26*cima*(1-M_['olho'])+.13*M_['olho'])[...,None]
    # quina gasta: o metal clareia, o couro desbota
    gasto=np.clip(borda*(.55+fi*2.2+gr*1.2),0,1);cl=np.array([.62,.6,.56])
    x=(gasto*forca(metal=.35,pedra=.4,couro=.22))[...,None];c=c*(1-x)+(c*1.5+cl*.16)*x
    # amarelo-limão vira ouro
    y=(M_['metal']*sm(s8[...,0]-s8[...,2],.12,.35))[...,None]
    if k!='nihil':c*=1+y*np.array([.12,-.2,-.25])
    c=TOM(c,dict(M=M_,ao=ao,cima=cima,gr=gr,fi=fi,curv=curv,s8=s8,z=E[...,2]*3,sm=sm)) if TOM else c
    l=c.mean(-1,keepdims=True);c=np.clip(l+(c-l)*1.1,0,1);out=c**(1/2.2)
    luz=np.zeros((H,W),bool)
    if k=='brutus':luz=T_['pele']&(r>.62)&(g<.3)&(b<.3)&(E[...,2]*3>1.4)
    if k=='nihil':luz=T_['couro']&(r>.45)&(g<.25)&(b<.25)
    out[luz]=np.clip(out[luz]*1.35+[.12,.02,0],0,1)
    sp=E[...,1];tem=1. if any(v[3] for v in R.values()) else 0.
    ro=forca(pele=.5,couro=.6,pano=.9,metal=.33,pedra=.72,cabelo=.46,olho=.12)+forca(couro=-.35,metal=-.12,pele=-.2)*(sp-.35)*tem+gr*forca(couro=.35,metal=.5,pele=.2,pedra=.3)+fi*forca(couro=.25,metal=.35,pele=.25,pedra=.2)-curv*.12-gasto*forca(metal=.1,couro=.12)
    mt=forca(metal=.92,pedra=.3)
    if k=='orin':mt*=1-.45*sm(b-r,-.05,.15);ro+=M_['metal']*.12*sm(b-r,-.05,.15)
    if k=='nihil':ro+=M_['metal']*.12
    rm=np.stack([ao*np.clip(1+curv*.6,.5,1),np.clip(ro,.08,1),np.clip(mt,0,1)],-1)
    f8=lambda x:Image.fromarray((np.clip(x,0,1)*255+.5).astype(np.uint8));im=f8(out)
    if c_alfa:
        al=np.where(tid==TIPO.index('cabelo'),q['E'][...,0].astype(np.float32),1.);im.putalpha(f8(al))
    im.save(SAI+'cor.png');f8(rm).save(SAI+'rm.png');f8(n*.5+.5).save(SAI+'normal.png')
    # máscara: 180 é pele, que a skin não recolore; 255 é luz acesa
    pe=T_['pele']|T_['olho']|(T_['cabelo'] if k=='lyra' else False);pe=pe if k!='nihil' else np.zeros_like(pe);f8(np.where(luz,1.,np.where(pe,180/255,0))).save(SAI+'pele.png');print('pintou',k,W,H)
c_ganho=c['ganho']**2.2;c_alfa=c.get('alfa');SINAL=1;RELEVO=dict(lyra=1.25,nihil=1.15,kenzo=1.3,brutus=1.2,vesper=1.2);TOM=None
def tom_kenzo(c,v):
    # pele com fundo quente, barriga e peito mais claros e manchas
    p=v['M']['pele'][...,None];s=c*np.array([1.25,.86,.9]);s=s*(1+.35*v['sm'](v['gr'],.02,.2)[...,None]*np.array([.5,-.35,-.1]));return c*(1-p)+s*p
def tom_brutus(c,v):
    m=v['M']['pedra'][...,None];return c*(1-m)+c*np.array([.93,.97,1.06])*m
def tom_vesper(c,v):
    M=v['M'];h=M['cabelo'][...,None];c=c*(1-h)+c*np.array([.85,.6,.62])*(1+3.2*v['fi'][...,None]).clip(.35,1.9)*h;p=M['pele'][...,None];s=c*np.array([1.,.9,.86]);d=(M['pano'])[...,None];return (c*(1-p)+s*p)*(1-d)+(c*1.25+.004)*d
def tom_lyra(c,v):
    p=v['M']['pele'][...,None];s=c**(1+.2*p)*(1-.2*p);cor_=(1-v['ao'])[...,None]*p;return s*(1-cor_*.35)+s*np.array([.75,.7,1.25])*cor_*.35
def tom_nihil(c,v):
    m=v['M']['metal'][...,None];o=((v['s8'][...,0]-v['s8'][...,2])>.25)[...,None];return np.where(o,c,c*(1-m)+c*np.array([.8,.84,.98])*m)
TOM=globals().get('tom_'+k)
if '--pinta' in sys.argv:sys.argv.remove('--pinta');pinta();sys.exit()
import bpy
z=np.load(c['z']+'_alto.npz');mats=json.loads(str(z['mats']));M=z['M'];P=z['P'];esc=c['al']/np.ptp(P[:,2]);P=(P-[0,0,P[:,2].min()])*esc;N=z['N'];U=z['U'];J={a:(np.array(b)*esc) for a,b in json.loads(str(z['J'])).items()}

t=P.reshape(-1,3,3);ru=(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])*N.reshape(-1,3,3).sum(1)).sum(1)<0;ix=np.arange(len(P)).reshape(-1,3);ix[ru]=ix[ru][:,::-1];ix=ix.ravel();P,N,U,M=P[ix],N[ix],U[ix],M[ix];print('viradas',ru.sum())
UA=uv_atlas(c,U,M,mats);tw,th=c.get('tam',(1024,1024));H=L*th//tw
bpy.ops.wm.read_factory_settings(use_empty=True)
ch=np.round(P*2e4).astype(np.int64);_,ui,inv=np.unique(ch,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();t=inv.reshape(-1,3);bom=(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2]);cb=bom.repeat(3)
me=bpy.data.meshes.new('a');me.from_pydata(P[ui].tolist(),[],t[bom].tolist());o=bpy.data.objects.new('a',me);sc=bpy.context.scene;sc.collection.objects.link(o)
assert len(me.polygons)==bom.sum()
for n,q in (('atlas',UA),('orig',U)):me.uv_layers.new(name=n).data.foreach_set('uv',q[cb].astype(np.float32).ravel())
me.uv_layers.active_index=0;me.uv_layers['atlas'].active_render=True
me.polygons.foreach_set('material_index',M[cb][::3].astype(np.int32));me.polygons.foreach_set('use_smooth',np.ones(bom.sum(),bool));me.normals_split_custom_set(N[cb].tolist())
def img(f,cor):
    i=bpy.data.images.load(f,check_existing=False);i.colorspace_settings.name='sRGB' if cor else 'Non-Color';i.alpha_mode='CHANNEL_PACKED';return i
if any(r[1]=='ouro' for r in R.values()):
    # armadura do Orin: metal claro vira ouro e o escuro vira esmalte azul
    q=np.asarray(Image.open(X+'dwarf/a_diff.png').convert('L').resize((2048,2048),Image.LANCZOS)).astype(float)[...,None]/255;q=np.clip((q-.5)*1.6+.5,0,1)
    Image.fromarray((np.array([34,56,104])*(1-q)+np.array([238,176,66])*q).astype(np.uint8)).save(SAI+'ouro.png')
nos=[];sai={}
for m in mats:
    tp,cor,nm,sp,fc,fd=R[m];mt=bpy.data.materials.new(m);mt.use_nodes=True;nt=mt.node_tree;nt.nodes.clear();me.materials.append(mt)
    def no(t,_n=nt,**e):
        n=_n.nodes.new('ShaderNode'+t)
        for a,b in e.items():
            if a.startswith('i_'):
                s=n.inputs[a[2:].replace('_',' ')]
                if isinstance(b,bpy.types.NodeSocket):_n.links.new(b,s)
                else:s.default_value=b
            else:setattr(n,a,b)
        return n
    def mate(op,*a,_no=no,_n=nt):
        n=_no('Math',operation=op)
        for i,b in enumerate(a):
            if isinstance(b,bpy.types.NodeSocket):_n.links.new(b,n.inputs[i])
            else:n.inputs[i].default_value=b
        return n.outputs[0]
    uv=no('UVMap',uv_map='orig').outputs[0];cs=None;alfa=None
    if isinstance(cor,tuple):cs=no('RGB').outputs[0];cs.default_value=(*cor,1);luma=None
    else:
        ti=no('TexImage',image=img(SAI+'ouro.png' if cor=='ouro' else cor,1),interpolation='Cubic',i_Vector=uv);cs=ti.outputs[0];alfa=ti.outputs[1];luma=no('RGBToBW',i_Color=cs).outputs[0]
    # detalhe espelhado, para as duas metades do corpo combinarem onde dividem a textura
    ps=no('SeparateXYZ',i_Vector=no('NewGeometry').outputs['Position']).outputs;pp=no('CombineXYZ',i_X=mate('ABSOLUTE',ps[0]),i_Y=ps[1],i_Z=ps[2]).outputs[0]
    ru=lambda s,d=3,r=.55:no('TexNoise',i_Vector=pp,i_Scale=s,i_Detail=d,i_Roughness=r).outputs[0]
    vo=lambda s,f='F1':no('TexVoronoi',feature=f,i_Vector=pp,i_Scale=s).outputs[0]
    grande,fino=ru(7,4),ru(70,3)
    if tp in('pele','olho'):h=mate('ADD',mate('MULTIPLY',ru(24,2,.4),.8),mate('MULTIPLY',vo(120),.12));dist=.003
    elif tp=='couro':h=mate('ADD',mate('MULTIPLY',vo(95),.7),mate('MULTIPLY',ru(22,4),.8));dist=.0045
    elif tp=='pano':h=mate('ADD',mate('MULTIPLY',ru(9,3),1.6),mate('MULTIPLY',ru(110,1),.1));dist=.007
    elif tp=='pedra':h=mate('ADD',mate('MULTIPLY',ru(26,6,.65),1.),mate('MULTIPLY',vo(18),.7));dist=.008
    elif tp=='metal':h=mate('ADD',mate('MULTIPLY',vo(30),.5),mate('MULTIPLY',ru(60,4,.7),.4));dist=.003
    elif tp=='cabelo':
        # fios: ruído em gomos que saem do alto da cabeça
        h=no('TexNoise',i_Vector=no('CombineXYZ',i_X=mate('MULTIPLY',mate('ARCTAN2',ps[0],mate('SUBTRACT',J['Head'].tolist()[1]+.02,ps[1])),13.),i_Y=mate('MULTIPLY',ps[2],4.),i_Z=0.).outputs[0],i_Scale=1.,i_Detail=3.).outputs[0];dist=.01;fino=h if k=='vesper' else fino
    else:h=mate('ADD',mate('MULTIPLY',ru(16,4),1.),mate('MULTIPLY',vo(110),.35));dist=.004
    nn=None
    if nm:nn=no('NormalMap',uv_map='orig',i_Strength=1.15,i_Color=no('TexImage',image=img(nm,0),i_Vector=uv).outputs[0]).outputs[0]
    def bump(h,f,d):
        global nn_
        b=no('Bump',i_Strength=min(1,f),i_Distance=d*max(1,f),i_Height=h)
        if nn is not None:nt.links.new(nn,b.inputs['Normal'])
        return b.outputs[0]
    if fc and luma is not None:nn=bump(luma,fc,.012)
    if fd:nn=bump(h,fd,dist)
    ao=no('AmbientOcclusion',samples=8,i_Distance=.22).outputs['AO'];qi=no('AmbientOcclusion',samples=8,inside=True,i_Distance=.035).outputs['AO']
    nz=no('SeparateXYZ',i_Vector=no('NewGeometry').outputs['Normal']).outputs[2]
    A=no('CombineXYZ',i_X=ao,i_Y=qi,i_Z=mate('ADD',mate('MULTIPLY',nz,.5),.5)).outputs[0];Bz=no('CombineXYZ',i_X=grande,i_Y=fino,i_Z=(TIPO.index(tp)+.5)/16).outputs[0]
    spn=no('TexImage',image=img(sp,0),i_Vector=uv).outputs[0] if sp else None
    alt=no('CombineXYZ',i_X=alfa if alfa is not None and k=='lyra' and tp=='cabelo' else 1.,i_Y=no('RGBToBW',i_Color=spn).outputs[0] if spn else .5,i_Z=mate('DIVIDE',ps[2],3.)).outputs[0]
    em=no('Emission');out=no('OutputMaterial');bs=no('BsdfDiffuse')
    if nn is not None:nt.links.new(nn,bs.inputs['Normal'])
    alvo=no('TexImage');nt.nodes.active=alvo;nos.append((nt,alvo,em,out,bs,dict(cor=cs,A=A,B=Bz,E=alt)))
sc.render.engine='CYCLES';sc.cycles.use_denoising=False;sc.render.bake.margin=0;sc.render.bake.use_selected_to_active=False;sc.view_settings.view_transform='Standard'
o.select_set(True);bpy.context.view_layer.objects.active=o
def assa(q,am):
    t0=time.time();im=bpy.data.images.new(q,L,H,float_buffer=True,alpha=True);im.colorspace_settings.name='Non-Color';im.generated_color=(0,0,0,0)
    for nt,al,em,out,bs,s in nos:
        al.image=im;nt.links.new((bs if q=='normal' else em).outputs[0],out.inputs[0])
        if q!='normal':nt.links.new(s[q],em.inputs[0])
    if baixo:alvob.image=im
    sc.cycles.samples=am;bpy.ops.object.bake(type='NORMAL' if q=='normal' else 'EMIT',use_clear=False);a=np.empty(L*H*4,np.float32);im.pixels.foreach_get(a);print(q,round(time.time()-t0,1),flush=True);return a.reshape(H,L,4)[::-1]
baixo=None
if k=='vesper':
    # a textura original dela repete a mesma área em partes diferentes do corpo: abre um mapa novo, sem sobreposição, no modelo leve e transfere tudo para ele
    y=np.load(c['z']+'.npz');Pl=(y['P']-[0,0,z['P'][:,2].min()])*esc;ch=np.round(Pl*2e4).astype(np.int64);_,u1,i1=np.unique(ch,axis=0,return_index=True,return_inverse=True);t=i1.ravel().reshape(-1,3)
    mb=bpy.data.meshes.new('b');mb.from_pydata(Pl[u1].tolist(),[],t.tolist());assert len(mb.polygons)==len(t)
    baixo=bpy.data.objects.new('b',mb);sc.collection.objects.link(baixo);mb.polygons.foreach_set('use_smooth',np.ones(len(t),bool));bpy.ops.object.select_all(action='DESELECT');baixo.select_set(True);bpy.context.view_layer.objects.active=baixo;mb.uv_layers.new(name='atlas')
    # rosto e cabelo ganham o dobro de espaço
    pass
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=np.radians(60),island_margin=.002,area_weight=.3);bpy.ops.object.mode_set(mode='OBJECT')
    # mede cada ilha: as da cabeça crescem antes de empacotar
    uvs=np.empty(len(mb.loops)*2,np.float32);mb.uv_layers['atlas'].data.foreach_get('uv',uvs);uvs=uvs.reshape(-1,2);cab=(Pl.reshape(-1,3,3)[...,2].mean(1)>1.5).repeat(3);uvs[cab]*=1.8;uvs[cab]+=[3,0];mb.uv_layers['atlas'].data.foreach_set('uv',uvs.ravel())
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(margin=.004,rotate=True);bpy.ops.object.mode_set(mode='OBJECT')
    mb.uv_layers['atlas'].data.foreach_get('uv',(uu:=np.empty(len(mb.loops)*2,np.float32)));np.savez('sintel_uv.npz',U=uu.reshape(-1,2));mb.normals_split_custom_set(y['N'].tolist())
    ma=bpy.data.materials.new('alvo');ma.use_nodes=True;alvob=ma.node_tree.nodes.new('ShaderNodeTexImage');ma.node_tree.nodes.active=alvob;mb.materials.append(ma);o.select_set(True)
    bk=sc.render.bake;bk.use_selected_to_active=True;bk.cage_extrusion=.012;bk.max_ray_distance=.03
cor=assa('cor',4);A=assa('A',6);Bz=assa('B',1);E=assa('E',4);nr=assa('normal',4)
np.savez(SAI+'cru.npz',cor=cor.astype(np.float16),A=A.astype(np.float16),B=Bz.astype(np.float16),E=E.astype(np.float16),nr=nr.astype(np.float16))
pinta()
