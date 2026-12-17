"""Gera toda a arte pixel do jogo na resolução nativa (240x160).

Uso:  python3 tools/arte/gerar_arte.py
Saída: src/assets/sprites/pixel/  (o loader do jogo pega qualquer PNG em sprites/**)

Precisa de Python 3 e Pillow (pip install pillow).
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from paredes import ROOMS          # noqa: E402
from objetos import registry as objetos      # noqa: E402
from itens import registry as itens          # noqa: E402
from cenas import CENAS                      # noqa: E402
import minigame_estante                      # noqa: E402

OUT = os.path.normpath(os.path.join(HERE, "..", "..", "src", "assets", "sprites", "pixel"))


def save(sub, name, cv):
    d = os.path.join(OUT, sub)
    os.makedirs(d, exist_ok=True)
    cv.img.save(os.path.join(d, name + ".png"), optimize=True)


def main():
    n = 0
    for room, fn in ROOMS.items():
        for i in range(4):
            save("salas", f"{room}.parede.{i + 1}", fn(i)); n += 1
    for name, fn in objetos().items():
        save("objetos", name, fn()); n += 1
    for name, fn in itens().items():
        save("itens" if name.startswith("item.") else "ui", name, fn()); n += 1
    for name, fn in CENAS.items():
        d = os.path.join(OUT, "cenas")
        os.makedirs(d, exist_ok=True)
        fn().save(os.path.join(d, name + ".png"), optimize=True); n += 1
    dados = os.path.normpath(os.path.join(HERE, "..", "..", "src", "data", "estante_livros.json"))
    n += minigame_estante.gerar(save, dados)
    print(f"{n} imagens em {OUT}")


if __name__ == "__main__":
    main()
