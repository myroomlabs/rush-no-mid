# Copyright (c) 2026 My Room Labs - Meus esboços. Todos os direitos reservados. Fora da licença MIT: veja LICENSE-SUPREMO.md
from cena import *
MH = Matrix(((1, 0, 0), (0, 0, 1), (0, -1, 0))).to_4x4()   # punho -> arma: dedos para o cano, polegar para cima
def na_mao(Q, s, y=0, z=-.12):
    """Matriz do punho que segura o ponto (0, y, z) da arma Q."""
    H = (Q.to_3x3() @ MH.to_3x3()).to_4x4(); H.translation = Q @ V((0, y, z))-H.to_3x3() @ V((-.055*s, 0, -.385)); return H
def mira(o, d, rola=0):
    """Quadro da arma em o, com o cano (-Y) apontando para d."""
    y = -V(d).normalized(); x = y.cross(V((0, 0, 1))).normalized(); z = x.cross(y); M = Matrix((x, y, z)).transposed().to_4x4(); M.translation = V(o); return M @ R(0, rola, 0)
def escudo_no_braco(W): return W['LowerArmL'] @ T(.46, 0, -.72)
def heroi():
    W = quadro_mundo({'Hips': (0, 0, 0), 'Abdomen': (4, 0, -6), 'Torso': (3, -2, -8), 'Head': (3, 0, 30), 'ShoulderR': (0, 0, 6), 'ShoulderL': (0, 0, 0)}, (-.08, .1, -.3), (0, 0, 14))
    F = R(0, 0, 34); F.translation = V((1.25, -.62, .56)); ik(W, 'UpperLegL', 'LowerLegL', 'FootL', F.translation, (.5, -1, 0), F)
    F = R(0, 0, -24); F.translation = V((-.95, .75, .56)); ik(W, 'UpperLegR', 'LowerLegR', 'FootR', F.translation, (-.45, -1, 0), F)
    Q = mira((-.72, -1.12, 5.3), (.74, -.56, -.46), -8); H = na_mao(Q, -1); ik(W, 'UpperArmR', 'LowerArmR', 'FistR', H.translation, (-1, .35, -.1), H)
    ik(W, 'UpperArmL', 'LowerArmL', 'FistL', (1.75, -.35, 4.62), (.6, 1, 0)); 
    return W, {'Arma': Q, 'Escudo': escudo_no_braco(W)}
