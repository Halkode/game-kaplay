"""Ferramentas de desenho pixel a pixel (1 pixel do PNG = 1 pixel do jogo).

Tudo usa a mesma paleta (PAL), para a arte inteira ficar coerente.
Luz vem do alto à esquerda: borda de cima/esquerda clara, baixo/direita escura.
"""
import random
from PIL import Image, ImageDraw

# ── Paleta única do jogo ─────────────────────────────────────────────────────
# Rampas do escuro para o claro. Nada de preto puro nem branco puro.
PAL = {
    "ink": "#0b0a10",
    # madeira
    "wood": ["#1e140f", "#2f1f16", "#4a3020", "#6b4630", "#8c6242", "#b08560"],
    # metal / cinza neutro
    "metal": ["#16161c", "#2a2a33", "#45454f", "#6a6a74", "#9a9aa2", "#c8c8cc"],
    # papel
    "paper": ["#5e5648", "#8a8070", "#b8ad96", "#ddd2b8", "#f0e8d2"],
    # vidro à noite
    "night": ["#0e1626", "#1c2b44", "#2f4466", "#5a7896", "#9ab8cc"],
    # luz de vela / latão
    "candle": ["#3a2a14", "#6b4a20", "#a8894a", "#e8c66a", "#fff0b8"],
    # sangue / vermelho
    "blood": ["#1f0a0b", "#3a1214", "#5e1c1c", "#8a2a24", "#b23e30"],
    # tecidos
    "maroon": ["#24101a", "#3a1a22", "#5a2a30", "#7a3c3e", "#9a5650"],
    "blanket": ["#161c2a", "#232c40", "#34405a", "#4c5c7a", "#6e809c"],
    "linen": ["#5a5648", "#7e7866", "#a49c86", "#c8bfa6"],
    # telha / barro
    "clay": ["#2e140c", "#4e2414", "#78381e", "#a0502c", "#c47448"],
    # paredes de cada sala (escuro → claro)
    "wall_q1": ["#12121c", "#1c1d2a", "#262838", "#32354a", "#43475e", "#585c74"],
    "wall_cor": ["#141416", "#1e1e22", "#2a2a2e", "#37373b", "#46464a", "#5a5a5c"],
    "wall_q2": ["#0e140f", "#162019", "#1f2b22", "#2a382c", "#38493a", "#4c5f4a"],
    "wall_sala": ["#150f0a", "#1f1810", "#2a2218", "#372d20", "#47392a", "#5c4b38"],
    "wall_coz": ["#18130f", "#231c16", "#2f261e", "#3c3128", "#4c4034", "#605244"],
    "tile": ["#3a3830", "#55524a", "#706c60", "#8c8878", "#a8a492"],
    "tv": ["#14202a", "#2c4654", "#4e7686", "#86b0bc", "#c4dce0"],
}


def hexrgb(c, a=255):
    c = c.lstrip("#")
    return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16), a)


class Canvas:
    """Imagem RGBA com atalhos de desenho. Coordenadas inteiras, sem anti-aliasing."""

    def __init__(self, w, h, seed=0):
        self.w, self.h = w, h
        self.img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.img)
        self.rng = random.Random(seed)

    # primitivas ---------------------------------------------------------------
    def px(self, x, y, c, a=255):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.img.putpixel((int(x), int(y)), hexrgb(c, a))

    def get(self, x, y):
        if 0 <= x < self.w and 0 <= y < self.h:
            return self.img.getpixel((int(x), int(y)))
        return (0, 0, 0, 0)

    def rect(self, x, y, w, h, c):
        if w <= 0 or h <= 0:
            return
        self.d.rectangle([x, y, x + w - 1, y + h - 1], fill=hexrgb(c))

    def frame(self, x, y, w, h, c):
        if w <= 0 or h <= 0:
            return
        self.d.rectangle([x, y, x + w - 1, y + h - 1], outline=hexrgb(c))

    def hline(self, x, y, w, c):
        self.rect(x, y, w, 1, c)

    def vline(self, x, y, h, c):
        self.rect(x, y, 1, h, c)

    def line(self, x0, y0, x1, y1, c):
        self.d.line([x0, y0, x1, y1], fill=hexrgb(c))

    def poly(self, pts, c, outline=None):
        self.d.polygon(pts, fill=hexrgb(c), outline=hexrgb(outline) if outline else None)

    def ellipse(self, x, y, w, h, c, outline=None):
        self.d.ellipse([x, y, x + w - 1, y + h - 1], fill=hexrgb(c) if c else None,
                       outline=hexrgb(outline) if outline else None)

    # texturas -----------------------------------------------------------------
    def dither(self, x, y, w, h, c, density=0.5, pattern="bayer"):
        """Pontilha a cor c sobre a área (density 0..1), em padrão Bayer 4x4."""
        bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                if pattern == "bayer":
                    if bayer[yy % 4][xx % 4] < density * 16:
                        self.px(xx, yy, c)
                elif self.rng.random() < density:
                    self.px(xx, yy, c)

    def speckle(self, x, y, w, h, colors, density=0.06):
        """Pontos soltos (sujeira, grão)."""
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                if self.rng.random() < density:
                    self.px(xx, yy, self.rng.choice(colors))

    def vgrad(self, x, y, w, h, c, d0, d1):
        """Escurece/clareia em degradê vertical por pontilhado (densidade d0 em cima → d1 embaixo)."""
        for i in range(h):
            t = i / max(1, h - 1)
            self.dither(x, y + i, w, 1, c, d0 + (d1 - d0) * t)

    def hgrad(self, x, y, w, h, c, d0, d1):
        for i in range(w):
            t = i / max(1, w - 1)
            self.dither(x + i, y, 1, h, c, d0 + (d1 - d0) * t)

    # blocos prontos -------------------------------------------------------------
    def bevel(self, x, y, w, h, ramp, base=2, outline=True):
        """Caixa com volume: corpo ramp[base], luz em cima/esquerda, sombra embaixo/direita."""
        self.rect(x, y, w, h, ramp[base])
        self.hline(x, y, w, ramp[min(base + 1, len(ramp) - 1)])
        self.vline(x, y, h, ramp[min(base + 1, len(ramp) - 1)])
        self.hline(x, y + h - 1, w, ramp[max(base - 1, 0)])
        self.vline(x + w - 1, y, h, ramp[max(base - 1, 0)])
        if outline:
            self.frame(x, y, w, h, ramp[0])

    def inset(self, x, y, w, h, ramp, base=1):
        """Painel rebaixado: sombra em cima/esquerda, luz embaixo/direita."""
        self.rect(x, y, w, h, ramp[base])
        self.hline(x, y, w, ramp[max(base - 1, 0)])
        self.vline(x, y, h, ramp[max(base - 1, 0)])
        self.hline(x, y + h - 1, w, ramp[min(base + 1, len(ramp) - 1)])
        self.vline(x + w - 1, y, h, ramp[min(base + 1, len(ramp) - 1)])

    def grain(self, x, y, w, h, ramp, base=2, vertical=False, density=0.35):
        """Veios de madeira: traços curtos mais escuros/claros na direção da tábua."""
        for _ in range(int(w * h * density / 6)):
            gx = x + self.rng.randrange(max(1, w))
            gy = y + self.rng.randrange(max(1, h))
            ln = self.rng.randint(2, 6)
            c = ramp[base - 1] if self.rng.random() < 0.7 else ramp[min(base + 1, len(ramp) - 1)]
            for i in range(ln):
                xx, yy = (gx, gy + i) if vertical else (gx + i, gy)
                if x <= xx < x + w and y <= yy < y + h:
                    self.px(xx, yy, c)

    def shadow_ellipse(self, cx, y, w, h=2, alpha=110):
        """Sombra no chão (meio transparente)."""
        for yy in range(h):
            for xx in range(-w // 2, w // 2 + 1):
                t = (xx / (w / 2)) ** 2 + ((yy - h / 2 + 0.5) / (h / 2 + 0.5)) ** 2
                if t <= 1:
                    self.px(cx + xx, y + yy, PAL["ink"], alpha)

    def save(self, path):
        self.img.save(path)


def stamp(cv, x, y, rows, colors):
    """Desenha um mini sprite a partir de texto ('.' = vazio; letras = índice em colors)."""
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch != "." and ch in colors:
                cv.px(x + i, y + j, colors[ch])
