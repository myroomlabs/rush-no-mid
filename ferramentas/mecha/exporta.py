# uso: python exporta.py <pasta do campeoes_monta.py> <pasta das cores>  -> supremo.npz (malha com ossos) e uma imagem de cor por material
import sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from esguio import *
from mathutils.bvhtree import BVHTree
saida, cores = sys.argv[1:3]; os.makedirs(cores, exist_ok=True)
E, _, neutro, _ = MODELOS['mescla']; MODO['jogo'] = True; limpa(); corpo({**neutro, 'rt': (0, 0, 0), 'fechae': 72, 'fechad': 72}, E)
obs = [o for o in bpy.data.objects if o.type == 'MESH']; mats = list(E['cores']); J = MODO['juntas']
ossos = ['Hips', 'Abdomen', 'Torso', 'Head']+[b+l for l in 'LR' for b in ('Shoulder', 'UpperArm', 'LowerArm', 'Fist', 'UpperLeg', 'LowerLeg', 'Foot')]
vs, fs = [], []
for o in obs: b = len(vs); vs += [v.co.copy() for v in o.data.vertices]; fs += [[b+i for i in p.vertices] for p in o.data.polygons]
arv = BVHTree.FromPolygons(vs, fs)
raios = [V((math.cos(i*2.4)*math.sqrt(1-((i+.5)/20)**2), math.sin(i*2.4)*math.sqrt(1-((i+.5)/20)**2), (i+.5)/20)) for i in range(20)]
def luz(p, n):  # quanto do céu o ponto enxerga, para escurecer as frestas
    q = V((0, 0, 1)).rotation_difference(n); return sum(arv.ray_cast(p+n*.004, q @ r, .22)[0] is None for r in raios)/len(raios)
P, N, U, W, M = [], [], [], [], []
za, zt = J['Abdomen'][2], J['Torso'][2]
for o in obs:
    me = o.data; me.calc_loop_triangles(); cn = me.corner_normals; z = [v.co.z for v in me.vertices]; z0, dz = min(z), max(z)-min(z) or 1; mi = mats.index(o.name.split('.')[0]); me_ao = {}
    for t in me.loop_triangles:
        for li, vi in zip(t.loops, t.vertices):
            p, n = me.vertices[vi].co, cn[li].vector; ch = (vi, round(n.x, 1), round(n.y, 1), round(n.z, 1))
            if ch not in me_ao: me_ao[ch] = luz(p, n)
            w = np.zeros(len(ossos))
            if o['osso'] == 'Torso': k = min(1, max(0, (p.z-za)/(zt-za))); w[ossos.index('Torso')] = k; w[ossos.index('Abdomen')] = 1-k
            else: w[ossos.index(o['osso'])] = 1
            P.append(tuple(p)); N.append(tuple(n)); U.append((me_ao[ch], (p.z-z0)/dz)); W.append(w); M.append(mi)
for m in mats:  # esquerda escura, direita clara; base mais fechada, topo mais claro
    h = E['cores'][m][0]; c = np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], float); aceso = m in ('luz', 'olho')
    x = np.linspace(0, 1, 128)[None, :, None]; y = np.linspace(1, 0, 128)[:, None, None]
    im = c*(1 if aceso else (.42+.68*x)*(.84+.3*y)) + (0 if aceso else 16*x*y)
    Image.fromarray(np.clip(np.broadcast_to(im, (128, 128, 3)), 0, 255).astype(np.uint8)).save(f'{cores}/{m}.png')
np.savez(f'{saida}/supremo.npz', P=np.array(P), N=np.array(N), U=np.array(U), W=np.array(W), M=np.array(M), os=np.array(ossos), J=json.dumps(J), mats=json.dumps(mats))
print('triângulos', len(P)//3)
