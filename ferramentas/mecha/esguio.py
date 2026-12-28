# uso (pip install bpy): python esguio.py <mescla|atletico> <pose|giro> <pasta de saída> [largura]
# Mecha atlético: corpo de tubos musculosos com placas curvas que acompanham a superfície.
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

def corte(secs, z):
    """Seção (w, d, cx, cy) do tubo na altura z, com curva suave entre as dadas."""
    S = sorted([tuple(s)+(0,)*(5-len(s)) for s in secs]); z = max(S[0][0], min(S[-1][0], z))
    i = max(j for j in range(len(S)-1) if S[j][0] <= z+1e-9); a, b = S[i], S[i+1]; p = S[max(0, i-1)]; n = S[min(len(S)-1, i+2)]
    h = b[0]-a[0]; t = (z-a[0])/h; r = []
    for k in range(1, 5):
        ma = (b[k]-p[k])/(b[0]-p[0])*h; mb = (n[k]-a[k])/(n[0]-a[0])*h
        r.append((2*t**3-3*t*t+1)*a[k]+(t**3-2*t*t+t)*ma+(-2*t**3+3*t*t)*b[k]+(t**3-t*t)*mb)
    return r
def ponto(secs, z, a, fora=0):
    w, d, cx, cy = corte(secs, z); s, c = math.sin(math.radians(a)), math.cos(math.radians(a)); e = .86
    x = math.copysign(abs(s)**e, s); y = -math.copysign(abs(c)**e, c); n = V((x/max(w, .01), y/max(d, .01), 0)).normalized()
    return V((cx+w*x, cy+d*y, z))+n*fora
def tubo(M, secs, m, n=24, q=16):
    if MODO['jogo']: n, q = max(8, n//2), max(5, q//2)
    z0, z1 = min(s[0] for s in secs), max(s[0] for s in secs); vs = []; fs = []
    for i in range(q+1): vs += [ponto(secs, z0+(z1-z0)*i/q, 360*j/n) for j in range(n)]
    for i in range(q): fs += [(i*n+j, i*n+(j+1) % n, i*n+n+(j+1) % n, i*n+n+j) for j in range(n)]
    fs += [tuple(range(n-1, -1, -1)), tuple(q*n+j for j in range(n))]
    return malha(M, vs, fs, m, 0)
def placa(M, secs, linhas, m, fora=.014, bojo=.012, n=8, sub=3, bev=.005):
    """Placa curva. linhas = [(z, ângulo inicial, ângulo final)], 0 = frente, 90 = lado de fora."""
    if MODO['jogo']: n, sub = max(2, n//2), 1
    L = []
    for a, b in zip(linhas, linhas[1:]): L += [tuple(a[k]+(b[k]-a[k])*i/sub for k in range(3)) for i in range(sub)]
    L.append(linhas[-1]); q = len(L); fr = []; at = []
    for i, (z, a0, a1) in enumerate(L):
        v = 1-(2*i/(q-1)-1)**2
        for j in range(n+1):
            u = 1-(2*j/n-1)**2; a = a0+(a1-a0)*j/n
            fr.append(ponto(secs, z, a, fora+bojo*u*v)); at.append(ponto(secs, z, a, -.012))
    vs = fr+at; N = len(fr); w = n+1; fs = []
    for i in range(q-1):
        for j in range(n): f = (i*w+j, i*w+j+1, i*w+w+j+1, i*w+w+j); fs += [f] if MODO['jogo'] else [f, tuple(N+x for x in reversed(f))]
    borda = [j for j in range(w)]+[i*w+n for i in range(1, q)]+[(q-1)*w+j for j in range(n-1, -1, -1)]+[i*w for i in range(q-2, 0, -1)]
    fs += [(borda[k], borda[(k+1) % len(borda)], N+borda[(k+1) % len(borda)], N+borda[k]) for k in range(len(borda))]
    return malha(M, vs, fs, m, bev)
def lamina(M, pts, esp, m): return chapa(M, pts, esp, m, .006, .9)

def corpo(P, E):
    for n, c in E['cores'].items(): mat(n, *c)
    g = E['g']; al = E['alt']  # grossura e altura
    sc = lambda S, kz=1, k=1: [(s[0]*kz, s[1]*k, s[2]*k)+tuple(s[3:]) for s in S]
    C = T(*P['q']) @ R(*P.get('rq', (0, 0, 0))); B = C @ T(0, 0, .07) @ R(*P.get('rt', (0, 0, 0)))
    kt = E['tronco']; mescla = E['cab'] == 'mescla'
    osso = lambda n: MODO.update(osso=n); junta = lambda n, p: MODO['juntas'].update({n: tuple(p)})
    # quadril
    osso('Hips'); junta('Hips', C @ V((0, 0, 0))); junta('Body', C @ V((0, 0, 0)))
    QS = sc([(-.13, .05, .06), (-.07, .115, .1), (.02, .145, .11), (.1, .12, .095), (.14, .11, .085)], 1, g); tubo(C, QS, 'corpo')
    placa(C, QS, [(.09, -38, 38), (.02, -30, 30), (-.05, -16, 16), (-.115, -8, 8)], 'arm', .016, .014); placa(C, QS, [(.085, 145, 215), (-.02, 140, 220), (-.09, 165, 195)], 'arm', .014, .012)
    chapa(C @ T(0, -.135*g, .055), [(-.03, .03), (.03, .03), (.018, -.02), (0, -.045), (-.018, -.02)], .02, 'ouro', .004)
    # tronco em V
    TS = sc([(-.02, .11, .085), (.08, .102, .08), (.18, .128, .098, 0, -.004), (.3, .19, .128, 0, -.012), (.4, .225, .135, 0, -.008), (.48, .2, .118, 0, .008), (.54, .12, .085, 0, .02), (.58, .07, .065, 0, .02)], kt, g); MODO.update(osso='Torso'); tubo(B, TS, 'corpo', 32, 24)
    z = lambda v: v*kt
    osso('Torso'); junta('Abdomen', B @ V((0, 0, 0))); junta('Torso', B @ V((0, 0, z(.2)))); junta('Neck', B @ V((0, .015, z(.54))))
    for i in range(3):  # abdome em gomos
        for s in (1, -1): placa(B, TS, [(z(.02+i*.062), s*4, s*(26+i*3)), (z(.07+i*.062), s*4, s*(29+i*3))], 'cinza', .008, .012, 5, 2, .004)
    for s in (1, -1):
        def lado(l): return [(z(v), s*a, s*b) for v, a, b in l]
        placa(B, TS, lado([(.315, 6, 40), (.345, 5, 68), (.4, 7, 72), (.45, 16, 62), (.485, 26, 50)]), E['peito'], .024, .006, 8, 3, .007)
        placa(B, TS, lado([(.235, 6, 22), (.262, 6, 60), (.3, 6, 70), (.335, 44, 72)]), 'arm2', .014, .006)
        placa(B, TS, lado([(.365, 34, 50), (.378, 32, 62), (.395, 40, 64)]), 'corpo', .036, 0, 6, 2, .002)
        placa(B, TS, lado([(.09, 48, 78), (.17, 42, 95), (.25, 50, 105), (.31, 74, 108)]), 'arm2', .012, .014)
        placa(B, TS, lado([(.22, 118, 172), (.32, 108, 174), (.42, 112, 172), (.48, 130, 165)]), 'arm', .016, .02)
        placa(B, TS, lado([(.21, 9, 28), (.232, 7, 52), (.262, 40, 64), (.25, 58, 66)][:3]), 'luz' if mescla else 'claro', .016, 0, 6, 2, .002)
        placa(B, TS, lado([(.49, 15, 80), (.535, 20, 95), (.56, 30, 110)]), 'arm2', .014, .012)
        S = B if s > 0 else B @ MIR
        # gola aberta e dorso
        lamina(S @ T(.085, .055, z(.565)) @ R(-22, 14, 62), [(-.075, -.04), (.07, -.05), (.085, .04), (.02, .13 if mescla else .085), (-.06, .05)], .022, 'arm')
        W = S @ T(.09*g, .14*g, z(.4))
        torno(W @ T(0, .02, -.06) @ R(20), [(.025, .08), (.04, .03), (.043, -.05), (.03, -.055)], 'corpo', 16); cil(W @ T(0, .038, -.112) @ R(20), .031, .008, 'luz', 16, 0)
        for i in range(E['asas']):
            lamina(W @ T(.01+.02*i, .03, .04-.05*i) @ R(-28, 22+30*i, 14) @ R(0, 0, 70), [(-.035, 0), (.04, 0), (.055, .16-.03*i), (.01, .42-.08*i), (-.02, .18)], .018, 'arm' if i % 2 == 0 else 'arm2')
    for s in (1, -1):  # V aceso no peito
        placa(B, TS, [(z(.25), -1 if s > 0 else 1, s*4), (z(.34), 0, s*13), (z(.43), s*12, s*24), (z(.475), s*23, s*27)], 'ouro', .037, 0, 6, 4, .003)
        placa(B, TS, [(z(.285), 0, s*3), (z(.35), s*3, s*9), (z(.43), s*15, s*20)], 'luz', .044, 0, 4, 4, .001)
    for i in range(6): placa(B, TS, [(z(.06+i*.075), 172, 188), (z(.115+i*.075), 169, 191)], 'cinza', .018, .014, 4, 2, .004)
    # cabeça
    H = B @ T(0, .0, z(.575)) @ R(*P.get('rh', (0, 0, 0))) @ Matrix.Scale(E['kcab'], 4)
    osso('Head'); junta('Head', H @ V((0, .01, .03)))
    tubo(H @ T(0, .015, 0), [(-.06, .055, .055), (.03, .043, .046), (.08, .045, .05)], 'corpo', 16, 6)
    crista = lambda HS, m: placa(H, HS, [(.098, -2, 2), (.14, -9, 9), (.185, -6, 6), (.245, -7, 7)], m, .024, .003, 6, 3, .003)
    if mescla:  # rosto comprido e estreito, com dupla crista para trás
        HS = [(.035, .02, .026, 0, -.075), (.06, .045, .062, 0, -.05), (.11, .068, .095, 0, -.022), (.17, .078, .108, 0, .004), (.22, .062, .09, 0, .024), (.255, .02, .035, 0, .04)]; tubo(H, HS, 'corpo', 28, 18)
        placa(H, HS, [(.13, -62, 62), (.17, -64, 64), (.215, -50, 50), (.243, -30, 30)], 'arm', .01, .008, 14); placa(H, HS, [(.13, 75, 285), (.18, 78, 282), (.23, 90, 270)], 'arm2', .009, .008, 14)
        [placa(H, HS, [(.04, s*4, s*52), (.066, s*5, s*56), (.088, s*7, s*40), (.1, s*9, s*20)], 'claro', .01, .002, 8, 3, .003) for s in (1, -1)]; placa(H, HS, [(.037, -16, 16), (.05, -14, 14), (.062, -4, 4)], 'arm2', .017, .002, 6, 2, .002)
        crista(HS, 'ouro')
        for s in (1, -1):
            placa(H, HS, [(.101, s*13, s*20), (.112, s*15, s*52), (.128, s*36, s*64)], 'olho', .006, 0, 6, 3, .001); placa(H, HS, [(.06, s*58, s*110), (.1, s*66, s*125), (.125, s*78, s*130)], 'arm', .01, .008, 6, 3, .004)
            S = H if s > 0 else H @ MIR; lamina(S @ T(.036, -.03, .215) @ R(0, 13, 90), [(-.045, -.03), (-.02, .022), (.06, .05), (.27, .115), (.13, .01), (.06, -.035)], .017, 'ouro'); lamina(S @ T(.075, .03, .13) @ R(0, 10, 80), [(-.04, .02), (.03, .035), (.17, .05), (.05, -.03), (-.02, -.03)], .015, 'arm')
    else:  # elmo de herói, com viseira em V e três aletas baixas
        HS = [(.03, .034, .04, 0, -.045), (.06, .058, .072, 0, -.03), (.11, .079, .096, 0, -.01), (.17, .085, .105, 0, .004), (.225, .066, .085, 0, .014), (.26, .02, .03, 0, .02)]; tubo(H, HS, 'corpo', 28, 18)
        placa(H, HS, [(.148, -78, 78), (.18, -80, 80), (.22, -70, 70), (.25, -60, 60)], 'arm', .011, .008, 16); placa(H, HS, [(.07, 88, 272), (.14, 84, 276), (.24, 90, 270)], 'arm', .01, .008, 16)
        [placa(H, HS, [(.036, s*12, s*58), (.065, s*7, s*62), (.09, s*4, s*46), (.1, s*3, s*18)], 'claro', .01, .002, 8, 3, .003) for s in (1, -1)]; placa(H, HS, [(.033, -20, 20), (.05, -18, 18), (.068, -5, 5)], 'cinza', .017, .002, 6, 2, .002)
        crista(HS, 'claro')
        for s in (1, -1):
            placa(H, HS, [(.1, s*3, s*12), (.115, s*4, s*46), (.14, s*28, s*70)], 'olho', .005, .002, 8, 3, .001)
            S = H if s > 0 else H @ MIR; lamina(S @ T(.088, .02, .15) @ R(0, 9, 82), [(-.05, .02), (.0, .05), (.14, .12), (.08, .0), (.02, -.05), (-.04, -.035)], .018, 'arm2'); lamina(S @ T(.096, .02, .15) @ R(0, 9, 82), [(-.03, .012), (.0, .03), (.075, .062), (.045, .0), (.0, -.03)], .018, 'ouro')
        lamina(H @ T(0, .0, .235) @ R(0, 0, 90), [(-.11, -.075), (-.085, -.02), (.0, .042), (.19, .07), (.1, .0), (.09, -.06)], .026, 'claro')
    for s, k in ((1, 'e'), (-1, 'd')):
        ka, gb = E['braco'], g*E.get('gb', 1); om = B @ V((s*.235*g, .008, z(.45))); U, F, K, A = membro(s, om, P['m'+k], .33*ka, .32*ka, P.get('p'+k, (s*.5, 1, -.4)))
        l = 'L' if s > 0 else 'R'; junta('Shoulder'+l, B @ V((s*.09, .01, z(.47)))); junta('UpperArm'+l, om); junta('LowerArm'+l, K); junta('Fist'+l, A); osso('UpperArm'+l)
        US = sc([(.03, .045, .05), (-.05, .066, .068), (-.14, .062, .068, 0, -.004), (-.26, .044, .049), (-.34, .042, .045)], ka, gb); tubo(U, US, 'corpo')
        placa(U, US, [(-.24*ka, 20, 150), (-.19*ka, 0, 165), (-.12*ka, 10, 160)], 'cinza', .008, .012); 
        osso('Shoulder'+l); O = T(*om) @ B.to_3x3().to_4x4() @ (T() if s > 0 else MIR) @ R(0, P.get('om'+k, 10)); OS = sc([(-.13, .07, .085, .03), (-.05, .092, .1, .022), (.03, .085, .092, .008), (.085, .03, .035, -.01)], 1, gb)
        placa(O, OS, [(-.125, 60, 120), (-.07, 8, 172), (.02, -10, 190), (.078, -10, 190)], 'arm', .014, .016, 14); placa(O, OS, [(-.075, 30, 150), (-.058, 26, 154)], 'claro', .03, .002, 10, 2, .003); placa(O, OS, [(-.045, 45, 135), (-.036, 45, 135)], 'luz', .036, 0, 10, 1, .001)
        if mescla: lamina(O @ T(.075, .02, .03) @ R(0, 34, 0) @ R(0, 0, 90), [(-.07, 0), (.075, 0), (.1, .1), (.05, .26), (.0, .1)], .02, 'arm2')
        else: lamina(O @ T(.07, .02, .05) @ R(0, 58, 0) @ R(0, 0, 90), [(-.075, 0), (.075, 0), (.09, .06), (.03, .12), (-.05, .06)], .022, 'arm2')
        osso('LowerArm'+l); FS = sc([(.02, .042, .045), (-.04, .052, .055), (-.12, .058, .064), (-.24, .042, .048), (-.32, .032, .038)], ka, gb); tubo(F, FS, 'corpo')
        placa(F, FS, [(-.3*ka, 5, 175), (-.22*ka, -25, 205), (-.1*ka, -35, 215), (-.045*ka, 40, 140)], 'arm', .014, .012, 14); placa(F, FS, [(-.275*ka, 65, 115), (-.18*ka, 55, 125), (-.09*ka, 75, 105)], 'claro', .028, .006, 6)
        placa(F, FS, [(-.31*ka, -170, 170), (-.29*ka, -170, 170)], 'ouro', .016, 0, 20, 1, .003)
        lamina(F @ T(.055*gb, .03, -.1*ka) @ R(0, -8, 90), [(-.03, -.12), (.03, -.1), (.06, .02), (.11, .2 if mescla else .13), (.01, .1), (-.03, .03)], .016, 'arm2'); bola(T(*K), .046*gb, 'cinza')
        osso('Fist'+l); mao(F @ T(0, 0, -.355*ka), 'arm2', 'corpo', .88*E.get('mao', 1), P.get('fecha'+k, 35))
        # pernas
        kp = E['perna']; hj = C @ V((s*.088*g, .0, -.03)); pe = V(P['f'+k][:3]); gy = P['f'+k][3]; fr = V((math.sin(math.radians(gy)), -math.cos(math.radians(gy)), 0))
        U, F, K, A = membro(s, hj, pe+V((0, 0, .12)), .53*kp, .54*kp, fr+V((s*.12, 0, 0)), -fr)
        junta('UpperLeg'+l, hj); junta('LowerLeg'+l, K); junta('Foot'+l, A); junta('toe'+l, pe+fr*.2); osso('UpperLeg'+l)
        US = sc([(.04, .055, .07), (-.05, .083, .098, .004), (-.16, .09, .106, .004, -.006), (-.32, .07, .08, 0, -.004), (-.46, .052, .06), (-.53, .05, .058)], kp, g); tubo(U, US, 'corpo')
        placa(U, US, [(-.43*kp, -20, 30), (-.36*kp, -34, 48), (-.2*kp, -30, 55), (-.08*kp, 5, 50)], 'arm', .014, .018, 10); placa(U, US, [(-.38*kp, 72, 112), (-.24*kp, 66, 135), (-.08*kp, 62, 140), (-.01*kp, 70, 120)], 'claro' if not mescla else 'arm2', .013, .014, 8)
        placa(U, US, [(-.42*kp, 150, 200), (-.2*kp, 155, 215)], 'cinza', .008, .014, 6)
        osso('Hips'); lamina(C @ (T() if s > 0 else MIR) @ T(.142*g, .015, .01) @ R(4, -13, 82), [(-.06, .055), (.065, .055), (.085, -.06), (.07, -.3 if not mescla else -.2), (.0, -.14), (-.06, -.07)], .022, 'arm')
        osso('LowerLeg'+l); J = T(*K) @ F.to_3x3().to_4x4(); bola(T(*K), .054*g, 'cinza'); KS = sc([(-.1, .045, .05, 0, -.012), (-.02, .058, .064, 0, -.016), (.05, .05, .056, 0, -.012), (.11, .025, .03, 0, -.03)], 1, g)
        placa(J, KS, [(-.095, -12, 12), (-.03, -58, 58), (.03, -55, 55), (.105, -14, 14)], 'ouro' if mescla else 'claro', .012, .014, 10)
        FS = sc([(.02, .048, .054), (-.06, .058, .068, 0, .01), (-.15, .066, .084, 0, .02), (-.27, .052, .064, 0, .014), (-.42, .035, .042, 0, .004), (-.54, .036, .044)], kp, g); tubo(F, FS, 'corpo')
        placa(F, FS, [(-.5*kp, -45, 45), (-.4*kp, -60, 60), (-.2*kp, -50, 50), (-.11*kp, -18, 18)], 'arm', .015, .012, 10); placa(F, FS, [(-.36*kp, -7, 7), (-.2*kp, -9, 9), (-.16*kp, -3, 3)], 'luz', .03, .002, 4, 3, .002)
        placa(F, FS, [(-.36*kp, 80, 150), (-.22*kp, 70, 172), (-.1*kp, 75, 172), (-.05*kp, 100, 150)], 'arm2', .013, .014, 8); placa(F, FS, [(-.3*kp, 195, 270), (-.12*kp, 188, 285)], 'cinza', .009, .012, 6)
        if mescla: lamina(F @ T(.03, .085, -.13*kp) @ R(0, 0, 90) @ R(0, 16), [(-.02, -.1), (.02, -.06), (.05, .14), (.0, .1)], .016, 'ouro')
        osso('Foot'+l); Q = T(*pe) @ R(0, 0, gy) @ (T() if s > 0 else MIR); bola(T(*A), .042*g, 'cinza')
        PS = [(-.2, .02, .012, 0, .0), (-.15, .043, .024, 0, .0), (-.05, .052, .04, 0, -.012), (.04, .044, .062, 0, -.034), (.1, .032, .036, 0, -.012), (.125, .016, .02, 0, -.004)]
        X = Q @ T(0, 0, .028) @ Matrix(((1, 0, 0, 0), (0, 0, 1, 0), (0, -1, 0, 0), (0, 0, 0, 1))) @ Matrix.Diagonal((1.1, 1, 1.1, 1))
        tubo(X, PS, 'corpo', 20, 14); placa(X, PS, [(-.19, -60, 60), (-.13, -80, 80), (-.04, -85, 85), (.0, -40, 40)], 'arm', .01, .004, 12); placa(X, PS, [(.05, 55, 125), (.1, 40, 140)], 'arm2', .01, .004, 8); placa(X, PS, [(.05, -125, -55), (.1, -140, -40)], 'arm2', .01, .004, 8)
        caixa(Q @ T(0, -.03, .008), .085, .3, .016, 'cinza', .006)

CORES = {
 'mescla': dict(corpo=('#171b26', .35, .42, 0, .25), arm=('#2456b8', .3, .32, 0, .5), arm2=('#142a5c', .3, .38, 0, .45), claro=('#c9d2de', .2, .4), cinza=('#3d4656', .5, .45, 0, .3), ouro=('#f0a51e', .5, .3), luz=('#20d8f0', 0, .3, 1.4), olho=('#ffb020', 0, .3, 1.5)),
 'atletico': dict(corpo=('#1a2130', .35, .42, 0, .25), arm=('#b51f2b', .3, .32, 0, .45), arm2=('#6f1220', .3, .38, 0, .4), claro=('#d3d8df', .2, .38), cinza=('#434c5b', .5, .45, 0, .3), ouro=('#e9a62a', .55, .3), luz=('#25c8f5', 0, .3, 1.4), olho=('#40e0ff', 0, .3, 1.5))}
MODELOS = {
 'mescla': (dict(cores=CORES['mescla'], g=.92, alt=2.95, tronco=1.16, braco=1.22, perna=1.24, gb=.95, cab='mescla', kcab=1.08, asas=2, peito='arm'),
   dict(q=(0, .02, 1.4), rq=(6, 0, -8), rt=(10, 0, -12), rh=(-8, 0, 22), me=(.56, -.3, 1.24), md=(-.5, -.42, 1.4), pd=(-1, .6, -.2), fe=(.34, -.3, 0, 22), fd=(-.3, .28, 0, -28), fechae=28, fechad=45, ome=18, omd=22),
   dict(q=(0, 0, 1.43), rt=(2, 0, 0), me=(.42, -.06, 1.22), md=(-.42, -.06, 1.22), fe=(.15, 0, 0, 8), fd=(-.15, 0, 0, -8), ome=12, omd=12), 1.48),
 'atletico': (dict(cores=CORES['atletico'], g=1.14, alt=2.55, tronco=1.04, braco=1.06, perna=1.04, gb=1.12, mao=1.12, cab='heroi', kcab=1.1, asas=0, peito='claro'),
   dict(q=(0, 0, 1.18), rq=(2, 0, 8), rt=(3, 0, -14), rh=(0, 0, 26), me=(.55, -.18, 1.05), md=(-.44, -.46, 1.24), pd=(-1, .6, -.1), pe=(1, .6, 0), fe=(.3, -.16, 0, 22), fd=(-.29, .16, 0, -32), fechae=70, fechad=70, ome=16, omd=20),
   dict(q=(0, 0, 1.2), me=(.45, -.06, 1.04), md=(-.45, -.06, 1.04), fe=(.17, 0, 0, 8), fd=(-.17, 0, 0, -8), ome=12, omd=12), 1.25)}
def monta(nome, modo):
    E, pose, neutro, meio = MODELOS[nome]; limpa(); corpo(pose if modo == 'pose' else neutro, E); return (*cena((.35, .7, 1), (1, .65, .35)), meio)
if __name__ == '__main__':
    nome, modo, saida = sys.argv[1:4]; W = int(sys.argv[4]) if len(sys.argv) > 4 else 1100; piv, cam, meio = monta(nome, modo); am = 12 if W < 700 else 48
    if modo == 'pose': foto(piv, cam, 24, f'{saida}/{nome}-pose.png', W, int(W*1.25), am, alvo=1.4, alt=1.15, dist=8.4, lente=76)
    else:
        for v, a in (('frente', 0), ('lado', 90), ('costas', 180)): foto(piv, cam, a, f'{saida}/{nome}-{v}.png', int(W*.5), int(W*.8), am, alvo=1.45, alt=1.5, dist=9, lente=80)
