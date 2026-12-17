import { UI_W, UI_H } from "./../config/game.js";
// Menu de ações: abre ao lado do objeto clicado.
//
// Cada ação vira uma "pílula" escura com ícone + verbo, no estilo dos painéis
// do jogo, empilhadas numa coluna ao lado do objeto (à direita; à esquerda se
// não couber). Assim nada cobre o objeto e os rótulos nunca se encostam.
// As pílulas deslizam para fora uma depois da outra e acendem em amarelo-vela
// quando o mouse passa por cima.
//
// (O nome do arquivo ficou "radialMenu" por compatibilidade.)

import { gameState } from "../core/state.js";
import { col, actionLook, FONT_BODY } from "./theme.js";
import { sfx } from "../systems/sfx.js";

/**
 * @param clickPos  ponto de referência (centro do objeto na tela)
 * @param anchor    opcional: { x, y, w, h } do objeto na tela, para o menu ficar ao lado dele
 */
export function createRadialMenu(k, clickPos, availableActions, onAction, stateRef, anchor) {
    const isMobile = gameState.settings.controlMode !== "mouse";
    const PILL_H = isMobile ? 17 : 13;
    const GAP = isMobile ? 3 : 2;
    const SIDE_GAP = 5;

    const items = [];
    let ready = false;
    let closed = false;

    // Evita que o clique que ABRIU o menu dispare imediatamente num botão
    k.wait(0.12, () => { ready = true; });
    sfx.open();

    // Medidas de cada pílula (todas com a largura da maior, para a coluna ficar alinhada)
    const looks = availableActions.map((action) => {
        const look = actionLook(action);
        const iconSprite = `icone_${look.icon}`;
        const iconW = k.getSprite(iconSprite)?.data?.width ?? 7;
        const textW = Math.ceil(k.formatText({ text: look.label, font: FONT_BODY, size: 10 }).width);
        return { action, look, iconSprite, iconW, textW };
    });
    const iconCol = Math.max(...looks.map((l) => l.iconW));
    const W = 4 + iconCol + 3 + Math.max(...looks.map((l) => l.textW)) + 6;
    const totalH = looks.length * PILL_H + (looks.length - 1) * GAP;

    // Posição da coluna: à direita do objeto; se não couber, à esquerda; senão, sobre o clique.
    const a = anchor ?? { x: clickPos.x, y: clickPos.y, w: 0, h: 0 };
    let x = Math.round(a.x + a.w + SIDE_GAP);
    let fromX = Math.round(a.x + a.w);
    if (x + W > UI_W - 2) {
        x = Math.round(a.x - SIDE_GAP - W);
        fromX = Math.round(a.x - W);
    }
    if (x < 2) { x = Math.round(k.clamp(clickPos.x - W / 2, 2, UI_W - W - 2)); fromX = x; }
    const top = Math.round(k.clamp(a.y + a.h / 2 - totalH / 2, 22, UI_H - totalH - 2));

    const menu = {
        items,
        isHovering() {
            return items.some((item) => item.btn.exists() && item.btn.isHovering());
        },
        destroy() {
            if (closed) return;
            closed = true;
            items.forEach((item) => { if (item.btn.exists()) item.btn.destroy(); });
            k.setCursor("default");
        },
    };

    looks.forEach(({ action, look, iconSprite, iconW }, index) => {
        const y = top + index * (PILL_H + GAP);

        // Camadas: contorno escuro → borda (latão / vela no hover) → fundo
        const btn = k.add([
            k.rect(W, PILL_H),
            k.pos(fromX, y),
            k.color(col(k, "ink")),
            k.area(),
            k.fixed(),
            k.opacity(0),
            k.z(10006),
            "actionPill",
        ]);
        const border = btn.add([k.rect(W - 2, PILL_H - 2), k.pos(1, 1), k.color(col(k, "brass")), k.opacity(0)]);
        const fill = btn.add([k.rect(W - 4, PILL_H - 4), k.pos(2, 2), k.color(col(k, "panel")), k.opacity(0)]);
        const iconY = Math.floor(PILL_H / 2 - (k.getSprite(iconSprite)?.data?.height ?? 7) / 2);
        const icon = btn.add([k.sprite(iconSprite), k.pos(4 + Math.floor((iconCol - iconW) / 2), iconY), k.opacity(0)]);
        const label = btn.add([
            k.text(look.label, { font: FONT_BODY, size: 10 }),
            k.pos(4 + iconCol + 3, Math.floor(PILL_H / 2) - 4),
            k.color(col(k, "text")),
            k.opacity(0),
        ]);
        const parts = [border, fill, icon, label];

        // Desliza para fora com um pequeno atraso por item
        k.wait(index * 0.04, () => {
            if (!btn.exists()) return;
            k.tween(0, 1, 0.14, (t) => {
                if (!btn.exists()) return;
                btn.pos.x = Math.round(fromX + (x - fromX) * t);
                btn.opacity = Math.min(1, t * 1.5);
                parts.forEach((p) => { p.opacity = btn.opacity; });
            }, k.easings.easeOutCubic);
        });

        btn.onHover(() => {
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

        btn.onClick(() => {
            if (!ready || closed) return;
            if (stateRef) stateRef.menuConsumedClick = true;
            sfx.click();
            menu.destroy();
            onAction(action);
        });

        items.push({ btn });
    });

    return menu;
}
