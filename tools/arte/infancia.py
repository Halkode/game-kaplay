"""Arte do capítulo 1 (infância, 1994) em 640x360.

Paleta quente e clara, de tarde ensolarada. As paredes saem daqui, desenhadas
pixel a pixel; os móveis grandes vieram do PixelLab com a mesma paleta forçada
(ver CREDITS.md) e ficam em src/assets/sprites/infancia/.

Rodar:  python3 tools/arte/infancia.py
"""
import os, math, random
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, "..", "..", "src", "assets", "sprites", "infancia"))
W, H = 640, 360
FLOOR_Y = 290

# Paleta de 1994 (a mesma passada ao PixelLab como paleta forçada).
P = dict(
    sombra="#1a1220", sombra2="#2b1d26", sombra3="#3d2a2e",
    mad0="#4f3226", mad1="#6b4430", mad2="#8a5a3a", mad3="#a8724a", mad4="#c8935e", mad5="#e0b47e",
    creme="#f2deb0", creme2="#fff1cf", creme0="#d9c08f", branco="#fff8ea",
    salvia0="#6f8a62", salvia1="#8fa877", salvia2="#b5c690",
    ocre0="#b8862f", ocre1="#d6a648", ocre2="#ecc66a",
    tijolo0="#7a2e2a", tijolo1="#a8443a", tijolo2="#d0664a", tijolo3="#e8916a",
    azul0="#2e4a6b", azul1="#47719a", azul2="#6fa0c8", azul3="#a9d0e8", azul4="#dcefff",
    verde0="#1f3a2a", verde1="#2f5a36", verde2="#4a7d3e", verde3="#78a64a", verde4="#a8cc62",
    rosa0="#c87a8a", rosa1="#e8aab0", cinza0="#5a5560", cinza1="#8a8590", cinza2="#c0bcc2",
)

def rgb(c, a=255):
    c = P.get(c, c).lstrip("#")
    return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16), a)

BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]

class Cv:
    def __init__(s, w=W, h=H, seed=1):
        s.w, s.h = w, h
        s.img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        s.d = ImageDraw.Draw(s.img)
        s.px_ = s.img.load()
        s.r = random.Random(seed)
    def px(s, x, y, c, a=255):
        if 0 <= x < s.w and 0 <= y < s.h:
            s.px_[int(x), int(y)] = rgb(c, a)
    def rect(s, x, y, w, h, c, a=255):
        if w > 0 and h > 0:
            s.d.rectangle([x, y, x + w - 1, y + h - 1], fill=rgb(c, a))
    def frame(s, x, y, w, h, c):
        s.d.rectangle([x, y, x + w - 1, y + h - 1], outline=rgb(c))
    def hl(s, x, y, w, c): s.rect(x, y, w, 1, c)
    def vl(s, x, y, h, c): s.rect(x, y, 1, h, c)
    def line(s, x0, y0, x1, y1, c, w=1): s.d.line([x0, y0, x1, y1], fill=rgb(c), width=w)
    def poly(s, pts, c): s.d.polygon(pts, fill=rgb(c))
    def ell(s, x, y, w, h, c): s.d.ellipse([x, y, x + w - 1, y + h - 1], fill=rgb(c))
    def dither(s, x, y, w, h, c, dens, skip=None):
        """skip: cor que não recebe o pontilhado (e pixels transparentes também não, se skip='vazio')."""
        sk = rgb(skip) if skip and skip != "vazio" else None
        for yy in range(max(0, y), min(s.h, y + h)):
            row = BAYER[yy % 4]
            for xx in range(max(0, x), min(s.w, x + w)):
                if row[xx % 4] < dens * 16:
                    if skip:
                        cur = s.px_[xx, yy]
                        if cur[3] == 0 or cur == sk: continue
                    s.px_[xx, yy] = rgb(c)
    def vgrad(s, x, y, w, h, c, d0, d1):
        for i in range(h):
            s.dither(x, y + i, w, 1, c, d0 + (d1 - d0) * i / max(1, h - 1))
    def hgrad(s, x, y, w, h, c, d0, d1):
        for i in range(w):
            s.dither(x + i, y, 1, h, c, d0 + (d1 - d0) * i / max(1, w - 1))
    def speck(s, x, y, w, h, cols, dens):
        for _ in range(int(w * h * dens)):
            s.px(x + s.r.randrange(w), y + s.r.randrange(h), s.r.choice(cols))
    def paste(s, path, x, y):
        im = Image.open(path).convert("RGBA")
        s.img.alpha_composite(im, (x, y))
        s.px_ = s.img.load()
    def save(s, name):
        os.makedirs(OUT, exist_ok=True)
        s.img.save(os.path.join(OUT, name + ".png"), optimize=True)

# ── Peças de parede ──────────────────────────────────────────────────────────

def teto(c, base="creme2", sombra="creme0"):
    c.rect(0, 0, W, 16, base)
    c.hl(0, 12, W, sombra); c.hl(0, 15, W, "mad4"); c.hl(0, 16, W, "mad3")
    c.vgrad(0, 0, W, 12, sombra, 0.35, 0.0)

def rodape(c, y0=278, cor="mad4"):
    c.rect(0, y0, W, FLOOR_Y - y0, cor)
    c.hl(0, y0, W, "mad5"); c.hl(0, y0 + 1, W, "creme")
    c.hl(0, FLOOR_Y - 1, W, "mad1")

def assoalho(c, ramp=("mad1", "mad2", "mad3", "mad4"), seed=3):
    """Tábuas em perspectiva: fileiras mais altas perto da câmera."""
    r = random.Random(seed)
    y = FLOOR_Y
    h = 6
    while y < H:
        c.rect(0, y, W, h, ramp[2])
        c.hl(0, y, W, ramp[3])
        c.hl(0, y + h - 1, W, ramp[1])
        x = -r.randrange(80)
        while x < W:
            L = r.randrange(70, 150)
            c.vl(x, y + 1, h - 2, ramp[0])
            # veios
            for _ in range(L // 18):
                gx = x + r.randrange(max(1, L)); gy = y + 1 + r.randrange(max(1, h - 2))
                c.hl(gx, gy, r.randrange(4, 12), ramp[1])
            if r.random() < 0.3:
                c.rect(x + 2, y + 1, L - 3, h - 2, ramp[2 if r.random() < .5 else 3])
                c.hl(x + 2, y + 1, L - 3, ramp[3])
            x += L
        y += h
        h = min(14, h + 1)
    # sombra junto ao rodapé
    c.vgrad(0, FLOOR_Y, W, 8, "sombra3", 0.5, 0.0)

def cantos(c, cor="sombra3", larg=14):
    """Escurece as bordas onde uma parede encontra a outra."""
    c.hgrad(0, 0, larg, FLOOR_Y, cor, 0.45, 0.0)
    c.hgrad(W - larg, 0, larg, FLOOR_Y, cor, 0.0, 0.45)
    c.vl(0, 0, FLOOR_Y, cor); c.vl(W - 1, 0, FLOOR_Y, cor)

def papel_listras(c, y0, y1, base, lista, motivo, passo=24):
    c.rect(0, y0, W, y1 - y0, base)
    for x in range(0, W, passo):
        c.rect(x + 2, y0, 6, y1 - y0, lista)
        c.vl(x + 1, y0, y1 - y0, motivo) if False else None
    # estrelinhas alternadas
    for yy in range(y0 + 10, y1 - 4, 22):
        for x in range(0, W, passo):
            ox = x + 15 + (6 if (yy // 22) % 2 else 0)
            c.px(ox, yy, motivo); c.px(ox - 1, yy, motivo); c.px(ox + 1, yy, motivo)
            c.px(ox, yy - 1, motivo); c.px(ox, yy + 1, motivo)

def papel_damasco(c, y0, y1, base, motivo, claro):
    c.rect(0, y0, W, y1 - y0, base)
    for yy in range(y0 + 6, y1, 20):
        for x in range(0, W, 20):
            ox = x + (10 if ((yy - y0) // 20) % 2 else 0)
            # losango pequeno com miolo claro
            for i in range(-4, 5):
                w = 4 - abs(i)
                c.hl(ox - w, yy + i, w * 2 + 1, motivo)
            c.px(ox, yy, claro)
            c.px(ox, yy - 6, motivo); c.px(ox, yy + 6, motivo)

def lambri(c, y0, y1, base, luz, sombra, painel=48):
    c.rect(0, y0, W, y1 - y0, base)
    c.rect(0, y0, W, 5, luz); c.hl(0, y0 + 5, W, sombra); c.hl(0, y0 - 1, W, sombra)
    for x in range(6, W, painel):
        c.frame(x, y0 + 12, painel - 12, y1 - y0 - 20, sombra)
        c.hl(x + 1, y0 + 13, painel - 14, luz)
        c.vl(x + 1, y0 + 13, y1 - y0 - 22, luz)

def sol_no_chao(c, x0, x1, alt=60, cor="mad5", dens=0.45, incl=40):
    for i in range(alt):
        y = FLOOR_Y + 4 + i
        dx = int(incl * i / alt)
        c.dither(x0 + dx, y, x1 - x0, 1, cor, dens * (1 - i / alt * 0.5))

def janela(c, x, y, w, h, vista, cortina="ocre2", cortina_s="ocre1"):
    """Janela com moldura branca, vista desenhada por vista(c, x, y, w, h) e cortinas."""
    vista(c, x + 8, y + 8, w - 16, h - 16)
    # moldura
    c.rect(x, y, w, 8, "branco"); c.rect(x, y + h - 8, w, 8, "creme")
    c.rect(x, y, 8, h, "branco"); c.rect(x + w - 8, y, 8, h, "creme")
    c.rect(x + w // 2 - 3, y, 6, h, "creme2"); c.rect(x, y + h // 2 - 3, w, 6, "creme2")
    c.frame(x, y, w, h, "creme0"); c.frame(x + 7, y + 7, w - 14, h - 14, "creme0")
    # parapeito
    c.rect(x - 8, y + h, w + 16, 7, "creme2"); c.hl(x - 8, y + h + 6, w + 16, "creme0")
    c.rect(x - 6, y + h + 7, w + 12, 3, "mad3")
    # cortinas com dobras
    for lado in (0, 1):
        cx = x - 22 if lado == 0 else x + w - 6
        cw = 28
        c.rect(cx, y - 14, cw, h + 26, cortina)
        for i in range(0, cw, 7):
            c.vl(cx + i + 1, y - 14, h + 26, cortina_s)
            c.vl(cx + i + 4, y - 14, h + 26, "creme2" if i % 14 == 0 else cortina)
        c.rect(cx, y + h + 8, cw, 4, cortina_s)
    c.rect(x - 30, y - 20, w + 60, 5, "mad2"); c.hl(x - 30, y - 20, w + 60, "mad4")
    c.ell(x - 34, y - 22, 9, 9, "mad3"); c.ell(x + w + 25, y - 22, 9, 9, "mad3")

def vista_quintal(c, x, y, w, h, cabana=True):
    """Céu, árvores ao fundo, grama, cerca e (opcional) a cabana pequena."""
    # o céu fica transparente: atrás da parede o jogo desenha o céu com nuvens andando
    c.rect(x, y, w, h, "azul2", 0)
    hor = y + h * 55 // 100
    # mata ao fundo
    r = random.Random(x)
    for xx in range(x, x + w):
        t = hor - 10 - int(6 * math.sin(xx / 9.0) + 4 * math.sin(xx / 3.7)) - r.randrange(2)
        c.vl(xx, t, hor - t, "verde1")
    c.dither(x, hor - 14, w, 10, "verde0", 0.25)
    c.rect(x, hor, w, y + h - hor, "verde3")
    c.dither(x, hor, w, 4, "verde2", 0.5)
    # cerca
    c.hl(x, hor + 4, w, "creme0"); c.hl(x, hor + 8, w, "creme0")
    for xx in range(x + 3, x + w, 9):
        c.rect(xx, hor + 1, 2, 11, "creme")
    if cabana:
        bx, by = x + w * 62 // 100, hor - 12
        c.rect(bx, by + 6, 26, 18, "mad2"); c.hl(bx, by + 6, 26, "mad3")
        c.poly([(bx - 3, by + 7), (bx + 13, by - 3), (bx + 29, by + 7)], "tijolo0")
        c.rect(bx + 10, by + 12, 7, 12, "sombra2")
        for i in range(0, 26, 4): c.vl(bx + i, by + 8, 16, "mad1")
    c.speck(x, hor + 12, w, y + h - hor - 12, ["verde2", "verde4"], 0.04)

def porta(c, x, y, w, h, cor=("mad2", "mad3", "mad4", "mad5"), vidro=False):
    # batente
    c.rect(x - 8, y - 8, w + 16, h + 8, "creme2")
    c.vl(x - 8, y - 8, h + 8, "creme0"); c.vl(x + w + 7, y - 8, h + 8, "creme0"); c.hl(x - 8, y - 8, w + 16, "creme0")
    c.rect(x, y, w, h, cor[1])
    c.vl(x, y, h, cor[3]); c.hl(x, y, w, cor[3]); c.vl(x + w - 1, y, h, cor[0])
    # almofadas
    pw = (w - 18) // 2
    for i, py in enumerate((y + 10, y + h // 2 + 6)):
        ph = h // 2 - 20
        for j in (0, 1):
            px_ = x + 6 + j * (pw + 6)
            if vidro and i == 0:
                c.rect(px_, py, pw, ph, "azul3"); c.dither(px_, py, pw, ph, "azul4", .3)
                c.line(px_ + 3, py + ph - 4, px_ + pw - 4, py + 3, "branco")
                c.frame(px_, py, pw, ph, cor[0])
                continue
            c.rect(px_, py, pw, ph, cor[2])
            c.frame(px_, py, pw, ph, cor[0]); c.hl(px_ + 1, py + ph - 1, pw - 1, cor[3]); c.vl(px_ + pw - 1, py + 1, ph - 1, cor[3])
    # maçaneta
    c.ell(x + w - 16, y + h // 2, 7, 7, "ocre1"); c.px(x + w - 14, y + h // 2 + 1, "ocre2"); c.px(x + w - 11, y + h // 2 + 5, "ocre0")

def quadro(c, x, y, w, h, desenho, moldura="mad2"):
    c.rect(x - 4, y - 4, w + 8, h + 8, moldura); c.frame(x - 4, y - 4, w + 8, h + 8, "mad0")
    c.hl(x - 3, y - 3, w + 6, "mad4")
    desenho(c, x, y, w, h)
    c.hgrad(x - 4, y + h + 4, w + 8, 3, "sombra3", 0.3, 0.3)

def poster_dino(c, x, y, w, h):
    c.rect(x, y, w, h, "tijolo3"); c.vgrad(x, y, w, h, "ocre2", 0.6, 0.0)
    c.ell(x + w - 22, y + 6, 14, 14, "ocre2")
    # tiranossauro em silhueta
    pts = [(x + 8, y + h - 10), (x + 14, y + 32), (x + 26, y + 24), (x + 34, y + 14), (x + 48, y + 12), (x + 52, y + 20),
           (x + 42, y + 22), (x + 40, y + 34), (x + 50, y + 40), (x + 44, y + 44), (x + 36, y + 40), (x + 34, y + h - 10),
           (x + 28, y + h - 10), (x + 26, y + 46), (x + 20, y + h - 10)]
    c.poly(pts, "verde1"); c.px(x + 46, y + 15, "creme2")
    c.rect(x, y + h - 12, w, 12, "verde0")
    c.rect(x + 6, y + h - 9, w - 12, 5, "ocre2")

def flamula(c, x, y):
    c.poly([(x, y), (x + 70, y + 12), (x, y + 24)], "tijolo1")
    c.poly([(x, y), (x + 70, y + 12), (x, y + 6)], "tijolo2")
    c.rect(x - 2, y - 2, 4, 28, "mad1")
    for i in range(4): c.hl(x + 8 + i * 9, y + 11, 6, "creme2")

def foto_familia(c, x, y, w, h):
    c.rect(x, y, w, h, "azul3"); c.rect(x, y + h * 2 // 3, w, h // 3, "verde3")
    for i, (hx, hh, col) in enumerate(((6, 22, "azul1"), (15, 26, "tijolo1"), (26, 14, "ocre1"), (33, 11, "verde1"))):
        c.rect(x + hx, y + h - hh - 2, 6, hh, col); c.ell(x + hx, y + h - hh - 8, 6, 6, "mad5")

# ── Paredes ──────────────────────────────────────────────────────────────────

def quarto_menino(i):
    c = Cv(seed=10 + i)
    teto(c)
    papel_listras(c, 17, 188, "azul3", "azul4", "branco")
    c.vgrad(0, 17, W, 30, "azul2", 0.4, 0.0)
    lambri(c, 188, 278, "creme", "creme2", "creme0")
    rodape(c)
    assoalho(c)
    if i == 0:
        janela(c, 372, 64, 136, 128, vista_quintal)
        sol_no_chao(c, 360, 520, incl=-60)
    else:
        porta(c, 72, 92, 104, 186)
        quadro(c, 238, 52, 64, 86, poster_dino, moldura="ocre0")
        flamula(c, 330, 70)
        # tapete redondo
        for k, col in enumerate(("tijolo1", "ocre2", "azul1", "creme")):
            c.ell(220 + k * 10, 316 + k * 3, 220 - k * 20, 36 - k * 6, col)
    cantos(c)
    return c

def sala_1994(i):
    c = Cv(seed=20 + i)
    teto(c)
    papel_damasco(c, 17, 176, "ocre1", "ocre0", "ocre2")
    c.vgrad(0, 17, W, 40, "ocre0", 0.5, 0.0)
    lambri(c, 176, 278, "mad3", "mad4", "mad1", painel=64)
    rodape(c, cor="mad2")
    assoalho(c, ("mad0", "mad1", "mad2", "mad3"), seed=7)
    if i == 0:
        # passagem para o corredor (escura, luz fria)
        x, y, w, h = 40, 92, 96, 186
        c.rect(x - 8, y - 8, w + 16, h + 8, "mad4"); c.frame(x - 8, y - 8, w + 16, h + 8, "mad1")
        # corredor: parede clara com luz que vem de cima da escada
        c.rect(x, y, w, h, "creme0"); c.vgrad(x, y, w, h, "mad2", 0.1, 0.9)
        c.rect(x, y + 96, w, h - 96, "mad3", ); c.dither(x, y + 96, w, h - 96, "mad2", .3)
        # janelinha do corredor com luz fria
        c.rect(x + 58, y + 18, 24, 34, "azul3"); c.dither(x + 58, y + 18, 24, 34, "azul4", .4); c.frame(x + 57, y + 17, 26, 36, "creme")
        c.vl(x + 70, y + 18, 34, "creme")
        # degraus subindo para a esquerda
        for n in range(9):
            sx = x + w - 12 - n * 10; sy = y + h - 14 - n * 14
            c.rect(x, sy, sx - x + 12, 14, "mad2"); c.hl(x, sy, sx - x + 12, "mad4"); c.hl(x, sy + 13, sx - x + 12, "mad0")
        # corrimão
        c.line(x + w - 4, y + h - 40, x + 2, y + 50, "mad1", 3); c.line(x + w - 4, y + h - 41, x + 2, y + 49, "mad4")
        for n in range(6):
            bx = x + w - 10 - n * 15; c.vl(bx, y + h - 40 - n * 22, 26, "mad1")
        # luz de cima e sombra do vão
        c.vgrad(x, y, w, 50, "creme2", .5, 0)
        c.vgrad(x, y + h - 30, w, 30, "sombra3", 0, .5)
        c.dither(x, y, 8, h, "sombra3", .5)
        quadro(c, 360, 60, 56, 40, foto_familia, moldura="ocre0")
        quadro(c, 440, 70, 30, 36, lambda cc, a, b, ww, hh: (cc.rect(a, b, ww, hh, "azul3"), cc.ell(a + 6, b + 6, ww - 12, hh - 8, "rosa1")))
        for k, col in enumerate(("tijolo0", "tijolo1", "ocre1", "tijolo1")):
            c.ell(150 + k * 14, 314 + k * 4, 440 - k * 28, 40 - k * 8, col)
    else:
        # cozinha: passagem com azulejo amarelo e luz
        x, y, w, h = 150, 92, 96, 186
        c.rect(x - 8, y - 8, w + 16, h + 8, "mad4"); c.frame(x - 8, y - 8, w + 16, h + 8, "mad1")
        c.rect(x, y, w, h, "ocre2")
        for yy in range(y, y + h - 40, 10):
            for xx in range(x, x + w, 10):
                c.frame(xx, yy, 11, 11, "creme")
        c.rect(x, y + h - 40, w, 40, "creme0")
        for xx in range(x, x + w, 12):
            for yy in range(y + h - 40, y + h, 12):
                if ((xx - x) // 12 + (yy - y) // 12) % 2: c.rect(xx, yy, 12, 12, "cinza2")
        janela(c, 312, 66, 150, 126, vista_quintal, cortina="tijolo2", cortina_s="tijolo1")
        sol_no_chao(c, 300, 470, incl=-50, cor="mad3")
        porta(c, 526, 92, 90, 186, vidro=True)
    cantos(c)
    return c

def ceu(c, y1):
    c.rect(0, 0, W, y1, "azul2")
    c.vgrad(0, 0, W, y1, "azul3", 0.0, 1.0)
    c.vgrad(0, y1 - 40, W, 40, "azul4", 0.0, 0.6)

def mata(c, base, alt, cor, cor2, seed):
    r = random.Random(seed)
    for xx in range(W):
        t = base - alt - int(10 * math.sin(xx / 17.0 + seed) + 7 * math.sin(xx / 6.3) + r.randrange(3))
        c.vl(xx, t, base - t, cor)
        if r.random() < 0.08: c.vl(xx, t, 3, cor2)

def quintal_1994(i):
    c = Cv(seed=30 + i)
    # céu transparente: o jogo põe o céu e as nuvens andando atrás
    mata(c, 216, 34, "verde1", "verde2", 3 + i)
    mata(c, 222, 14, "verde0", "verde1", 9 + i)
    # grama
    pinta_textura(c, "Tile_2.png", (0, 220, W, H), ("verde1", "verde2", "verde3", "verde4"),
                  luz=lambda x, y: 0.78 + 0.32 * min(1, (y - 220) / 90), desloc=(i * 23, 0))
    r = random.Random(40 + i)
    for _ in range(900):
        x, y = r.randrange(W), r.randrange(236, H)
        c.vl(x, y - 2, 3, r.choice(["verde2", "verde4", "verde1"]))
    for _ in range(40):
        x, y = r.randrange(W), r.randrange(240, H)
        c.px(x, y, r.choice(["branco", "ocre2", "rosa1"]))
    if i == 0:
        # fundos da casa: parede de tábuas, telhado e a porta da sala
        c.rect(0, 40, 400, 210, "creme")
        for y in range(48, 250, 9):
            c.hl(0, y, 400, "creme0"); c.hl(0, y + 1, 400, "creme2")
        c.poly([(-10, 50), (410, 50), (380, 20), (0, 20)], "tijolo1")
        for x in range(0, 410, 8): c.vl(x, 22, 28, "tijolo0")
        c.hl(0, 50, 410, "tijolo0")
        c.rect(400, 40, 6, 210, "creme0")
        porta(c, 180, 112, 88, 138, vidro=True)
        c.rect(160, 250, 128, 10, "cinza1"); c.hl(160, 250, 128, "cinza2")  # degrau
        janela(c, 40, 92, 84, 76, lambda cc, a, b, ww, hh: (cc.rect(a, b, ww, hh, "ocre2"), cc.dither(a, b, ww, hh, "ocre1", .4)), cortina="tijolo2", cortina_s="tijolo1")
        c.rect(0, 250, 406, 6, "sombra3"); c.dither(0, 256, 406, 6, "verde1", .5)
        # varal
        for px_ in (440, 620):
            c.rect(px_, 120, 4, 130, "cinza1"); c.vl(px_, 120, 130, "cinza2")
        c.line(444, 126, 620, 126, "cinza2")
    else:
        # cerca de madeira na frente da mata, com a trilha
        for x in range(0, W, 14):
            if 360 <= x <= 420: continue
            c.rect(x, 186, 10, 46, "creme"); c.vl(x, 186, 46, "creme2"); c.vl(x + 9, 186, 46, "creme0")
            c.poly([(x, 186), (x + 5, 180), (x + 10, 186)], "creme")
        c.rect(0, 198, 360, 5, "creme0"); c.rect(420, 198, W - 420, 5, "creme0")
        c.rect(0, 216, 360, 5, "creme0"); c.rect(420, 216, W - 420, 5, "creme0")
        # trilha de terra até a mata
        def trilha(x, y):
            t = (y - 222) / (H - 222)
            return 372 + (300 - 372) * t <= x <= 408 + (470 - 408) * t
        def luz_trilha(x, y):
            t = (y - 222) / (H - 222); meio = 390 + (385 - 390) * t; larg = 18 + 67 * t
            return 1.08 - 0.3 * min(1, abs(x - meio) / larg) - 0.15 * (1 - t)
        pinta_textura(c, "tile_5.png", (290, 222, 480, H), ("sombra3", "mad1", "mad2", "mad3", "mad4", "mad5", "creme0"),
                      mask=trilha, luz=luz_trilha)
        # pegadas pequenas indo para a mata (Oliver foi para lá)
        for k_, (fx, fy) in enumerate(((392, 232), (386, 246), (396, 262), (384, 280), (398, 300), (382, 322), (400, 344))):
            sz = 2 + k_ // 2
            c.ell(fx, fy, sz + 1, sz + 2, "mad2")
    return c

# ── Texturas do Texture.zip (src/assets/textures, ver CREDITS.md) ────────────
# Os tiles entram só como desenho de fundo (veio, casca, pedra, grama): a cor é
# sempre trazida de volta para a paleta P, para tudo continuar no mesmo estilo.

TEXTURAS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "src", "assets", "textures")
_tex = {}

def textura(nome):
    if nome not in _tex:
        im = Image.open(os.path.join(TEXTURAS, nome)).convert("RGB")
        px = im.load(); w, h = im.size
        lum = [[(0.3 * px[x, y][0] + 0.59 * px[x, y][1] + 0.11 * px[x, y][2]) for x in range(w)] for y in range(h)]
        lo = min(min(r) for r in lum); hi = max(max(r) for r in lum)
        lum = [[(v - lo) / max(1, hi - lo) for v in r] for r in lum]
        _tex[nome] = (w, h, lum, px)
    return _tex[nome]

def retex(c, nome, mapa, ramp, peso=0.45, box=None, escala=1, desloc=(0, 0)):
    """Pixels com as cores de 'mapa' (cor -> tom 0..1) ganham o desenho da textura, na rampa dada."""
    tw, th, lum, _ = textura(nome)
    chaves = {rgb(k)[:3]: v for k, v in mapa.items()}
    x0, y0, x1, y1 = box or (0, 0, c.w, c.h)
    for y in range(max(0, y0), min(c.h, y1)):
        for x in range(max(0, x0), min(c.w, x1)):
            cur = c.px_[x, y]
            if cur[3] == 0: continue
            base = chaves.get(cur[:3])
            if base is None: continue
            l = lum[((y + desloc[1]) // escala) % th][((x + desloc[0]) // escala) % tw]
            _tom(c, x, y, base + peso * (l - 0.5), ramp)

def pinta_textura(c, nome, box, cores, mask=None, luz=None, escala=1, desloc=(0, 0)):
    """Copia a textura para a caixa, trocando cada cor pela mais próxima entre 'cores' da paleta.
    luz(x, y) -> fator que escurece (<1) ou clareia (>1) antes de escolher a cor."""
    tw, th, _, tpx = textura(nome)
    pal = [(k, rgb(k)[:3]) for k in cores]
    x0, y0, x1, y1 = box
    for y in range(max(0, y0), min(c.h, y1)):
        for x in range(max(0, x0), min(c.w, x1)):
            if mask and not mask(x, y): continue
            r_, g_, b_ = tpx[((x + desloc[0]) // escala) % tw, ((y + desloc[1]) // escala) % th]
            f = luz(x, y) if luz else 1.0
            r_, g_, b_ = r_ * f, g_ * f, b_ * f
            k = min(pal, key=lambda kc: (kc[1][0] - r_) ** 2 * 0.3 + (kc[1][1] - g_) ** 2 * 0.59 + (kc[1][2] - b_) ** 2 * 0.11)[0]
            c.px(x, y, k)

# ── Móveis e objetos (sprites com fundo transparente) ─────────────────────────

def sombra_chao(c, x, y, w, h, dens=0.55):
    for i in range(h):
        t = 1 - abs((i - h / 2) / (h / 2))
        ww = int(w * (0.7 + 0.3 * t))
        c.dither(x + (w - ww) // 2, y + i, ww, 1, "sombra2", dens * t)

def tabua(c, x, y, w, h, ramp=("mad0", "mad1", "mad2", "mad3", "mad4"), veio=True):
    c.rect(x, y, w, h, ramp[0])
    c.rect(x + 1, y + 1, w - 2, h - 2, ramp[2])
    c.hl(x + 1, y + 1, w - 2, ramp[4]); c.vl(x + 1, y + 1, h - 2, ramp[3])
    c.hl(x + 1, y + h - 2, w - 2, ramp[1]); c.vl(x + w - 2, y + 1, h - 2, ramp[1])
    if veio:
        for _ in range(max(1, w * h // 260)):
            gx = x + 3 + c.r.randrange(max(1, w - 8)); gy = y + 3 + c.r.randrange(max(1, h - 6))
            if w > h: c.hl(gx, gy, c.r.randrange(4, 14), ramp[1])
            else: c.vl(gx, gy, c.r.randrange(4, 14), ramp[1])

def colcha(c, x, y, w, h, cores, q=14):
    """Colcha de retalhos."""
    k = 0
    for yy in range(y, y + h, q):
        for xx in range(x, x + w, q):
            cc = cores[(k * 7 + (yy // q)) % len(cores)]; k += 1
            ww, hh = min(q, x + w - xx), min(q, y + h - yy)
            c.rect(xx, yy, ww, hh, cc[0]); c.hl(xx, yy, ww, cc[1]); c.vl(xx, yy, hh, cc[1])
            if (k % 3) == 0: c.px(xx + q // 2, yy + q // 2, cc[1]); c.px(xx + q // 2 + 1, yy + q // 2 + 1, cc[1])
    c.dither(x, y + h - 4, w, 4, "sombra3", 0.3)

COLCHA = [("tijolo1", "tijolo2"), ("azul1", "azul2"), ("ocre1", "ocre2"), ("salvia0", "salvia1"), ("creme0", "creme"), ("rosa0", "rosa1")]

def beliche():
    W_, H_ = 200, 236
    c = Cv(W_, H_, seed=50)
    sombra_chao(c, 4, H_ - 12, W_ - 8, 12)
    # postes
    for px_ in (6, W_ - 20):
        tabua(c, px_, 4, 14, H_ - 10, veio=False)
        c.rect(px_ - 1, 0, 16, 8, "mad3"); c.hl(px_, 0, 14, "mad5"); c.frame(px_ - 1, 0, 16, 8, "mad0")
    # escada
    for py in range(30, 200, 22):
        tabua(c, W_ - 44, py, 26, 6, veio=False)
    c.rect(W_ - 46, 24, 4, 190, "mad1"); c.vl(W_ - 46, 24, 190, "mad3")
    # cama de cima
    tabua(c, 18, 70, W_ - 38, 16)
    c.rect(20, 46, W_ - 42, 26, "branco")
    colcha(c, 46, 44, W_ - 72, 28, COLCHA)
    c.ell(22, 38, 34, 18, "branco"); c.ell(24, 40, 30, 12, "creme2"); c.hl(28, 50, 22, "creme0")
    # ursinho em cima
    c.ell(120, 26, 20, 20, "mad3"); c.ell(118, 22, 8, 8, "mad3"); c.ell(134, 22, 8, 8, "mad3")
    c.ell(124, 34, 12, 8, "mad5"); c.px(125, 31, "sombra"); c.px(132, 31, "sombra"); c.px(128, 35, "sombra")
    c.ell(118, 42, 24, 18, "mad3"); c.ell(124, 46, 12, 10, "mad4")
    c.rect(18, 32, W_ - 38, 4, "mad2"); c.hl(18, 32, W_ - 38, "mad4")  # grade
    for gx in range(30, W_ - 30, 26): c.rect(gx, 32, 3, 14, "mad2")
    # cama de baixo
    tabua(c, 18, 190, W_ - 38, 20)
    c.rect(20, 164, W_ - 42, 28, "branco")
    colcha(c, 50, 160, W_ - 76, 32, list(reversed(COLCHA)))
    c.ell(22, 156, 36, 18, "branco"); c.ell(24, 158, 32, 12, "creme2")
    # sombra da cama de cima sobre a de baixo
    c.dither(20, 88, W_ - 42, 70, "sombra3", 0.55); c.dither(20, 88, W_ - 42, 30, "sombra2", 0.35)
    c.rect(20, 88, W_ - 42, 70, "sombra3", 0)
    # fronha de baixo com nome
    c.rect(26, 212, W_ - 52, 18, "sombra3"); c.dither(26, 212, W_ - 52, 18, "sombra2", .5)
    return c

def bau():
    W_, H_ = 112, 84
    c = Cv(W_, H_, seed=51)
    sombra_chao(c, 0, H_ - 10, W_, 10)
    tabua(c, 4, 28, W_ - 8, H_ - 36, ramp=("tijolo0", "tijolo0", "tijolo1", "tijolo2", "tijolo3"))
    for x in range(14, W_ - 10, 20): c.vl(x, 30, H_ - 40, "tijolo0")
    # tampa
    c.rect(2, 14, W_ - 4, 16, "tijolo0"); c.rect(3, 15, W_ - 6, 14, "tijolo1"); c.hl(3, 15, W_ - 6, "tijolo3"); c.hl(3, 16, W_ - 6, "tijolo2")
    # letras coladas
    for i, (col, ch) in enumerate((("ocre2", 0), ("azul2", 1), ("verde3", 2), ("creme2", 3))):
        x = 22 + i * 18
        c.rect(x, 42, 12, 14, col); c.frame(x, 42, 12, 14, "sombra3")
    # brinquedos saindo
    c.rect(70, 4, 6, 14, "ocre1"); c.ell(66, 0, 14, 8, "tijolo2")  # cata-vento
    c.ell(18, 6, 16, 12, "azul1"); c.px(24, 9, "branco")  # bola
    c.rect(40, 8, 20, 8, "verde2"); c.ell(42, 14, 5, 5, "sombra2"); c.ell(53, 14, 5, 5, "sombra2")  # carrinho
    # fechos
    c.rect(52, 26, 8, 8, "ocre0"); c.rect(53, 27, 6, 6, "ocre2")
    return c

def bau_aberto():
    c = bau()
    c.rect(2, 0, 108, 30, "sombra", 0)
    c.img.paste((0, 0, 0, 0), (0, 0, 112, 30))
    c.px_ = c.img.load()
    c.rect(6, 24, 100, 8, "sombra2")
    c.poly([(2, 24), (110, 24), (106, 4), (6, 4)], "tijolo1"); c.hl(6, 4, 100, "tijolo3"); c.hl(2, 24, 108, "tijolo0")
    c.dither(6, 6, 100, 18, "tijolo2", .35)
    return c

def guarda_roupa():
    W_, H_ = 156, 240
    c = Cv(W_, H_, seed=52)
    sombra_chao(c, 0, H_ - 10, W_, 10)
    tabua(c, 2, 10, W_ - 4, H_ - 20)
    c.rect(0, 2, W_, 12, "mad1"); c.hl(0, 2, W_, "mad4"); c.hl(0, 13, W_, "mad0")
    # porta esquerda madeira, direita com espelho
    tabua(c, 8, 18, 68, 190); tabua(c, 80, 18, 68, 190)
    for yy in (26, 120):
        c.frame(16, yy, 52, 82, "mad1"); c.hl(17, yy + 1, 50, "mad4")
    # espelho
    c.rect(88, 26, 52, 174, "azul2"); c.vgrad(88, 26, 52, 174, "azul0", 0.0, 0.6)
    c.line(96, 190, 132, 40, "azul4", 3); c.line(110, 196, 138, 120, "azul3", 2)
    c.frame(88, 26, 52, 174, "mad0"); c.frame(87, 25, 54, 176, "ocre0")
    # puxadores
    c.rect(70, 110, 3, 14, "ocre1"); c.rect(83, 110, 3, 14, "ocre1")
    # gaveta e pés
    tabua(c, 8, 210, W_ - 16, 18); c.rect(W_ // 2 - 10, 217, 20, 3, "ocre1")
    c.rect(6, H_ - 12, 10, 10, "mad0"); c.rect(W_ - 16, H_ - 12, 10, 10, "mad0")
    # adesivos de criança
    c.ell(24, 150, 8, 8, "ocre2"); c.px(28, 154, "tijolo1")
    c.poly([(40, 170), (44, 162), (48, 170)], "verde3")
    return c

def espelho_reflexo():
    """O espelho mostra, por um instante, um homem adulto no lugar do menino."""
    c = guarda_roupa()
    c.rect(88, 26, 52, 174, "azul0"); c.dither(88, 26, 52, 174, "sombra2", .4)
    c.ell(102, 60, 24, 30, "sombra3"); c.rect(96, 90, 36, 110, "sombra3")
    c.px(108, 72, "creme0"); c.px(118, 72, "creme0")
    c.frame(88, 26, 52, 174, "mad0"); c.frame(87, 25, 54, 176, "ocre0")
    return c

MESES = ("JANEIRO", "FEVEREIRO", "MARÇO")

def calendario(w=52, h=68, grande=False):
    c = Cv(w, h, seed=53)
    c.rect(w // 2 - 1, 0, 2, 4, "sombra3")
    c.rect(0, 4, w, h - 4, "branco"); c.frame(0, 4, w, h - 4, "creme0")
    c.rect(1, 5, w - 2, 20 if not grande else 70, "verde2")
    # foto do topo: pipa no céu
    c.rect(3, 7, w - 6, 16, "azul3"); c.poly([(w // 2, 9), (w // 2 + 6, 15), (w // 2, 21), (w // 2 - 6, 15)], "tijolo2")
    c.line(w // 2, 21, w // 2 - 8, 23, "sombra3")
    c.rect(3, 26, w - 6, 5, "tijolo1")
    # grade de dias (março de 1994 começa na terça)
    cw, ch = (w - 6) // 7, 5
    d = 1
    for row in range(5):
        for col_ in range(7):
            if row == 0 and col_ < 2: continue
            if d > 31: break
            x, y = 3 + col_ * cw, 34 + row * (ch + 1)
            c.rect(x + 1, y + 1, cw - 2, ch - 2, "cinza2" if col_ else "rosa1")
            if d == 14:
                c.frame(x - 1, y - 1, cw + 2, ch + 2, "tijolo1"); c.frame(x - 2, y - 2, cw + 4, ch + 4, "tijolo1")
            d += 1
    return c

def lanterna_icone(acesa=False):
    c = Cv(16, 16, seed=54)
    c.rect(2, 6, 9, 5, "cinza0"); c.rect(2, 6, 9, 1, "cinza2"); c.rect(3, 7, 7, 2, "cinza1")
    c.rect(11, 4, 3, 9, "cinza1"); c.vl(13, 4, 9, "cinza2")
    c.rect(5, 6, 2, 2, "tijolo1")
    if acesa:
        c.rect(14, 6, 2, 5, "ocre2"); c.px(15, 4, "ocre2"); c.px(15, 12, "ocre2")
    return c

def pilhas_icone():
    c = Cv(16, 16, seed=55)
    for x in (3, 9):
        c.rect(x, 4, 5, 10, "sombra2"); c.rect(x, 4, 5, 4, "ocre1"); c.rect(x + 1, 3, 3, 1, "cinza2")
        c.vl(x + 1, 5, 8, "cinza1")
    return c

def carrinho_icone():
    c = Cv(16, 16, seed=56)
    c.rect(2, 7, 12, 4, "tijolo1"); c.rect(5, 4, 6, 4, "tijolo2"); c.rect(6, 5, 4, 2, "azul3")
    c.ell(3, 10, 4, 4, "sombra"); c.ell(10, 10, 4, 4, "sombra")
    return c

def sofa():
    W_, H_ = 240, 112
    c = Cv(W_, H_, seed=60)
    sombra_chao(c, 0, H_ - 10, W_, 10)
    base = ("salvia0", "salvia1", "salvia2")
    c.rect(10, 8, W_ - 20, 56, "verde1"); c.rect(12, 10, W_ - 24, 52, base[1])
    for i in range(3):
        x = 22 + i * 66
        c.rect(x, 14, 62, 46, base[1]); c.frame(x, 14, 62, 46, base[0]); c.hl(x + 1, 15, 60, base[2])
        c.dither(x + 1, 40, 60, 19, base[0], .3)
        c.px(x + 31, 36, base[0])
    # assentos
    for i in range(3):
        x = 22 + i * 66
        c.rect(x, 60, 62, 20, base[1]); c.hl(x, 60, 62, base[2]); c.hl(x, 61, 62, base[2]); c.frame(x, 60, 62, 20, base[0])
    # braços
    for x in (0, W_ - 26):
        c.rect(x, 30, 26, 62, base[0]); c.rect(x + 2, 32, 22, 58, base[1]); c.ell(x, 24, 26, 18, base[1]); c.hl(x + 4, 26, 18, base[2])
    c.rect(8, 80, W_ - 16, 16, base[0]); c.hl(8, 80, W_ - 16, "verde1")
    # pés de madeira
    for x in (14, W_ - 22): c.rect(x, 96, 8, 10, "mad1")
    # crochê no encosto
    c.rect(96, 6, 48, 14, "branco")
    for x in range(96, 144, 4): c.px(x + 1, 20, "branco"); c.px(x + 2, 21, "creme")
    c.dither(96, 6, 48, 14, "creme", .3)
    return c

def tv():
    W_, H_ = 132, 160
    c = Cv(W_, H_, seed=61)
    sombra_chao(c, 0, H_ - 8, W_, 8)
    # rack
    tabua(c, 4, 92, W_ - 8, 58)
    c.rect(12, 104, W_ - 24, 38, "sombra3"); c.frame(12, 104, W_ - 24, 38, "mad1")
    # vídeo-cassete
    c.rect(18, 112, 70, 14, "sombra2"); c.hl(18, 112, 70, "cinza0"); c.rect(24, 116, 32, 4, "sombra"); c.px(80, 118, "verde4")
    for i in range(4): c.rect(92 + i * 0, 110 + i * 7, 20, 6, ("tijolo1", "azul1", "ocre1", "creme0")[i])  # fitas
    # TV de tubo
    c.rect(10, 6, W_ - 20, 86, "cinza0"); c.rect(12, 8, W_ - 24, 82, "cinza1")
    c.hl(12, 8, W_ - 24, "cinza2"); c.rect(18, 14, 76, 64, "sombra2")
    c.rect(22, 18, 68, 56, "azul0")
    c.dither(22, 18, 68, 56, "azul1", .3); c.dither(22, 18, 30, 20, "azul2", .4)
    c.frame(18, 14, 76, 64, "sombra")
    c.rect(98, 18, 16, 60, "cinza0")
    for i in range(3): c.ell(101, 22 + i * 14, 10, 10, "sombra3")
    for i in range(5): c.hl(100, 68 + i * 2, 12, "sombra3")
    # antena
    c.line(56, 6, 40, -10, "cinza2"); c.line(62, 6, 84, -12, "cinza2")
    c.ell(54, 2, 12, 6, "sombra3")
    return c

def tv_estatica(f):
    c = tv()
    r = random.Random(f)
    for y in range(18, 74):
        for x in range(22, 90):
            v = r.random()
            c.px(x, y, "branco" if v > .72 else "cinza1" if v > .45 else "sombra3")
    return c

def relogio_sala():
    W_, H_ = 76, 248
    c = Cv(W_, H_, seed=62)
    sombra_chao(c, 0, H_ - 8, W_, 8)
    tabua(c, 8, 60, W_ - 16, 140, ramp=("mad0", "mad0", "mad1", "mad2", "mad3"))
    c.rect(12, 74, W_ - 24, 118, "sombra2")
    c.rect(14, 76, W_ - 28, 114, "sombra3")
    # fundo do gabinete com um pouco de luz para o pêndulo aparecer
    c.vgrad(14, 76, W_ - 28, 114, "mad0", .5, .1)
    c.rect(26, 118, 22, 3, "ocre0")  # régua de latão onde o peso desce
    # reflexo no vidro (faixa pontilhada, não uma linha)
    for i in range(10):
        c.dither(46 - i, 80 + i * 10, 3, 10, "azul1", .25)
    tabua(c, 2, 198, W_ - 4, 42, ramp=("mad0", "mad0", "mad1", "mad2", "mad3"))
    # capelo
    tabua(c, 4, 4, W_ - 8, 58, ramp=("mad0", "mad0", "mad1", "mad2", "mad3"))
    c.poly([(0, 6), (W_ // 2, -4), (W_, 6)], "mad1")
    c.ell(14, 12, W_ - 28, W_ - 28, "ocre0"); c.ell(16, 14, W_ - 32, W_ - 32, "creme2")
    cx, cy = W_ // 2, 12 + (W_ - 28) // 2
    for a in range(12):
        ang = a / 12 * math.tau
        c.px(cx + int(math.cos(ang) * 20), cy + int(math.sin(ang) * 20), "sombra2")
    c.ell(cx - 2, cy - 2, 5, 5, "ocre0")
    return c

def relogio_pendulo():
    c = Cv(16, 100, seed=63)
    c.rect(7, 0, 2, 86, "ocre1"); c.vl(7, 0, 86, "ocre2")
    c.ell(0, 82, 16, 16, "ocre0"); c.ell(1, 83, 14, 14, "ocre1"); c.ell(3, 85, 8, 8, "ocre2"); c.px(5, 87, "creme2")
    return c

def _tom(c, x, y, s, ramp):
    """Pinta (x,y) com o tom da rampa que corresponde a s (0..1), com pontilhado só na transição."""
    n = len(ramp) - 1
    v = max(0.0, min(0.999, s)) * n
    i = int(v); f = v - i
    if 0.38 < f < 0.62:
        i = i + 1 if BAYER[y % 4][x % 4] / 16 < (f - 0.38) / 0.24 else i
    elif f >= 0.62:
        i += 1
    c.px(x, y, ramp[min(n, i)])

def copa_arvore():
    """Copa da mangueira: um volume só, em tufos, com luz vindo de cima à esquerda."""
    W_, H_ = 240, 190
    c = Cv(W_, H_, seed=81)
    r = random.Random(82)
    lobos = [(120, 72, 70, 52), (66, 104, 48, 40), (176, 102, 50, 40), (92, 50, 44, 34), (152, 48, 46, 34),
             (120, 120, 62, 36), (36, 130, 30, 24), (204, 128, 30, 24), (120, 26, 36, 24), (60, 70, 30, 26), (184, 70, 30, 26)]
    # tufos pequenos espalhados (dão a textura de folhagem)
    tufos = []
    for gy in range(0, H_, 11):
        for gx in range(0, W_, 12):
            tufos.append((gx + r.uniform(-4, 4) + (6 if (gy // 11) % 2 else 0), gy + r.uniform(-3, 3), r.uniform(6, 9)))
    # máscara com borda recortada em folhas
    dentro = {}
    for y in range(H_):
        for x in range(W_):
            best = 0; lob = None
            for (cx, cy, rx, ry) in lobos:
                d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
                m = 1 - d
                if m > best: best, lob = m, (cx, cy, rx, ry)
            if lob is None: continue
            dentro[(x, y)] = (best, lob)
    # recorte da borda: tira e põe pontinhos de folha
    borda = set()
    for (x, y), (m, lob) in list(dentro.items()):
        if m < 0.12:
            borda.add((x, y))
    for (x, y) in borda:
        if r.random() < 0.45: dentro.pop((x, y), None)
    for (x, y) in list(borda):
        if r.random() < 0.08:
            for dx, dy in ((0, 1), (1, 1), (-1, 1), (0, 2)):
                if (x + dx, y + dy) not in dentro: dentro[(x + dx, y + dy)] = (0.01, None)
    ramp = ["verde0", "verde1", "verde2", "verde3", "verde4"]
    folhas = textura("Tile13.png")[2]
    for (x, y), (m, lob) in dentro.items():
        g = 1 - (y / H_) * 0.9 - (x / W_) * 0.25                    # global: mais claro em cima à esquerda
        if lob:
            cx, cy, rx, ry = lob
            l = -((x - cx) / rx * 0.5 + (y - cy) / ry * 0.85)       # cada lobo com seu volume
        else:
            l = -0.6
        # tufo mais próximo
        tb = min(tufos, key=lambda t: (t[0] - x) ** 2 + (t[1] - y) ** 2)
        dx, dy = (x - tb[0]) / tb[2], (y - tb[1]) / tb[2]
        tl = -(dx * 0.6 + dy * 0.9) if dx * dx + dy * dy < 1.2 else -0.5
        s = 0.42 * g + 0.25 * (l * 0.5 + 0.5) + 0.33 * (tl * 0.5 + 0.5) - 0.12
        s += 0.32 * (folhas[y % 64][x % 64] - 0.5)
        if m < 0.2: s -= 0.12                                       # borda um pouco mais escura
        _tom(c, x, y, s, ramp)
    # contorno escuro embaixo e à direita, para a copa não ficar "solta"
    for (x, y) in list(dentro):
        if (x, y + 1) not in dentro or (x + 1, y) not in dentro:
            if y > 60 or x > 170: c.px(x, y, "verde0")
    # brilhos de folha nos tufos de cima
    for _ in range(170):
        x, y = r.randrange(W_), r.randrange(int(H_ * 0.7))
        if (x, y) in dentro and (x + 1, y) in dentro and c.px_[x, y][:3] in (rgb("verde3")[:3], rgb("verde4")[:3]):
            c.px(x, y, "verde4"); c.px(x + 1, y, "creme2" if r.random() < 0.12 else "verde4")
    # mangas: umas poucas, penduradas embaixo
    for (x, y) in [(70, 140), (150, 146), (176, 132), (104, 152)]:
        if (x, y) in dentro:
            c.ell(x, y, 6, 8, "ocre1"); c.px(x + 1, y + 1, "ocre2"); c.px(x + 2, y + 1, "ocre2"); c.px(x + 4, y + 6, "tijolo1")
            c.vl(x + 3, y - 2, 2, "mad0")
    return c

def arvore():
    """Tronco, raízes e galhos da mangueira (a copa é outra camada, que mexe com o vento)."""
    W_, H_ = 240, 330
    c = Cv(W_, H_, seed=70)
    chao = H_ - 12
    # sombra da copa no chão
    for i in range(16):
        t = 1 - abs((i - 8) / 8)
        ww = int(200 * (0.6 + 0.4 * t))
        c.dither((W_ - ww) // 2 + 6, chao - 6 + i, ww, 1, "verde1", 0.55 * t)
    # galhos que sobem para dentro da copa
    for (x0, y0, x1, y1, w) in [(116, 190, 70, 120, 10), (124, 186, 160, 110, 10), (120, 180, 118, 90, 9),
                                (80, 132, 46, 112, 5), (154, 122, 196, 104, 5), (118, 110, 98, 70, 5), (120, 110, 144, 64, 5)]:
        c.line(x0, y0, x1, y1, "mad0", w + 2); c.line(x0, y0, x1, y1, "mad1", w); c.line(x0 - 1, y0, x1 - 1, y1, "mad2", max(1, w // 3))
    # galho do balanço, saindo para a direita, abaixo da copa
    c.line(122, 196, 210, 170, "mad0", 9); c.line(122, 195, 210, 169, "mad1", 6); c.line(122, 193, 210, 167, "mad3", 2)
    c.ell(204, 165, 10, 10, "mad0"); c.ell(205, 166, 7, 7, "mad1")
    # tronco afinando para cima, com raízes
    topo, base = 170, chao
    for y in range(topo, base + 1):
        t = (y - topo) / (base - topo)
        meia = 11 + 6 * t + (14 * max(0, t - 0.82) / 0.18) ** 1.3
        cx = 120 + 3 * math.sin(y / 23)
        x0, x1 = int(cx - meia), int(cx + meia)
        for x in range(x0, x1 + 1):
            u = (x - x0) / max(1, x1 - x0)                # 0 = lado iluminado
            tone = "mad3" if u < 0.18 else "mad2" if u < 0.45 else "mad1" if u < 0.8 else "mad0"
            c.px(x, y, tone)
        c.px(x0, y, "mad0"); c.px(x1, y, "sombra2")
    # nó no tronco
    c.ell(122, 236, 8, 10, "mad0"); c.ell(124, 238, 4, 6, "sombra2")
    # raízes
    for (x1, y1) in [(86, chao + 4), (152, chao + 3), (100, chao + 6), (140, chao + 6)]:
        c.line(120, chao - 10, x1, y1, "mad1", 5); c.line(120, chao - 11, x1, y1 - 1, "mad2", 2)
    # casca: o desenho da Tile10 por cima da luz e sombra do tronco e dos galhos
    retex(c, "Tile10.png", {"sombra2": 0.02, "mad0": 0.22, "mad1": 0.45, "mad2": 0.68, "mad3": 0.9},
          ("sombra2", "mad0", "mad1", "mad2", "mad3"), peso=0.55, box=(0, 60, 240, chao + 8))
    # capim na base
    r = random.Random(77)
    for x in range(84, 160, 2):
        h = r.randrange(2, 8); c.vl(x, chao + 2 - h, h, r.choice(["verde2", "verde3", "verde1"]))
    return c

def balanco():
    c = Cv(48, 142, seed=75)
    for x in (8, 38):
        c.vl(x, 0, 132, "creme0"); c.vl(x + 1, 0, 132, "creme2")
        for y in range(3, 132, 6): c.px(x + 1, y, "creme0")         # corda torcida
    tabua(c, 0, 130, 48, 9, veio=False)
    c.hl(0, 138, 48, "mad0")
    return c

def cabana():
    """Cabana velha de tábuas: frente com empena, lado em perspectiva, telhado de telhas gastas."""
    W_, H_ = 232, 208
    c = Cv(W_, H_, seed=72)
    r = random.Random(73)
    chao = H_ - 12
    # sombra no chão
    for i in range(12):
        t = 1 - abs((i - 6) / 6); c.dither(6, chao - 4 + i, W_ - 12, 1, "sombra2", 0.6 * t)
    fx0, fx1 = 18, 160                 # frente
    sx1 = 214                          # fundo do lado
    topo_parede = 92
    cume = (fx0 + fx1) // 2, 34
    # lado (mais escuro), recuando para a direita
    lado = [(fx1, topo_parede), (sx1, topo_parede - 14), (sx1, chao - 12), (fx1, chao)]
    c.poly(lado, "mad0")
    for x in range(fx1 + 2, sx1, 9):
        yt = topo_parede - int((x - fx1) * 14 / (sx1 - fx1)); yb = chao - int((x - fx1) * 12 / (sx1 - fx1))
        c.vl(x, yt, yb - yt, "sombra3"); c.vl(x + 1, yt + 2, yb - yt - 4, "mad1")
    c.poly([(fx1, topo_parede), (sx1, topo_parede - 14), (sx1, topo_parede - 6), (fx1, topo_parede + 8)], "sombra3")
    # frente: tábuas verticais até a empena
    for x in range(fx0, fx1, 11):
        w = min(11, fx1 - x)
        meio = x + w / 2
        yt = cume[1] + abs(meio - cume[0]) * (topo_parede - cume[1]) / ((fx1 - fx0) / 2)
        ramp = ("mad0", "mad1", "mad2", "mad3", "mad3") if r.random() < 0.6 else ("mad0", "mad1", "mad1", "mad2", "mad3")
        tabua(c, x, int(yt), w, chao - int(yt) - r.randrange(0, 3), ramp=ramp)
        if r.random() < 0.3: c.vl(x + w - 1, int(yt) + 6, chao - int(yt) - 10, "sombra")  # fresta
    # recorta a empena em triângulo
    for y in range(0, topo_parede):
        meia = (y - cume[1]) * ((fx1 - fx0) / 2) / (topo_parede - cume[1])
        for x in range(fx0, fx1):
            if y < cume[1] or abs(x - cume[0]) > meia:
                if c.px_[x, y][3] and x < fx1: c.px_[x, y] = (0, 0, 0, 0)
    # viga atravessada e sombra do beiral na frente
    c.rect(fx0, topo_parede - 2, fx1 - fx0, 4, "mad1"); c.hl(fx0, topo_parede - 2, fx1 - fx0, "mad3")
    c.hl(fx0, topo_parede + 2, fx1 - fx0, "sombra3"); c.dither(fx0, topo_parede + 3, fx1 - fx0, 2, "mad0", 0.5)
    # telhado: água do lado, coberta de telhas
    ag = [(cume[0] + 4, cume[1] - 4), (sx1 + 10, topo_parede - 26), (sx1 + 10, topo_parede - 18), (fx1 + 8, topo_parede + 4)]
    c.poly(ag, "tijolo1")
    n_f = 9
    for k_ in range(1, n_f + 1):        # fileiras de telha, paralelas ao beiral
        t = k_ / n_f
        a = (ag[0][0] + (ag[3][0] - ag[0][0]) * t, ag[0][1] + (ag[3][1] - ag[0][1]) * t)
        b = (ag[1][0] + (ag[2][0] - ag[1][0]) * t, ag[1][1] + (ag[2][1] - ag[1][1]) * t)
        t0 = (k_ - 1) / n_f
        a0 = (ag[0][0] + (ag[3][0] - ag[0][0]) * t0, ag[0][1] + (ag[3][1] - ag[0][1]) * t0)
        c.line(int(a[0]), int(a[1]), int(b[0]), int(b[1]), "tijolo0", 2)
        c.line(int(a0[0]) + 2, int(a0[1]) + 2, int(b[0]), int(b[1]) - int((a[1] - a0[1])) + 2, "tijolo2")
        # juntas entre telhas, desencontradas a cada fileira
        L = int(math.hypot(b[0] - a[0], b[1] - a[1]))
        for d in range(4 + (k_ % 2) * 4, L - 2, 8):
            u = d / L
            x = int(a[0] + (b[0] - a[0]) * u); y = int(a[1] + (b[1] - a[1]) * u)
            c.line(x, y, x - 2, y - 5, "tijolo0")
    # telhas faltando e musgo no telhado (em tufos, não pontilhado)
    for (u, k_) in [(0.35, 3), (0.62, 6), (0.8, 2)]:
        t = k_ / n_f
        a = (ag[0][0] + (ag[3][0] - ag[0][0]) * t, ag[0][1] + (ag[3][1] - ag[0][1]) * t)
        b = (ag[1][0] + (ag[2][0] - ag[1][0]) * t, ag[1][1] + (ag[2][1] - ag[1][1]) * t)
        x = int(a[0] + (b[0] - a[0]) * u); y = int(a[1] + (b[1] - a[1]) * u)
        c.poly([(x, y - 4), (x + 7, y - 6), (x + 7, y - 1), (x, y + 1)], "sombra2")
    for (u, k_) in [(0.15, 8), (0.3, 9), (0.55, 8), (0.9, 7), (0.7, 9)]:
        t = k_ / n_f
        a = (ag[0][0] + (ag[3][0] - ag[0][0]) * t, ag[0][1] + (ag[3][1] - ag[0][1]) * t)
        b = (ag[1][0] + (ag[2][0] - ag[1][0]) * t, ag[1][1] + (ag[2][1] - ag[1][1]) * t)
        x = int(a[0] + (b[0] - a[0]) * u); y = int(a[1] + (b[1] - a[1]) * u)
        c.ell(x - 5, y - 4, 11, 5, "verde1"); c.ell(x - 3, y - 4, 6, 3, "verde2"); c.px(x - 1, y - 4, "verde3")
    # beirais da frente (tábuas de acabamento) com a ponta passando da parede
    for (x0, y0, x1, y1) in [(cume[0], cume[1] - 6, fx0 - 12, topo_parede + 8), (cume[0], cume[1] - 6, fx1 + 12, topo_parede + 8)]:
        c.line(x0, y0, x1, y1, "sombra2", 9); c.line(x0, y0 - 1, x1, y1 - 1, "tijolo1", 5); c.line(x0, y0 - 3, x1, y1 - 3, "tijolo2", 2)
    # janela tapada com tábuas, vidro quebrado
    jx, jy = 32, 114
    c.rect(jx, jy, 30, 28, "sombra"); c.frame(jx - 2, jy - 2, 34, 32, "mad1")
    c.poly([(jx, jy), (jx + 12, jy), (jx, jy + 14)], "azul0"); c.px(jx + 2, jy + 2, "azul2")
    tabua(c, jx - 4, jy + 6, 38, 6, ramp=("mad0", "mad1", "mad2", "mad3", "mad4"), veio=False)
    tabua(c, jx - 2, jy + 18, 36, 6, ramp=("mad0", "mad1", "mad2", "mad3", "mad3"), veio=False)
    for (x, y) in [(jx - 2, jy + 8), (jx + 30, jy + 8), (jx, jy + 20), (jx + 28, jy + 20)]: c.px(x, y, "cinza2")
    # porta de tábuas com travessa em Z, entreaberta (uma fresta escura)
    c.rect(86, 106, 46, chao - 106, "sombra")          # vão
    c.frame(84, 104, 50, chao - 104 + 1, "mad0")
    for x in range(92, 132, 8): tabua(c, x, 108, 8, chao - 110, ramp=("mad0", "mad1", "mad2", "mad3", "mad3"), veio=False)
    c.line(94, 120, 128, 120, "mad0", 4); c.line(94, 176, 128, 176, "mad0", 4); c.line(96, 176, 126, 122, "mad0", 4)
    c.line(94, 119, 128, 119, "mad3"); c.line(94, 175, 128, 175, "mad3")
    c.rect(124, 146, 3, 4, "cinza1")                    # maçaneta
    c.vgrad(86, 106, 6, chao - 106, "sombra2", 0.3, 0.0)  # fresta
    # musgo e trepadeira na quina
    for y in range(110, chao):
        if r.random() < 0.5: c.px(fx1 - 2 + int(2 * math.sin(y / 5)), y, r.choice(["verde1", "verde2"]))
        if r.random() < 0.15: c.px(fx1 - 4 + int(2 * math.sin(y / 5)), y, "verde3")
    for (x, w) in [(fx0, 26), (70, 14), (140, 20)]:      # musgo na base, em tufos
        c.ell(x, chao - 9, w, 10, "verde1"); c.ell(x + 2, chao - 9, w - 6, 5, "verde2")
    # veio da madeira (Tile_20) nas tábuas da frente, do lado, da porta e da janela
    retex(c, "Tile_20.png", {"sombra3": 0.04, "mad0": 0.16, "mad1": 0.36, "mad2": 0.56, "mad3": 0.76, "mad4": 0.94},
          ("sombra3", "mad0", "mad1", "mad2", "mad3", "mad4"), peso=0.4, box=(0, 30, W_, chao))
    # base de pedra com musgo (stonewallmoss2)
    cores_pedra = ("sombra2", "sombra3", "cinza0", "cinza1", "cinza2", "verde1", "verde2", "verde3")
    pinta_textura(c, "stonewallmoss2.png", (fx0 - 2, chao - 10, fx1 + 1, chao + 2), cores_pedra, escala=1)
    def lado_base(x, y):
        k_ = (x - fx1) / (sx1 - fx1); yb = chao - k_ * 12
        return yb - 10 <= y <= yb + 1
    pinta_textura(c, "stonewallmoss2.png", (fx1, chao - 24, sx1, chao + 2), cores_pedra, mask=lado_base, luz=lambda x, y: 0.7)
    c.hl(fx0 - 2, chao - 11, fx1 - fx0 + 3, "sombra2")
    # mato na frente
    for x in range(6, W_ - 6, 2):
        hh = r.randrange(3, 14)
        c.vl(x, chao + 2 - hh, hh, r.choice(["verde1", "verde2", "verde3", "verde2"]))
    return c

def cabana_aberta():
    c = cabana()
    chao = 208 - 12
    c.rect(86, 106, 46, chao - 106, "sombra")
    c.vgrad(86, 106, 46, 30, "sombra2", 0.0, 0.0)
    # porta aberta para fora, vista de lado
    c.poly([(86, 106), (70, 100), (70, chao + 4), (86, chao)], "mad1")
    c.vl(70, 100, chao - 96, "mad3"); c.line(70, 100, 86, 106, "mad3")
    for y in (118, 174): c.line(71, y - 4, 85, y, "mad0", 3)
    return c

def cabana_escuro():
    """A fresta da porta, por cima da cabana: o jogo faz o escuro 'respirar'."""
    c = Cv(46, 90)
    c.rect(0, 0, 6, 90, "sombra")
    for x in range(6, 14):
        c.dither(x, 0, 1, 90, "sombra", 0.5 - (x - 6) * 0.06)
    return c


GERADO = os.path.join(os.path.dirname(os.path.abspath(__file__)), "gerado")

def gerado(nome):
    """Imagens geradas no PixelLab (ver CREDITS.md). Para trocar, basta substituir o arquivo."""
    return Image.open(os.path.join(GERADO, nome)).convert("RGBA")

def velho():
    c = Cv(60, 136, seed=73)
    c.img.alpha_composite(gerado("velho_corpo.png")); c.px_ = c.img.load()
    return c

ROUPAS = [("tijolo2", 30, 34), ("azul2", 26, 40), ("ocre2", 34, 26), ("branco", 30, 44)]

def roupa(i):
    col, w, h = ROUPAS[i]
    c = Cv(w, h + 6, seed=80 + i)
    c.rect(0, 4, w, h, col); c.hl(0, 4, w, "branco" if col != "branco" else "creme0"); c.dither(0, 4 + h // 2, w, h // 2, "sombra3", .15)
    c.vl(0, 4, h, "sombra3"); c.vl(w - 1, 4, h, "sombra3")
    c.rect(4, 0, 3, 7, "mad4"); c.rect(w - 7, 0, 3, 7, "mad4")
    if i == 1:  # camiseta do Oliver com o número 7
        c.rect(9, 14, 8, 3, "branco"); c.rect(14, 14, 3, 14, "branco")
    return c

def varal_vazio():
    return Cv(180, 60, seed=74)

def varal_roupas():
    W_, H_ = 180, 60
    c = Cv(W_, H_, seed=74)
    pecas = [("tijolo2", 30, 34), ("azul2", 26, 40), ("ocre2", 34, 26), ("branco", 30, 44)]
    x = 6
    for i, (col, w, h) in enumerate(pecas):
        c.rect(x, 4, w, h, col); c.hl(x, 4, w, "branco" if col != "branco" else "creme0"); c.dither(x, 4 + h // 2, w, h // 2, "sombra3", .15)
        c.rect(x + 4, 2, 3, 5, "mad4"); c.rect(x + w - 7, 2, 3, 5, "mad4")
        if i == 1:  # camiseta do Oliver com o número 7
            c.rect(x + 9, 14, 8, 3, "branco"); c.rect(x + 14, 14, 3, 14, "branco")
        x += w + 12
    return c

def ceu_fundo():
    c = Cv(seed=90)
    c.rect(0, 0, W, H, "azul2")
    c.vgrad(0, 0, W, 220, "azul3", 0.0, 1.0)
    c.vgrad(0, 160, W, 60, "azul4", 0.0, 0.6)
    return c

def nuvem(n):
    larg = (96, 64, 44)[n]
    c = Cv(larg, 26, seed=100 + n)
    s_ = larg / 96
    for dx, dy, rw in ((0, 8, 60), (18, 0, 38), (42, 4, 44), (12, 12, 64)):
        c.ell(int(dx * s_), int(dy * s_) + 2, max(8, int(rw * s_)), max(6, int(16 * s_)), "azul4")
    c.hl(int(6 * s_), int(24 * s_), int(80 * s_), "azul3")
    c.dither(0, int(16 * s_), larg, 8, "azul3", .25, skip="vazio")
    return c

def estatica(f):
    c = Cv(68, 56, seed=200 + f)
    r = random.Random(300 + f)
    for y in range(56):
        faixa = (y + f * 7) % 19 < 2
        for x in range(68):
            v = r.random() + (.25 if faixa else 0)
            c.px(x, y, "branco" if v > .74 else "cinza1" if v > .46 else "sombra3")
    return c

MOVEIS = {
    "quarto_menino.beliche": beliche, "quarto_menino.bau": bau, "quarto_menino.bau.aberto": bau_aberto,
    "quarto_menino.guarda_roupa": guarda_roupa, "quarto_menino.guarda_roupa.reflexo": espelho_reflexo, "quarto_menino.calendario": calendario,
    "sala_1994.sofa": sofa, "sala_1994.tv": tv, "sala_1994.tv.chiando": lambda: tv_estatica(1), "sala_1994.relogio": relogio_sala,
    "quintal_1994.arvore": arvore, "quintal_1994.cabana": cabana, "quintal_1994.cabana.aberta": cabana_aberta,
    "quintal_1994.velho": velho, "quintal_1994.varal": varal_vazio,
    "anim.relogio.pendulo": relogio_pendulo, "anim.balanco": balanco,
    "anim.arvore.copa": copa_arvore, "anim.cabana.escuro": cabana_escuro,
    "anim.roupa.1": lambda: roupa(0), "anim.roupa.2": lambda: roupa(1), "anim.roupa.3": lambda: roupa(2), "anim.roupa.4": lambda: roupa(3),
    "anim.ceu": ceu_fundo, "anim.nuvem.1": lambda: nuvem(0), "anim.nuvem.2": lambda: nuvem(1), "anim.nuvem.3": lambda: nuvem(2),
    "anim.tv.estatica.1": lambda: estatica(0), "anim.tv.estatica.2": lambda: estatica(1), "anim.tv.estatica.3": lambda: estatica(2),
    "item.lanterna": lanterna_icone, "item.lanterna_acesa": lambda: lanterna_icone(True),
    "item.pilhas": pilhas_icone, "item.carrinho_oliver": carrinho_icone,
}

PAREDES = {"quarto_menino": quarto_menino, "sala_1994": sala_1994, "quintal_1994": quintal_1994}

if __name__ == "__main__":
    for room, fn in PAREDES.items():
        for i in range(2):
            fn(i).save(f"{room}.parede.{i + 1}")
    for nome, fn in MOVEIS.items():
        fn().save(nome)
    print("ok")


# ── Close-ups (640x360, em camadas para animar no jogo) ──────────────────────

def cu_ceu():
    """Faixa de céu de 1280px que se repete: o jogo a desliza devagar atrás da janela."""
    c = Cv(1280, 220, seed=80)
    c.rect(0, 0, 1280, 220, "azul1")
    c.vgrad(0, 0, 1280, 150, "azul2", 0.2, 1.0)
    c.vgrad(0, 120, 1280, 100, "azul3", 0.0, 1.0)
    r = random.Random(81)
    for cx in range(40, 1280, 230):
        cy = r.randrange(20, 90); s = r.uniform(.8, 1.4)
        for _ in range(9):
            dx, dy = r.randrange(-60, 60), r.randrange(-8, 10)
            rw, rh = int(r.randrange(40, 80) * s), int(r.randrange(14, 24) * s)
            c.ell(cx + dx - rw // 2, cy + dy, rw, rh, "azul3")
        for _ in range(7):
            dx, dy = r.randrange(-50, 50), r.randrange(-10, 4)
            rw, rh = int(r.randrange(30, 60) * s), int(r.randrange(10, 18) * s)
            c.ell(cx + dx - rw // 2, cy + dy, rw, rh, "azul4")
        c.hl(cx - int(70 * s), cy + int(22 * s), int(140 * s), "azul3")
    return c

def cu_quintal():
    """O quintal visto da janela do quarto: céu transparente (o céu animado fica atrás)."""
    c = Cv(seed=82)
    hor = 196
    # mata ao fundo
    r = random.Random(83)
    for xx in range(W):
        t = hor - 30 - int(16 * math.sin(xx / 23.0) + 9 * math.sin(xx / 7.1) + r.randrange(4))
        c.vl(xx, t, hor - t + 4, "verde1")
        if r.random() < .1: c.vl(xx, t, 4, "verde2")
    for xx in range(W):
        t = hor - 8 - int(6 * math.sin(xx / 11.0 + 2) + r.randrange(3))
        c.vl(xx, t, hor - t + 4, "verde0")
    # trilha que some na mata (a caverna fica para lá)
    c.rect(0, hor, W, H - hor, "verde3")
    c.vgrad(0, hor, W, 40, "verde2", 0.8, 0.0)
    c.poly([(120, hor), (138, hor), (190, H), (60, H)], "mad4")
    c.poly([(126, hor), (134, hor), (150, H), (100, H)], "mad5")
    c.rect(116, hor - 14, 26, 16, "sombra2"); c.dither(112, hor - 20, 34, 10, "verde0", .6)
    for _ in range(3000):
        x, y = r.randrange(W), r.randrange(hor + 6, H)
        c.vl(x, y - 2, 3, r.choice(["verde2", "verde4", "verde2"]))
    # cerca
    for x in range(0, W, 16):
        if 100 <= x <= 156: continue
        c.rect(x, hor - 10, 11, 40, "creme"); c.vl(x, hor - 10, 40, "creme2"); c.vl(x + 10, hor - 10, 40, "creme0")
        c.poly([(x, hor - 10), (x + 5, hor - 16), (x + 11, hor - 10)], "creme")
    for yy in (hor + 2, hor + 18):
        c.rect(0, yy, 100, 4, "creme0"); c.rect(158, yy, W - 158, 4, "creme0")
    # cabana (a porta é uma camada animada por cima)
    cab = cabana()
    c.img.alpha_composite(cab.img, (CAB_X, CAB_Y))
    c.px_ = c.img.load()
    # árvore com balanço, cortada pela borda esquerda da janela
    c.img.alpha_composite(arvore().img, (-30, 40))
    c.px_ = c.img.load()
    return c

# posição da cabana no close-up da janela; a porta (46x92) fica em +94,+104
CAB_X, CAB_Y = 300, 40

def cu_porta(aberta):
    c = Cv(46, 92, seed=84)
    if aberta:
        c.rect(0, 0, 46, 92, "sombra")
    else:
        for x in range(0, 46, 12):
            tabua(c, x, 0, min(12, 46 - x), 92, ramp=("mad0", "mad0", "mad1", "mad2", "mad2"))
        c.rect(4, 44, 4, 4, "ocre0")
    return c

def cu_moldura():
    """Janela do quarto em close: moldura, cortinas e o parapeito com brinquedos."""
    c = Cv(seed=85)
    # parede ao redor
    papel_listras(c, 0, H, "azul3", "azul4", "branco")
    gx, gy, gw, gh = 96, 30, 448, 270
    c.img.paste((0, 0, 0, 0), (gx, gy, gx + gw, gy + gh))
    c.px_ = c.img.load()
    # reflexo no vidro
    for i in range(3):
        c.line(gx + 40 + i * 14, gy + gh - 10, gx + 120 + i * 14, gy + 20, "branco") if i != 1 else None
    c.rect(gx - 14, gy - 14, gw + 28, 14, "branco"); c.rect(gx - 14, gy + gh, gw + 28, 14, "creme")
    c.rect(gx - 14, gy - 14, 14, gh + 28, "branco"); c.rect(gx + gw, gy - 14, 14, gh + 28, "creme")
    c.rect(gx + gw // 2 - 6, gy, 12, gh, "creme2"); c.vl(gx + gw // 2 + 5, gy, gh, "creme0")
    c.rect(gx, gy + gh // 2 - 6, gw, 12, "creme2"); c.hl(gx, gy + gh // 2 + 5, gw, "creme0")
    # parapeito
    c.rect(gx - 30, gy + gh + 14, gw + 60, 18, "creme2"); c.hl(gx - 30, gy + gh + 14, gw + 60, "branco"); c.hl(gx - 30, gy + gh + 31, gw + 60, "creme0")
    c.rect(gx - 30, gy + gh + 32, gw + 60, H - gy - gh - 32, "creme"); c.dither(gx - 30, gy + gh + 32, gw + 60, 10, "creme0", .5)
    # brinquedos no parapeito
    c.rect(150, 308, 40, 14, "tijolo1"); c.rect(160, 300, 22, 10, "tijolo2"); c.ell(152, 318, 10, 10, "sombra"); c.ell(176, 318, 10, 10, "sombra")
    c.rect(420, 296, 24, 26, "verde2"); c.rect(424, 290, 16, 8, "verde3"); c.px(428, 302, "sombra"); c.px(436, 302, "sombra")
    # cortinas grandes
    for lado in (0, 1):
        cx = 0 if lado == 0 else W - 112
        for x in range(112):
            dobra = math.sin((x + lado * 7) / 7.0)
            col = "ocre2" if dobra > .4 else "ocre1" if dobra > -.5 else "ocre0"
            c.vl(cx + x, 0, H, col)
        c.vgrad(cx, 0, 112, 60, "ocre0", .5, 0)
        # amarração
        c.rect(cx + 20, 210, 72, 10, "tijolo1"); c.hl(cx + 20, 210, 72, "tijolo2")
    return c

def cu_oliver(f):
    """Oliver correndo, de costas, visto de longe (4 quadros)."""
    c = Cv(28, 48, seed=86)
    fase = [0, 1, 0, -1][f]
    # pernas
    c.rect(9 + fase * 3, 30, 4, 14 - abs(fase) * 2, "azul0"); c.rect(15 - fase * 3, 30, 4, 14 - abs(fase) * 2, "azul0")
    c.rect(8 + fase * 3, 42 - abs(fase) * 2, 6, 4, "tijolo0"); c.rect(14 - fase * 3, 42 - abs(fase) * 2, 6, 4, "tijolo0")
    # camiseta azul com o 7
    c.rect(7, 16, 14, 16, "azul2"); c.hl(7, 16, 14, "azul3"); c.rect(11, 20, 5, 2, "branco"); c.rect(14, 20, 2, 8, "branco")
    # braços balançando
    c.rect(4, 17 - fase * 2, 3, 10, "mad5"); c.rect(21, 17 + fase * 2, 3, 10, "mad5")
    # cabeça e boné vermelho virado
    c.ell(8, 4, 12, 13, "mad4"); c.rect(8, 3, 12, 6, "tijolo1"); c.rect(9, 9, 10, 3, "mad1")
    return c

def cu_relogio():
    c = Cv(seed=87)
    papel_damasco(c, 0, H, "ocre1", "ocre0", "ocre2")
    c.vgrad(0, 200, W, 160, "ocre0", 0.0, 0.6)
    # caixa do relógio enorme
    x0, w = 200, 240
    c.rect(x0, 0, w, H, "mad0"); c.rect(x0 + 6, 0, w - 12, H, "mad1")
    for y in range(0, H, 7): c.hl(x0 + 8 + (y * 13) % 40, y, 30, "mad0")
    c.vl(x0 + 6, 0, H, "mad2"); c.vl(x0 + w - 7, 0, H, "mad0")
    # mostrador
    cx, cy, R = 320, 118, 92
    c.ell(cx - R - 10, cy - R - 10, 2 * R + 20, 2 * R + 20, "ocre0"); c.ell(cx - R - 6, cy - R - 6, 2 * R + 12, 2 * R + 12, "ocre1")
    c.ell(cx - R, cy - R, 2 * R, 2 * R, "creme2"); c.ell(cx - R + 10, cy - R + 10, 2 * R - 20, 2 * R - 20, "branco")
    for a in range(60):
        ang = a / 60 * math.tau - math.pi / 2
        r0 = R - 8 if a % 5 == 0 else R - 5
        for rr in range(r0, R - 2):
            c.px(cx + int(math.cos(ang) * rr), cy + int(math.sin(ang) * rr), "sombra2" if a % 5 == 0 else "cinza1")
    # algarismos romanos simplificados (traços)
    for a in range(12):
        ang = a / 12 * math.tau - math.pi / 2
        tx, ty = cx + int(math.cos(ang) * (R - 22)), cy + int(math.sin(ang) * (R - 22))
        n = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11][a]
        rom = {1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI", 7: "VII", 8: "VIII", 9: "IX", 10: "X", 11: "XI", 12: "XII"}[n]
        xx = tx - len(rom) * 2
        for ch in rom:
            if ch == "I": c.rect(xx, ty - 4, 2, 9, "sombra2"); xx += 4
            elif ch == "V": c.line(xx, ty - 4, xx + 3, ty + 4, "sombra2"); c.line(xx + 3, ty + 4, xx + 6, ty - 4, "sombra2"); xx += 8
            else: c.line(xx, ty - 4, xx + 6, ty + 4, "sombra2"); c.line(xx + 6, ty - 4, xx, ty + 4, "sombra2"); xx += 8
    # vidro da portinhola do pêndulo
    c.rect(250, 230, 140, H - 230, "sombra2"); c.frame(248, 228, 144, H - 228, "ocre0")
    c.dither(250, 230, 140, H - 230, "sombra3", .4)
    c.line(262, H - 4, 300, 236, "azul1"); c.line(270, H - 4, 306, 240, "azul0")
    return c

def cu_engrenagem(n=12, R=30):
    c = Cv(2 * R + 8, 2 * R + 8, seed=88)
    cx = cy = R + 4
    for a in range(n):
        ang = a / n * math.tau
        for t in range(-2, 3):
            aa = ang + t * 0.03
            for rr in range(R - 4, R + 3):
                c.px(cx + int(math.cos(aa) * rr), cy + int(math.sin(aa) * rr), "ocre0")
    c.ell(cx - R + 2, cy - R + 2, 2 * R - 4, 2 * R - 4, "ocre1"); c.ell(cx - R + 8, cy - R + 8, 2 * R - 16, 2 * R - 16, "ocre0")
    c.ell(cx - 5, cy - 5, 10, 10, "ocre2")
    for a in range(4):
        ang = a / 4 * math.tau
        c.line(cx, cy, cx + int(math.cos(ang) * (R - 8)), cy + int(math.sin(ang) * (R - 8)), "ocre1", 3)
    return c

def cu_pendulo():
    c = Cv(40, 160, seed=89)
    c.rect(18, 0, 4, 126, "ocre0"); c.vl(19, 0, 126, "ocre2")
    c.ell(2, 120, 36, 36, "ocre0"); c.ell(5, 123, 30, 30, "ocre1"); c.ell(10, 126, 12, 10, "ocre2"); c.px(14, 129, "branco")
    return c

def cu_calendario():
    c = Cv(seed=90)
    papel_listras(c, 0, H, "azul3", "azul4", "branco")
    c.vgrad(0, 0, W, H, "azul1", 0.0, 0.3)
    x0, y0, w, h = 170, 14, 300, 340
    c.rect(x0 + 6, y0 + 8, w, h, "azul1")  # sombra
    c.rect(x0, y0, w, h, "branco"); c.frame(x0, y0, w, h, "creme0")
    c.rect(x0 + w // 2 - 3, y0 - 10, 6, 14, "sombra3"); c.ell(x0 + w // 2 - 5, y0 - 14, 10, 10, "cinza1")
    # foto: pipa
    c.rect(x0 + 10, y0 + 10, w - 20, 100, "azul3"); c.vgrad(x0 + 10, y0 + 10, w - 20, 100, "azul2", .6, 0)
    c.rect(x0 + 10, y0 + 86, w - 20, 24, "verde3"); c.dither(x0 + 10, y0 + 86, w - 20, 6, "verde2", .6)
    kx, ky = x0 + 190, y0 + 30
    c.poly([(kx, ky), (kx + 22, ky + 24), (kx, ky + 54), (kx - 22, ky + 24)], "tijolo2")
    c.poly([(kx, ky), (kx + 22, ky + 24), (kx, ky + 24)], "tijolo3"); c.poly([(kx, ky + 24), (kx - 22, ky + 24), (kx, ky + 54)], "tijolo1")
    for i in range(30): c.px(kx - 2 - i * 3, ky + 54 + i * 1, "sombra3")
    for i in range(4): c.rect(kx - 14 - i * 22, ky + 58 + i * 7, 6, 4, ("ocre2", "azul1", "ocre2", "azul1")[i])
    c.rect(x0 + 10, y0 + 114, w - 20, 26, "tijolo1")
    # grade de dias: o texto (números e o "MARÇO 1994") é escrito pelo jogo por cima
    cw, ch = (w - 20) // 7, 32
    for row in range(6):
        for col_ in range(7):
            x, y = x0 + 10 + col_ * cw, y0 + 150 + row * ch
            c.frame(x, y, cw + 1, ch + 1, "creme0")
            if col_ == 0: c.rect(x + 1, y + 1, cw - 1, ch - 1, "creme2")
    return c

def cu_cabana_dentro():
    """Dentro da cabana, como a lanterna mostra (o escuro em volta é desenhado pelo jogo)."""
    c = Cv(seed=91)
    c.rect(0, 0, W, H, "mad0")
    # parede de tábuas
    for x in range(0, W, 22):
        ramp = ("sombra2", "mad0", "mad1", "mad2", "mad3") if (x // 22) % 3 else ("sombra2", "mad0", "mad1", "mad1", "mad2")
        tabua(c, x, 0, 22, 170, ramp=ramp)
    c.vgrad(0, 0, W, 120, "sombra3", .6, 0)
    # chão
    y = 170; h = 8
    while y < H:
        c.rect(0, y, W, h, "mad1"); c.hl(0, y, W, "mad2"); c.hl(0, y + h - 1, W, "sombra3")
        for x in range(c.r.randrange(40), W, c.r.randrange(80, 140)): c.vl(x, y, h, "sombra3")
        y += h; h = min(16, h + 2)
    c.vgrad(0, 170, W, 14, "sombra3", .6, 0)
    # frestas de luz entre as tábuas
    for x in (120, 330, 510):
        c.vl(x, 10, 150, "ocre1"); c.vl(x, 40, 80, "ocre2")
    # desenhos de criança na parede, a giz
    for i, (dx, dy) in enumerate(((60, 70), (180, 50), (420, 64))):
        c.ell(dx, dy, 16, 16, "creme0"); c.vl(dx + 8, dy + 16, 22, "creme0")
        c.line(dx + 8, dy + 22, dx - 2, dy + 30, "creme0"); c.line(dx + 8, dy + 22, dx + 18, dy + 30, "creme0")
        c.line(dx + 8, dy + 38, dx + 1, dy + 50, "creme0"); c.line(dx + 8, dy + 38, dx + 15, dy + 50, "creme0")
    # muitas marquinhas de contagem, em grupos de cinco
    for g in range(9):
        gx = 220 + g * 22
        for t in range(4): c.vl(gx + t * 4, 118, 16, "creme0")
        c.line(gx - 2, 132, gx + 15, 120, "creme0")
    # o carrinho do Oliver no chão
    cx, cy = 300, 196
    c.ell(cx - 4, cy + 18, 72, 10, "sombra2")
    c.rect(cx, cy, 60, 18, "tijolo1"); c.rect(cx + 14, cy - 14, 30, 16, "tijolo2"); c.rect(cx + 18, cy - 10, 22, 8, "azul3")
    c.ell(cx + 2, cy + 12, 14, 14, "sombra"); c.ell(cx + 42, cy + 12, 14, 14, "sombra"); c.px(cx + 8, cy + 18, "cinza1"); c.px(cx + 48, cy + 18, "cinza1")
    c.hl(cx, cy, 60, "tijolo3"); c.hl(cx + 14, cy - 14, 30, "tijolo3")
    # marcas de unha
    for i in range(4):
        c.line(470 + i * 6, 40, 480 + i * 6, 110, "sombra")
    return c

def cu_velho(f):
    """O rosto do velho na luz da lanterna (gerado no PixelLab, em 2x).
    f=0 olhos abertos, f=1 piscando, f=2 o lapso: por um instante aparece o rosto duro, com falha."""
    c = Cv(seed=92)
    c.rect(0, 0, W, H, "sombra")
    if f == 2:
        rosto = _falha(gerado("velho_rosto_lapso.png"))
    else:
        rosto = gerado("velho_rosto.png")
        if f == 1: rosto = _piscar(rosto)
    rosto = rosto.resize((rosto.width * 2, rosto.height * 2), Image.NEAREST)
    c.img.alpha_composite(rosto, (330 - rosto.width // 2, H - rosto.height + 4)); c.px_ = c.img.load()
    # brilho quente da lanterna embaixo
    for i in range(80):
        c.dither(0, 280 + i, W, 1, "mad0", i / 80 * .35, skip="sombra")
    return c

def _piscar(im):
    from collections import Counter
    im = im.copy(); px = im.load()
    for (x0, x1) in ((67, 80), (94, 110)):
        cs = Counter(px[x, y][:3] for x in range(x0, x1) for y in range(75, 80)).most_common(3)
        cxm, w = (x0 + x1) / 2, (x1 - x0) / 2
        for y in range(63, 73):
            for x in range(x0, x1):
                curva = int(2.2 * (1 - ((x - cxm) / w) ** 2))
                if y < 64 and abs(x - cxm) > w - 2: continue
                if y <= 68 + curva: px[x, y] = (*(cs[0][0] if (x + y) % 5 else cs[1][0]), 255)
                elif y == 69 + curva: px[x, y] = rgb("sombra")
        for x in range(x0 + 2, x1 - 2): px[x, 65] = (*cs[2][0], 255)
    return im

def _falha(im, seed=3):
    r = random.Random(seed); im = im.copy()
    for _ in range(7):
        y = r.randrange(10, im.height - 6); h = r.randrange(2, 7); dx = r.choice([-1, 1]) * r.randrange(3, 10)
        faixa = im.crop((0, y, im.width, y + h)); im.paste(rgb("sombra"), (0, y, im.width, y + h)); im.paste(faixa, (dx, y))
    return im

def cu_mao():
    """A mão do velho que entra pela parte de baixo, tentando alcançar (gerada no PixelLab, em 2x)."""
    c = Cv(160, 220, seed=93)
    m = gerado("velho_mao.png"); m = m.resize((m.width * 2, m.height * 2), Image.NEAREST)
    c.img.alpha_composite(m, (0, 0)); c.px_ = c.img.load()
    return c

def cu_lanterna():
    """Escuro com um buraco de luz no meio (1280x720, o jogo move para seguir o dedo)."""
    c = Cv(1280, 720, seed=95)
    cx, cy = 640, 360
    for y in range(720):
        row = BAYER[y % 4]
        for x in range(1280):
            d = math.hypot(x - cx, (y - cy) * 1.1)
            t = (d - 70) / 90  # 0 no centro iluminado, 1 no escuro
            if t <= 0: continue
            if t >= 1 or row[x % 4] < t * 16:
                c.px_[x, y] = rgb("sombra")
            elif row[x % 4] < (t + .35) * 16:
                c.px_[x, y] = rgb("sombra", 150)
    return c

CLOSEUPS = {
    "closeup.lanterna": cu_lanterna,
    "closeup.janela.ceu": cu_ceu, "closeup.janela.quintal": cu_quintal, "closeup.janela.moldura": cu_moldura,
    "closeup.janela.porta": lambda: cu_porta(False), "closeup.janela.porta.aberta": lambda: cu_porta(True),
    "closeup.oliver.1": lambda: cu_oliver(0), "closeup.oliver.2": lambda: cu_oliver(1),
    "closeup.oliver.3": lambda: cu_oliver(2), "closeup.oliver.4": lambda: cu_oliver(3),
    "closeup.relogio": cu_relogio, "closeup.relogio.engrenagem": cu_engrenagem, "closeup.relogio.pendulo": cu_pendulo,
    "closeup.calendario": cu_calendario, "closeup.cabana_dentro": cu_cabana_dentro,
    "closeup.velho.1": lambda: cu_velho(0), "closeup.velho.2": lambda: cu_velho(1), "closeup.velho.3": lambda: cu_velho(2),
    "closeup.velho.mao": cu_mao,
}

if __name__ == "__main__":
    for nome, fn in CLOSEUPS.items():
        fn().save(nome)
    print("close-ups ok")
