"""Paredes das salas: 4 paredes de 240x160 por sala, com chão em perspectiva."""
from pixel import Canvas, PAL

W, H = 240, 160
FLOOR_Y = 120        # o chão começa aqui (FLOOR_HEIGHT = 40 no jogo)
BASE_Y = 112         # rodapé de 112 a 119
CROWN_Y = 14         # moldura do teto (o HUD cobre até ~13)
HORIZON = 64         # ponto de fuga para o chão


def _depth_rows(depth=1.0):
    """Linhas do chão espaçadas em perspectiva (mais juntas no fundo)."""
    F = 1075 * depth
    rows = [FLOOR_Y]
    z = int(F / (H - HORIZON)) + 1
    while True:
        y = HORIZON + F / z
        if y < FLOOR_Y + 1:
            break
        rows.append(int(round(y)))
        z += 1
    return sorted(set(r for r in rows if r < H))


def floor_planks(cv, ramp, seed):
    rng = cv.rng
    cv.rect(0, FLOOR_Y, W, H - FLOOR_Y, ramp[2])
    rows = _depth_rows()
    rows.append(H)
    for i in range(len(rows) - 1):
        y0, y1 = rows[i], rows[i + 1]
        h = y1 - y0
        shade = ramp[2] if i % 2 == 0 else ramp[3]
        cv.rect(0, y0, W, h, shade)
        cv.hline(0, y0, W, ramp[1])                     # junta entre tábuas
        if h > 3:
            cv.hline(0, y0 + 1, W, ramp[min(4, len(ramp) - 1)] if i % 3 == 0 else shade)
        cv.grain(0, y0 + 1, W, max(1, h - 1), ramp, base=2, density=0.25)
        # emendas verticais, alternadas por fileira
        seg = 26 + h * 3
        off = rng.randrange(seg)
        x = -off
        while x < W:
            if x > 0:
                cv.vline(x, y0 + 1, h - 1, ramp[1])
            x += seg + rng.randint(-6, 6)
    # sombra do rodapé sobre o chão e escurecimento no fundo
    cv.hline(0, FLOOR_Y, W, PAL["ink"])
    cv.dither(0, FLOOR_Y + 1, W, 2, PAL["ink"], 0.5)
    cv.vgrad(0, FLOOR_Y + 3, W, 8, ramp[0], 0.4, 0.0)


def floor_tiles(cv, light, dark, grout):
    """Ladrilho xadrez em perspectiva (cozinha)."""
    cx = W // 2
    for y in range(FLOOR_Y, H):
        z = 100.0 / (y - HORIZON)          # profundidade
        row = int(z * 6)
        scale = (y - HORIZON) / (H - HORIZON)
        for x in range(W):
            u = (x - cx) / (scale * 22)
            col = int(u // 1)
            fu = u - col
            fz = z * 6 - row
            if fu < 0.06 / scale or fz < 0.08:
                c = grout
            else:
                c = light if (row + col) % 2 == 0 else dark
            cv.px(x, y, c)
    cv.hline(0, FLOOR_Y, W, PAL["ink"])
    cv.dither(0, FLOOR_Y + 1, W, 2, PAL["ink"], 0.5)
    cv.vgrad(0, FLOOR_Y + 3, W, 10, PAL["ink"], 0.35, 0.0)


def ceiling_and_crown(cv, ramp, wood=None):
    cv.rect(0, 0, W, CROWN_Y, ramp[0])
    wood = wood or PAL["wood"]
    cv.hline(0, CROWN_Y, W, wood[1])
    cv.hline(0, CROWN_Y + 1, W, wood[4])
    cv.hline(0, CROWN_Y + 2, W, wood[3])
    cv.hline(0, CROWN_Y + 3, W, wood[2])
    cv.hline(0, CROWN_Y + 4, W, wood[0])
    # sombra da moldura na parede
    cv.dither(0, CROWN_Y + 5, W, 2, ramp[0], 0.5)


def baseboard(cv, wood=None):
    wood = wood or PAL["wood"]
    cv.hline(0, BASE_Y, W, wood[0])
    cv.hline(0, BASE_Y + 1, W, wood[4])
    cv.rect(0, BASE_Y + 2, W, 5, wood[2])
    cv.hline(0, BASE_Y + 2, W, wood[3])
    cv.hline(0, BASE_Y + 7, W, wood[1])
    cv.grain(0, BASE_Y + 3, W, 4, wood, base=2, density=0.3)


def corners(cv, ramp):
    """Cantos da sala nas bordas de cada parede."""
    cv.hgrad(0, CROWN_Y, 8, BASE_Y - CROWN_Y, ramp[0], 0.6, 0.0)
    cv.hgrad(W - 8, CROWN_Y, 8, BASE_Y - CROWN_Y, ramp[0], 0.0, 0.6)
    cv.vline(0, CROWN_Y, H - CROWN_Y, ramp[0])
    cv.vline(W - 1, CROWN_Y, H - CROWN_Y, ramp[0])


def stain(cv, x, y, w, h, ramp, drips=True):
    """Mancha de umidade: borrão irregular com borda mais escura e escorridos."""
    rng = cv.rng
    blobs = [(x + rng.uniform(0.3, 0.7) * w, y + rng.uniform(0.3, 0.7) * h,
              rng.uniform(0.3, 0.55) * w, rng.uniform(0.3, 0.55) * h) for _ in range(3)]

    def inside(px, py):
        return max(1 - ((px - bx) / bw) ** 2 - ((py - by) / bh) ** 2 for bx, by, bw, bh in blobs)

    for yy in range(y - 2, y + h + 2):
        for xx in range(x - 2, x + w + 2):
            v = inside(xx, yy)
            if v > 0.35:
                cv.dither(xx, yy, 1, 1, ramp[1], 0.55)
            elif v > 0.12:
                cv.px(xx, yy, ramp[1])
            elif v > 0.0 and rng.random() < 0.5:
                cv.px(xx, yy, ramp[1])
    if drips:
        for _ in range(rng.randint(1, 2)):
            dx = int(x + rng.uniform(0.3, 0.7) * w)
            sy = int(y + h * 0.7)
            for i in range(rng.randint(8, 24)):
                if rng.random() < 0.8:
                    cv.px(dx, sy + i, ramp[1])


def crack(cv, x, y, length, c, rng):
    for _ in range(length):
        cv.px(x, y, c)
        x += rng.choice([-1, 0, 1])
        y += 1
        if rng.random() < 0.12:
            bx, by = x, y
            for _ in range(rng.randint(2, 5)):
                bx += rng.choice([-1, 1]); by += 1
                cv.px(bx, by, c)


def ghost_frame(cv, x, y, w, h, ramp):
    """Marca mais clara onde ficava um quadro (papel menos desbotado)."""
    cv.dither(x, y, w, h, ramp[4], 0.25)
    cv.frame(x, y, w, h, ramp[3])
    cv.px(x + w // 2, y - 3, PAL["metal"][3])      # prego


# ── papéis de parede ────────────────────────────────────────────────────────

def paper_stripes(cv, ramp, period=8, y0=CROWN_Y + 5, y1=BASE_Y):
    cv.rect(0, y0, W, y1 - y0, ramp[2])
    for x in range(0, W, period):
        cv.vline(x, y0, y1 - y0, ramp[3])
        cv.vline(x + period // 2, y0, y1 - y0, ramp[1])
        for yy in range(y0 + 4, y1, period):           # losango pequeno
            cv.px(x + 2, yy, ramp[3]); cv.px(x + 1, yy + 1, ramp[3])
            cv.px(x + 3, yy + 1, ramp[3]); cv.px(x + 2, yy + 2, ramp[3])
    cv.speckle(0, y0, W, y1 - y0, [ramp[1], ramp[3]], 0.03)


def paper_damask(cv, ramp, y0=CROWN_Y + 5, y1=BASE_Y):
    cv.rect(0, y0, W, y1 - y0, ramp[2])
    motif = ["..a..", ".aba.", "ab.ba", ".aba.", "..a.."]
    for yy in range(y0 + 2, y1 - 4, 12):
        shift = 6 if ((yy - y0) // 12) % 2 else 0
        for xx in range(shift, W, 12):
            for j, row in enumerate(motif):
                for i, ch in enumerate(row):
                    if ch == "a":
                        cv.px(xx + i, yy + j, ramp[3])
                    elif ch == "b":
                        cv.px(xx + i, yy + j, ramp[1])
    cv.speckle(0, y0, W, y1 - y0, [ramp[1], ramp[3]], 0.04)


def plaster(cv, ramp, y0=CROWN_Y + 5, y1=BASE_Y):
    cv.rect(0, y0, W, y1 - y0, ramp[3])
    cv.dither(0, y0, W, y1 - y0, ramp[2], 0.3, pattern="random")
    cv.speckle(0, y0, W, y1 - y0, [ramp[4], ramp[1]], 0.03)


def wainscot(cv, y0, y1, wood=None, panel=30):
    """Lambri de madeira com painéis."""
    wood = wood or PAL["wood"]
    cv.rect(0, y0, W, y1 - y0, wood[2])
    cv.hline(0, y0, W, wood[0])
    cv.hline(0, y0 + 1, W, wood[4])
    cv.hline(0, y0 + 2, W, wood[3])
    for x in range(4, W - panel // 2, panel):
        cv.inset(x, y0 + 6, panel - 8, y1 - y0 - 10, wood, base=2)
        cv.grain(x + 1, y0 + 7, panel - 10, y1 - y0 - 12, wood, base=2, vertical=True, density=0.3)


def tiles_wall(cv, y0, y1):
    t = PAL["tile"]
    cv.rect(0, y0, W, y1 - y0, t[0])
    for row, yy in enumerate(range(y0, y1, 6)):
        off = 0 if row % 2 == 0 else 4
        for xx in range(-off, W, 8):
            cv.rect(xx + 1, yy + 1, 7, 5, t[2])
            cv.hline(xx + 1, yy + 1, 7, t[3])
            cv.px(xx + 1, yy + 1, t[4])
    cv.speckle(0, y0, W, y1 - y0, [t[1], t[0]], 0.05)
    cv.hline(0, y0, W, PAL["wood"][1])


def window_glow(cv, x, w, ramp):
    """Luz fria da noite entrando por uma janela (feixe no chão)."""
    cv.dither(x, FLOOR_Y + 4, w, 30, PAL["night"][3], 0.12)


# ── salas ──────────────────────────────────────────────────────────────────

def quarto_um(i):
    cv = Canvas(W, H, seed=10 + i)
    r = PAL["wall_q1"]
    ceiling_and_crown(cv, r)
    paper_stripes(cv, r)
    cv.vgrad(0, CROWN_Y + 5, W, 26, r[0], 0.55, 0.0)
    if i == 0:
        stain(cv, 30, 24, 26, 14, r)
    if i == 1:
        stain(cv, 180, 22, 34, 16, r)
        window_glow(cv, 110, 50, r)
    if i == 3:
        stain(cv, 150, 30, 18, 10, r)
    baseboard(cv)
    floor_planks(cv, PAL["wood"], i)
    corners(cv, r)
    return cv


def corredor(i):
    cv = Canvas(W, H, seed=20 + i)
    r = PAL["wall_cor"]
    ceiling_and_crown(cv, r)
    plaster(cv, r, y1=78)
    cv.vgrad(0, CROWN_Y + 5, W, 24, r[0], 0.6, 0.0)
    wainscot(cv, 78, BASE_Y)
    if i in (0, 3):
        crack(cv, 60 + i * 30, CROWN_Y + 6, 40, r[1], cv.rng)
    if i == 1:
        stain(cv, 150, 26, 30, 16, r)
    baseboard(cv)
    floor_planks(cv, PAL["wood"], i)
    corners(cv, r)
    return cv


def quarto_dois(i):
    cv = Canvas(W, H, seed=30 + i)
    r = PAL["wall_q2"]
    ceiling_and_crown(cv, r)
    paper_damask(cv, r)
    cv.vgrad(0, CROWN_Y + 5, W, 30, r[0], 0.65, 0.0)
    stain(cv, 40 + i * 37 % 120, 22 + i * 5, 24, 14, r)
    if i == 2:
        stain(cv, 150, 70, 30, 20, PAL["blood"][:2] + r[2:], drips=True)
    baseboard(cv)
    floor_planks(cv, PAL["wood"], i)
    corners(cv, r)
    return cv


def sala(i):
    cv = Canvas(W, H, seed=40 + i)
    r = PAL["wall_sala"]
    ceiling_and_crown(cv, r)
    paper_stripes(cv, r, period=12, y1=82)
    cv.vgrad(0, CROWN_Y + 5, W, 24, r[0], 0.6, 0.0)
    # trilho de quadros
    cv.hline(0, 36, W, PAL["wood"][1]); cv.hline(0, 37, W, PAL["wood"][3])
    wainscot(cv, 82, BASE_Y, panel=40)
    if i == 3:
        stain(cv, 40, 26, 22, 12, r)
    baseboard(cv)
    floor_planks(cv, PAL["wood"], i)
    # tapete gasto na parede 4, embaixo do sofá (x 720 no jogo = 0 nesta parede)
    if i == 3:
        m = PAL["maroon"]
        cv.poly([(10, 140), (120, 140), (140, 156), (0, 156)], m[1])
        cv.poly([(13, 142), (117, 142), (134, 154), (4, 154)], m[2])
        cv.poly([(24, 145), (106, 145), (116, 151), (14, 151)], m[1])
        cv.dither(0, 140, 140, 16, m[0], 0.2, pattern="random")
    corners(cv, r)
    return cv


def cozinha(i, devastada=False):
    cv = Canvas(W, H, seed=50 + i + (100 if devastada else 0))
    r = PAL["wall_coz"]
    ceiling_and_crown(cv, r)
    plaster(cv, r, y1=70)
    cv.vgrad(0, CROWN_Y + 5, W, 22, r[0], 0.6, 0.0)
    tiles_wall(cv, 70, BASE_Y)
    baseboard(cv)
    t = PAL["tile"]
    floor_tiles(cv, t[2], r[1], t[0])
    if devastada:
        rng = cv.rng
        for _ in range(3):
            crack(cv, rng.randrange(20, 220), CROWN_Y + 6, rng.randint(25, 60), r[0], rng)
        stain(cv, rng.randrange(20, 200), 24, 30, 14, r)
        # poeira e cacos espalhados pelo chão
        cv.speckle(0, FLOOR_Y + 2, W, 38, [PAL["clay"][2], PAL["clay"][3], r[4], PAL["metal"][3]], 0.03)
        if i == 0:
            # luz da lua caindo pelo buraco do teto (x 200..260 → parede 1)
            for yy in range(CROWN_Y + 5, H):
                t0 = (yy - CROWN_Y) / (H - CROWN_Y)
                x0 = int(196 - 20 * t0)
                cv.dither(x0, yy, 50 + int(20 * t0), 1, PAL["night"][2], 0.1 if yy < FLOOR_Y else 0.2)
            # entulho no chão embaixo do buraco
            for _ in range(60):
                x = rng.randrange(170, 236); y = rng.randrange(FLOOR_Y + 6, H - 2)
                cv.px(x, y, rng.choice(PAL["clay"][1:4] + [r[3]]))
    corners(cv, r)
    return cv


ROOMS = {
    "quarto_um": quarto_um,
    "corredor": corredor,
    "quarto_dois": quarto_dois,
    "sala": sala,
    "cozinha": lambda i: cozinha(i, False),
    "cozinha_devastada": lambda i: cozinha(i, True),
}
