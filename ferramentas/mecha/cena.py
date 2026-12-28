# Copyright (c) 2026 My Room Labs - Meus esboços. Todos os direitos reservados. Fora da licença MIT: veja LICENSE-SUPREMO.md
# Materiais pintados e gastos, pose e fotos.
from kit import *
from mecha import *
CORES = {  # nome: (cor da tinta, metal, rugosidade, desgaste 0..1)
 'azul': ('#56718f', 0, .36, 1), 'marinho': ('#1c2438', 0, .36, 1), 'cinza': ('#8d949a', 0, .42, 1), 'quadro': ('#2b2d31', .75, .42, .5),
 'metal': ('#9b9da0', 1, .25, .3), 'arma': ('#43474b', .5, .42, 1), 'borracha': ('#17181a', 0, .7, .2), 'preto': ('#08090a', 0, .8, 0),
 'branco': ('#d9dcdd', 0, .5, .6), 'laranja': ('#d4601a', 0, .45, .6)}
LUZ = {'ambar': ('#ff8a14', 4), 'brasa': ('#ff6a1c', 2.2)}
SAIDA = {}   # material -> (cor, rugosidade, metal, oclusão), para levar à textura
def lin(h): return [((int(h[i:i+2], 16)/255+.055)/1.055)**2.4 for i in (1, 3, 5)]+[1]
def materiais():
    for n, (h, e) in LUZ.items():
        m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = lin(h); b.inputs['Emission Color'].default_value = lin(h); b.inputs['Emission Strength'].default_value = e; MATS[n] = m; SAIDA[n] = (lin(h), .4, 0., 1.)
    for n, (h, metal, rug, gasto) in CORES.items():
        m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
        def no(t, **k):
            x = N.new('ShaderNode'+t)
            for a, v in k.items():
                if a[0] == 'i' and a[1:].isdigit(): x.inputs[int(a[1:])].default_value = v
                else: setattr(x, a, v)
            return x
        def conta(op, a, c=0.):
            x = no('Math', operation=op); x.use_clamp = op in ('SUBTRACT', 'ADD')
            for i, v in enumerate((a, c)):
                if isinstance(v, (int, float)): x.inputs[i].default_value = v
                else: L.new(v, x.inputs[i])
            return x.outputs[0]
        def faixa_(v, a, c, d=0., e=1.):
            x = no('MapRange'); L.new(v, x.inputs[0]); [setattr(x.inputs[i+1], 'default_value', q) for i, q in enumerate((a, c, d, e))]; return x.outputs[0]
        def mistura(f, a, c):
            x = no('Mix', data_type='RGBA'); L.new(f, x.inputs[0]) if not isinstance(f, float) else setattr(x.inputs[0], 'default_value', f)
            for i, v in ((6, a), (7, c)):
                if isinstance(v, (list, tuple)): x.inputs[i].default_value = v
                else: L.new(v, x.inputs[i])
            return x.outputs[2]
        co = no('TexCoord').outputs['Object']; geo = no('NewGeometry')
        def ruido(esc, det=4, estica=None):
            x = no('TexNoise'); x.inputs['Scale'].default_value = esc; x.inputs['Detail'].default_value = det; v = co
            if estica: q = no('Mapping'); L.new(co, q.inputs[0]); q.inputs[3].default_value = estica; v = q.outputs[0]
            L.new(v, x.inputs['Vector']); return x.outputs[0]
        # quina: diferença entre a normal arredondada e a verdadeira
        bv = no('Bevel', samples=8); bv.inputs['Radius'].default_value = .05
        d = no('VectorMath', operation='DOT_PRODUCT'); L.new(bv.outputs[0], d.inputs[0]); L.new(geo.outputs['Normal'], d.inputs[1])
        quina = faixa_(d.outputs['Value'], .995, .93); ao = no('AmbientOcclusion', samples=8); ao.inputs['Distance'].default_value = .22
        fresta = faixa_(ao.outputs['AO'], .85, .3)
        convexa = conta('MULTIPLY', quina, faixa_(ao.outputs['AO'], .55, .8))
        tom = no('Attribute', attribute_name='tom').outputs['Fac']
        cor = lin(h); c = no('HueSaturation'); c.inputs['Color'].default_value = cor
        L.new(conta('MULTIPLY', faixa_(tom, -1, 1, .84, 1.14), faixa_(ruido(1.7, 6), .3, .7, .88, 1.08)), c.inputs['Value']); base = c.outputs[0]
        # tinta clareada nas quinas, lascas até o metal, escorridos e poeira
        base = mistura(conta('MULTIPLY', convexa, .55*gasto), base, [min(1, x*1.25+.16) for x in cor[:3]]+[1])
        lasca = conta('MULTIPLY', faixa_(conta('ADD', conta('MULTIPLY', convexa, .5), conta('MULTIPLY', ruido(11, 8), 1.)), .8, .83), gasto*.9)
        escorre = conta('MULTIPLY', faixa_(ruido(7, 5, (1, 1, .07)), .5, .72), .55*max(gasto, .3))
        base = mistura(escorre, base, [x*.35 for x in cor[:3]]+[1]); base = mistura(conta('MULTIPLY', fresta, .8), base, (.012, .011, .010, 1))
        if n not in ('metal', 'preto'): base = mistura(lasca, base, (.16, .16, .165, 1))
        z = no('SeparateXYZ'); L.new(geo.outputs['Position'], z.inputs[0])
        po = conta('MULTIPLY', faixa_(z.outputs[2], 1.7, 0.), faixa_(ruido(3, 6), .35, .65, .1, .75)); base = mistura(po, base, (.17, .135, .10, 1))
        L.new(base, b.inputs['Base Color'])
        rg = conta('ADD', faixa_(ruido(5, 6), .3, .7, rug-.08, rug+.12), conta('MULTIPLY', conta('ADD', fresta, po), .3)); L.new(rg, b.inputs['Roughness'])
        met = conta('ADD', metal, conta('MULTIPLY', lasca, .85 if n != 'preto' else 0)); SAIDA[n] = (base, rg, met, ao.outputs['AO'])
        L.new(met, b.inputs['Metallic'])
        b.inputs['Specular IOR Level'].default_value = .45; MATS[n] = m

IDX = list(PAI)
def quadro_mundo(giros, raiz=(0, 0, 0), rq=(0, 0, 0)):
    """Junta -> matriz do osso. Os eixos de repouso são os do mundo; giros em graus, relativos ao pai."""
    W = {}
    for b in IDX:
        p = PAI[b]; j = V(JUNTAS[b]); g = giros.get(b, (0, 0, 0)); G = g if isinstance(g, Matrix) else R(*g)
        W[b] = T(*(j+V(raiz))) @ R(*rq) @ G if p is None else W[p] @ T(*(j-V(JUNTAS[p]))) @ G
    return W
def ik(W, cima, baixo, ponta, alvo, polo, final=None):
    """Dois ossos até o alvo. Mantém o eixo X do osso perpendicular ao plano da dobra."""
    H = W[cima].translation; a = V(JUNTAS[baixo])-V(JUNTAS[cima]); b = V(JUNTAS[ponta])-V(JUNTAS[baixo]); l1, l2 = a.length, b.length
    d = V(alvo)-H; L = min(d.length, (l1+l2)*.9995); d.normalize(); polo = V(polo); m = (l1*l1-l2*l2+L*L)/(2*L); p = (polo-d*polo.dot(d)).normalized()
    K = H+d*m+p*math.sqrt(max(0, l1*l1-m*m)); A = H+d*L
    def base(seg, para, frente):   # leva o vetor de repouso seg para a direção 'para', com a frente (-Y) voltada para 'frente'
        def tri(z, f): z = z.normalized(); y = (f-z*f.dot(z)).normalized(); return Matrix((y.cross(z), y, z)).transposed()
        return tri(para, frente) @ tri(seg, V((0, -1, 0))).transposed()
    s = 1 if 'Leg' in cima else -1    # joelho dobra para a frente, cotovelo para trás
    n = p*s
    for o, seg, a0, b0 in ((cima, a, H, K), (baixo, b, K, A)):
        M = base(seg, b0-a0, n).to_4x4(); M.translation = a0; W[o] = M
    E_ = (final.to_3x3().to_4x4() if final else W[baixo].copy()); E_.translation = A; W[ponta] = E_
    return W
def poe(W, extra={}):
    X = {b: W[b] @ T(*JUNTAS[b]).inverted() for b in W}; X.update(extra)
    for o in PECAS: o.matrix_world = X.get(o['osso'], Matrix())

def cena(lona=(.16, .17, .18)):
    s = bpy.context.scene; w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']
    g = nt.nodes.new('ShaderNodeTexGradient'); m = nt.nodes.new('ShaderNodeMapping'); c = nt.nodes.new('ShaderNodeTexCoord'); r = nt.nodes.new('ShaderNodeValToRGB')
    m.inputs[2].default_value = (0, math.radians(90), 0); m.inputs[1].default_value = (.5, 0, 0); m.inputs[3].default_value = (.5, 1, 1)
    nt.links.new(c.outputs['Generated'], m.inputs[0]); nt.links.new(m.outputs[0], g.inputs[0]); nt.links.new(g.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], bg.inputs[0])
    r.color_ramp.elements[0].color = (.75, .85, 1, 1); r.color_ramp.elements[1].color = (.12, .11, .10, 1); bg.inputs[1].default_value = .5
    piv = bpy.data.objects.new('piv', None); bpy.context.collection.objects.link(piv)
    for loc, e, t, cor in (((-7, -11, 14), 4600, 3, (1, .93, .84)), ((9, -7, 6), 520, 7, (.7, .82, 1)), ((-7, 10, 9), 3000, 4, (.75, .87, 1)), ((9, 8, 8), 2400, 4, (1, .85, .7))):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = t; l.color = cor; o = bpy.data.objects.new('l', l); o.location = loc
        o.rotation_euler = (V((0, 0, 4.4))-V(loc)).to_track_quat('-Z', 'Y').to_euler(); o.parent = piv; bpy.context.collection.objects.link(o)
    # fundo infinito de concreto
    bm = bmesh.new(); P = [(-60, 0)]+[(12+10*math.sin(a*math.pi/24), 10-10*math.cos(a*math.pi/24)) for a in range(13)]+[(22, 60)]
    vs = [[bm.verts.new((x, y, z)) for y, z in P] for x in (-80, 80)]
    for i in range(len(P)-1): bm.faces.new((vs[0][i], vs[1][i], vs[1][i+1], vs[0][i+1]))
    me = bpy.data.meshes.new('chao'); bm.to_mesh(me); bm.free(); ch = bpy.data.objects.new('chao', me); bpy.context.collection.objects.link(ch); ch.parent = piv
    for p in me.polygons: p.use_smooth = True
    mt = bpy.data.materials.new('chao'); mt.use_nodes = True; b = mt.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*lona, 1); b.inputs['Roughness'].default_value = .6; me.materials.append(mt)
    cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); bpy.context.collection.objects.link(cam); cam.parent = piv; s.camera = cam
    s.render.engine = 'CYCLES'; s.cycles.use_denoising = True; s.cycles.max_bounces = 5; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.render.use_persistent_data = True
    return piv, cam
def foto(piv, cam, giro, arq, w, h, amostras=24, alvo=(0, 0, 4.5), alt=3.2, dist=26, lente=70, lado=0):
    s = bpy.context.scene; piv.rotation_euler = (0, 0, math.radians(giro)); cam.location = (lado, -dist, alt); al = V(alvo)
    cam.rotation_euler = (al-cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = lente; cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 30
    s.render.resolution_x = w; s.render.resolution_y = h; s.cycles.samples = amostras; s.render.image_settings.file_format = 'PNG'; s.render.filepath = arq; bpy.ops.render.render(write_still=True)
