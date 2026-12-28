# Copyright (c) 2026 My Room Labs - Meus esboços. Todos os direitos reservados. Fora da licença MIT: veja LICENSE-SUPREMO.md
# uso: python exporta.py <pasta>  -> supremo.npz (malha leve com ossos) e as texturas cor, normal, rm (oclusão, rugosidade, metal) e pele
import sys, os, json, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cena import *
import numpy as np
saida = sys.argv[1]; L = int(sys.argv[2]) if len(sys.argv) > 2 else 2048; os.makedirs(saida, exist_ok=True)
def junta_tudo(nome):
    q = list(PECAS); ATIVO = q[0]
    with bpy.context.temp_override(active_object=ATIVO, object=ATIVO, selected_objects=q, selected_editable_objects=q): bpy.ops.object.join()
    ATIVO.name = nome; PECAS.clear(); return ATIVO
limpa(); materiais(); corpo(); fecha(); alto = junta_tudo('alto')
LEVE['on'] = True; corpo()
ossos = list(PAI)
for o in PECAS:
    me = o.data; me.materials.clear(); me.materials.append(MATS['quadro']); me.attributes.new('osso', 'INT', 'POINT').data.foreach_set('value', [ossos.index(o['osso'])]*len(me.vertices))
# faces que nenhum raio alcança de fora, tapadas por peças do mesmo osso, não vão para o jogo
raios = [V((math.cos(i*2.4)*math.sqrt(1-((i+.5)/48)**2), math.sin(i*2.4)*math.sqrt(1-((i+.5)/48)**2), (i+.5)/48)) for i in range(48)]; fora = 0
for b in ossos:
    q = [o for o in PECAS if o['osso'] == b]; vs, fs = [], []
    for o in q: k = len(vs); vs += [v.co.copy() for v in o.data.vertices]; fs += [[k+i for i in p.vertices] for p in o.data.polygons]
    arv = BVHTree.FromPolygons(vs, fs)
    for o in q:
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.triangulate(bm, faces=bm.faces); some = []
        for f in bm.faces:
            c = f.calc_center_median(); g = V((0, 0, 1)).rotation_difference(f.normal)
            if not any(arv.ray_cast(p+f.normal*.004, g @ r, 4)[0] is None for p in [c]+[c.lerp(v.co, .85) for v in f.verts]+[c.lerp((f.verts[i].co+f.verts[i-1].co)/2, .85) for i in range(3)] for r in raios): some.append(f)
        fora += len(some); bmesh.ops.delete(bm, geom=some, context='FACES'); bm.to_mesh(o.data); bm.free()
print('escondidas', fora)
leve = junta_tudo('leve'); me = leve.data; bpy.context.view_layer.objects.active = leve
for p in me.polygons: p.use_smooth = True
bpy.ops.object.select_all(action='DESELECT'); leve.select_set(True)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.quads_convert_to_tris()
bpy.ops.uv.smart_project(angle_limit=math.radians(40), island_margin=.001, area_weight=0); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=.0016, rotate=True, shape_method='CONVEX'); bpy.ops.object.mode_set(mode='OBJECT')
me.set_sharp_from_angle(angle=math.radians(38))
print('leve', len(me.polygons), 'triângulos; alto', sum(len(p.vertices)-2 for p in alto.data.polygons))
alvo = bpy.data.materials.new('alvo'); alvo.use_nodes = True; no = alvo.node_tree.nodes.new('ShaderNodeTexImage'); alvo.node_tree.nodes.active = no; me.materials[0] = alvo
s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.use_denoising = False; b = s.render.bake; b.use_selected_to_active = True; b.cage_extrusion = .03; b.max_ray_distance = .1; b.margin = 4; b.use_cage = False
alto.select_set(True); leve.select_set(True); bpy.context.view_layer.objects.active = leve
def liga(f):   # troca a saída dos materiais por uma emissão com o valor pedido
    for n, v in SAIDA.items():
        nt = MATS[n].node_tree; e = nt.nodes.get('EMI') or nt.nodes.new('ShaderNodeEmission'); e.name = 'EMI'; c = f(n, v, nt)
        for l in list(e.inputs[0].links): nt.links.remove(l)
        if isinstance(c, (list, tuple)): e.inputs[0].default_value = c
        else: nt.links.new(c, e.inputs[0])
        nt.links.new(e.outputs[0], nt.nodes['Material Output'].inputs[0])
def orm(n, v, nt):
    x = nt.nodes.new('ShaderNodeCombineXYZ')
    for i, k in ((0, v[3]), (1, v[1]), (2, v[2])):
        if isinstance(k, (int, float)): x.inputs[i].default_value = k
        else: nt.links.new(k, x.inputs[i])
    return x.outputs[0]
def assa(nome, tipo, am, cor):
    t = time.time(); im = bpy.data.images.new(nome, L, L); im.colorspace_settings.name = 'sRGB' if cor else 'Non-Color'; no.image = im; s.cycles.samples = am; bpy.ops.object.bake(type=tipo)
    im.filepath_raw = f'{saida}/{nome}.png'; im.file_format = 'PNG'; im.save(); print(nome, round(time.time()-t, 1), 's', flush=True)
liga(lambda n, v, nt: v[0]); assa('cor', 'EMIT', 12, 1)
liga(orm); assa('rm', 'EMIT', 12, 0)
liga(lambda n, v, nt: (0, 0, 0, 1) if n in ('azul', 'marinho') else (1, 1, 1, 1) if n in LUZ else (.7, .7, .7, 1)); assa('pele', 'EMIT', 1, 0)
assa('normal', 'NORMAL', 4, 0)
J = {k: list(v) for k, v in JUNTAS.items()}; J['Body'] = J['Hips']; J['Neck'] = [0, .04, 7.4]
for l, sx in (('L', 1), ('R', -1)): J['toe'+l] = [JUNTAS['Foot'+l][0], -.9, .1]
co = np.array([v.co for v in me.vertices]); vi = np.array([l.vertex_index for l in me.loops]); os_ = np.array([d.value for d in me.attributes['osso'].data])
N = np.array([n.vector for n in me.corner_normals]); U = np.array([d.uv for d in me.uv_layers.active.data]); W = np.eye(len(ossos))[os_[vi]]
# a cintura divide o peso entre os vizinhos, para o tronco dobrar macio
np.savez(f'{saida}/supremo.npz', P=co[vi], N=N, U=U, W=W, M=np.zeros(len(vi), int), os=np.array(ossos), J=json.dumps(J), mats=json.dumps(['*']))
