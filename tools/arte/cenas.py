"""Cenas de tela cheia (240x160).

A janela fechada e o quintal saíram do PixelLab com a paleta do jogo forçada
(originais em tools/arte/fontes/). A janela aberta é derivada da fechada aqui:
tiramos as travessas do meio e desenhamos as duas folhas abertas para fora.
"""
import os
from PIL import Image
from pixel import PAL

AQUI = os.path.dirname(__file__)
FONTES = os.path.join(AQUI, "fontes")

# Vão da janela na imagem do PixelLab (medido no PNG).
VAO_X0, VAO_X1 = 77, 162
VAO_Y0, VAO_Y1 = 29, 129
TRAVESSA_V = (115, 126)   # montante do meio (x)
TRAVESSA_H = (74, 80)     # travessa do meio (y)


def _hex(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


def janela_fechada():
    return Image.open(os.path.join(FONTES, "pixellab_janela_fechada.png")).convert("RGBA")


def janela_aberta():
    im = janela_fechada()
    px = im.load()
    x0, x1 = TRAVESSA_V
    y0, y1 = TRAVESSA_H
    # O vidro da folha esquerda era sujo (cinza); sem vidro, o céu fica azul.
    sujo, ceu = _hex("#585c74"), _hex(PAL["night"][3])
    for x in range(VAO_X0, x0):
        for y in range(VAO_Y0, y0):
            if px[x, y] == sujo:
                px[x, y] = ceu
    # Montante vertical: continua a vista da folha direita para a esquerda.
    w = x1 - x0 + 1
    for y in range(VAO_Y0, VAO_Y1 + 1):
        for x in range(x0, x1 + 1):
            c = px[x + w, y]
            px[x, y] = ceu if c[:3] in ((0x9a, 0x9a, 0xa2), (0xc8, 0xc8, 0xcc), (0x9a, 0xb8, 0xcc), (0xf0, 0xe8, 0xd2)) else c
    # Travessa horizontal: repete a linha logo acima e logo abaixo.
    for x in range(VAO_X0, VAO_X1 + 1):
        for y in range(y0, y1 + 1):
            src = y0 - 1 if y < (y0 + y1) // 2 else y1 + 1
            px[x, y] = px[x, src]
    # As duas folhas, abertas para fora: trapézios finos colados no batente.
    madeira = [_hex(c) for c in PAL["wood"]]
    vidro = [_hex(c) for c in PAL["night"]]
    larg = 9
    for lado in (0, 1):
        for i in range(larg):
            # perspectiva: a borda de fora fica mais curta
            encolhe = i // 2
            x = VAO_X0 + i if lado == 0 else VAO_X1 - i
            for y in range(VAO_Y0 + encolhe, VAO_Y1 + 1 - encolhe):
                borda = i in (0, larg - 1) or y in (VAO_Y0 + encolhe, VAO_Y1 - encolhe)
                travessa = abs(y - (y0 + y1) // 2) <= 1
                if borda or travessa:
                    c = madeira[3 if i == 0 else 2]
                else:
                    c = vidro[2] if (y - i) % 23 == 0 else vidro[1]
                px[x, y] = c
    # Brilho de lua no vidro da folha da direita
    for k in range(4):
        px[VAO_X1 - 3, VAO_Y0 + 8 + k] = _hex(PAL["night"][4])
    return im


def quintal_fundo():
    im = Image.open(os.path.join(FONTES, "pixellab_quintal.png")).convert("RGBA")
    px = im.load()
    # O PixelLab desenhou um anel duro em volta da lua; vira céu liso.
    cx, cy = 124, 46
    anel = {_hex("#585c74"), _hex(PAL["night"][2])}
    for x in range(cx - 34, cx + 34):
        for y in range(max(0, cy - 34), cy + 34):
            d = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5
            if 17 < d < 31 and px[x, y] in anel and x < cx + 26:
                px[x, y] = _hex(PAL["night"][3])
    return im


CENAS = {
    "cena_janela.fechada": janela_fechada,
    "cena_janela.aberta": janela_aberta,
    "quintal.fundo": quintal_fundo,
}
