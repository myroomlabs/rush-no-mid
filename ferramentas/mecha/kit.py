# Peças básicas para montar mechas por script no Blender (bpy). Frente = -Y, cima = +Z, metros.
import bpy, math
from mathutils import Matrix, Vector as V
T = lambda x=0, y=0, z=0: Matrix.Translation((x, y, z))
def R(x=0, y=0, z=0):
    r = math.radians
    return Matrix.Rotation(r(z), 4, 'Z') @ Matrix.Rotation(r(y), 4, 'Y') @ Matrix.Rotation(r(x), 4, 'X')
MIR = Matrix.Diagonal((-1, 1, 1, 1))
MATS = {}
# jogo: malha leve, sem chanfro. osso: a que osso do jogo pertence o que for criado. juntas: onde cada osso começa
MODO = {'jogo': False, 'osso': 'Hips', 'juntas': {}}

def limpa():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear()

def mat(nome, cor, metal=.0, rug=.45, luz=0, borda=.45):
    """Pintura com quina clareada e leve variação, no jeito pintado à mão; luz > 0 vira peça acesa."""
    m = bpy.data.materials.new(nome); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
    c = [((int(cor[i:i+2], 16)/255 + .055)/1.055)**2.4 if int(cor[i:i+2], 16) > 10 else int(cor[i:i+2], 16)/255/12.92 for i in (1, 3, 5)] + [1]
    b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rug
    if luz:
        b.inputs['Base Color'].default_value = c
        b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = luz
    else:
        bv = N.new('ShaderNodeBevel'); bv.samples = 6; bv.inputs['Radius'].default_value = .014
        ge = N.new('ShaderNodeNewGeometry'); d = N.new('ShaderNodeVectorMath'); d.operation = 'DOT_PRODUCT'
        L.new(bv.outputs[0], d.inputs[0]); L.new(ge.outputs['True Normal'], d.inputs[1])
        r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .995; r.inputs[2].default_value = .86
        r.inputs[3].default_value = 0; r.inputs[4].default_value = borda; L.new(d.outputs['Value'], r.inputs[0])
        no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 5
        co = N.new('ShaderNodeTexCoord'); L.new(co.outputs['Object'], no.inputs['Vector'])
        v = N.new('ShaderNodeMapRange'); v.inputs[1].default_value = .3; v.inputs[2].default_value = .7
        v.inputs[3].default_value = .82; v.inputs[4].default_value = 1.12; L.new(no.outputs[0], v.inputs[0])
        e = N.new('ShaderNodeVectorMath'); e.operation = 'SCALE'; e.inputs[0].default_value = c[:3]; L.new(v.outputs[0], e.inputs['Scale'])
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        L.new(r.outputs[0], mx.inputs[0]); L.new(e.outputs[0], mx.inputs[6])
        mx.inputs[7].default_value = [min(1, x*1.3 + .28) for x in c[:3]] + [1]
        L.new(mx.outputs[2], b.inputs['Base Color'])
    MATS[nome] = m

def malha(M, vs, fs, m, bev=.012, liso=True):
    me = bpy.data.meshes.new('p'); me.from_pydata([M @ V(v) for v in vs], [], fs)
    me.materials.append(MATS[m]); o = bpy.data.objects.new(m, me); o['osso'] = MODO['osso']; bpy.context.collection.objects.link(o)
    import bmesh
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free()
    if MODO['jogo']: bev = 0
    if bev:
        d = o.modifiers.new('b', 'BEVEL'); d.width = bev; d.segments = 2; d.limit_method = 'ANGLE'; d.angle_limit = math.radians(28)
        d.harden_normals = True
    if liso:
        for p in me.polygons: p.use_smooth = True
        if not bev: me.set_sharp_from_angle(angle=math.radians(35))
    return o

def loft(M, secs, m, bev=.012):
    """Pilha de seções octogonais. seção = (z, meia largura, meia profundidade, chanfro, cx, cy)"""
    vs = []; fs = []
    for s in secs:
        z, w, d, c, cx, cy = (list(s) + [None, 0, 0][len(s)-3:]) if len(s) < 6 else s
        c = min(w, d)*.35 if c is None else min(c, w*.98, d*.98)
        for x, y in ((w-c, -d), (w, -d+c), (w, d-c), (w-c, d), (-w+c, d), (-w, d-c), (-w, -d+c), (-w+c, -d)):
            vs.append((x+cx, y+cy, z))
    n = len(secs)
    for i in range(n-1):
        for j in range(8):
            k = (j+1) % 8; fs.append((i*8+j, i*8+k, i*8+8+k, i*8+8+j))
    fs += [tuple(range(7, -1, -1)), tuple((n-1)*8+j for j in range(8))]
    return malha(M, vs, fs, m, bev)

def caixa(M, x, y, z, m, bev=.012, c=None): return loft(M, [(-z/2, x/2, y/2, c), (z/2, x/2, y/2, c)], m, bev)

def chapa(M, pts, esp, m, bev=.012, enc=1, cx=None):
    """Polígono (x,z) com espessura em y; a face da frente (-y) encolhe por enc em volta do centro."""
    n = len(pts); a = cx or (sum(p[0] for p in pts)/n, sum(p[1] for p in pts)/n)
    vs = [(p[0], esp/2, p[1]) for p in pts] + [(a[0]+(p[0]-a[0])*enc, -esp/2, a[1]+(p[1]-a[1])*enc) for p in pts]
    fs = [tuple(range(n)), tuple(range(2*n-1, n-1, -1))] + [(i, n+i, n+(i+1) % n, (i+1) % n) for i in range(n)]
    return malha(M, vs, fs, m, bev)

def torno(M, perf, m, n=20, bev=.006):
    """Sólido de revolução em volta de Z; perf = [(raio, z)]"""
    n = min(n, 8) if MODO['jogo'] else n; vs = []; fs = []
    for r, z in perf:
        for j in range(n): a = 2*math.pi*j/n; vs.append((r*math.cos(a), r*math.sin(a), z))
    for i in range(len(perf)-1):
        for j in range(n): k = (j+1) % n; fs.append((i*n+j, i*n+k, i*n+n+k, i*n+n+j))
    fs += [tuple(range(n-1, -1, -1)), tuple((len(perf)-1)*n+j for j in range(n))]
    return malha(M, vs, fs, m, bev)
def cil(M, r, h, m, n=20, bev=.006): return torno(M, [(r, -h/2), (r, h/2)], m, n, bev)
def bola(M, r, m, n=20): return torno(M, [(r*math.sin(math.pi*max(.02, min(.98, i/10))), -r*math.cos(math.pi*i/10)) for i in range(11)][::2 if MODO['jogo'] else 1], m, n, 0)
def espinho(M, r, h, m, curva=0, n=8, q=6):
    """Cone curvo ao longo de Z, dobrando para +Y"""
    vs = []; fs = []
    for i in range(q):
        t = i/(q-1); k = r*(1-t)**.8 + .003
        for j in range(n): a = 2*math.pi*j/n; vs.append((k*math.cos(a), k*math.sin(a)+curva*t*t, h*t))
    for i in range(q-1):
        for j in range(n): k = (j+1) % n; fs.append((i*n+j, i*n+k, i*n+n+k, i*n+n+j))
    fs += [tuple(range(n-1, -1, -1)), tuple((q-1)*n+j for j in range(n))]
    return malha(M, vs, fs, m, 0)

def quadro(o, alvo, tras, s):
    """Quadro com -Z apontando de o para alvo, +Y para trás e +X para fora (s=-1 espelha)."""
    z = (o-alvo).normalized(); y = (tras - z*tras.dot(z)).normalized(); x = y.cross(z)*s
    # espelhado, X passa a ser o lado de fora
    M = Matrix((x, y, z)).transposed().to_4x4(); M.translation = o; return M
def dobra(H, A, l1, l2, polo):
    """Junta do meio de um membro de dois ossos, dobrando na direção do polo."""
    d = A-H; L = min(d.length, (l1+l2)*.999); d.normalize(); A = H+d*L
    a = (l1*l1-l2*l2+L*L)/(2*L); h = math.sqrt(max(0, l1*l1-a*a)); p = (polo-d*polo.dot(d)).normalized()
    return H+d*a+p*h, A

def cena(luz1, luz2):
    s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .62, .75, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
    piv = bpy.data.objects.new('piv', None); bpy.context.collection.objects.link(piv)
    for loc, e, t, c in (((-2.6, -4, 4.6), 300, 2.2, (1, .95, .88)), ((3.6, -2.2, 2.2), 95, 2.5, (.75, .85, 1)), ((-3, 3.2, 3), 230, 1.4, luz1), ((3.2, 3, 2.6), 230, 1.4, luz2)):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = t; l.color = c
        o = bpy.data.objects.new('l', l); o.location = loc; o.rotation_euler = (V((0, 0, 1.2))-V(loc)).to_track_quat('-Z', 'Y').to_euler(); o.parent = piv
        bpy.context.collection.objects.link(o)
    bpy.ops.mesh.primitive_plane_add(size=30); bpy.context.object.is_shadow_catcher = True
    cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); bpy.context.collection.objects.link(cam); cam.parent = piv; s.camera = cam
    s.render.engine = 'CYCLES'; s.cycles.use_denoising = True; s.cycles.max_bounces = 5; s.render.film_transparent = True
    s.view_settings.view_transform = 'Standard'; s.render.image_settings.color_mode = 'RGBA'; s.render.use_persistent_data = True
    return piv, cam
def foto(piv, cam, giro, arq, w, h, amostras=48, alvo=1.25, alt=1.5, dist=9, lente=85):
    s = bpy.context.scene; piv.rotation_euler = (0, 0, math.radians(giro)); cam.location = (0, -dist, alt)
    cam.rotation_euler = (V((0, 0, alvo))-cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = lente
    cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 30
    s.render.resolution_x = w; s.render.resolution_y = h; s.cycles.samples = amostras; s.render.filepath = arq; bpy.ops.render.render(write_still=True)

def mao(M, m, m2, k=1, fecha=60, garra=None):
    """Mão robótica; dedos descem em -Z e fecham para dentro."""
    M = M @ Matrix.Scale(k, 4)
    loft(M, [(-.12, .035, .062, .015), (-.03, .042, .07, .02), (.02, .03, .045, .015)], m2, .006)
    caixa(M @ T(.04, 0, -.055), .025, .12, .1, m, .008)
    for i in range(4 if not garra else 3):
        y = -.052+i*.035 if not garra else -.05+i*.05
        A = M @ T(0, y, -.12) @ R(0, fecha*.55)
        if garra:
            caixa(A @ T(0, 0, -.045), .036, .036, .09, m2, .006)
            espinho(A @ T(0, 0, -.085) @ R(0, fecha*.5) @ R(180, 0, 90), .027, .2, garra, .06)
        else:
            caixa(A @ T(0, 0, -.03), .032, .03, .065, m2, .006); B = A @ T(0, 0, -.06) @ R(0, fecha)
            caixa(B @ T(0, 0, -.03), .036, .031, .07, m, .007)
    A = M @ T(-.01, -.07, -.04) @ R(35, fecha*.5)
    caixa(A @ T(0, 0, -.04), .034, .034, .085, m2, .006)
    if garra: espinho(A @ T(0, 0, -.08) @ R(180, 0, 90), .024, .14, garra, .04)
    else: caixa(A @ T(-.01, 0, -.095) @ R(0, 25), .034, .034, .06, m, .007)

def membro(s, ombro, alvo, l1, l2, polo, tras=(0, 1, 0)):
    H = V(ombro); K, A = dobra(H, V(alvo), l1, l2, V(polo)); t = V(tras)
    return quadro(H, K, t, s), quadro(K, A, t, s), K, A
