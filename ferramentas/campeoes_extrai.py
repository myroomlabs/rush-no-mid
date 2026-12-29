# uso: python3 campeoes_extrai.py <modelo> [triângulos]  -> <modelo>.npz com a malha reduzida, os pesos nos ossos do jogo e as juntas,
# e <modelo>_alto.npz com a malha cheia (subdividida quando o original é simples), de onde campeoes_assa.py tira relevo, sombra e brilho
import bpy,sys,re,json,numpy as np
from mathutils import Vector,Matrix
D='/tmp/g/dl/'
MAPA=lambda ps:[(re.compile(a),b) for a,b in ps]
R={
'orc':dict(f=D+'orc-3d/orc.zip_x/Orc/orc.blend',arm='armaorc',gira={'upperback':(-30,(0,0,0)),'head':(28,(0,.15,.55))},mesh='^orc$',tri=6000,
 m=[('^root$','Body'),('^lowerback','Abdomen'),('^(upperback|shoulderpad|shield)','Torso'),('^(head|jaw)','Head'),('^shoulder.([LR])','Shoulder'),('^upperarm','UpperArm'),('^lowerarm','LowerArm'),('^(wrist|finger|thumb)','Fist'),('^upperleg','UpperLeg'),('^lowerleg','LowerLeg'),('^(foot|toes)','Foot')],
 j=dict(Body='root',Hips='root',Abdomen='lowerback',Torso='upperback',Neck='head',Head='head',Shoulder='shoulder',UpperArm='upperarm',LowerArm='lowerarm',Fist='wrist',UpperLeg='upperleg',LowerLeg='lowerleg',Foot='foot'),toe='toes',ded='^finger._[ab]|^thumb',curl=(0,0,-1),ang=(62,70)),
'delf':dict(f=D+'dark-elf-game-ready-and-animated/DarkElf-Final.zip_x/DarkElf-Final.blend',arm='DarkElfSkeleton',mesh='^DarkElf$',tri=6800,
 m=[('HipJoint|^Hips|LowerBack','Hips'),('^Spine$','Abdomen'),('^Spine1|^Neck$','Torso'),('^Neck1','Neck'),('^Head','Head'),('Shoulder','Shoulder'),('(Left|Right)Arm','UpperArm'),('ForeArm','LowerArm'),('Hand|Finger|Thumb','Fist'),('UpLeg','UpperLeg'),('(Left|Right)Leg','LowerLeg'),('Foot|Toe','Foot')],
 j=dict(Body='Hips',Hips='Hips',Abdomen='LowerBack',Torso='Spine',Neck='Neck1',Head='Head',Shoulder='{S}Shoulder',UpperArm='{S}Arm',LowerArm='{S}ForeArm',Fist='{S}Hand',UpperLeg='{S}UpLeg',LowerLeg='{S}Leg',Foot='{S}Foot'),toe='{S}ToeBase',ded='FingerBase|HandIndex1|Thumb',curl=(0,0,-1),ang=(50,70)),
'dwarf':dict(f=D+'dwarf-fixed/fixeddwarf.zip_x/fixed.blend',arm='Deform_armature',mesh='^(armor|leather|body|cloth)$',tri=6800,uv='UVTex',
 m=[('^(body|pelvis)','Hips'),('^a_[23]','Hips'),('^spine.*01|^spine.*02','Abdomen'),('^spine.*03','Torso'),('^a_1','Shoulder'),('^neck','Neck'),('^head','Head'),('^shoulder','Shoulder'),('^upper_arm','UpperArm'),('^forearm','LowerArm'),('^(hand|finger|thumb|fist)','Fist'),('^thigh','UpperLeg'),('^shin','LowerLeg'),('^(tarsal|toe|a_4)','Foot')],
 j=dict(Body='pelvis.cr',Hips='pelvis.cr',Abdomen='spine.cr.01',Torso='spine.cr.02',Neck='neck.cr',Head='head.cr',Shoulder='shoulder.cr',UpperArm='upper_arm.cr',LowerArm='forearm.cr',Fist='hand.cr',UpperLeg='thigh.cr',LowerLeg='shin.cr',Foot='tarsal.cr'),toe='toe.cr',ded='^(finger|thumb)',curl=(-1,0,0),ang=(30,45)),
'priest':dict(f=D+'the-dark-priest/dark%20priest%20game.blend',arm='metarig',mesh='^(mantle|robe|stripes|helmet|body)$',tri=7000,
 m=[('^hips','Hips'),('^spine','Abdomen'),('^chest','Torso'),('^neck','Neck'),('^(head|left eye|right eye|lip)','Head'),('^shoulder','Shoulder'),('^upper_arm','UpperArm'),('^forearm','LowerArm'),('^(hand|palm|f_|thumb)','Fist'),('^thigh','UpperLeg'),('^shin','LowerLeg'),('^(foot|toe)','Foot')],
 j=dict(Body='hips',Hips='hips',Abdomen='spine',Torso='chest',Neck='neck',Head='head',Shoulder='shoulder',UpperArm='upper_arm',LowerArm='forearm',Fist='hand',UpperLeg='thigh',LowerLeg='shin',Foot='foot'),toe='toe',ded='^(f_|thumb)',curl=None,ang=(30,40)),
'sinbad':dict(f=D+'sinbad-the-ogre/sinbad_blender.zip_x/Sinbad.blend',arm='Armature',mesh='^Sinbad$',tri=6800,uv='UVTex',fora='Sheaths',
 m=[('^(Root|Waist)','Hips'),('^Stomach','Abdomen'),('^Chest','Torso'),('^Neck','Neck'),('^(Head|Jaw|LowerLip|Tongue|UpperLip|Cheek|Brow|Eye)','Head'),('^Clavicle','Shoulder'),('^Humerus','UpperArm'),('^Ulna','LowerArm'),('^(Hand|Thumb|Index|Middle|Ring|Pinky|Handle)','Fist'),('^(Thigh|Femur)','UpperLeg'),('^(Calf|Shin|Tibia)','LowerLeg'),('^(Foot|Toe)','Foot')],
 j=dict(Body='Waist',Hips='Waist',Abdomen='Stomach',Torso='Chest',Neck='Neck',Head='Head',Shoulder='Clavicle',UpperArm='Humerus',LowerArm='Ulna',Fist='Hand',UpperLeg='Thigh',LowerLeg='Calf',Foot='Foot'),toe='Toe',ded='Prox|Med|Dist',curl=None,ang=(22,32)),
'sintel':dict(f=D+'model-sintel.blend',arm=None,mesh='^(MainMesh|Hair|Pouch|Belt)$',tri=7600,
 jj=dict(Body=(0,.04,.93),Hips=(0,.04,.93),Abdomen=(0,.035,1.0),Torso=(0,.04,1.14),Neck=(0,.075,1.40),Head=(0,.065,1.47),Shoulder=(.03,.09,1.355),UpperArm=(.135,.1,1.345),LowerArm=(.36,.1,1.32),Fist=(.565,.09,1.33),UpperLeg=(.08,.04,.9),LowerLeg=(.075,.015,.5),Foot=(.085,.085,.1)),toe=(.1,-.07,.03))}
k=sys.argv[1];C=R[k];bpy.ops.wm.open_mainfile(filepath=C['f'],use_scripts=False);S=bpy.context.scene
if len(sys.argv)>2:C['tri']=int(sys.argv[2])
SUB={'orc':2,'sinbad':1,'dwarf':1,'priest':1}.get(k,0)
LADO=['L','R'];JB=['Body','Hips','Abdomen','Torso','Neck','Head'];JL=['Shoulder','UpperArm','LowerArm','Fist','UpperLeg','LowerLeg','Foot']
OS=JB+[a+l for a in JL for l in LADO]
obs=[o for o in bpy.data.objects if o.type=='MESH' and re.search(C['mesh'],o.name)]
for o in obs:
    if o.name not in S.collection.all_objects:S.collection.objects.link(o)
    o.hide_viewport=False;o.hide_set(False)
J={}
if C['arm']:
    A=bpy.data.objects[C['arm']];MW=A.matrix_world;B={b.name:b for b in A.data.bones}
    def acha(n,l=None):
        if l:
            S_={'L':'Left','R':'Right'}[l];c=[n.format(S=S_)] if '{S}' in n else [n+'.'+l]
        else:c=[n]
        for x in c:
            if x in B:return B[x]
        raise SystemExit(f'sem osso {c}: '+' '.join(B))
    for b in JB:J[b]=MW@acha(C['j'][b]).head_local
    for b in JL:
        for l in LADO:J[b+l]=MW@acha(C['j'][b],l).head_local
    for l in LADO:J['toe'+l]=MW@acha(C['toe'],l).head_local
    if k=='orc':
        for l in LADO:s=1 if l=='L' else -1;J['LowerLeg'+l]=MW@B['lowerleg.'+l].head_local;J['toe'+l]=MW@B['toes.'+l].head_local
    def osso(n):
        l='L' if re.search(r'(\.L|_L)$|^Left|^LHip|^LTh',n) else 'R' if re.search(r'(\.R|_R)$|^Right|^RHip|^RTh',n) else ''
        for a,b in MAPA(C['m']):
            if a.search(n):return b+(l if b in JL else '')
    MB={n:osso(n) for n in B}
    # punho fechado
    DM={};ax={}
    if C.get('ded'):
        rd=re.compile(C['ded'])
        for l in LADO:
            pass
        for b in A.data.bones:
            p=DM.get(b.parent.name) if b.parent else None;m=p or Matrix()
            if b.name in C.get('gira',{}):
                g,sobe=C['gira'][b.name];h=MW@b.head_local;m=m@(Matrix.Translation(h+Vector(sobe))@Matrix.Rotation(np.radians(g),4,'X')@Matrix.Translation(-h))
            if rd.search(b.name):
                h=MW@b.head_local;t=MW@b.tail_local;d=(t-h).normalized();ld='L' if (osso(b.name) or '').endswith('L') else 'R'
                w=J['Fist'+ld];fo=(w-J['LowerArm'+ld]).normalized();dedao='humb' in b.name
                if C['curl']:c=Vector(C['curl']);c.x*=1 if ld=='L' else -1
                else:c=(J['Body']-w);c=(c-fo*c.dot(fo));c.z=min(c.z,0);c.normalize()
                e=d.cross(c)
                if e.length>.05:
                    a=C['ang'][0 if re.search(r'01|_a|Base|Prox',b.name) else 1]*(.45 if dedao else 1);m=m@(Matrix.Translation(h)@Matrix.Rotation(np.radians(a),4,e.normalized())@Matrix.Translation(-h))
            DM[b.name]=m
        for n in list(J):
            o_=next((x for x in B if (MW@B[x].head_local-J[n]).length<1e-5 and MB[x] and (MB[x]==n or n[:3]=='toe' or n in('Neck','Head'))),None)
            if o_ and C.get('gira') and n[:3]!='toe':pb=B[o_].parent;J[n]=(DM[o_] if o_ in C['gira'] else DM[pb.name] if pb else Matrix())@J[n]
else:
    for b in JB:J[b]=Vector(C['jj'][b])
    for b in JL:
        for l in LADO:v=C['jj'][b];J[b+l]=Vector((v[0]*(1 if l=='L' else -1),v[1],v[2]))
    for l in LADO:v=C['toe'];J['toe'+l]=Vector((v[0]*(1 if l=='L' else -1),v[1],v[2]))
    a=bpy.data.armatures.new('a');A=bpy.data.objects.new('a',a);S.collection.objects.link(A);bpy.context.view_layer.objects.active=A;bpy.ops.object.mode_set(mode='EDIT')
    ponta={'Hips':J['Abdomen'],'Abdomen':J['Torso'],'Torso':J['Neck'],'Neck':J['Head'],'Head':Vector((0,.06,1.66))}
    for l in LADO:
        s=1 if l=='L' else -1;ponta.update({'Shoulder'+l:J['UpperArm'+l],'UpperArm'+l:J['LowerArm'+l],'LowerArm'+l:J['Fist'+l],'Fist'+l:Vector((s*.72,.09,1.31)),'UpperLeg'+l:J['LowerLeg'+l],'LowerLeg'+l:J['Foot'+l],'Foot'+l:Vector((s*.105,-.11,.02))})
    for n,t in ponta.items():b=a.edit_bones.new(n);b.head=J[n];b.tail=t
    bpy.ops.object.mode_set(mode='OBJECT')
    MB={n:n for n in ponta};DM={}
    for o in obs:o.vertex_groups.clear();o.parent=None
    bpy.ops.object.select_all(action='DESELECT')
    # cabelo, bolsa e cinto: um osso só ou o mesmo automático
    for o in obs:o.select_set(True)
    A.select_set(True);bpy.context.view_layer.objects.active=A;bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    for o in obs:
        if o.name=='Hair':
            o.vertex_groups.clear();o.vertex_groups.new(name='Head').add(range(len(o.data.vertices)),1,'REPLACE')
        if o.name in('Pouch','Belt'):
            o.vertex_groups.clear();o.vertex_groups.new(name='Hips').add(range(len(o.data.vertices)),1,'REPLACE')
from mathutils.bvhtree import BVHTree
from mathutils.geometry import barycentric_transform
nomes=[];tot=0
def limpa(o):
    for m in list(o.modifiers):o.modifiers.remove(m)
    if o.data.shape_keys:
        for q in o.data.shape_keys.key_blocks:q.value=0
def subdivide(o,n):
    if not n or o.name=='Hair':return
    # quina de metal e borda aberta continuam vivas; o resto fica redondo
    import bmesh
    b=bmesh.new();b.from_mesh(o.data);bmesh.ops.remove_doubles(b,verts=b.verts,dist=max(o.dimensions)*2e-5);cr=b.edges.layers.float.get('crease_edge') or b.edges.layers.float.new('crease_edge')
    duro=[bool(m and re.search('metal|Spikes|Gold',m.name)) for m in o.data.materials]
    for e in b.edges:
        d=[f.material_index<len(duro) and duro[f.material_index] for f in e.link_faces];a=e.calc_face_angle(0) if len(e.link_faces)==2 else 0
        e[cr]=1 if (d and all(d) and (k=='orc' or a>.6)) else .85 if len(set(f.material_index for f in e.link_faces))>1 else 0
    # ponta fina (presa, orelha, espinho) não encolhe
    cv=b.verts.layers.float.get('crease_vert') or b.verts.layers.float.new('crease_vert')
    for v in b.verts:
        if not v.is_boundary and v.link_loops and sum(l.calc_angle() for l in v.link_loops)<3.6:
            v[cv]=1
            for e in v.link_edges:e[cr]=max(e[cr],.6)
    for f in b.faces:f.smooth=True
    b.to_mesh(o.data);b.free();m=o.modifiers.new('s','SUBSURF');m.subdivision_type='CATMULL_CLARK';m.levels=m.render_levels=n
def reduz(o,razao):
    nt=sum(len(p.vertices)-2 for p in o.data.polygons)*(4**SUB if o.name!='Hair' else 1)
    if k=='sintel' and o.name=='MainMesh':
        # rosto fica com mais detalhe
        g=o.vertex_groups.new(name='zRED');hz=1.42
        for v in o.data.vertices:g.add([v.index],0.25 if (o.matrix_world@v.co).z>hz else 1,'REPLACE')
        d=o.modifiers.new('d','DECIMATE');d.ratio=C.get('rs',.2);d.vertex_group='zRED';d.vertex_group_factor=1
    elif o.name!='Hair' and razao<1:d=o.modifiers.new('d','DECIMATE');d.ratio=razao if nt>600 else max(razao,.8)
def colhe(o,alto=None):
    bpy.context.view_layer.update();e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());me=e.to_mesh();me.calc_loop_triangles();mw=o.matrix_world;nm=mw.to_3x3().inverted().transposed();gn=[g.name for g in o.vertex_groups];flip=mw.determinant()<0
    VP=[];VW=[];VR=[];VO=[]
    for v in me.vertices:
        p=mw@v.co
        if o.name=='Hair':h_=Vector((0,.055,1.56));p=h_+(p-h_)*1.09+Vector((0,0,.006))
        VO.append(p.copy());w=np.zeros(len(OS));q=Vector((0,0,0));t=0;R3=Matrix.Diagonal((0,0,0))
        for g in v.groups:
            n=gn[g.group];b=MB.get(n)
            if g.weight>1e-4 and b in OS:
                w[OS.index(b)]+=g.weight;t+=g.weight;q+=((DM[n]@p) if n in DM else p)*g.weight;R3+=(DM[n].to_3x3() if n in DM else Matrix.Identity(3))*g.weight
        if t:p=q/t;w/=t;R3=R3*(1/t)
        else:
            z=min(J,key=lambda x:(J[x]-p).length if x in OS else 9e9);w[OS.index(z)]=1;R3=Matrix.Identity(3)
        VP.append(p);VW.append(w);VR.append(R3)
    uv=me.uv_layers.get(C['uv']) if C.get('uv') else (me.uv_layers.active or me.uv_layers[0]);cn=me.corner_normals
    P=[];N=[];N0=[];O=[];U=[];Wt=[];M=[]
    for t in me.loop_triangles:
        mt=o.data.materials[t.material_index].name if o.data.materials and o.data.materials[t.material_index] else '-'
        if C.get('fora') and re.search(C['fora'],mt):continue
        if mt not in nomes:nomes.append(mt)
        ls=list(t.loops);ls=ls[::-1] if flip else ls;mi=nomes.index(mt);vi=[me.loops[i].vertex_index for i in ls];ns=[(nm@cn[i].vector).normalized() for i in ls]
        if alto:
            # sombra lisa da malha cheia no modelo leve
            ce=sum((VO[a] for a in vi),Vector())/3;fn=(VO[vi[1]]-VO[vi[0]]).cross(VO[vi[2]]-VO[vi[0]])
            if fn.length>0:
                fn.normalize();fn=fn if fn.dot(ns[0]+ns[1]+ns[2])>=0 else -fn
                for c,a in enumerate(vi):
                    x=alto[0].get(mi)
                    if not x:continue
                    pt=VO[a].lerp(ce,.06);d0=x[0].find_nearest(pt)[3]
                    if d0 is None:continue
                    # em pano fino a face mais perto pode ser a do avesso: fica com a primeira virada para o mesmo lado
                    for l,_,f,_ in sorted(x[0].find_nearest_range(pt,d0*1.5+max(o.dimensions)*.004),key=lambda q:q[3]):
                        r=barycentric_transform(l,*x[1][f],*x[2][f])
                        if r.length>.1 and r.normalized().dot(fn)>.45:ns[c]=r.normalized();break
        for i,a,n in zip(ls,vi,ns):
            r=(VR[a]@n);P.append(VP[a]);O.append(VO[a]);N0.append(n);N.append(r.normalized() if r.length>1e-6 else n);U.append(tuple(uv.uv[i].vector));Wt.append(VW[a]);M.append(mi)
    return P,N,U,Wt,M,O,N0
def arvore(c):
    d={}
    for i in range(0,len(c[0]),3):
        x=d.setdefault(c[4][i],([],[]));x[0].append(c[5][i:i+3]);x[1].append(c[6][i:i+3])
    return ({m:(BVHTree.FromPolygons([v for t in a for v in t],[(i,i+1,i+2) for i in range(0,len(a)*3,3)]),a,n) for m,(a,n) in d.items()},)
A_=[[] for _ in range(5)];B_=[[] for _ in range(5)]
for o in obs:limpa(o);tot+=sum(len(p.vertices)-2 for p in o.data.polygons)*(4**SUB if o.name!='Hair' else 1)
razao=min(1,C['tri']/tot)
for o in obs:
    subdivide(o,SUB);a=colhe(o);reduz(o,razao);b=colhe(o,arvore(a))
    for x,y in zip(A_,a):x.extend(y)
    for x,y in zip(B_,b):x.extend(y)
def grava(f,q):
    P,N,U,Wt,M=q;np.savez(f,P=np.array([tuple(p) for p in P]),N=np.array([tuple(p) for p in N]),U=np.array(U),W=np.array(Wt),M=np.array(M),os=np.array(OS),J=json.dumps({a:list(b) for a,b in J.items()}),mats=json.dumps(nomes))
grava(k+'_alto.npz',A_);grava(k+'.npz',B_);print('OK',k,'tri',len(B_[0])//3,'de',len(A_[0])//3,nomes)
