"""Ícones dos itens do inventário (16x16) e da mochila do HUD."""
from pixel import Canvas, PAL, stamp

WD, MT, PP, NT, CD, BL, CL = (PAL[k] for k in ("wood", "metal", "paper", "night", "candle", "blood", "clay"))
INK = PAL["ink"]


def key(color_ramp, seed, tag=None):
    cv = Canvas(16, 16, seed)
    r = color_ramp
    cv.ellipse(1, 3, 7, 7, r[2], outline=INK)            # argola
    cv.ellipse(3, 5, 3, 3, INK)
    cv.px(2, 4, r[4])
    cv.rect(7, 6, 7, 2, r[2]); cv.hline(7, 6, 7, r[3]); cv.hline(7, 8, 7, INK)
    cv.rect(11, 8, 2, 3, r[2]); cv.rect(13, 8, 1, 2, r[2]); cv.vline(11, 10, 1, INK)
    if tag:                                              # etiqueta / barbante
        cv.line(4, 9, 3, 13, tag[0])
        cv.rect(1, 12, 5, 3, tag[1]); cv.frame(1, 12, 5, 3, tag[0])
    return cv


def quadro():
    cv = Canvas(16, 16, 1)
    cv.bevel(1, 2, 14, 12, CD, base=1)
    cv.rect(3, 4, 10, 8, NT[1])
    cv.poly([(3, 11), (7, 8), (12, 11)], PAL["wall_q2"][2])
    cv.rect(6, 7, 3, 2, PAL["wall_sala"][4])
    return cv


def mapa():
    cv = Canvas(16, 16, 2)
    cv.poly([(1, 3), (6, 2), (10, 3), (15, 2), (15, 13), (10, 14), (6, 13), (1, 14)], PP[3], outline=PP[0])
    cv.vline(6, 3, 10, PP[1]); cv.vline(10, 4, 10, PP[1])
    cv.frame(3, 5, 4, 4, PP[0]); cv.frame(8, 8, 5, 4, PP[0])
    for x, y in ((4, 6), (10, 9), (12, 5), (3, 11)):
        cv.px(x, y, BL[4])
    return cv


def foto():
    cv = Canvas(16, 16, 3)
    cv.rect(2, 2, 12, 12, PP[4]); cv.frame(2, 2, 12, 12, PP[1])
    cv.rect(3, 3, 10, 8, PAL["linen"][1])
    cv.ellipse(4, 4, 3, 3, PAL["linen"][0]); cv.rect(4, 7, 3, 4, PAL["linen"][0])
    cv.ellipse(9, 4, 3, 3, PAL["linen"][0]); cv.rect(9, 7, 3, 4, PAL["linen"][0])
    cv.hline(4, 12, 6, PP[1])
    return cv


def relatorio():
    cv = Canvas(16, 16, 4)
    cv.rect(3, 1, 11, 14, CD[2]); cv.frame(3, 1, 11, 14, CD[0])
    cv.rect(2, 2, 10, 13, PP[3]); cv.frame(2, 2, 10, 13, PP[1])
    for y in (5, 7, 9, 11):
        cv.hline(4, y, 6, PP[1])
    cv.rect(4, 3, 6, 1, BL[3])                             # carimbo
    return cv


def fita():
    cv = Canvas(16, 16, 5)
    cv.bevel(1, 4, 14, 9, MT, base=1)
    cv.rect(3, 5, 10, 3, PP[2])
    cv.ellipse(3, 7, 3, 3, INK); cv.ellipse(10, 7, 3, 3, INK)
    cv.hline(5, 11, 6, MT[3])
    return cv


def cartao():
    cv = Canvas(16, 16, 6)
    cv.rect(1, 4, 14, 9, PP[4]); cv.frame(1, 4, 14, 9, PP[1])
    cv.rect(3, 6, 4, 2, INK); cv.hline(3, 9, 8, PP[1]); cv.hline(3, 11, 6, PP[1])
    return cv


def fragmento():
    cv = Canvas(16, 16, 7)
    cv.poly([(2, 10), (7, 3), (13, 5), (12, 12), (5, 13)], CL[3], outline=CL[0])
    cv.line(4, 10, 8, 5, CL[4]); cv.px(10, 9, CL[2])
    return cv


def telha_ponta():
    cv = Canvas(16, 16, 8)
    cv.poly([(1, 14), (14, 1), (12, 7), (5, 14)], CL[3], outline=CL[0])
    cv.line(3, 13, 13, 2, CL[4])
    return cv


def perna():
    cv = Canvas(16, 16, 9)
    cv.poly([(2, 12), (12, 2), (14, 4), (4, 14)], WD[3], outline=WD[0])
    cv.line(3, 12, 12, 3, WD[4])
    cv.rect(11, 1, 3, 3, WD[2])
    return cv


def faca():
    cv = Canvas(16, 16, 10)
    cv.poly([(7, 8), (14, 1), (15, 2), (9, 10)], MT[4], outline=MT[1])
    cv.line(8, 8, 14, 2, MT[5])
    cv.poly([(2, 13), (6, 9), (8, 11), (4, 15)], WD[2], outline=WD[0])
    cv.px(5, 12, CD[3])
    return cv


def lanterna():
    cv = Canvas(16, 16, 11)
    cv.rect(2, 6, 8, 5, MT[2]); cv.frame(2, 6, 8, 5, MT[0]); cv.hline(3, 7, 6, MT[4])
    cv.poly([(10, 5), (13, 3), (13, 13), (10, 11)], MT[3], outline=MT[0])
    cv.vline(13, 4, 9, CD[4])
    cv.px(5, 8, BL[4])
    return cv


def mochila():
    cv = Canvas(16, 16, 12)
    g = ["#1a1f14", "#2c3522", "#45503a", "#5f6b4e", "#7d8a66"]
    cv.ellipse(5, 0, 6, 5, None, outline=g[1])                  # alça
    cv.bevel(2, 3, 12, 12, g, base=2)
    cv.bevel(3, 3, 10, 5, g, base=3)                             # aba
    cv.rect(7, 6, 2, 3, CD[3]); cv.px(7, 6, CD[4])               # fivela
    cv.bevel(4, 10, 8, 4, g, base=1)                              # bolso
    return cv


def registry():
    lab = (PP[0], PP[3])
    return {
        "item.chave_velha": lambda: key(CL[:1] + [CL[1], CL[2], CL[3], CL[4]], 20),
        "item.quadro_quarto": quadro,
        "item.chave_ventilacao": lambda: key(MT, 21, tag=("#7a6a48", "#a89468")),
        "item.mapa_casa": mapa,
        "item.foto_data": foto,
        "item.relatorio_medico": relatorio,
        "item.fita_cassete": fita,
        "item.cartao_dm": cartao,
        "item.chave_despensa": lambda: key(CD, 22, tag=lab),
        "item.fragmento_telha": fragmento,
        "item.telha_pontiaguda": telha_ponta,
        "item.perna_mesa": perna,
        "item.faca_cozinha": faca,
        "item.lanterna": lanterna,
        "ui_mochila": mochila,
    }
