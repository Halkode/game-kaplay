// Quintal: tela curta de saída antes dos créditos.
// gameState.ending já foi definido pela saída usada (campo `ending` em data/rooms).

import { fadeOutAndGo, fadeIn } from "../ui/transitions.js";
import { resolveSprite } from "../assets/loader.js";
import { FONT_TITLE } from "../ui/theme.js";

export function quintalScene(k) {
    k.scene("quintal", () => {
        k.setCursor("default");
        k.setCamPos(k.width() / 2, k.height() / 2);

        const bg = resolveSprite("quintal.fundo");
        if (bg) {
            k.add([k.sprite(bg, { width: k.width(), height: k.height() }), k.pos(0, 0)]);
        } else {
            k.add([k.rect(k.width(), k.height()), k.pos(0, 0), k.color(8, 14, 12)]);
        }
        // Faixa escura embaixo para o texto não brigar com o desenho.
        k.add([k.rect(k.width(), 24), k.pos(0, k.height() - 24), k.color(11, 10, 16), k.opacity(0.75)]);
        k.add([
            k.text("Lá fora.", { font: FONT_TITLE, size: 16 }),
            k.pos(k.width() / 2, k.height() - 12),
            k.anchor("center"),
            k.color(220, 214, 196),
        ]);
        fadeIn(k, 0.8);
        k.wait(2, () => fadeOutAndGo(k, "credits", 2));
    });
}
