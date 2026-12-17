import { UI_W, UI_H, UI_SCALE } from "../config/game.js";
// Tela de créditos exibida ao alcançar um final.
// Mostra qual final foi alcançado, um resumo narrativo e botão para recomeçar.

import { gameState, resetGameState } from "../core/state.js";
import { ENDINGS, DEFAULT_ENDING, EVIDENCE, countEvidence } from "../data/endings.js";
import { col, FONT_BODY } from "../ui/theme.js";
import { sfx, stopAmbience } from "../systems/sfx.js";

export function creditsScene(k) {
    k.scene("credits", () => {
        k.setCursor("default");
        stopAmbience();

        // Telas cheias desenhadas em 320x180 e ampliadas 2x pela câmera.
        const W = UI_W;
        const H = UI_H;
        k.setCamScale(UI_SCALE);
        k.setCamPos(W / 2, H / 2);
        const ending = ENDINGS[gameState.ending] ?? ENDINGS[DEFAULT_ENDING];

        // ── Fundo ─────────────────────────────────────────────────────────────
        k.add([
            k.rect(W, H),
            k.pos(0, 0),
            k.color(4, 4, 8),
        ]);

        // Gradiente simulado: retângulo translúcido superior
        k.add([
            k.rect(W, H / 2),
            k.pos(0, 0),
            k.color(k.Color.fromHex(ending.color)),
            k.opacity(0.06),
        ]);

        // ── Linha decorativa superior ─────────────────────────────────────────
        k.add([
            k.rect(W - 20, 1),
            k.pos(10, 20),
            k.color(k.Color.fromHex(ending.color)),
            k.opacity(0.5),
        ]);

        // ── Provas encontradas (pequeno, no topo) ─────────────────────────────
        const found = countEvidence(gameState);
        const evidenceText = found === EVIDENCE.length
            ? `Provas: ${found} de ${EVIDENCE.length}. A clínica D.M. não tem como negar.`
            : `Provas encontradas: ${found} de ${EVIDENCE.length}`;
        const evidenceObj = k.add([
            k.text(evidenceText, { font: FONT_BODY, size: 10 }),
            k.pos(W / 2, 11),
            k.anchor("center"),
            k.color(col(k, "textDim")),
            k.opacity(0),
        ]);

        // ── TAG do final ──────────────────────────────────────────────────────
        const tagObj = k.add([
            k.text(ending.tag, { size: 7 }),
            k.pos(W / 2, 28),
            k.anchor("center"),
            k.color(k.Color.fromHex(ending.color)),
            k.opacity(0),
        ]);

        // ── Nome do final ─────────────────────────────────────────────────────
        const nameObj = k.add([
            k.text(`"${ending.name}"`, { size: 11 }),
            k.pos(W / 2, 46),
            k.anchor("center"),
            k.color(230, 225, 215),
            k.opacity(0),
        ]);

        // ── Linha separadora ──────────────────────────────────────────────────
        const divObj = k.add([
            k.rect(80, 1),
            k.pos(W / 2, 60),
            k.anchor("center"),
            k.color(k.Color.fromHex(ending.color)),
            k.opacity(0),
        ]);

        // ── Resumo narrativo (cada linha separada) ────────────────────────────
        // Cada linha é medida para a seguinte começar logo abaixo (sem sobrepor).
        let y = 65;
        const summaryObjs = ending.summary.map((line) => {
            const opt = { font: FONT_BODY, size: 10, width: W - 30, align: "center", lineSpacing: 1 };
            const obj = k.add([
                k.text(line, opt),
                k.pos(W / 2, y),
                k.anchor("top"),
                k.color(col(k, "text")),
                k.opacity(0),
            ]);
            // obj.height já considera a quebra de linha pela largura.
            y += Math.max(11, Math.ceil(obj.height || 11)) + 2;
            return obj;
        });

        // ── Dica de outro final ───────────────────────────────────────────────
        const hintObj = k.add([
            k.text(ending.hint, { font: FONT_BODY, size: 10, width: W - 20, align: "center" }),
            k.pos(W / 2, Math.min(y + 4, H - 44)),
            k.anchor("top"),
            k.color(col(k, "textDim")),
            k.opacity(0),
        ]);

        // ── Linha decorativa inferior ─────────────────────────────────────────
        k.add([
            k.rect(W - 20, 1),
            k.pos(10, H - 28),
            k.color(k.Color.fromHex(ending.color)),
            k.opacity(0.5),
        ]);

        // ── Botão Recomeçar ───────────────────────────────────────────────────
        const restartBtn = k.add([
            k.rect(70, 15),
            k.pos(W / 2, H - 14),
            k.anchor("center"),
            k.color(col(k, "panel")),
            k.outline(1, k.Color.fromHex(ending.color)),
            k.area(),
            k.opacity(0),
        ]);
        restartBtn.add([
            k.text("Recomeçar", { size: 10 }),
            k.anchor("center"),
            k.pos(0, 1),
            k.color(k.Color.fromHex(ending.color)),
        ]);
        restartBtn.onHover(() => {
            k.setCursor("pointer");
            restartBtn.color = col(k, "panel2");
            sfx.hover();
        });
        restartBtn.onHoverEnd(() => {
            k.setCursor("default");
            restartBtn.color = col(k, "panel");
        });
        restartBtn.onClick(() => {
            sfx.click();
            resetGameState();
            k.go("menu");
        });

        // ── Animação de entrada em cascata ────────────────────────────────────
        const allObjs = [evidenceObj, tagObj, nameObj, divObj, ...summaryObjs, hintObj, restartBtn];

        allObjs.forEach((obj, i) => {
            k.wait(0.2 + i * 0.12, () => {
                if (obj.exists()) {
                    k.tween(0, 1, 0.4, (v) => (obj.opacity = v), k.easings.easeOutQuad);
                }
            });
        });
    });
}
