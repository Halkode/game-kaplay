import { UI_W, UI_H } from "./../config/game.js";
import { showInventoryPanel } from "./inventory.js";
import { showSettingsPanel } from "./settings.js";
import { showHealthPanel } from "./health.js";
import { getFormattedTime } from "../systems/timeAndLight.js";
import { gameState } from "../core/state.js";
import { navigationConfig } from "../config/navigation.js";
import { col } from "./theme.js";
import { sfx } from "../systems/sfx.js";

const TOUCH = typeof navigator !== "undefined" && navigator.maxTouchPoints > 0;

// Inicializa os elementos visuais fixos que ficam por cima da sala
export function setupHUD(k, stateContext) {
    
    // ============================================
    // MENU SUPERIOR (TOP BAR STATUS)
    // ============================================
    
    // Fundo da barra superior
    k.add([
        k.rect(UI_W, 18),
        k.pos(0, 0),
        k.color(col(k, "ink")),
        k.opacity(0.88),
        k.fixed(),
        k.z(1000)
    ]);
    // Fio de latão embaixo da barra
    k.add([k.rect(UI_W, 1), k.pos(0, 18), k.color(col(k, "brass")), k.opacity(0.6), k.fixed(), k.z(1000)]);

    // Botão do HUD: quadradinho escuro com ícone pixel; acende em latão no hover.
    const iconButton = (x, icon) => {
        const btn = k.add([
            k.rect(14, 14),
            k.pos(x, 9),
            k.color(col(k, "panel")),
            k.anchor("center"),
            k.fixed(),
            k.z(1001),
            k.area(TOUCH ? { scale: k.vec2(1.6) } : {}),
        ]);
        btn.add([k.sprite(`icone_${icon}`), k.anchor("center")]);
        btn.onHover(() => { k.setCursor("pointer"); btn.color = col(k, "panel2"); sfx.hover(); });
        btn.onHoverEnd(() => { k.setCursor("default"); btn.color = col(k, "panel"); });
        return btn;
    };

    // BOTÃO DE CONFIGURAÇÕES (ENGRENAGEM) - Esquerda
    const settingsBtn = iconButton(12, "engrenagem");
    settingsBtn.onClick(() => {
        if (!stateContext.activeMenu && !stateContext.inDialog && !stateContext.inSettings) {
            stateContext.inSettings = true;
            const sPanel = showSettingsPanel(k);
            sPanel.onDestroy(() => {
                stateContext.inSettings = false;
            });
        }
    });

    // TEXTO DO RELÓGIO MINIMALISTA - Centro
    const clockText = k.add([
        k.text(getFormattedTime(), { size: 10 }),
        k.pos(UI_W / 2, 9), // Topo centro
        k.anchor("center"),
        k.color(col(k, "text")),
        k.fixed(),
        k.z(1001), 
    ]);
    // O ano faz parte da história: o relógio mostra a data do capítulo.
    k.onUpdate(() => {
        clockText.text = gameState.dateLabel ? `${gameState.dateLabel}  ${getFormattedTime()}` : getFormattedTime();
    });

    // BOTÃO DE SAÚDE (CORAÇÃO) - Direita
    const healthBtn = iconButton(UI_W - 35, "coracao");
    healthBtn.onClick(() => {
        if (!stateContext.activeMenu && !stateContext.inDialog && !stateContext.inSettings) {
            const hPanel = showHealthPanel(k);
            // k.wait(0) delega a atribuição para o próximo tick, evitando que o
            // k.onClick() global destrua o painel de saúde no mesmo milissegundo de sua criação
            k.wait(0, () => { stateContext.activeMenu = hPanel; });
            
            hPanel.onDestroy(() => {
                if (stateContext.activeMenu === hPanel) stateContext.activeMenu = null;
            });
        }
    });

    // BOTÃO DA MOCHILA (INVENTÁRIO) - Direita Extrema
    const bagBtn = k.add([
        k.sprite("ui_mochila", { width: 16, height: 16 }),
        k.pos(UI_W - 14, 9),
        k.anchor("center"),
        k.fixed(),
        k.z(1001),
        k.area(TOUCH ? { scale: k.vec2(1.5) } : {}),
    ]);

    bagBtn.onHover(() => k.setCursor("pointer"));
    bagBtn.onHoverEnd(() => k.setCursor("default"));
    bagBtn.onClick(() => {
        if (!stateContext.activeMenu && !stateContext.inDialog && !stateContext.inSettings) {
            const iPanel = showInventoryPanel(k);
            k.wait(0, () => { stateContext.activeMenu = iPanel; });

            iPanel.onDestroy(() => {
                if (stateContext.activeMenu === iPanel) stateContext.activeMenu = null;
            });
        }
    });

    // ============================================
    // CONTROLES MOBILE DA CÂMERA (EM TELA)
    // ============================================
    
    // Flag injetada no state para a câmera poder olhar
    stateContext.mobilePanX = 0;
    

    // Setas laterais: painel escuro com borda de latão e uma seta pixel.
    // Segurar gira a sala; no celular também dá para arrastar a sala com o dedo.
    const drawScrollBtn = (dir) => {
        const w = 18;
        const h = 34;
        const x = dir < 0 ? 2 : UI_W - w - 2;
        const y = UI_H / 2 - h / 2 + 6;
        const btn = k.add([
            k.rect(w, h),
            k.pos(x, y),
            k.color(col(k, "ink")),
            k.opacity(0.8),
            k.fixed(),
            k.z(1001),
            k.area({ scale: k.vec2(1.6, 1.4) }),   // área de toque maior que o desenho
            "navbtn",
        ]);
        const inner = btn.add([k.rect(w - 2, h - 2), k.pos(1, 1), k.color(col(k, "brass")), k.opacity(0.8)]);
        const fill = btn.add([k.rect(w - 4, h - 4), k.pos(2, 2), k.color(col(k, "panel")), k.opacity(0.8)]);
        // seta: triângulo de pixels
        const cx = w / 2;
        const cy = h / 2;
        const arrow = btn.add([
            k.polygon(dir < 0
                ? [k.vec2(cx + 3, cy - 5), k.vec2(cx + 3, cy + 5), k.vec2(cx - 3, cy)]
                : [k.vec2(cx - 3, cy - 5), k.vec2(cx - 3, cy + 5), k.vec2(cx + 3, cy)]),
            k.color(col(k, "text")),
        ]);

        btn.onHover(() => { k.setCursor("pointer"); });
        btn.onHoverEnd(() => { k.setCursor("default"); });

        k.onUpdate(() => {
            const pressing = btn.isHovering() && k.isMouseDown() && !btn.hidden;
            const free = !stateContext.inSettings && !stateContext.inDialog && !stateContext.activeMenu;
            if (pressing && free) {
                stateContext.mobilePanX = dir;
            } else if (stateContext.mobilePanX === dir) {
                stateContext.mobilePanX = 0;
            }
            const lit = pressing && free;
            inner.color = col(k, lit ? "candle" : "brass");
            arrow.color = col(k, lit ? "candle" : "text");
            fill.color = col(k, lit ? "panel2" : "panel");
        });

        return btn;
    };

    const navLeft = drawScrollBtn(-1);
    const navRight = drawScrollBtn(1);

    // Mostra ou esconde as setas conforme o modo escolhido em Configurações
    // (Mouse ou Tela/Touch) e some com elas enquanto um diálogo está aberto.
    k.onUpdate(() => {
        const nav = navigationConfig.getActive(gameState.settings.controlMode);
        const show = nav.showButtons && !stateContext.inDialog && !stateContext.inSettings && !stateContext.leaving;
        navLeft.hidden = !show;
        navRight.hidden = !show;
        if (!show) stateContext.mobilePanX = 0;
    });
}
