# Copyright (c) 2026 My Room Labs - Meus esboços. Todos os direitos reservados. Fora da licença MIT: veja LICENSE-SUPREMO.md
# uso: python monta.py saida.blend  -> Mecha com esqueleto, armas e pose, pronto para abrir no Blender
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pose import *
def esqueleto():
    """Junta as peças por osso e prende num esqueleto."""
    a = bpy.data.armatures.new('Esqueleto'); arm = bpy.data.objects.new('Guara', a); bpy.context.collection.objects.link(arm); bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT'); filho = {'Hips': 'Abdomen', 'Abdomen': 'Torso', 'Torso': 'Head'}
    for l in 'LR': filho |= {'Shoulder'+l: 'UpperArm'+l, 'UpperArm'+l: 'LowerArm'+l, 'LowerArm'+l: 'Fist'+l, 'UpperLeg'+l: 'LowerLeg'+l, 'LowerLeg'+l: 'Foot'+l}
    for b, p in PAI.items():
        e = a.edit_bones.new(b); e.head = JUNTAS[b]; j = V(JUNTAS[b])
        e.tail = JUNTAS[filho[b]] if b in filho else j+V((0, 0, .8) if b == 'Head' else (0, -.8, -.2) if 'Foot' in b else (0, 0, -.5))
        if p: e.parent = a.edit_bones[p]
    e = a.edit_bones.new('Arma'); e.head = (0, 0, 0); e.tail = (0, -1, 0); e = a.edit_bones.new('Escudo'); e.head = (0, 0, 0); e.tail = (0, 0, -1)
    bpy.ops.object.mode_set(mode='OBJECT'); a.display_type = 'STICK'; arm.show_in_front = True; objs = []; grupos = {}
    for o in PECAS: grupos.setdefault(o['osso'], []).append(o)
    for b in list(PAI)+['Arma', 'Escudo']:
        q = grupos.get(b)
        if not q: continue
        with bpy.context.temp_override(active_object=q[0], object=q[0], selected_objects=q, selected_editable_objects=q): bpy.ops.object.join()
        o = q[0]; o.name = 'G_'+b; o.data.name = o.name; g = o.vertex_groups.new(name=b); g.add(range(len(o.data.vertices)), 1, 'REPLACE'); o.parent = arm; o.modifiers.new('Esqueleto', 'ARMATURE').object = arm; objs.append(o)
        for k in ('osso', 'mat', 'bev', 'seg', 'ang', 'tom', 'duro'):
            if k in o: del o[k]
    PECAS.clear(); return arm, objs
def posa(arm, W, X, quadro=None):
    D = {b: W[b] @ T(*JUNTAS[b]).inverted() for b in W} | X; P = {}
    for b in arm.data.bones:
        P[b.name] = D[b.name] @ b.matrix_local; pb = arm.pose.bones[b.name]; p = b.parent
        pb.matrix_basis = ((P[p.name] @ p.matrix_local.inverted() @ b.matrix_local) if p else b.matrix_local).inverted() @ P[b.name]
if __name__ == '__main__':
    limpa(); materiais(); corpo(); fuzil(); escudo(); fecha(); arm, objs = esqueleto(); W, X = heroi(); posa(arm, W, X); cena()
    bpy.context.scene.camera.location = (0, -24, 2.2); bpy.context.scene.camera.rotation_euler = (V((.1, 0, 4.45))-V((0, -24, 2.2))).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera.data.lens = 74; bpy.context.scene.camera.parent.rotation_euler = (0, 0, math.radians(14))
    s = bpy.context.scene; s.camera.data.sensor_fit = 'VERTICAL'; s.camera.data.sensor_height = 30; s.render.resolution_x, s.render.resolution_y = 1300, 1600; s.cycles.samples = 48
    print('triângulos', sum(len(p.vertices)-2 for o in objs for p in o.data.polygons)); bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(sys.argv[1]), compress=True)
