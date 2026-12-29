# texturas do cenário: baixa do Poly Haven (CC0), acerta cor e contraste, e grava src/1t.js
# uso: python3 texturas.py [pasta de trabalho]   (pip install pillow numpy scipy)
# Cada camada vira duas imagens WebP: a cor (o jogo multiplica pelo tom do mapa) e uma tira cinza com inclinação x, inclinação y e oclusão
import sys,os,io,base64,json,urllib.request
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
D=sys.argv[1] if len(sys.argv)>1 else '/tmp/f/tex';os.makedirs(D,exist_ok=True)
URL='https://huggingface.co/datasets/hanshuo123i/polyhaven-textures-1k/resolve/main'
# nome no jogo, textura, metros por repetição, cor média desejada (sRGB), saturação, contraste, lado da cor, qualidade
C=[('grama','forrest_ground_01',3,(118,142,66),1.05,1.0,1024,38),
('terra','forest_ground_04',3.2,(158,128,88),1.0,1.15,1024,42),
('piso','grassy_cobblestone',3.4,(160,154,138),.8,1.25,1024,50),
('rocha','rock_face_03',5,(150,148,140),.45,1.25,1024,50),
('muro','medieval_blocks_05',2.8,(166,156,136),.62,1.0,1024,50),
('bloco','large_sandstone_blocks_01',3,(158,156,138),.7,1.05,1024,48),
('reboco','worn_mossy_plasterwall',4,(196,188,168),.8,.8,1024,48),
('madeira','weathered_brown_planks',2.2,(142,104,70),1.0,1.1,1024,50),
('telha','clay_roof_tiles_03',2.4,(176,92,62),.85,1.05,1024,50),
('areia','sand_01',4,(214,186,136),.8,1.0,512,55),
('neve','snow_02',4,(226,234,242),.6,.7,512,55),
('casca','bark_brown_02',1.6,(120,96,72),.6,1.0,512,55)]
def pega(t,m):
    f=f'{D}/{t}_{m}_1k.jpg'
    if not os.path.exists(f):urllib.request.urlretrieve(f'{URL}/{t}/{t}_{m}_1k.jpg',f)
    return Image.open(f)
b64=lambda im,q:'data:image/webp;base64,'+base64.b64encode((lambda b:(im.save(b,'WEBP',quality=q,method=6),b.getvalue())[1])(io.BytesIO())).decode()
S=[];tot=[0,0];fol=[]
for n,t,m,cor,sat,ct,lado,q in C:
    a=np.asarray(pega(t,'diff').convert('RGB').resize((lado,lado),Image.LANCZOS),float)
    # tira manchas grandes de luz, que entregam a repetição
    l=a.mean(2,keepdims=True);g=gaussian_filter(l,(lado/7,lado/7,0),mode='wrap');a=a*(1+.75*(l.mean()/np.maximum(g,4)-1))
    l=a.mean(2,keepdims=True);md=a.mean((0,1));a=l+(a-l)*sat;a=md+(a-md)*ct;a=np.clip(a,0,255)
    lin=(a/255)**2.2;alvo=(np.array(cor)/255)**2.2;lin*=alvo/lin.mean((0,1));a=np.clip(lin,0,1)**(1/2.2)*255
    im=Image.fromarray(a.astype('uint8'))
    k=512;nn=np.asarray(pega(t,'nor_gl').convert('RGB').resize((k,k),Image.LANCZOS));o=np.asarray(pega(t,'ao').convert('L').resize((k,k),Image.LANCZOS))
    tira=Image.fromarray(np.concatenate([nn[...,0],nn[...,1],o],1).astype('uint8'))
    c,r=b64(im,q),b64(tira,40);tot[0]+=len(c);tot[1]+=len(r);print(n,len(c)//1024,len(r)//1024);S.append(dict(n=n,m=m,c=c,r=r))
    fol.append(im.resize((256,256)));fol.append(tira.resize((768,256)).convert('RGB'))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/1t.js'),'w').write('// texturas do cenário (Poly Haven, CC0), geradas por ferramentas/cenario/texturas.py\nconst CAMADAS='+json.dumps(S,separators=(',',':'))+';\n')
print('total KB',[x//1024 for x in tot]);f=Image.new('RGB',(2048,256*6))
for i in range(len(S)):x,y=i%2*1024,i//2*256;f.paste(fol[i*2],(x,y));f.paste(fol[i*2+1],(x+256,y))
f.save(D+'/folha.jpg')
