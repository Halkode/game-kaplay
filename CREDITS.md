# Créditos de arte e fontes

## Arte
- **Paredes, objetos, itens e interface (pixel art):** desenhados por código em
  `tools/arte/` (veja o README de lá). Feitos para este projeto.
- **Cena da janela e fundo do quintal:** gerados no [PixelLab](https://pixellab.ai)
  com a paleta do jogo e ajustados em `tools/arte/cenas.py`. Originais em
  `tools/arte/fontes/`. Uso conforme os termos do PixelLab
  (https://pixellab.ai/termsofservice).
- A foto, o relógio, os móveis do quarto, a vista da janela e o quintal de 1994 combinam
  a base de `tools/arte/infancia.py` com ilustrações geradas no ChatGPT.
  O piso, o gramado e a trilha usam as texturas Wood Planks 08, Grass 01 Simple
  e Dirt Pebbles 01 do pacote 256x256 Pixel Textures fornecido por Rafael.
  A licença do pacote permite o uso e a modificação no projeto.
- As ilustrações de exame de 1994, exceto a cabana, foram geradas com o ChatGPT a partir
  das referências do projeto e convertidas para a paleta de `art/infancia.hex`.
- A fachada, a foto e o exame da porta partem de `art/fontes/cabana.png`.
  Rode `node scripts/art/cabana.mjs` para atualizar as vistas, inclusive a do
  menu quando a camada de luar estiver presente.
- **Tela inicial (céu estrelado, casa, cabana) e foto da introdução:** desenhados por
  código em `tools/arte/menu.py`, feitos para este projeto.
- **Velho (rosto do close-up, mão e corpo no quintal):** gerados no PixelLab
  (https://pixellab.ai/termsofservice) com a paleta do jogo, guardados em
  `tools/arte/gerado/`. Para trocar, basta substituir o arquivo e rodar o script.
- **Texturas em `src/assets/textures/` (Texture.zip):** enviadas pelo Rafael em
  17/12/2026. Origem e licença ainda a confirmar; usadas como desenho de fundo na
  casca da árvore (Tile10), na copa (Tile13), nas tábuas da cabana (Tile_20), na
  base de pedra (stonewallmoss2), na grama (Tile_2) e na trilha (tile_5), sempre
  com as cores trazidas para a paleta do jogo. Se a licença não permitir, é só
  trocar os arquivos da pasta.

## Fontes
- **Jersey 10** — The Soft Type Project Authors, SIL Open Font License 1.1
  (https://fonts.google.com/specimen/Jersey+10).

## Arte antiga
- Os desenhos originais estão guardados em `src/assets/arte_original/` e não são
  carregados pelo jogo.
