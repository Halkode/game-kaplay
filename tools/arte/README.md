# Arte do jogo

Toda a arte em `src/assets/sprites/pixel/` sai daqui, na resolução nativa do jogo
(240x160, 1 pixel do PNG = 1 pixel na tela) e com uma paleta só (`pixel.py`).

```
pip install pillow
python3 tools/arte/gerar_arte.py
```

| Arquivo | O que desenha |
|---|---|
| `pixel.py` | Paleta (`PAL`) e o "pincel" (`Canvas`: retângulos, gradiente, dither, sombra...) |
| `paredes.py` | As 4 paredes de cada sala, com chão em perspectiva, rodapé e manchas |
| `objetos.py` | Móveis e objetos clicáveis, com os estados (aberta, ligada...) |
| `itens.py` | Ícones 16x16 do inventário e a mochila do HUD |
| `cenas.py` | Telas cheias: janela (cutscene) e quintal |
| `fontes/` | Imagens-base geradas no PixelLab, que `cenas.py` ajusta |

Para trocar um objeto, edite a função dele em `objetos.py` e rode o gerador de novo.
O nome do arquivo é o nome do sprite que o jogo procura (ex.: `quarto_um.janela.aberta`).

A arte antiga ficou em `src/assets/arte_original/`, fora da pasta que o jogo carrega.
