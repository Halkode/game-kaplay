import { UI_W, UI_H, UI_SCALE } from "../config/game.js";
// Tela inicial.
//
// Uma casa escura à noite, com uma única janela acesa piscando, lua fria e
// névoa passando. O título fica em GAME_TITLE (config/game.js) para trocar fácil.

import { fadeOut } from "../ui/transitions.js";
import { resetGameState } from "../core/state.js";
import { FIRST_ROOM, GAME_TITLE } from "../config/game.js";
import { col, FONT_BODY, FONT_TITLE } from "../ui/theme.js";
import { sfx, startAmbience } from "../systems/sfx.js";
import { startInfancia } from "../systems/infancia.js";

export function menuScene(k) {
    k.scene("menu", () => {
        // Telas cheias desenhadas em 320x180 e ampliadas 2x pela câmera.
        const W = UI_W;
        const H = UI_H;
        k.setCamScale(UI_SCALE);
        k.setCamPos(W / 2, H / 2);
        k.setBackground(k.Color.fromHex("#0d0c16"));

        let isStarting = false;

        // ── Céu: faixas de cor em degraus (pixel art não usa degradê liso) ──
        const sky = ["#0d0c16", "#11101d", "#161424", "#1b182b"];
        sky.forEach((c, i) => k.add([k.rect(W, 30), k.pos(0, i * 30), k.color(k.Color.fromHex(c))]));

        // Estrelas que piscam devagar
        for (let i = 0; i < 26; i++) {
            const star = k.add([
                k.rect(1, 1),
                k.pos(Math.floor(k.rand(0, W)), Math.floor(k.rand(4, 80))),
                k.color(col(k, "textDim")),
                k.opacity(k.rand(0.2, 0.8)),
            ]);
            const ph = k.rand(0, 6);
            star.onUpdate(() => { star.opacity = 0.35 + 0.35 * Math.sin(k.time() * 1.2 + ph); });
        }

        // Lua com sombra lateral (lua minguante)
        k.add([k.circle(11), k.pos(42, 34), k.color(col(k, "cold"))]);
        k.add([k.circle(11), k.pos(47, 31), k.color(k.Color.fromHex("#11101d"))]);

        // ── Casa em silhueta ──
        const house = k.Color.fromHex("#07060b");
        k.add([k.rect(W, 26), k.pos(0, H - 26), k.color(house)]);                   // chão
        k.add([k.rect(110, 52), k.pos(115, H - 78), k.color(house)]);                 // corpo
        k.add([k.polygon([k.vec2(107, 0), k.vec2(170, -34), k.vec2(233, 0)]), k.pos(0, H - 78), k.color(house)]); // telhado
        k.add([k.rect(8, 18), k.pos(198, H - 116), k.color(house)]);                 // chaminé
        k.add([k.rect(14, 22), k.pos(163, H - 48), k.color(k.Color.fromHex("#0b0a12"))]); // porta

        // Janelas apagadas
        [[128, H - 68], [190, H - 68], [128, H - 46]].forEach(([x, y]) =>
            k.add([k.rect(12, 12), k.pos(x, y), k.color(k.Color.fromHex("#14121e"))]));

        // A janela acesa: luz de vela que oscila e às vezes apaga por um instante
        const lit = k.add([k.rect(12, 12), k.pos(190, H - 46), k.color(col(k, "candle"))]);
        k.add([k.rect(1, 12), k.pos(196, H - 46), k.color(house)]);
        k.add([k.rect(12, 1), k.pos(190, H - 40), k.color(house)]);
        const glow = k.add([k.rect(20, 20), k.pos(186, H - 50), k.color(col(k, "candle")), k.opacity(0.12)]);
        let blackout = 0;
        lit.onUpdate(() => {
            blackout -= k.dt();
            if (blackout <= 0 && k.chance(0.004)) blackout = k.rand(0.06, 0.25);
            const f = blackout > 0 ? 0.15 : 0.85 + 0.15 * Math.sin(k.time() * 9) * Math.sin(k.time() * 3.7);
            lit.opacity = f;
            glow.opacity = 0.12 * f;
        });

        // Névoa: faixas translúcidas passando devagar na frente da casa
        for (let i = 0; i < 3; i++) {
            const fog = k.add([
                k.rect(140, 4 + i * 2),
                k.pos(k.rand(-140, W), H - 30 - i * 9),
                k.color(col(k, "cold")),
                k.opacity(0.06),
            ]);
            const speed = 4 + i * 3;
            fog.onUpdate(() => {
                fog.pos.x += speed * k.dt();
                if (fog.pos.x > W) fog.pos.x = -140;
            });
        }

        // ── Título ──
        const titleY = 22;
        k.add([k.text(GAME_TITLE, { font: FONT_TITLE, size: 20 }), k.pos(W / 2 + 1, titleY + 1), k.anchor("center"), k.color(col(k, "ink"))]);
        k.add([k.text(GAME_TITLE, { font: FONT_TITLE, size: 20 }), k.pos(W / 2, titleY), k.anchor("center"), k.color(col(k, "text"))]);

        // ── Botão "Jogar" no estilo dos painéis ──
        function addButton(txt, p, f) {
            const w = 64;
            const btn = k.add([k.rect(w, 15), k.pos(p), k.anchor("center"), k.color(col(k, "ink")), k.area()]);
            const border = btn.add([k.rect(w - 2, 13), k.anchor("center"), k.color(col(k, "brass"))]);
            const fill = btn.add([k.rect(w - 4, 11), k.anchor("center"), k.color(col(k, "panel"))]);
            const label = btn.add([k.text(txt, { font: FONT_TITLE, size: 10 }), k.anchor("center"), k.pos(0, 1), k.color(col(k, "text"))]);

            btn.onHover(() => {
                if (isStarting) return;
                border.color = col(k, "candle");
                fill.color = col(k, "panel2");
                label.color = col(k, "candle");
                k.setCursor("pointer");
                sfx.hover();
            });
            btn.onHoverEnd(() => {
                border.color = col(k, "brass");
                fill.color = col(k, "panel");
                label.color = col(k, "text");
                k.setCursor("default");
            });
            btn.onClick(async () => {
                if (isStarting) return;
                isStarting = true;
                k.setCursor("default");
                sfx.click();
                startAmbience(); // o navegador só libera áudio depois de um clique
                await f();
            });
            return btn;
        }

        const loading = k.add([
            k.text("", { font: FONT_BODY, size: 10 }),
            k.pos(W / 2, 62),
            k.anchor("center"),
            k.color(col(k, "textDim")),
            k.opacity(0),
        ]);

        let dots = 0;
        k.loop(0.18, () => {
            if (!isStarting) return;
            dots = (dots + 1) % 4;
            loading.text = `Carregando${".".repeat(dots)}`;
            loading.opacity = 1;
        });

        addButton("Jogar", k.vec2(W / 2, 46), async () => {
            await fadeOut(k, 0.45);
            resetGameState(); // toda partida começa do zero
            startInfancia();
            k.go(FIRST_ROOM);
        });

        k.add([
            k.text(navigator.maxTouchPoints > 0 ? "Toque nos objetos. Arraste para girar a sala." : "Clique nos objetos para interagir", { font: FONT_BODY, size: 10 }),
            k.pos(W / 2, H - 8),
            k.anchor("center"),
            k.color(col(k, "textDim")),
            k.opacity(0.7),
        ]);
    });
}
