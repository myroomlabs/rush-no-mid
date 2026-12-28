# Copyright (c) 2026 My Room Labs - Meus esboços. Todos os direitos reservados. Fora da licença MIT: veja LICENSE-SUPREMO.md
# Peças de armadura por script no Blender (bpy). Frente = -Y, cima = +Z, direita do mecha = -X, em metros.
import bpy, bmesh, math, random
from mathutils import Matrix, Vector as V
from mathutils.bvhtree import BVHTree

T = lambda x=0, y=0, z=0: Matrix.Translation((x, y, z))
def R(x=0, y=0, z=0):
    r = math.radians
    return Matrix.Rotation(r(z), 4, 'Z') @ Matrix.Rotation(r(y), 4, 'Y') @ Matrix.Rotation(r(x), 4, 'X')
ESP = Matrix.Diagonal((-1, 1, 1, 1))
PECAS = []            # tudo o que foi criado
ATUAL = {'osso': 'Hips', 'M': Matrix(), 's': 1}   # osso dono, quadro local e lado (1 esquerda, -1 direita)
MATS = {}
LEVE = {'on': False}   # versão do navegador: só os volumes; recortes, parafusos e letras vão para a textura
rnd = random.Random(7)

def limpa():
    bpy.ops.wm.read_factory_settings(use_empty=True); PECAS.clear(); MATS.clear()

def em(osso, M, s=1):
    """Passa a montar no osso dado; com s=-1 a peça sai espelhada."""
    ATUAL.update(osso=osso, M=M @ (ESP if s < 0 else Matrix()), s=s)

def cria(bm, mat, bev, seg=1, ang=13):
    if LEVE['on']:
        c = [v.co for v in bm.verts]; d = [max(v[i] for v in c)-min(v[i] for v in c) for i in range(3)]
        if math.hypot(*d) < .15 or mat in ('branco', 'laranja', 'preto'): bm.free(); return None
        bev = 0
    me = bpy.data.meshes.new(mat); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(mat, me); bpy.context.collection.objects.link(o)
    me.materials.append(MATS[mat]); o['osso'] = ATUAL['osso']; o['mat'] = mat; o['bev'] = bev; o['seg'] = seg; o['ang'] = ang
    o['tom'] = rnd.uniform(-1, 1); PECAS.append(o); return o

def casca(pts, mat, bev=.018, M=Matrix(), sim=False, seg=1):
    """Casco convexo dos pontos. sim: repete os pontos espelhados em X."""
    if sim: pts = list(pts)+[(-p[0], p[1], p[2]) for p in pts if abs(p[0]) > 1e-6]
    bm = bmesh.new(); W = ATUAL['M'] @ M
    vs = [bm.verts.new(W @ V(p)) for p in pts]
    r = bmesh.ops.convex_hull(bm, input=vs)
    sobra = [g for g in set(r['geom_interior']+r['geom_unused']) if isinstance(g, bmesh.types.BMVert)]
    bmesh.ops.delete(bm, geom=sobra, context='VERTS')
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(1.5), verts=bm.verts, edges=bm.edges)
    return cria(bm, mat, bev, seg)

def loft(secs, mat, bev=.018, M=Matrix(), seg=1):
    """Pilha de seções octogonais (z, meia largura, meia profundidade, chanfro, cx, cy)."""
    bm = bmesh.new(); W = ATUAL['M'] @ M; aneis = []
    for s in secs:
        z, w, d, c, cx, cy = tuple(s)+(None, 0, 0)[len(s)-3:]
        c = min(w, d)*.35 if c is None else min(c, w*.98, d*.98)
        aneis.append([bm.verts.new(W @ V((x+cx, y+cy, z))) for x, y in ((w-c, -d), (w, -d+c), (w, d-c), (w-c, d), (-w+c, d), (-w, d-c), (-w, -d+c), (-w+c, -d))])
    for a, b in zip(aneis, aneis[1:]):
        for j in range(8): k = (j+1) % 8; bm.faces.new((a[j], a[k], b[k], b[j]))
    bm.faces.new(aneis[0][::-1]); bm.faces.new(aneis[-1])
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(1), verts=bm.verts, edges=bm.edges)
    return cria(bm, mat, bev, seg)

def perfil(pts, w, mat, bev=.018, M=Matrix(), enc=.0, borda=None):
    """Silhueta lateral (y, z) com largura 2w em X. As laterais recuam 'enc' para dentro numa faixa 'borda'."""
    bm = bmesh.new(); W = ATUAL['M'] @ M; n = len(pts)
    P = [V((p[0], p[1])) for p in pts]; area = sum(P[i].x*P[(i+1) % n].y-P[(i+1) % n].x*P[i].y for i in range(n)); sg = 1 if area > 0 else -1
    D = []
    for i in range(n):
        a = (P[i]-P[i-1]).normalized(); b = (P[(i+1) % n]-P[i]).normalized(); na = V((-a.y, a.x))*sg; nb = V((-b.y, b.x))*sg
        m = (na+nb); m = m/max(.35, m.dot(na)); D.append(P[i]+m*enc)
    borda = borda or enc
    cam = [(-w, D), (-w+borda, P), (w-borda, P), (w, D)] if enc else [(-w, P), (w, P)]
    an = [[bm.verts.new(W @ V((x, p[0], p[1]))) for p in Q] for x, Q in cam]
    for a, b in zip(an, an[1:]):
        for j in range(n): k = (j+1) % n; bm.faces.new((a[j], a[k], b[k], b[j]))
    bm.faces.new(an[0]); bm.faces.new(an[-1][::-1])
    return cria(bm, mat, bev)

def caixa(x, y, z, mat, M=Matrix(), bev=.014, c=0):
    return loft([(-z/2, x/2, y/2, c or .0001), (z/2, x/2, y/2, c or .0001)], mat, bev, M) if c else casca([(a*x/2, b*y/2, d*z/2) for a in (-1, 1) for b in (-1, 1) for d in (-1, 1)], mat, bev, M)

def torno(perf, mat, M=Matrix(), n=16, bev=.008):
    if LEVE['on']: n = min(n, 8 if max(r for r, z in perf) > .09 else 5)
    bm = bmesh.new(); W = ATUAL['M'] @ M; an = []
    for r, z in perf: an.append([bm.verts.new(W @ V((max(r, .001)*math.cos(2*math.pi*(j+.5)/n), max(r, .001)*math.sin(2*math.pi*(j+.5)/n), z))) for j in range(n)])
    for a, b in zip(an, an[1:]):
        for j in range(n): k = (j+1) % n; bm.faces.new((a[j], a[k], b[k], b[j]))
    bm.faces.new(an[0][::-1]); bm.faces.new(an[-1])
    return cria(bm, mat, bev, 1, 32)
def cil(r, h, mat, M=Matrix(), n=16, bev=.008): return torno([(r, -h/2), (r, h/2)], mat, M, n, bev)
EX = R(0, 90, 0)      # leva o eixo Z para X (juntas)

def aponta(a, b):
    a, b = V(a), V(b); M = (b-a).to_track_quat('Z', 'Y').to_matrix().to_4x4(); M.translation = a; return M, (b-a).length
def pistao(a, b, r, corpo='quadro', haste='metal', f=.55):
    M, L = aponta(a, b)
    torno([(r, 0), (r, L*f-.03), (r*.82, L*f)], corpo, M, 10, .005); cil(r*.5, L*.98, haste, M @ T(0, 0, L/2), 8, 0)
    for z in (0, L): caixa(r*2.1, r*2.1, r*2.4, 'quadro', M @ T(0, 0, z), .006)
def cabo(pts, r, mat='borracha', n=6, passos=5):
    if LEVE['on']: n, passos = 4, 2
    """Mangueira suave passando pelos pontos."""
    P = [V(p) for p in pts]; P = [P[0]*2-P[1]]+P+[P[-1]*2-P[-2]]; C = []
    for i in range(1, len(P)-2):
        for k in range(passos):
            t = k/passos; a, b, c, d = P[i-1:i+3]; C.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    C.append(P[-2]); bm = bmesh.new(); W = ATUAL['M']; an = []; up = V((.3, .5, .81))
    for i, p in enumerate(C):
        d = (C[min(i+1, len(C)-1)]-C[max(i-1, 0)]).normalized(); x = d.cross(up).normalized(); y = d.cross(x)
        an.append([bm.verts.new(W @ (p+x*r*math.cos(2*math.pi*j/n)+y*r*math.sin(2*math.pi*j/n))) for j in range(n)])
    for a, b in zip(an, an[1:]):
        for j in range(n): k = (j+1) % n; bm.faces.new((a[j], a[k], b[k], b[j]))
    bm.faces.new(an[0]); bm.faces.new(an[-1][::-1]); return cria(bm, mat, 0, 1, 80)

def corta(o, planos, vao=.022, miolo='quadro'):
    """Divide a peça em placas com fresta entre elas. planos = [(ponto, normal)] no quadro local."""
    if LEVE['on']: return [o]
    W = ATUAL['M']; W3 = W.to_3x3(); lista = [o]; me0 = o.data.copy(); mt, bv, sg, an, dono = o['mat'], o['bev'], o['seg'], o['ang'], o['osso']; guarda = ATUAL['osso']; ATUAL['osso'] = dono
    for p, n in planos:
        p = W @ V(p); n = (W3 @ V(n)).normalized(); nova = []
        for q in lista:
            for s in (1, -1):
                bm = bmesh.new(); bm.from_mesh(q.data)
                r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], dist=1e-5, plane_co=p+n*s*vao/2, plane_no=n*s, clear_inner=True)
                if len(bm.faces) < 4: bm.free(); continue
                ed = [e for e in bm.edges if e.is_boundary]
                if ed: bmesh.ops.holes_fill(bm, edges=ed, sides=0)
                nova.append(cria(bm, mt, bv, sg, an))
            tira(q)
        lista = nova
    if miolo:   # recheio um pouco menor, visto no fundo da fresta
        bm = bmesh.new(); bm.from_mesh(me0); c = sum((v.co for v in bm.verts), V())/len(bm.verts)
        for v in bm.verts:
            d = v.co-c; v.co = c+d*max(.3, 1-.035/max(.05, d.length))
        cria(bm, miolo, 0)
    ATUAL['osso'] = guarda; return lista
def tira(o): PECAS.remove(o); bpy.data.objects.remove(o)

def chanfra(o):
    if not o['bev']: return
    m = o.modifiers.new('b', 'BEVEL'); m.width = o['bev']; m.segments = o['seg']; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(o['ang']); m.miter_outer = 'MITER_ARC'
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = me; o['bev'] = 0; o['duro'] = 1
def _vol(me): bm = bmesh.new(); bm.from_mesh(me); v = bm.calc_volume(signed=True); bm.free(); return v
def _bool(o, bm):
    if LEVE['on']: bm.free(); return
    chanfra(o)
    me = bpy.data.meshes.new('c'); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    c = bpy.data.objects.new('c', me); bpy.context.collection.objects.link(c)
    m = o.modifiers.new('x', 'BOOLEAN'); m.operation = 'DIFFERENCE'; m.object = c; m.solver = 'EXACT'
    dg = bpy.context.evaluated_depsgraph_get(); n = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear()
    # o recorte às vezes sai do avesso ou perde a peça: desvira ou descarta
    v0, v1 = _vol(o.data), _vol(n)
    if v1 < 0: n.flip_normals(); v1 = -v1
    if len(n.polygons) >= 4 and v1 > v0*.8: o.data = n
    bpy.data.objects.remove(c)

def face(o, orig, dire, giro=0):
    """Quadro na superfície: atira um raio de orig em dire e devolve (peça, M local) com Z saindo da chapa e Y para cima."""
    W = ATUAL['M']; W3 = W.to_3x3(); a = W @ V(orig); d = (W3 @ V(dire)).normalized(); best = None
    for q in (o if isinstance(o, list) else [o]):
        t = BVHTree.FromPolygons([v.co for v in q.data.vertices], [p.vertices[:] for p in q.data.polygons]); h = t.ray_cast(a, d)
        if h[0] and (not best or h[3] < best[0]): best = (h[3], q, h[0], h[1])
    if not best: raise RuntimeError(f'raio perdido em {ATUAL["osso"]}: {orig} {dire}')
    z = (W3.inverted() @ best[3]).normalized(); p = W.inverted() @ best[2]
    if z.dot(V(dire)) > 0: z = -z
    up = V((0, 0, 1)) if abs(z.z) < .9 else V((0, -1 if z.z > 0 else 1, 0)); y = (up-z*up.dot(z)).normalized(); x = y.cross(z)
    M = Matrix((x, y, z)).transposed().to_4x4(); M.translation = p
    return best[1], M @ R(0, 0, giro)

def _prisma(F, pts, prof, sai=.05, afina=1):
    bm = bmesh.new(); W = ATUAL['M'] @ F
    a = [bm.verts.new(W @ V((x, y, sai))) for x, y in pts]; b = [bm.verts.new(W @ V((x*afina, y*afina, -prof))) for x, y in pts]; n = len(pts)
    bm.faces.new(a); bm.faces.new(b[::-1])
    for j in range(n): k = (j+1) % n; bm.faces.new((a[k], a[j], b[j], b[k]))
    return bm
def octo(w, h, c): w /= 2; h /= 2; return [(w-c, -h), (w, -h+c), (w, h-c), (w-c, h), (-w+c, h), (-w, h-c), (-w, -h+c), (-w+c, -h)]
def sulco(ft, pts, larg=.02, prof=.022):
    """Linha de painel escavada seguindo os pontos (x, y) no quadro da face."""
    o, F = ft
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        L = math.hypot(x1-x0, y1-y0); a = math.degrees(math.atan2(y1-y0, x1-x0))
        G = F @ T((x0+x1)/2, (y0+y1)/2, 0) @ R(0, 0, a)
        _bool(o, _prisma(G, [(-L/2-larg/2, -larg/2), (L/2+larg/2, -larg/2), (L/2+larg/2, larg/2), (-L/2-larg/2, larg/2)], prof))
def quadroL(ft, w, h, c=.03, larg=.018):
    """Contorno de escotilha escavado."""
    P = octo(w, h, c); sulco(ft, P+[P[0]], larg)
def bolso(ft, w, h, prof=.05, c=.02):
    o, F = ft; _bool(o, _prisma(F, octo(w, h, c), prof, afina=.94)); return F @ T(0, 0, -prof)
def grade(ft, w, h, n=4, prof=.07, mat='quadro', c=.02):
    """Entrada de ar: bolso com aletas inclinadas."""
    G = bolso(ft, w, h, prof, c); caixa(w*.93, h*.93, .012, 'preto', G @ T(0, 0, .004), 0)
    if LEVE['on']: return
    for i in range(n): caixa(w*.92, h/n*.62, .014, mat, G @ T(0, -h/2+h*(i+.5)/n, prof*.55) @ R(-38, 0, 0), .003)
def parafuso(ft, x=0, y=0, r=.022, mat='metal'):
    if LEVE['on']: return
    F = ft[1] @ T(x, y, 0)
    if ft[0]:      # só onde há chapa plana embaixo
        W = ATUAL['M'] @ F; n = (W.to_3x3() @ V((0, 0, 1))).normalized(); t = BVHTree.FromPolygons([v.co for v in ft[0].data.vertices], [p.vertices[:] for p in ft[0].data.polygons])
        for dx, dy in ((r*1.4, 0), (-r*1.4, 0), (0, r*1.4), (0, -r*1.4)):
            h = t.ray_cast(W @ V((dx, dy, 0))+n*.04, -n)
            if not h[0] or abs(h[3]-.04) > .009: return
    torno([(r*1.35, -.004), (r*1.3, .005)], 'quadro', F, 8, 0); torno([(r, 0), (r*.9, .013)], mat, F, 6, 0)
def cantos(ft, w, h, r=.02, mat='metal'):
    for a in (-1, 1):
        for b in (-1, 1): parafuso(ft, a*w/2, b*h/2, r, mat)
def tampa(ft, w, h, mat, alt=.02, c=.03, bev=.006):
    """Chapa sobreposta à armadura."""
    if LEVE['on']: return ft
    F = ft[1]; P = octo(w, h, c); casca([(x, y, -.02) for x, y in P]+[(x*.97, y*.97, alt) for x, y in P], mat, bev, F); return ft[0], F @ T(0, 0, alt)
def lampada(ft, w, h, mat='ambar', prof=.035, c=.01):
    G = bolso(ft, w, h, prof, c); caixa(w*.86, h*.86, .02, mat, G @ T(0, 0, .012), .004)
FONTE = {}
def texto(ft, s, tam, x=0, y=0, mat='branco', alt=.006):
    """Marcação pintada (malha plana), sempre legível mesmo na peça espelhada."""
    if LEVE['on']: return
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = tam; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.resolution_u = 2
    if FONTE.get('f'): c.font = FONTE['f']
    o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
    W = ATUAL['M'] @ ft[1] @ T(x, y, alt) @ (ESP if ATUAL['s'] < 0 else Matrix()); bm = bmesh.new(); bm.from_mesh(me); bm.transform(W)
    n = W.to_3x3() @ V((0, 0, 1))
    for f in bm.faces: f.normal_update()
    if W.to_3x3().determinant() < 0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    me2 = bpy.data.meshes.new(mat); bm.to_mesh(me2); bm.free(); q = bpy.data.objects.new(mat, me2); bpy.context.collection.objects.link(q)
    me2.materials.append(MATS[mat]); q['osso'] = ATUAL['osso']; q['mat'] = mat; q['bev'] = 0; q['seg'] = 1; q['ang'] = 30; q['tom'] = 0; PECAS.append(q)
def faixa(ft, w, h, mat='branco', x=0, y=0, inc=0, alt=.005):
    if LEVE['on']: return
    bm = bmesh.new(); W = ATUAL['M'] @ ft[1] @ T(x, y, alt); vs = [bm.verts.new(W @ V(p)) for p in ((-w/2-inc, -h/2, 0), (w/2-inc, -h/2, 0), (w/2+inc, h/2, 0), (-w/2+inc, h/2, 0))]
    f = bm.faces.new(vs); f.normal_update()
    if f.normal.dot(W.to_3x3() @ V((0, 0, 1))) < 0: f.normal_flip()
    me = bpy.data.meshes.new(mat); bm.to_mesh(me); bm.free(); q = bpy.data.objects.new(mat, me); bpy.context.collection.objects.link(q)
    me.materials.append(MATS[mat]); q['osso'] = ATUAL['osso']; q['mat'] = mat; q['bev'] = 0; q['seg'] = 1; q['ang'] = 30; q['tom'] = 0; PECAS.append(q)
def bocal(M, r, L, mat='quadro'):
    """Bocal de propulsor com miolo aceso; sai em -Z."""
    torno([(r*.62, 0), (r*.7, -L*.25), (r*.78, -L*.3), (r, -L), (r*.9, -L), (r*.6, -L*.35), (r*.3, -L*.3)], mat, M, 14, .004)
    cil(r*.52, .02, 'brasa', M @ T(0, 0, -L*.42), 12, 0)

def fecha():
    """Aplica os chanfros, deixa as faces grandes planas, grava o tom de cada peça."""
    for o in PECAS:
        if o['bev']:
            m = o.modifiers.new('b', 'BEVEL'); m.width = o['bev']; m.segments = o['seg']; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(o['ang']); m.miter_outer = 'MITER_ARC'; o['duro'] = 1
    G = bpy.context.evaluated_depsgraph_get()
    for o in PECAS:
        if o['bev']: me = bpy.data.meshes.new_from_object(o.evaluated_get(G)); o.modifiers.clear(); o.data = me
    for o in PECAS:
        me = o.data; me.materials.clear(); me.materials.append(MATS[o['mat']])
        for p in me.polygons: p.material_index = 0; p.use_smooth = bool(o.get('duro')) or o['ang'] > 60
        if o.get('duro'):
            bm = bmesh.new(); bm.from_mesh(me)
            for e in bm.edges: e.smooth = len(e.link_faces) == 2 and e.calc_face_angle(3) < math.radians(52)
            bm.to_mesh(me); bm.free(); n = o.modifiers.new('n', 'WEIGHTED_NORMAL'); n.weight = 60; n.keep_sharp = True
        a = me.attributes.get('tom') or me.attributes.new('tom', 'FLOAT', 'POINT'); a.data.foreach_set('value', [o['tom']]*len(me.vertices))
    G = bpy.context.evaluated_depsgraph_get()
    for o in PECAS:
        if o.get('duro'): me = bpy.data.meshes.new_from_object(o.evaluated_get(G)); o.modifiers.clear(); o.data = me
