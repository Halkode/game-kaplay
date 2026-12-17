"""Objetos das salas. Cada função desenha no tamanho exato da entidade (w x h)."""
from pixel import Canvas, PAL, stamp

WD, MT, PP, NT, CD, BL = PAL["wood"], PAL["metal"], PAL["paper"], PAL["night"], PAL["candle"], PAL["blood"]
INK = PAL["ink"]


def new(w, h, seed):
    return Canvas(w, h, seed=seed)


# ── portas ──────────────────────────────────────────────────────────────────

def door(w, h, state="fechada", tint=WD, seed=1, lock=None, glass=False):
    cv = new(w, h, seed)
    # batente
    cv.bevel(0, 0, w, h, tint, base=1)
    if state == "aberta":
        cv.rect(2, 2, w - 4, h - 2, INK)
        cv.vgrad(2, 2, w - 4, h - 2, PAL["wall_cor"][0], 0.0, 0.4)
        # folha da porta aberta vista de lado
        cv.poly([(2, 2), (6, 5), (6, h - 3), (2, h - 1)], tint[3], outline=tint[0])
        cv.vline(3, 6, h - 10, tint[4])
        return cv
    # folha
    cv.bevel(2, 2, w - 4, h - 2, tint, base=3)
    cv.grain(3, 3, w - 6, h - 4, tint, base=3, vertical=True, density=0.3)
    pw = (w - 10) // 2
    if glass:
        cv.inset(5, 5, w - 10, 14, NT, base=1)
        cv.dither(6, 6, w - 12, 12, NT[2], 0.3)
        cv.vline(w // 2, 5, 14, tint[2])
        cv.hline(5, 12, w - 10, tint[2])
    else:
        cv.inset(5, 5, pw, 18, tint, base=2)
        cv.inset(w - 5 - pw, 5, pw, 18, tint, base=2)
    cv.inset(5, 27, pw, h - 33, tint, base=2)
    cv.inset(w - 5 - pw, 27, pw, h - 33, tint, base=2)
    # maçaneta de latão e fechadura
    kx, ky = w - 6, h // 2 + 1
    cv.rect(kx - 1, ky - 2, 3, 6, CD[1])
    cv.rect(kx - 1, ky, 3, 2, CD[3]); cv.px(kx - 1, ky, CD[4])
    cv.px(kx, ky + 3, INK)
    if lock == "cadeado":
        cv.hline(kx - 6, ky - 1, 7, MT[3])
        cv.rect(kx - 7, ky, 4, 5, MT[3]); cv.frame(kx - 7, ky, 4, 5, MT[1])
        cv.px(kx - 6, ky - 1, MT[4]); cv.px(kx - 5, ky + 2, INK)
    if lock == "trincos":
        for yy in (ky - 9, ky + 7):
            cv.rect(kx - 3, yy, 5, 3, MT[2]); cv.hline(kx - 3, yy, 5, MT[4])
    if lock == "corda":
        rope = ["#7a6a48", "#a89468", "#c8b488"]
        # corda enrolada na maçaneta e presa num prego no batente
        for i in range(6):
            cv.px(kx - 1 + (i % 3), ky - 1 + i // 2, rope[1 + i % 2])
        for i in range(1, w - 3):
            yy = ky + 1 + int(((i - (w - 3) / 2) ** 2) / 22)
            cv.px(kx - i, yy, rope[(i // 2) % 2 + 1]); cv.px(kx - i, yy + 1, rope[0])
        cv.rect(0, ky, 2, 2, MT[3])
    # sombra no chão
    cv.dither(2, h - 2, w - 4, 2, INK, 0.5)
    return cv


# ── pequenos de parede ──────────────────────────────────────────────────────

def interruptor(w, h, state="off"):
    cv = new(w, h, 2)
    cv.bevel(3, 1, w - 6, h - 2, PAL["linen"], base=2)
    cv.px(w // 2, 2, MT[2]); cv.px(w // 2, h - 3, MT[2])         # parafusos
    cv.inset(w // 2 - 1, 4, 3, h - 8, PAL["linen"], base=0)
    ty = 4 if state == "on" else h - 7
    cv.rect(w // 2 - 1, ty, 3, 3, PAL["linen"][3]); cv.px(w // 2 - 1, ty, PP[4])
    return cv


def quadro_moldura(w, h, seed, art):
    cv = new(w, h, seed)
    cv.bevel(0, 0, w, h, CD, base=1)
    cv.frame(1, 1, w - 2, h - 2, CD[2])
    cv.px(1, 1, CD[4])
    art(cv, 3, 3, w - 6, h - 6)
    cv.frame(2, 2, w - 4, h - 4, CD[0])
    return cv


def arte_casa(cv, x, y, w, h):
    """Pintura de 1987: uma casa num morro, à noite."""
    cv.rect(x, y, w, h, NT[1])
    cv.vgrad(x, y, w, h // 2, NT[2], 0.4, 0.0)
    cv.px(x + w - 5, y + 2, PP[4]); cv.px(x + w - 6, y + 2, PP[3])   # lua
    cv.poly([(x, y + h - 1), (x + w // 3, y + h // 2 + 1), (x + w - 1, y + h - 3), (x + w - 1, y + h - 1)], PAL["wall_q2"][2])
    hx, hy = x + w // 3 - 3, y + h // 2 - 3
    cv.rect(hx, hy + 2, 7, 4, PAL["wall_sala"][4])
    cv.poly([(hx - 1, hy + 2), (hx + 3, hy - 1), (hx + 7, hy + 2)], BL[2])
    cv.px(hx + 4, hy + 3, CD[3])


def arte_paisagem(cv, x, y, w, h):
    """Aquarela desbotada."""
    cv.rect(x, y, w, h, PAL["linen"][2])
    cv.rect(x, y + h // 2, w, h - h // 2, PAL["wall_q2"][4])
    cv.dither(x, y, w, h // 2, PAL["night"][3], 0.4)
    cv.poly([(x, y + h // 2), (x + w // 2, y + 2), (x + w - 1, y + h // 2)], PAL["wall_q2"][3])
    cv.dither(x, y, w, h, PAL["linen"][3], 0.2, pattern="random")


def arte_fotos(cv, x, y, w, h):
    cv.rect(x, y, w, h, PAL["wall_sala"][1])
    fw = (w - 4) // 3
    for i in range(3):
        fx = x + 1 + i * (fw + 1)
        cv.rect(fx, y + 2, fw, h - 4, PP[2])
        cv.rect(fx + 1, y + 3, fw - 2, h - 8, PAL["linen"][1])
        cv.ellipse(fx + fw // 2 - 2, y + 4, 4, 4, PAL["linen"][0])     # cabeça
        cv.rect(fx + fw // 2 - 3, y + 8, 6, h - 12, PAL["linen"][0])
    cv.px(x + w - 6, y + 4, BL[3])        # um rosto riscado
    cv.px(x + w - 5, y + 5, BL[3])


def calendario(w, h):
    cv = new(w, h, 3)
    cv.rect(2, 3, w - 4, h - 3, PP[3])
    cv.frame(2, 3, w - 4, h - 3, PP[0])
    cv.rect(2, 3, w - 4, 5, BL[2]); cv.hline(3, 4, w - 6, BL[3])
    cv.px(w // 2, 1, MT[3]); cv.line(w // 2, 1, w // 2 - 4, 3, MT[2]); cv.line(w // 2, 1, w // 2 + 4, 3, MT[2])
    for r in range(3):
        for c in range(6):
            cv.rect(4 + c * 4, 10 + r * 4, 2, 2, PP[1])
    # dia 14 marcado
    cv.frame(4 + 1 * 4 - 1, 10 + 2 * 4 - 1, 4, 4, BL[4])
    cv.dither(3, 9, w - 6, h - 10, PP[2], 0.2, pattern="random")
    return cv


def ventilacao(w, h, state="noisy"):
    cv = new(w, h, 4)
    cv.bevel(0, 0, w, h, MT, base=2)
    if state == "aberta":
        cv.rect(2, 2, w - 4, h - 4, INK)
        cv.poly([(2, h - 2), (w - 3, h - 2), (w - 1, h + 4), (0, h + 4)], MT[3])
        return cv
    cv.rect(2, 2, w - 4, h - 4, INK)
    for yy in range(3, h - 3, 3):
        cv.hline(2, yy, w - 4, MT[3]); cv.hline(2, yy + 1, w - 4, MT[1])
    for p in ((1, 1), (w - 2, 1), (1, h - 2), (w - 2, h - 2)):
        cv.px(*p, MT[4])
    cv.speckle(0, 0, w, h, [PAL["clay"][1]], 0.06)   # ferrugem
    return cv


def mancha(w, h):
    cv = new(w, h, 5)
    import math
    for yy in range(h):
        for xx in range(w):
            dx, dy = (xx - w / 2) / (w / 2), (yy - h / 2.6) / (h / 2.4)
            d = dx * dx + dy * dy + 0.25 * math.sin(xx * 1.3) * math.cos(yy * 0.9)
            if d < 0.55:
                cv.px(xx, yy, BL[1])
            elif d < 0.95 and cv.rng.random() < 0.6:
                cv.px(xx, yy, BL[0] if cv.rng.random() < 0.5 else BL[2])
    for dx in (w // 2 - 3, w // 2 + 2, w // 2 + 5):
        for i in range(cv.rng.randint(4, 9)):
            cv.px(dx, h // 2 + 3 + i, BL[1])
    return cv


def espelho(w, h, cracked=False, seed=6):
    cv = new(w, h, seed)
    cv.bevel(0, 0, w, h, WD, base=2)
    cv.rect(2, 2, w - 4, h - 4, NT[1])
    cv.vgrad(2, 2, w - 4, h - 4, NT[0], 0.0, 0.6)
    for i in range(0, h - 6, 1):           # reflexo diagonal
        x = 3 + i // 3
        if x < w - 3:
            cv.px(x, 3 + i, NT[3] if i % 6 < 3 else NT[2])
    cv.px(3, 3, NT[4])
    if cracked:
        cx, cy = w // 2 + 1, h // 2 - 2
        for ex, ey in ((2, 2), (w - 3, 5), (3, h - 3), (w - 3, h - 4), (w // 2, 2)):
            cv.line(cx, cy, ex, ey, PP[3])
        cv.px(cx, cy, PP[4])
    return cv


# ── móveis ──────────────────────────────────────────────────────────────────

def books(cv, x, y, w, h, seed=0):
    import random
    rng = random.Random(seed)
    cols = [BL[2], BL[3], PAL["blanket"][2], PAL["wall_q2"][4], WD[3], PAL["maroon"][3], PP[1], CD[2]]
    xx = x
    while xx < x + w - 1:
        bw = rng.choice([2, 2, 3, 3, 4])
        if xx + bw > x + w:
            bw = x + w - xx
        if rng.random() < 0.12:                     # livro deitado ou vão
            xx += bw
            continue
        bh = h - rng.randint(0, 3)
        c = rng.choice(cols)
        cv.rect(xx, y + h - bh, bw, bh, c)
        cv.vline(xx, y + h - bh, bh, PAL["ink"])
        cv.hline(xx + 1, y + h - bh + 1, max(1, bw - 1), CD[2] if rng.random() < 0.4 else c)
        xx += bw


def estante(w, h, state="intacto", seed=7):
    cv = new(w, h, seed)
    cv.bevel(0, 0, w, h, WD, base=2)
    shelves = max(2, (h - 4) // 14)
    sh = (h - 4) // shelves
    for i in range(shelves):
        sy = 2 + i * sh
        cv.rect(2, sy, w - 4, sh - 2, WD[0])
        books(cv, 3, sy + 1, w - 6, sh - 3, seed=seed * 10 + i)
        cv.hline(2, sy + sh - 2, w - 4, WD[4]); cv.hline(2, sy + sh - 1, w - 4, WD[2])
    if state == "aberta":                            # livro oco aberto
        sy = 2 + sh
        cv.rect(w // 2 - 2, sy + 2, 7, sh - 5, WD[0])
        cv.rect(w // 2 - 1, sy + 3, 5, sh - 7, INK)
        cv.rect(w // 2 + 5, sy + 2, 2, sh - 5, MT[4])
    cv.dither(1, 1, w - 2, 3, INK, 0.4)
    return cv


def escrivaninha(w, h):
    cv = new(w, h, 8)
    cv.bevel(0, 2, w, 3, WD, base=4)                    # tampo
    cv.bevel(1, 5, w - 2, h - 7, WD, base=2)
    cv.bevel(3, 7, w - 13, 5, WD, base=3)               # gaveta
    cv.px(3 + (w - 13) // 2, 9, CD[3])
    cv.rect(w - 8, 5, 6, h - 5, WD[1])                  # pé direito
    cv.rect(3, h - 6, 2, 6, WD[1])
    # papéis e um livro em cima
    cv.rect(4, 0, 8, 2, PP[3]); cv.hline(5, 0, 6, PP[4])
    cv.rect(w - 10, 0, 6, 2, BL[2])
    cv.dither(0, h - 1, w, 1, INK, 0.5)
    return cv


def cama(w, h, state="arrumada", seed=9):
    cv = new(w, h, seed)
    bl = PAL["blanket"]
    # cabeceira à esquerda
    cv.bevel(0, 0, 7, h, WD, base=2)
    cv.inset(2, 3, 3, 10, WD, base=1)
    # pés
    cv.rect(w - 4, h - 12, 3, 12, WD[2]); cv.vline(w - 4, h - 12, 12, WD[3])
    # estrado e colchão
    cv.rect(6, h - 12, w - 9, 4, WD[2]); cv.hline(6, h - 12, w - 9, WD[3])
    cv.rect(7, h - 18, w - 10, 6, PAL["linen"][2]); cv.hline(7, h - 18, w - 10, PAL["linen"][3])
    if state in ("arrumada", "intacto"):
        cv.rect(8, h - 21, 10, 5, PAL["linen"][3]); cv.frame(8, h - 21, 10, 5, PAL["linen"][1])  # travesseiro
        cv.rect(16, h - 20, w - 19, 9, bl[2]); cv.hline(16, h - 20, w - 19, bl[3])
        cv.vline(w - 4, h - 20, 9, bl[1])
        for xx in range(20, w - 4, 6):
            cv.vline(xx, h - 18, 6, bl[1])
    else:                                           # bagunçada / revirada
        rev = state == "revirada"
        cv.poly([(12, h - 19), (22, h - 24 if rev else h - 22), (w - 10, h - 21), (w - 3, h - 9), (14, h - 11)], bl[2], outline=bl[0])
        cv.line(18, h - 19, 30, h - 14, bl[3]); cv.line(30, h - 20, w - 12, h - 12, bl[1])
        cv.rect(8, h - 21, 8, 4, PAL["linen"][3])
        if rev:
            cv.rect(6, h - 14, w - 9, 2, INK)          # colchão afastado
            cv.poly([(w - 14, h - 9), (w - 2, h - 9), (w - 1, h - 1), (w - 16, h - 1)], bl[1])
        cv.speckle(10, h - 18, w - 14, 6, [BL[2]], 0.04)
    cv.dither(6, h - 8, w - 8, 8, INK, 0.25)
    cv.rect(8, h - 8, 2, 8, WD[1])
    return cv


def sofa(w, h, state="intacto"):
    cv = new(w, h, 10)
    m = PAL["maroon"]
    cv.bevel(2, 0, w - 4, 14, m, base=2)                     # encosto
    for xx in range(4, w - 6, (w - 8) // 3):
        cv.vline(xx + (w - 8) // 3 - 1, 2, 11, m[1])
    cv.bevel(0, 6, 7, h - 10, m, base=3)                     # braços
    cv.bevel(w - 7, 6, 7, h - 10, m, base=3)
    if state == "revirado":
        cv.rect(7, 14, w - 14, h - 18, m[0])
        cv.rect(8, 16, w - 16, 3, INK)
        cv.poly([(8, 14), (24, 9), (28, 13), (12, 18)], m[3], outline=m[0])
        cv.poly([(w - 26, 16), (w - 8, 14), (w - 6, 19), (w - 24, 21)], m[3], outline=m[0])
    else:
        cw = (w - 14) // 2
        cv.bevel(7, 13, cw, 7, m, base=3)
        cv.bevel(7 + cw, 13, w - 14 - cw, 7, m, base=3)
    cv.rect(2, h - 10, w - 4, 6, m[2]); cv.hline(2, h - 10, w - 4, m[3])
    cv.rect(4, h - 4, 3, 4, WD[1]); cv.rect(w - 7, h - 4, 3, 4, WD[1])
    cv.speckle(0, 0, w, h - 4, [m[1]], 0.03)
    return cv


def televisao(w, h, state="estatica"):
    cv = new(w, h, 11)
    tv = PAL["tv"]
    cv.bevel(0, 0, w, h - 6, WD, base=2)                      # caixa de madeira
    cv.rect(3, 3, w - 13, h - 12, MT[1])
    sx, sy, sw, sh = 4, 4, w - 15, h - 14
    if state == "estatica":
        for yy in range(sy, sy + sh):
            for xx in range(sx, sx + sw):
                cv.px(xx, yy, cv.rng.choice(tv[1:]))
        for yy in range(sy, sy + sh, 3):
            cv.hline(sx, yy, sw, tv[0])
    else:
        cv.rect(sx, sy, sw, sh, tv[0])
        cv.line(sx + 2, sy + 1, sx + 7, sy + 1, tv[1]); cv.px(sx + 1, sy + 2, tv[1])
    cv.frame(3, 3, w - 13, h - 12, MT[0])
    # painel lateral com botões
    cv.rect(w - 9, 4, 6, h - 14, WD[1])
    cv.ellipse(w - 8, 5, 4, 4, MT[3]); cv.ellipse(w - 8, 11, 4, 4, MT[3])
    cv.px(w - 7, 6, MT[5])
    for yy in range(17, h - 10, 2):
        cv.hline(w - 8, yy, 4, MT[0])
    # antena e pés
    cv.line(w // 2, 0, w // 2 - 8, -6, MT[3])
    cv.rect(4, h - 6, 2, 6, WD[1]); cv.rect(w - 6, h - 6, 2, 6, WD[1])
    cv.hline(3, h - 6, w - 6, WD[0])
    return cv


def telefone(w, h):
    cv = new(w, h, 12)
    # prateleira de parede
    cv.bevel(0, h - 4, w, 3, WD, base=3)
    cv.line(2, h - 1, 5, h + 2, WD[1])
    # aparelho de disco
    cv.poly([(2, h - 4), (4, h - 10), (w - 5, h - 10), (w - 3, h - 4)], INK)
    cv.poly([(3, h - 5), (5, h - 9), (w - 6, h - 9), (w - 4, h - 5)], MT[1])
    cv.ellipse(w // 2 - 3, h - 10, 6, 5, MT[2], outline=INK)
    cv.px(w // 2, h - 8, MT[4])
    # gancho e fone
    cv.rect(1, h - 14, w - 2, 3, MT[1]); cv.hline(1, h - 14, w - 2, MT[3])
    cv.rect(0, h - 14, 3, 4, MT[1]); cv.rect(w - 3, h - 14, 3, 4, MT[1])
    # fio enrolado
    for i in range(5):
        cv.px(w - 2 + (i % 2), h - 9 + i, MT[3])
    return cv


def radio(w, h, state="desligado"):
    cv = new(w, h, 13)
    cv.bevel(0, 2, w, h - 2, WD, base=3)
    cv.rect(2, 4, w // 2 - 1, h - 7, WD[1])                   # alto-falante
    for yy in range(5, h - 3, 2):
        cv.hline(3, yy, w // 2 - 3, WD[0])
    on = state == "tocando"
    cv.rect(w // 2 + 2, 4, w // 2 - 4, 5, CD[3] if on else PP[1])
    cv.frame(w // 2 + 2, 4, w // 2 - 4, 5, INK)
    cv.vline(w // 2 + 5, 5, 3, BL[3])
    cv.ellipse(w // 2 + 2, h - 8, 4, 4, MT[2]); cv.ellipse(w - 7, h - 8, 4, 4, MT[2])
    cv.line(w - 3, 2, w - 1, 0, MT[3])                        # antena
    if on:
        cv.px(w - 5, 1, CD[4])
    return cv


def mesa_diario(w, h):
    cv = new(w, h, 14)
    cv.bevel(0, 6, w, 3, WD, base=4)
    cv.rect(2, 9, 2, h - 9, WD[1]); cv.rect(w - 4, 9, 2, h - 9, WD[1])
    cv.hline(2, h - 6, w - 4, WD[1])
    # diário e vela
    cv.rect(5, 3, 11, 3, BL[2]); cv.hline(5, 3, 11, BL[3]); cv.vline(15, 3, 3, PP[3])
    cv.rect(w - 8, 1, 3, 5, PP[3]); cv.px(w - 7, 0, CD[4]); cv.px(w - 7, -1, CD[3])
    cv.dither(0, h - 1, w, 1, INK, 0.5)
    return cv


def fita(w, h):
    cv = new(w, h, 15)
    cv.bevel(0, 0, w, h, MT, base=1)
    cv.rect(2, 1, w - 4, 3, PP[2])
    cv.ellipse(2, 3, 3, 3, INK); cv.ellipse(w - 5, 3, 3, 3, INK)
    cv.hline(3, h - 2, w - 6, MT[3])
    return cv


def papeis(w, h, seed, stack=False):
    cv = new(w, h, seed)
    if stack:
        for i in range(3):
            cv.poly([(1 + i, h - 3 - i * 2), (w - 4 + i, h - 4 - i * 2), (w - 2 + i, h - 1 - i * 2), (2 + i, h - 1 - i * 2)],
                    [PAL["linen"][2], CD[2], PP[2]][i], outline=PP[0])
        cv.hline(5, h - 7, 8, PP[0]); cv.px(w - 6, h - 7, BL[3])
        return cv
    sheets = [(1, 3, 9, 5), (7, 1, 9, 5), (10, 4, 9, 5)]
    for i, (x, y, sw, sh) in enumerate(sheets):
        cv.poly([(x, y + 1), (x + sw - 1, y), (x + sw, y + sh - 1), (x + 1, y + sh)], PP[3 if i % 2 else 2], outline=PP[0])
        for ly in range(y + 2, y + sh - 1, 2):
            cv.hline(x + 2, ly, sw - 4, PP[1])
    return cv


def escada(w, h):
    """Escada descendo para a direita, com corrimão."""
    cv = new(w, h, 16)
    cv.rect(0, 6, w, h - 6, INK)                      # vão da escada
    steps = 8
    sh = h // steps
    for i in range(steps):
        y = 6 + i * (sh - 1)
        x = i * (w // steps)
        cv.rect(x, y, w - x, sh, WD[2] if i % 2 == 0 else WD[1])
        cv.hline(x, y, w - x, WD[4])
        cv.vline(x, y, sh, WD[0])
    cv.vgrad(0, h // 2, w, h // 2, INK, 0.0, 0.85)
    # corrimão
    cv.line(0, 0, w - 1, h - 22, WD[4]); cv.line(0, 1, w - 1, h - 21, WD[1])
    for i in range(0, w, 6):
        top = int(i * (h - 22) / w)
        cv.vline(i, top + 2, 8, WD[3])
    cv.rect(0, 0, 3, 14, WD[3]); cv.frame(0, 0, 3, 14, WD[0])
    return cv


def quadro_caido(w, h):
    cv = new(w, h, 17)
    cv.poly([(1, 5), (w - 4, 1), (w - 1, h - 5), (3, h - 1)], WD[2], outline=WD[0])
    cv.poly([(3, 6), (w - 6, 3), (w - 3, h - 6), (5, h - 3)], PAL["linen"][1])
    cv.line(6, 8, w - 8, 5, MT[3])                           # arame
    cv.speckle(4, 5, w - 8, h - 8, [PAL["linen"][0]], 0.1)
    cv.px(w // 2, h // 2, PP[0])
    return cv


def manchas_chao(w, h):
    cv = new(w, h, 18)
    for cx, cy, rx in ((6, 4, 5), (16, 5, 7), (25, 3, 4)):
        for yy in range(h):
            for xx in range(w):
                if ((xx - cx) / rx) ** 2 + ((yy - cy) / 2.2) ** 2 < 1:
                    cv.px(xx, yy, BL[1] if cv.rng.random() < 0.8 else BL[0])
    return cv


def cartao(w, h):
    cv = new(w, h, 19)
    cv.poly([(0, 2), (w - 2, 0), (w - 1, h - 3), (1, h - 1)], PP[4], outline=PP[1])
    cv.hline(3, 3, 5, INK); cv.hline(3, 5, 4, PP[1])
    return cv


def cofre(w, h, state="fechado"):
    cv = new(w, h, 20)
    cv.rect(0, 0, w, h, PAL["wall_q2"][0])
    cv.bevel(1, 1, w - 2, h - 2, MT, base=2)
    if state == "aberto":
        cv.rect(3, 3, w - 6, h - 6, INK)
        cv.poly([(1, 1), (4, 3), (4, h - 3), (1, h - 2)], MT[3])
        return cv
    cv.inset(3, 3, w - 6, h - 6, MT, base=2)
    for i in range(3):                                         # três discos
        cv.ellipse(5 + i * 5, h // 2 - 2, 4, 4, MT[4], outline=MT[0])
        cv.px(6 + i * 5, h // 2 - 2, BL[4])
    cv.rect(w - 6, h // 2 - 3, 2, 6, MT[4])
    return cv


def janela(w, h, state="fechada", seed=21, boarded=False):
    cv = new(w, h, seed)
    cv.bevel(0, 0, w, h, WD, base=3)
    gx, gy, gw, gh = 3, 3, w - 6, h - 7
    cv.rect(gx, gy, gw, gh, NT[1])
    cv.vgrad(gx, gy, gw, gh, NT[2], 0.5, 0.0)
    # galho de árvore e lua
    cv.ellipse(gx + gw - 9, gy + 2, 5, 5, PP[3]); cv.px(gx + gw - 8, gy + 3, PP[4])
    cv.line(gx, gy + gh - 4, gx + gw // 2, gy + 5, NT[0]); cv.line(gx + 6, gy + gh // 2 + 1, gx + 3, gy + 3, NT[0])
    cv.speckle(gx, gy, gw, gh // 2, [NT[3]], 0.03)
    if state in ("aberta", "aberto"):
        # vidraça de baixo levantada: metade de baixo sem vidro, mais escura e fria
        cv.rect(gx, gy + gh // 2, gw, gh - gh // 2, NT[0])
        cv.hline(gx, gy + gh - 1, gw, NT[1])
        cv.rect(gx, gy + 1, gw, 2, WD[3]); cv.hline(gx, gy + 1, gw, WD[4])
    else:
        cv.vline(w // 2, gy, gh, WD[2]); cv.hline(gx, gy + gh // 2, gw, WD[2])
        cv.px(gx + 1, gy + 1, NT[4]); cv.px(gx + 2, gy + 1, NT[3]); cv.px(gx + 1, gy + 2, NT[3])
    cv.bevel(0, h - 4, w, 4, WD, base=4)                        # parapeito
    if boarded and state not in ("aberta", "aberto"):
        for i, yy in enumerate((5, h // 2, h - 9)):
            cv.poly([(-1, yy + (i % 2) * 2), (w, yy + 2 - (i % 2) * 2), (w, yy + 6 - (i % 2) * 2), (-1, yy + 4 + (i % 2) * 2)], WD[3], outline=WD[0])
            cv.px(2, yy + 2 + (i % 2), MT[4]); cv.px(w - 3, yy + 3 - (i % 2), MT[4])
    return cv


# ── cozinha ─────────────────────────────────────────────────────────────────

def geladeira(w, h, state="fechada"):
    cv = new(w, h, 22)
    lin = PAL["linen"]
    cv.rect(1, 0, w - 2, h - 2, lin[2])
    cv.frame(1, 0, w - 2, h - 2, lin[0])
    cv.vline(2, 1, h - 4, lin[3]); cv.vline(w - 3, 1, h - 4, lin[1])
    cv.hline(2, 1, w - 4, lin[3])
    if state == "aberta":
        cv.rect(3, 18, w - 6, h - 22, PAL["linen"][0])
        cv.rect(4, 19, w - 8, h - 24, MT[1])
        for yy in (30, 42):
            cv.hline(4, yy, w - 8, MT[3])
        cv.rect(6, 33, 6, 8, BL[1]); cv.rect(15, 24, 4, 5, PAL["wall_q2"][3])
        cv.hline(4, 19, w - 8, CD[3]); cv.hline(4, 20, w - 8, CD[2])
    else:
        cv.hline(2, 17, w - 4, lin[0])                          # divisão do congelador
        cv.rect(w - 8, 6, 2, 8, MT[3]); cv.rect(w - 8, 22, 2, 14, MT[3])
        cv.vline(w - 8, 22, 14, MT[5])
    cv.rect(3, h - 2, 3, 2, MT[1]); cv.rect(w - 6, h - 2, 3, 2, MT[1])
    cv.speckle(2, 2, w - 4, h - 6, [lin[1], PAL["clay"][2]], 0.015)
    cv.rect(w - 6, 2, 3, h - 6, lin[1])          # lado em sombra
    cv.rect(2, h - 8, w - 4, 4, lin[1]); cv.hline(2, h - 8, w - 4, lin[0])
    return cv


def pia(w, h, state="seca"):
    cv = new(w, h, 23)
    t = PAL["tile"]
    cv.bevel(0, 6, w, 3, t, base=3)                             # bancada
    cv.bevel(1, 9, w - 2, h - 9, WD, base=2)
    cv.bevel(3, 11, w // 2 - 4, h - 13, WD, base=3)
    cv.bevel(w // 2 + 1, 11, w // 2 - 4, h - 13, WD, base=3)
    cv.px(w // 2 - 3, 18, CD[3]); cv.px(w // 2 + 2, 18, CD[3])
    cv.rect(8, 6, w - 16, 2, MT[1])                             # cuba
    cv.vline(w // 2, 0, 6, MT[3]); cv.hline(w // 2, 0, 5, MT[3]); cv.vline(w // 2 + 4, 0, 3, MT[3])
    cv.px(w // 2, 0, MT[5])
    if state != "seca":
        cv.vline(w // 2 + 4, 3, 3, NT[3])
    return cv


def fogao(w, h, state="apagado"):
    cv = new(w, h, 24)
    cv.bevel(0, 4, w, h - 4, PAL["linen"], base=2)
    cv.rect(1, 2, w - 2, 3, MT[1]); cv.hline(1, 2, w - 2, MT[3])          # tampo
    for bx in (6, 16, w - 16, w - 7):
        cv.rect(bx - 2, 1, 5, 2, INK); cv.px(bx, 1, MT[3])
    for kx in range(5, w - 4, 7):                                          # botões
        cv.px(kx, 6, INK); cv.px(kx + 1, 6, MT[2])
    cv.inset(4, 9, w - 8, h - 13, PAL["linen"], base=1)                   # porta do forno
    cv.rect(8, 12, w - 16, h - 20, INK); cv.hline(8, 12, w - 16, MT[1])
    cv.hline(6, 10, w - 12, MT[4])
    if state == "aceso":
        cv.dither(8, 12, w - 16, h - 20, CD[2], 0.3)
    cv.rect(2, h - 1, 3, 1, MT[1]); cv.rect(w - 5, h - 1, 3, 1, MT[1])
    return cv


def armario(w, h, state="trancado"):
    cv = new(w, h, 25)
    cv.bevel(0, 0, w, h, WD, base=2)
    cv.bevel(0, 0, w, 3, WD, base=4)
    dw = (w - 5) // 2
    if state == "aberto":
        cv.rect(2, 4, w - 4, h - 8, WD[0])
        for yy in range(18, h - 6, 14):
            cv.hline(2, yy, w - 4, WD[3])
        cv.rect(5, 11, 4, 7, PAL["linen"][2]); cv.rect(11, 13, 5, 5, CD[2]); cv.rect(w - 10, 26, 6, 6, MT[3])
        cv.poly([(0, 4), (-1, 6), (-1, h - 6), (0, h - 4)], WD[3])
    else:
        cv.bevel(2, 4, dw, h - 8, WD, base=3)
        cv.bevel(3 + dw, 4, w - 5 - dw, h - 8, WD, base=3)
        cv.inset(5, 8, dw - 6, h - 16, WD, base=2)
        cv.inset(6 + dw, 8, w - 11 - dw, h - 16, WD, base=2)
        cv.px(dw, h // 2, CD[3]); cv.px(dw + 5, h // 2, CD[3])
        if state == "trancado":
            cv.hline(dw - 1, h // 2 + 2, 8, MT[3])
            cv.rect(dw + 1, h // 2 + 3, 4, 5, MT[3]); cv.frame(dw + 1, h // 2 + 3, 4, 5, MT[1])
    cv.rect(2, h - 3, w - 4, 3, WD[0])
    return cv


def mesa(w, h, state="parada"):
    cv = new(w, h, 26)
    cv.bevel(0, 8, w, 4, WD, base=4)
    cv.rect(0, 12, w, 3, PAL["linen"][2])                       # toalha
    for xx in range(0, w, 4):
        cv.px(xx, 14, PAL["linen"][0]); cv.px(xx + 2, 15, PAL["linen"][2])
    for lx in (3, w - 6):
        cv.rect(lx, 15, 3, h - 16, WD[2]); cv.vline(lx, 15, h - 16, WD[3])
    cv.rect(6, 17, w - 12, 2, WD[1])
    # cadeira atrás
    cv.rect(w - 18, 0, 2, 8, WD[1]); cv.rect(w - 9, 0, 2, 8, WD[1]); cv.hline(w - 18, 2, 11, WD[2])
    # prato e caneca
    cv.rect(10, 6, 9, 2, PAL["linen"][3]); cv.rect(26, 4, 4, 4, PP[2])
    cv.dither(0, h - 2, w, 2, INK, 0.5)
    return cv


def alcapao(w, h):
    cv = new(w, h, 27)
    cv.poly([(3, 0), (w - 4, 0), (w - 1, h - 1), (0, h - 1)], WD[1], outline=WD[0])
    for yy in range(2, h - 1, 3):
        cv.hline(2, yy, w - 4, WD[0])
    cv.ellipse(w // 2 - 3, h // 2 - 2, 6, 4, None, outline=MT[4])
    return cv


def bilhete(w, h):
    cv = new(w, h, 28)
    cv.rect(0, 1, w, h - 1, PAL["candle"][3]); cv.frame(0, 1, w, h - 1, CD[1])
    cv.hline(2, 3, w - 4, CD[1]); cv.hline(2, 5, w - 6, CD[1])
    cv.rect(w // 2 - 1, 0, 3, 2, BL[3])             # ímã
    return cv


# ── cozinha devastada ───────────────────────────────────────────────────────

def buraco_telhado(w, h):
    cv = new(w, h, 29)
    import math
    cx, cy = w / 2, h * 0.42
    for yy in range(h):
        for xx in range(w):
            r = ((xx - cx) / (w / 2)) ** 2 + ((yy - cy) / (h * 0.5)) ** 2
            r += 0.12 * math.sin(xx * 0.9) + 0.1 * math.cos(yy * 1.7 + xx * 0.3)
            if r < 0.62:
                cv.px(xx, yy, NT[0] if r < 0.45 else NT[1])
            elif r < 0.78:
                cv.px(xx, yy, PAL["wall_coz"][4] if yy > cy else PAL["wall_coz"][2])
            elif r < 0.9 and cv.rng.random() < 0.5:
                cv.px(xx, yy, PAL["wall_coz"][1])
    for _ in range(6):                                                  # estrelas
        x, y = cv.rng.randrange(8, w - 8), cv.rng.randrange(2, int(h * 0.6))
        if cv.get(x, y)[3] and cv.get(x, y)[:3] == (0x0e, 0x16, 0x26):
            cv.px(x, y, NT[4])
    for rx in (16, 34, 47):                                             # caibros quebrados
        cv.line(rx, 1, rx + 3, int(h * 0.7), WD[2]); cv.line(rx + 1, 1, rx + 4, int(h * 0.7), WD[0])
    cv.poly([(24, 3), (30, 2), (28, 10)], PAL["clay"][3], outline=PAL["clay"][0])
    return cv


def mesa_quebrada(w, h):
    cv = new(w, h, 30)
    cv.poly([(0, 6), (w // 2 - 2, 10), (w // 2 - 4, 13), (0, 9)], WD[4], outline=WD[0])
    cv.poly([(w // 2 + 2, 14), (w - 2, 4), (w - 1, 7), (w // 2 + 3, 17)], WD[4], outline=WD[0])
    cv.rect(4, 9, 3, h - 9, WD[2]); cv.rect(w - 8, 7, 3, h - 7, WD[2])
    cv.line(w // 2 - 6, h - 1, w // 2 + 6, h - 6, WD[2])
    for _ in range(14):
        x = cv.rng.randrange(w); y = cv.rng.randrange(h - 4, h)
        cv.px(x, y, cv.rng.choice([WD[3], PAL["clay"][2], PAL["linen"][2]]))
    return cv


def perna_mesa(w, h):
    cv = new(w, h, 31)
    cv.poly([(0, 3), (w - 3, 0), (w - 1, 4), (1, h - 2)], WD[3], outline=WD[0])
    cv.line(2, 3, w - 4, 1, WD[4])
    cv.px(w - 2, 1, PAL["linen"][3])
    return cv


def destrocos(w, h, seed, sharp=False):
    cv = new(w, h, seed)
    c = PAL["clay"]
    if sharp:
        cv.poly([(0, h - 1), (w - 1, 1), (w - 3, h - 2)], c[3], outline=c[0])
        cv.line(2, h - 2, w - 3, 2, c[4])
        return cv
    for i in range(6):
        x = cv.rng.randrange(0, w - 5); y = cv.rng.randrange(1, h - 3)
        cv.poly([(x, y + 3), (x + 2, y), (x + 6, y + 1), (x + 5, y + 3)], c[2 + i % 2], outline=c[0])
    cv.speckle(0, h - 3, w, 3, [PAL["wall_coz"][4], c[1]], 0.3)
    return cv


def nota_chao(w, h):
    cv = new(w, h, 32)
    cv.poly([(1, 3), (w - 3, 0), (w - 1, h - 3), (3, h - 1)], PP[3], outline=PP[1])
    cv.hline(4, 4, 6, PP[0]); cv.hline(4, 6, 5, PP[0])
    cv.dither(2, 2, w - 4, h - 3, PAL["night"][2], 0.15)          # manchada de água
    return cv


# ── lista de tudo que é gerado ──────────────────────────────────────────────
# nome do sprite (sem .png) → função sem argumentos

def registry():
    R = {}
    R["porta_madeira"] = lambda: door(24, 52)
    R["porta_madeira.aberta"] = lambda: door(24, 52, "aberta")
    R["interruptor"] = lambda: interruptor(14, 14, "off")
    R["interruptor.on"] = lambda: interruptor(14, 14, "on")
    # quarto 1
    R["quarto_um.janela"] = lambda: janela(40, 34)
    R["quarto_um.janela.aberta"] = lambda: janela(40, 34, "aberta")
    R["quarto_um.escrivaninha"] = lambda: escrivaninha(30, 20)
    R["quarto_um.quadro"] = lambda: quadro_moldura(30, 24, 40, arte_casa)
    R["quarto_um.cama"] = lambda: cama(52, 30)
    R["quarto_um.espelho"] = lambda: espelho(20, 36)
    R["quarto_um.estante"] = lambda: estante(40, 36)
    # corredor
    R["corredor.papeis_chao"] = lambda: papeis(20, 10, 41)
    R["corredor.papeis_chao2"] = lambda: papeis(25, 12, 42, stack=True)
    R["corredor.escada"] = lambda: escada(30, 64)
    R["corredor.quadro_caido"] = lambda: quadro_caido(26, 18)
    R["corredor.porta_esquerda"] = lambda: door(24, 52, tint=PAL["wood"], seed=43, lock="cadeado")
    R["corredor.mancha_parede"] = lambda: mancha(22, 22)
    R["corredor.ventilacao"] = lambda: ventilacao(18, 18)
    R["corredor.ventilacao.aberta"] = lambda: ventilacao(18, 18, "aberta")
    # quarto 2
    R["quarto_dois.calendario"] = lambda: calendario(28, 22)
    R["quarto_dois.janela_selada"] = lambda: janela(36, 28, seed=44, boarded=True)
    R["quarto_dois.janela_selada.aberta"] = lambda: janela(36, 28, "aberta", seed=44)
    R["quarto_dois.cofre"] = lambda: cofre(24, 20)
    R["quarto_dois.cofre.aberto"] = lambda: cofre(24, 20, "aberto")
    R["quarto_dois.quadro"] = lambda: quadro_moldura(26, 22, 45, arte_paisagem)
    R["quarto_dois.cama"] = lambda: cama(55, 32, "bagunçada", seed=46)
    R["quarto_dois.cama.revirada"] = lambda: cama(55, 32, "revirada", seed=46)
    R["quarto_dois.fita_cassete"] = lambda: fita(12, 8)
    R["quarto_dois.manchas_chao"] = lambda: manchas_chao(30, 8)
    R["quarto_dois.espelho_rachado"] = lambda: espelho(18, 32, cracked=True, seed=47)
    R["quarto_dois.mesa_diario"] = lambda: mesa_diario(32, 22)
    R["quarto_dois.radio"] = lambda: radio(24, 18)
    R["quarto_dois.radio.tocando"] = lambda: radio(24, 18, "tocando")
    # sala
    R["sala.telefone"] = lambda: telefone(18, 16)
    R["sala.televisao"] = lambda: televisao(44, 32, "estatica")
    R["sala.televisao.desligada"] = lambda: televisao(44, 32, "desligada")
    R["sala.quadro_fotos"] = lambda: quadro_moldura(30, 24, 48, arte_fotos)
    R["sala.sofa"] = lambda: sofa(65, 30)
    R["sala.sofa.revirado"] = lambda: sofa(65, 30, "revirado")
    R["sala.cartao_visita"] = lambda: cartao(12, 8)
    R["sala.estante"] = lambda: estante(38, 62, seed=49)
    R["sala.estante.aberta"] = lambda: estante(38, 62, "aberta", seed=49)
    R["sala.porta_exterior"] = lambda: door(26, 56, tint=PAL["wood"], seed=50, lock="trincos", glass=True)
    # cozinha (as duas variantes usam "cozinha.<id>")
    R["cozinha.geladeira"] = lambda: geladeira(38, 62)
    R["cozinha.geladeira.aberta"] = lambda: geladeira(38, 62, "aberta")
    R["cozinha.pia"] = lambda: pia(40, 30)
    R["cozinha.fogao"] = lambda: fogao(40, 30)
    R["cozinha.armario"] = lambda: armario(38, 65)
    R["cozinha.armario.aberto"] = lambda: armario(38, 65, "aberto")
    R["cozinha.mesa"] = lambda: mesa(60, 40)
    R["cozinha.alcapao"] = lambda: alcapao(30, 12)
    R["cozinha.janela"] = lambda: janela(36, 28, seed=51)
    R["cozinha.nota_geladeira"] = lambda: bilhete(12, 8)
    R["cozinha.porta_despensa"] = lambda: door(24, 52, seed=52, lock="corda")
    R["cozinha.porta_despensa.trancada"] = lambda: door(24, 52, seed=52, lock="cadeado")
    R["cozinha.porta_despensa.aberta"] = lambda: door(24, 52, "aberta", seed=52)
    R["cozinha_devastada.buraco_telhado"] = lambda: buraco_telhado(60, 20)
    R["cozinha_devastada.mesa_quebrada"] = lambda: mesa_quebrada(55, 22)
    R["cozinha_devastada.perna_mesa"] = lambda: perna_mesa(30, 8)
    R["cozinha_devastada.destrocos_telha"] = lambda: destrocos(20, 10, 53)
    R["cozinha_devastada.destrocos_telha2"] = lambda: destrocos(18, 8, 54, sharp=True)
    R["cozinha_devastada.nota_chao"] = lambda: nota_chao(14, 10)
    return R
