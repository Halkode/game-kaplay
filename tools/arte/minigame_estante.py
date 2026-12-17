"""Minigame da estante: fundo de tela cheia, um sprite por livro e a chave.

Também escreve src/data/estante_livros.json com a posição e o tamanho de cada
livro, para o jogo montar a cena exatamente como foi desenhada aqui.
Os textos de cada livro ficam no jogo (src/scenes/bookshelf.js).
"""
import json
import os
import random

from pixel import Canvas, PAL

WD, MT, PP, CD, INK = PAL["wood"], PAL["metal"], PAL["paper"], PAL["candle"], PAL["ink"]
WALL = PAL["wall_q1"]

W, H = 240, 160
# Móvel
CAB_X, CAB_W = 26, 188
CAB_Y, CAB_H = 8, 146
POST = 8                                   # largura das laterais
# Vão das prateleiras: (topo, base). A base é onde o livro apoia.
SHELVES = [(20, 74), (84, 138)]
BOARD = 6                                  # espessura da tábua
IN_X0, IN_X1 = CAB_X + POST, CAB_X + CAB_W - POST

# Livros: (id, prateleira, largura, altura, rampa, estilo)
#   estilo: "faixas" (duas faixas douradas), "titulo" (etiqueta clara), "liso"
RAMPAS = {
    "vinho": PAL["maroon"],
    "azul": PAL["blanket"],
    "verde": PAL["wall_q2"][1:],
    "barro": PAL["clay"],
    "papel": PAL["paper"],
    "cinza": PAL["metal"][1:],
    "madeira": WD[1:],
}
LIVROS = [
    ("atlas", 0, 16, 50, "verde", "faixas"),
    ("biblia", 0, 13, 44, "vinho", "titulo"),
    ("receitas", 0, 11, 38, "papel", "titulo"),
    ("enciclopedia_a", 0, 14, 48, "azul", "faixas"),
    ("enciclopedia_b", 0, 14, 48, "azul", "faixas"),
    ("diario_bordo", 0, 10, 40, "barro", "liso"),
    ("poesia", 0, 9, 36, "cinza", "titulo"),
    ("romance", 0, 12, 42, "vinho", "faixas"),
    ("medicina", 1, 16, 50, "cinza", "titulo"),
    ("sem_titulo", 1, 13, 42, "madeira", "secreto"),
    ("album", 1, 18, 46, "barro", "faixas"),
    ("contos", 1, 10, 38, "verde", "titulo"),
    ("listas", 1, 11, 44, "papel", "liso"),
    ("psiquiatria", 1, 14, 48, "azul", "titulo"),
    ("biblia_infantil", 1, 12, 34, "vinho", "faixas"),
]
SECRETO = "sem_titulo"


def fundo():
    cv = Canvas(W, H, seed=301)
    # parede do quarto atrás do móvel, bem escura
    cv.rect(0, 0, W, H, WALL[1])
    for x in range(0, W, 6):
        cv.vline(x, 0, H, WALL[0])
    cv.speckle(0, 0, W, H, [WALL[0], WALL[2]], 0.05)
    # chão
    cv.rect(0, 150, W, 10, WD[1]); cv.hline(0, 150, W, WD[2])
    # corpo do móvel
    cv.bevel(CAB_X, CAB_Y, CAB_W, CAB_H, WD, base=2)
    cv.grain(CAB_X + 1, CAB_Y + 1, CAB_W - 2, CAB_H - 2, WD, base=2, vertical=True, density=0.25)
    # coroa no topo
    cv.bevel(CAB_X - 3, CAB_Y - 3, CAB_W + 6, 6, WD, base=3)
    for top, base in SHELVES:
        # vão: fundo rebaixado e escuro, com sombra vinda de cima
        cv.inset(IN_X0, top, IN_X1 - IN_X0, base - top, WD, base=1)
        cv.grain(IN_X0 + 1, top + 1, IN_X1 - IN_X0 - 2, base - top - 2, WD, base=1, density=0.3)
        cv.vgrad(IN_X0, top, IN_X1 - IN_X0, base - top, INK, 0.75, 0.25)
        # tábua da prateleira
        cv.bevel(IN_X0 - 1, base, IN_X1 - IN_X0 + 2, BOARD, WD, base=3)
        cv.hline(IN_X0, base + 1, IN_X1 - IN_X0, WD[4])
        # poeira na tábua
        cv.dither(IN_X0, base, IN_X1 - IN_X0, 1, PP[1], 0.25, pattern="random")
    # pés
    cv.rect(CAB_X + 2, CAB_Y + CAB_H, 6, 3, WD[0]); cv.rect(CAB_X + CAB_W - 8, CAB_Y + CAB_H, 6, 3, WD[0])
    # vinheta nas bordas da tela
    for i in range(14):
        d = 0.9 - i * 0.06
        cv.dither(i, 0, 1, H, INK, d); cv.dither(W - 1 - i, 0, 1, H, INK, d)
    for i in range(8):
        cv.dither(0, H - 1 - i, W, 1, INK, 0.7 - i * 0.08)
    return cv


def livro(w, h, rampa, estilo, seed):
    cv = Canvas(w, h, seed=seed)
    r = RAMPAS[rampa]
    base = 2
    cv.rect(0, 0, w, h, r[base])
    cv.vline(1, 1, h - 2, r[base + 1])                    # luz na lombada
    cv.vline(w - 2, 1, h - 2, r[base - 1])                # sombra
    cv.frame(0, 0, w, h, INK)
    # topo arredondado da lombada
    cv.hline(1, 1, w - 2, r[base + 1])
    if estilo == "faixas":
        for y in (5, h - 7):
            cv.hline(1, y, w - 2, CD[2]); cv.hline(1, y + 1, w - 2, CD[1])
    if estilo in ("titulo", "faixas"):
        ty, th = (h // 2 - 6, 12) if estilo == "titulo" else (12, 7)
        cv.rect(2, ty, w - 4, th, PP[3] if estilo == "titulo" else r[base - 1])
        for yy in range(ty + 2, ty + th - 1, 2):               # "letras"
            ln = cv.rng.randint(max(1, (w - 8) // 2), max(2, w - 7))
            cv.hline(3, yy, ln, PP[0] if estilo == "titulo" else CD[3])
    if estilo == "liso":
        cv.hline(2, h - 5, w - 4, r[base - 1])
    if estilo != "secreto":
        cv.dither(1, 1, w - 2, 2, PP[1], 0.45)               # pó no topo
        cv.speckle(1, 3, w - 2, h // 3, [PP[0]], 0.04)
    else:
        # sem título, sem pó, e uma quina de metal embaixo
        cv.rect(1, h - 4, 3, 3, MT[3]); cv.px(1, h - 4, MT[5])
        cv.rect(w - 4, h - 4, 3, 3, MT[2])
    return cv


def chave():
    cv = Canvas(12, 7, seed=7)
    g = CD
    cv.ellipse(0, 0, 6, 7, None, outline=g[2]); cv.px(2, 2, g[3])
    cv.hline(5, 3, 7, g[2]); cv.hline(6, 2, 5, g[3])
    cv.vline(9, 4, 2, g[2]); cv.vline(11, 4, 3, g[2])
    cv.px(0, 3, g[1]); cv.px(5, 6, INK)
    return cv


def layout():
    """Distribui os livros de cada prateleira com pequenas folgas irregulares."""
    rng = random.Random(77)
    out, cursor = [], {0: IN_X0 + 6, 1: IN_X0 + 6}
    for lid, shelf, w, h, rampa, estilo in LIVROS:
        x = cursor[shelf]
        out.append({"id": lid, "shelf": shelf, "x": x, "w": w, "h": h,
                    "bottom": SHELVES[shelf][1], "secret": lid == SECRETO})
        cursor[shelf] = x + w + rng.choice([0, 0, 1, 2, 6])
    return out


def gerar(save, data_path):
    """save(sub, name, canvas). Escreve também o JSON de layout."""
    n = 0
    save("minigame", "estante_mg.fundo", fundo()); n += 1
    save("minigame", "estante_mg.chave", chave()); n += 1
    for i, (lid, shelf, w, h, rampa, estilo) in enumerate(LIVROS):
        save("minigame", f"estante_mg.{lid}", livro(w, h, rampa, estilo, seed=400 + i)); n += 1
    with open(data_path, "w", encoding="utf-8") as f:
        json.dump(layout(), f, ensure_ascii=False, indent=1)
        f.write("\n")
    return n
