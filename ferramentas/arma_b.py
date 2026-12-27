# extrai cada arma: triângulos no espaço glTF (y para cima) + material por triângulo
import bpy,sys,json,math
import numpy as np
from mathutils import Matrix
cfg=json.loads(sys.argv[-2]);out=sys.argv[-1];src=cfg['f']
bpy.ops.wm.read_factory_settings(use_empty=True);l=src.lower()
if l.endswith('.blend'):bpy.ops.wm.open_mainfile(filepath=src,use_scripts=False,load_ui=False)
elif l.endswith('.fbx'):bpy.ops.import_scene.fbx(filepath=src)
elif l.endswith('.gltf') or l.endswith('.glb'):bpy.ops.import_scene.gltf(filepath=src)
else:bpy.ops.wm.obj_import(filepath=src)
sc=bpy.context.scene;obs=[o for o in sc.objects if o.type=='MESH' and o.name not in cfg.get('sem',[]) and (not cfg.get('so') or o.name in cfg['so'])]
for n,v in cfg.get('poe',{}).items():
    for i in range(3):sc.objects[n].location[i]+=v[i]
tot=0
for o in obs:o.data.calc_loop_triangles();tot+=len(o.data.loop_triangles)
P=[];N=[];U=[];M=[];mats=[]
C=Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,0),(0,0,0,1)))
for o in obs:
    for m in list(o.modifiers):
        if m.type in('SUBSURF','ARMATURE'):o.modifiers.remove(m)
    if cfg.get('max') and tot>cfg['max']:
        d=o.modifiers.new('d','DECIMATE');d.ratio=cfg['max']/tot;d.use_collapse_triangulate=True
dg=bpy.context.evaluated_depsgraph_get()
for o in obs:
    e=o.evaluated_get(dg);me=e.to_mesh();me.calc_loop_triangles();mw=C@o.matrix_world;nm=mw.to_3x3().inverted().transposed();fl=mw.determinant()<0
    uv=me.uv_layers.active.data if me.uv_layers else None
    # quinas acima de 40 graus ficam vivas
    pn=me.polygon_normals;cn=me.corner_normals
    ms=[]
    for m in o.data.materials:
        k=m.name if m else '-';im=None;c=[.5,.5,.5]
        if m:
            c=list(m.diffuse_color[:3])
            if m.use_nodes:
                for n in m.node_tree.nodes:
                    if n.type=='BSDF_PRINCIPLED':c=list(n.inputs['Base Color'].default_value[:3])
                    if n.type=='TEX_IMAGE' and n.image:im=im or n.image.name
        if k not in [x[0] for x in mats]:mats.append([k,c,im])
        ms.append([x[0] for x in mats].index(k))
    if not ms:
        if '-' not in [x[0] for x in mats]:mats.append(['-',[.5,.5,.5],None])
        ms=[[x[0] for x in mats].index('-')]
    for t in me.loop_triangles:
        ix=[0,2,1] if fl else [0,1,2]
        for i in ix:
            lp=t.loops[i];v=mw@me.vertices[t.vertices[i]].co;a=cn[lp].vector;P.append(v[:])
            b=pn[t.polygon_index].vector
            if a.length<.1 or a.dot(b)<.8 or cfg.get('duro'):a=b
            N.append((nm@a).normalized()[:]);U.append(uv[lp].uv[:] if uv else (0,0))
        M.append(ms[min(t.material_index,len(ms)-1)])
for i in bpy.data.images:
    if i.packed_file:
        try:i.save(filepath=out+'_'+''.join(q if q.isalnum() else '_' for q in i.name)+'.png')
        except Exception as x:print('img',i.name,x)
np.savez(out+'.npz',P=np.array(P,np.float32),N=np.array(N,np.float32),U=np.array(U,np.float32),M=np.array(M),mats=np.array(json.dumps(mats)))
p=np.array(P);u=np.array(U);print('==',out.split('/')[-1],len(M),'tris','de',tot,'min',p.min(0).round(2),'max',p.max(0).round(2),'uv',u.min(0).round(2),u.max(0).round(2),mats)
