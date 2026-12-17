"""Arte da tela inicial e da introdução: a casa de 1994 numa noite de céu estrelado.

Camadas em 640x360 (mesmo tamanho de pixel das salas), com 16px de folga em
cada lado para o efeito de profundidade (as camadas andam um pouco com o mouse).
As estrelas que piscam, a estrela cadente, a névoa e os vaga-lumes são animados
no jogo (src/scenes/menu.js); aqui ficam só as partes paradas.

Rodar:  python3 tools/arte/menu.py
"""
import os, math, random
from infancia import Cv, P, rgb

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, "..", "..", "src", "assets", "sprites", "menu"))
M = 16                      # folga de cada lado
LW, LH = 640 + 2 * M, 360 + 2 * M

# Paleta da noite (azul frio, com a luz quente da janela como único ponto quente)
P.update(
    n0="#05040b", n1="#090814", n2="#0e0c1d", n3="#141127", n4="#1b1733", n5="#241e40",
    n6="#30284f", n7="#3e3562", via0="#2a2550", via1="#3b3570", via2="#5a5394",
    lua0="#8fa6c8", lua1="#b9cce6", lua2="#e2edff", lua3="#6b7fa6",
    sil0="#040308", sil1="#08070f", sil2="#0d0b18", sil3="#15122a", aro="#2c2950", aro2="#433d72",
    vela0="#7a4a1e", vela1="#d18a3a", vela2="#f2c063", vela3="#ffe7a8",
)


def save(c, nome):
    os.makedirs(OUT, exist_ok=True)
    c.img.save(os.path.join(OUT, nome + ".png"), optimize=True)


def ceu():
    c = Cv(LW, LH, seed=11)
    # degradê pontilhado: escuro em cima, um pouco mais claro no horizonte
    faixas = ["n0", "n1", "n2", "n3", "n4", "n5"]
    alt = LH * 0.78
    for y in range(LH):
        t = min(1, y / alt)
        i = min(len(faixas) - 2, int(t * (len(faixas) - 1)))
        f = t * (len(faixas) - 1) - i
        c.rect(0, y, LW, 1, faixas[i])
        c.dither(0, y, LW, 1, faixas[i + 1], f)
    # via láctea: faixa diagonal de pó de estrelas, com veios escuros
    r = random.Random(5)
    for x in range(LW):
        yc = 40 + x * 0.32 + 10 * math.sin(x / 70)
        for y in range(int(yc - 46), int(yc + 46)):
            if not (0 <= y < LH): continue
            d = abs(y - yc) / 46
            v = max(0.0, 1 - d) ** 1.6
            n = math.sin(x / 13 + y / 9) * 0.5 + math.sin(x / 29 - y / 17) * 0.5
            lane = abs(y - (yc + 6 * math.sin(x / 23))) < 3 + 2 * math.sin(x / 11)
            if lane: v *= 0.25
            v *= 0.65 + 0.35 * n
            b = BAY(x, y)
            if v > 0.55 and b < (v - 0.55) * 2.2: c.px(x, y, "via1")
            elif v > 0.25 and b < (v - 0.25) * 1.6: c.px(x, y, "via0")
    # poeira de estrelas bem fracas (as que piscam são do jogo)
    for _ in range(900):
        x, y = r.randrange(LW), r.randrange(int(LH * 0.75))
        yc = 40 + x * 0.32
        perto = abs(y - yc) < 40
        if perto or r.random() < 0.35:
            c.px(x, y, r.choice(["n6", "n7", "via2"] if perto else ["n5", "n6"]))
    return c


def BAY(x, y):
    from infancia import BAYER
    return BAYER[y % 4][x % 4] / 16


def lua():
    c = Cv(56, 56, seed=2)
    cx, cy, R = 27.5, 27.5, 22
    for y in range(56):
        for x in range(56):
            d = math.hypot(x - cx, y - cy)
            if d <= R:
                # luz vindo de cima à esquerda
                l = ((cx - x) * 0.6 + (cy - y) * 0.6) / R
                cor = "lua2" if l > 0.35 else "lua1" if l > -0.25 else "lua0"
                c.px(x, y, cor)
                if -0.35 < l < -0.15 and BAY(x, y) < 0.5: c.px(x, y, "lua0")
                if l <= -0.55 and BAY(x, y) < 0.5: c.px(x, y, "lua3")
    for (x, y, rr) in [(20, 18, 4), (33, 30, 5), (24, 34, 3), (36, 17, 2), (15, 28, 2)]:
        for yy in range(-rr, rr + 1):
            for xx in range(-rr, rr + 1):
                if xx * xx + yy * yy <= rr * rr:
                    c.px(x + xx, y + yy, "lua0" if xx + yy > -1 else "lua3")
        c.px(x - rr + 1, y - rr + 1, "lua2")
    return c


def halo():
    c = Cv(160, 160)
    for y in range(160):
        for x in range(160):
            d = math.hypot(x - 79.5, y - 79.5) / 80
            if d < 1 and BAY(x, y) < (1 - d) ** 2.2 * 0.75:
                c.px(x, y, "n7")
    return c


def estrela(tam):
    """Estrela em cruz para as poucas mais brilhantes."""
    c = Cv(tam, tam)
    m = tam // 2
    for i in range(tam):
        a = 255 if abs(i - m) <= 0 else max(60, 255 - abs(i - m) * 70)
        c.px(i, m, "lua2", a); c.px(m, i, "lua2", a)
    c.px(m, m, "branco")
    return c


def morros():
    """Colinas e mata ao fundo; à direita, dentro da mata, a cabana."""
    c = Cv(LW, LH, seed=4)
    r = random.Random(7)
    base = 262 + M
    # colina distante
    for x in range(LW):
        y = base - 18 - 14 * math.sin(x / 120 + 1) - 6 * math.sin(x / 41)
        c.rect(x, int(y), 1, LH - int(y), "n4")
    # mata de pinheiros ao fundo (mais densa à direita)
    for x in range(-10, LW + 10, 5):
        dens = 0.35 + 0.65 * max(0, (x - 300) / 380)
        if r.random() > dens: continue
        h = r.randrange(18, 44) + int(26 * max(0, (x - 420) / 260))
        topo = base - 8 - h
        for i in range(h):
            w = int(1 + i * 0.32)
            c.rect(x - w, topo + i, 2 * w + 1, 1, "n3")
        c.rect(x, base - 10, 1, 10, "n3")
    c.rect(0, base - 6, LW, LH, "n3")
    # aro de luz da lua em alguns topos
    for x in range(LW):
        for y in range(LH):
            p = c.px_[x, y]
            if p[3] and y > 0 and c.px_[x, y - 1][3] == 0 and x < 360 and r.random() < 0.5:
                c.px(x, y, "n5")
    # a cabana, pequena e escura, entre as árvores
    cx, cy = 520 + M, base - 20
    c.rect(cx, cy, 34, 20, "sil2")
    c.poly([(cx - 4, cy), (cx + 17, cy - 13), (cx + 38, cy)], "sil2")
    c.hl(cx - 4, cy, 42, "n4")
    c.rect(cx + 13, cy + 7, 8, 13, "sil0")      # a porta (o jogo põe o brilho por cima)
    for i in range(0, 34, 4): c.vl(cx + i, cy + 2, 18, "sil1")
    return c


def casa():
    """Casa da família, o quintal com a árvore e o balanço, a cerca."""
    c = Cv(LW, LH, seed=9)
    chao = 300 + M
    # terreno: leve elevação onde a casa fica
    for x in range(LW):
        y = chao - 6 - 10 * math.exp(-((x - 250) / 170) ** 2) - 3 * math.sin(x / 37)
        c.rect(x, int(y), 1, LH - int(y), "sil1")
        c.px(x, int(y), "sil3")
    # árvore grande à esquerda (tronco + copa em blocos irregulares)
    tx = 70 + M
    c.rect(tx, 170 + M, 10, 130, "sil0")
    c.line(tx + 5, 200 + M, tx + 56, 168 + M, "sil0", 4)   # galho do balanço
    c.line(tx + 2, 214 + M, tx - 30, 190 + M, "sil0", 3)
    r = random.Random(3)
    for _ in range(140):
        a = r.uniform(0, math.tau); d = r.uniform(0, 1) ** 0.6
        x = tx + 8 + math.cos(a) * 70 * d; y = 150 + M + math.sin(a) * 42 * d
        w = r.randrange(8, 20)
        c.ell(int(x - w / 2), int(y - w / 3), w, int(w * 0.7), "sil0")
    # aro da lua na copa (lado de cima à esquerda)
    aro(c, 0, 0, tx + 90, 210 + M, "sil3")
    # casa
    hx, hy, hw, hh = 190 + M, 196 + M, 150, 96
    c.rect(hx, hy, hw, hh, "sil2")
    c.poly([(hx - 12, hy + 1), (hx + hw // 2, hy - 54), (hx + hw + 12, hy + 1)], "sil1")
    for i in range(1, 9):   # telhas
        y = hy - 54 + i * 6
        meia = (y - (hy - 54)) * (hw / 2 + 12) / 55
        c.hl(int(hx + hw / 2 - meia + 3), y, int(2 * meia - 6), "sil0")
    c.line(hx - 12, hy + 1, hx + hw // 2, hy - 54, "aro", 1)   # beira do telhado batida pela lua
    c.rect(hx + 104, hy - 60, 12, 34, "sil1")                   # chaminé
    c.hl(hx + 102, hy - 61, 16, "aro")
    c.vl(hx, hy, hh, "sil3")
    # tábuas da parede
    for y in range(hy + 4, hy + hh, 5): c.hl(hx + 1, y, hw - 1, "sil1")
    # varanda
    c.rect(hx - 6, hy + 58, hw + 12, 4, "sil1")
    c.hl(hx - 6, hy + 58, hw + 12, "sil3")
    for px_ in (hx - 4, hx + 40, hx + hw - 44, hx + hw + 1): c.rect(px_, hy + 62, 3, 34, "sil1")
    # porta e janelas apagadas (a janela do quarto, acesa, é outra camada)
    c.rect(hx + 66, hy + 62, 18, 34, "sil0")
    for (x, y) in [(hx + 16, hy + 14), (hx + 112, hy + 14), (hx + 16, hy + 68), (hx + 112, hy + 68)]:
        c.rect(x, y, 20, 22, "n2"); c.frame(x - 1, y - 1, 22, 24, "sil0")
        c.vl(x + 10, y, 22, "sil0"); c.hl(x, y + 11, 20, "sil0")
        c.dither(x, y, 20, 22, "n4", 0.18)
    # cerca de madeira
    fy = chao - 26
    for x in range(-4, LW, 9):
        if hx - 20 < x < hx + hw + 20: continue
        c.rect(x, fy, 4, 28, "sil1"); c.px(x + 1, fy - 1, "sil1"); c.px(x + 1, fy, "sil3")
    c.rect(0, fy + 7, hx - 20, 2, "sil1"); c.rect(hx + hw + 20, fy + 7, LW, 2, "sil1")
    c.rect(0, fy + 18, hx - 20, 2, "sil1"); c.rect(hx + hw + 20, fy + 18, LW, 2, "sil1")
    # varal à direita
    vx = 420 + M
    c.rect(vx, 238 + M, 3, 62, "sil1"); c.rect(vx + 120, 236 + M, 3, 64, "sil1")
    for i in range(121):
        c.px(vx + i, 240 + M + int(8 * math.sin(math.pi * i / 120)), "sil3")
    return c


def aro(c, x0, y0, x1, y1, cor):
    """Acende a borda superior-esquerda das formas dentro do retângulo."""
    pts = []
    for y in range(max(1, y0), min(c.h, y1)):
        for x in range(max(1, x0), min(c.w, x1)):
            p = c.px_[x, y]
            if p[3] and (c.px_[x - 1, y][3] == 0 or c.px_[x, y - 1][3] == 0):
                pts.append((x, y))
    for (x, y) in pts:
        if BAY(x, y) < 0.6: c.px(x, y, cor)


def janela_acesa():
    c = Cv(20, 22)
    c.rect(0, 0, 20, 22, "vela2")
    c.dither(0, 0, 20, 22, "vela3", 0.35)
    c.rect(0, 14, 20, 8, "vela1"); c.dither(0, 12, 20, 3, "vela1", 0.5)
    c.vl(10, 0, 22, "sil0"); c.hl(0, 11, 20, "sil0")
    # cortina de um lado
    c.rect(0, 0, 5, 22, "vela1"); c.dither(0, 0, 5, 22, "vela0", 0.3)
    return c


def brilho_janela():
    c = Cv(80, 60)
    for y in range(60):
        for x in range(80):
            d = math.hypot((x - 39.5) / 40, (y - 29.5) / 30)
            if d < 1 and BAY(x, y) < (1 - d) ** 2 * 0.55:
                c.px(x, y, "vela1")
    return c


def sombra_menino():
    """Silhueta de criança que às vezes passa na janela acesa."""
    c = Cv(10, 16)
    c.ell(2, 0, 7, 7, "vela0")
    c.rect(1, 6, 9, 10, "vela0")
    return c


def brilho_porta():
    c = Cv(40, 40)
    for y in range(40):
        for x in range(40):
            d = math.hypot(x - 19.5, (y - 22) * 1.2) / 20
            if d < 1 and BAY(x, y) < (1 - d) ** 2 * 0.6:
                c.px(x, y, "vela0")
    c.rect(16, 17, 8, 13, "vela1"); c.dither(16, 17, 8, 13, "vela0", 0.5)
    return c


def balanco():
    c = Cv(26, 70)
    c.vl(2, 0, 62, "aro"); c.vl(23, 0, 62, "aro")
    c.rect(0, 62, 26, 4, "sil2"); c.hl(0, 62, 26, "aro2")
    return c


def frente():
    """Capim em primeiro plano, quase preto."""
    c = Cv(LW, LH, seed=21)
    r = random.Random(21)
    base = 336 + M
    c.rect(0, base, LW, LH - base, "sil0")
    for x in range(LW):
        if r.random() < 0.55:
            h = r.randrange(4, 18) if r.random() < 0.85 else r.randrange(18, 30)
            lean = r.choice([-1, 0, 0, 1])
            for i in range(h):
                c.px(x + (lean * i) // 8, base - i, "sil0")
    return c


def nevoa():
    c = Cv(260, 30, seed=3)
    for y in range(30):
        for x in range(260):
            d = math.hypot((x - 129.5) / 130, (y - 14.5) / 15)
            n = 0.5 + 0.5 * math.sin(x / 17 + y / 5)
            if d < 1 and BAY(x, y) < max(0.0, 1 - d) ** 1.5 * 0.45 * (0.6 + 0.4 * n):
                c.px(x, y, "n7")
    return c


def foto():
    """Foto velha dos dois irmãos no balanço, para a introdução (tons de sépia)."""
    c = Cv(220, 160, seed=8)
    S = dict(s0="#2a1d16", s1="#4a3527", s2="#6e5339", s3="#97774f", s4="#bf9f6c", s5="#e0c99a", s6="#f3e6c4")
    P.update(S)
    c.rect(0, 0, 220, 160, "s6")                      # borda branca da foto
    x0, y0, w, h = 10, 10, 200, 124
    c.rect(x0, y0, w, h, "s4")
    c.vgrad(x0, y0, w, 60, "s5", 0.6, 0.0)            # céu claro
    c.rect(x0, y0 + 84, w, 40, "s3"); c.dither(x0, y0 + 84, w, 40, "s2", 0.25)  # grama
    for x in range(x0, x0 + w):                       # mata ao fundo
        y = y0 + 70 - 8 * abs(math.sin(x / 9)) - 4 * math.sin(x / 23)
        c.rect(x, int(y), 1, y0 + 86 - int(y), "s2")
    # cabana ao longe, bem pequena
    c.rect(x0 + 150, y0 + 66, 18, 12, "s1"); c.poly([(x0 + 148, y0 + 66), (x0 + 159, y0 + 58), (x0 + 170, y0 + 66)], "s1")
    # árvore e balanço
    c.rect(x0 + 20, y0 + 8, 8, 100, "s1")
    for (x, y, rr) in [(14, 6, 26), (40, 2, 22), (0, 16, 18), (30, 18, 20)]:
        c.ell(x0 + x, y0 + y - 10, rr * 2, rr, "s2")
    c.line(x0 + 24, y0 + 22, x0 + 90, y0 + 18, "s1", 3)
    c.vl(x0 + 62, y0 + 20, 54, "s1"); c.vl(x0 + 84, y0 + 19, 55, "s1")
    c.rect(x0 + 60, y0 + 73, 27, 3, "s1")
    # os dois meninos: um sentado no balanço, outro empurrando
    def menino(x, y, alt):
        c.ell(x, y, 9, 9, "s1"); c.rect(x + 1, y + 9, 8, alt, "s1")
        c.rect(x + 1, y + 9 + alt, 3, 10, "s1"); c.rect(x + 5, y + 9 + alt, 3, 10, "s1")
    menino(x0 + 68, y0 + 52, 12)                      # no balanço (Oliver)
    menino(x0 + 98, y0 + 54, 16)                      # empurrando
    c.line(x0 + 98, y0 + 66, x0 + 86, y0 + 64, "s1", 2)
    # desgaste: canto dobrado, manchas, vinheta
    c.dither(x0, y0, w, h, "s3", 0.08)
    for i in range(14): c.hl(220 - 14 + i, i, 14 - i, "s5")
    c.poly([(206, 0), (220, 14), (206, 14)], "s4")
    for _ in range(40):
        c.px(c.r.randrange(x0, x0 + w), c.r.randrange(y0, y0 + h), c.r.choice(["s5", "s3"]))
    for i in range(12):
        c.dither(x0 + i, y0 + i, w - 2 * i, 1, "s2", 0.35 - i * 0.03)
        c.dither(x0 + i, y0 + h - 1 - i, w - 2 * i, 1, "s2", 0.35 - i * 0.03)
        c.dither(x0 + i, y0 + i, 1, h - 2 * i, "s2", 0.35 - i * 0.03)
        c.dither(x0 + w - 1 - i, y0 + i, 1, h - 2 * i, "s2", 0.35 - i * 0.03)
    # anotação à caneta na borda de baixo
    for i, xx in enumerate(range(70, 150, 3)):
        c.px(xx, 146 + int(2 * math.sin(i * 1.7)), "s2")
    return c


PECAS = {
    "menu.ceu": ceu, "menu.lua": lua, "menu.halo": halo, "menu.estrela": lambda: estrela(7),
    "menu.estrela.p": lambda: estrela(5), "menu.morros": morros, "menu.casa": casa,
    "menu.janela": janela_acesa, "menu.brilho": brilho_janela, "menu.sombra": sombra_menino,
    "menu.porta": brilho_porta, "menu.balanco": balanco, "menu.frente": frente,
    "menu.nevoa": nevoa, "intro.foto": foto,
}

if __name__ == "__main__":
    for nome, fn in PECAS.items():
        save(fn(), nome)
    print("menu ok")
