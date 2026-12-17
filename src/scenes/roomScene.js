// Cena genérica de sala. Cada sala em data/rooms/ vira uma cena com o mesmo id.
//
// Responsável por: desenhar paredes e entidades (sprite ou placeholder),
// detectar clique/hover, abrir o menu radial, mover a câmera em loop (wrap)
// e manter o visual sincronizado com gameState.objectStates.

import { createRadialMenu } from "../ui/radialMenu.js";
import { showDialog } from "../ui/dialog.js";
import { showInventoryPanel } from "../ui/inventory.js";
import { setupHUD } from "../ui/hud.js";
import { fadeIn } from "../ui/transitions.js";
import { setupLighting } from "../systems/timeAndLight.js";
import { getAvailableActions, runInteraction, stateKey, isOpenState } from "../systems/interactions.js";
import { gameState } from "../core/state.js";
import { resolveSprite, reportMissingSprites } from "../assets/loader.js";
import { navigationConfig, applyNavigationConfig } from "../config/navigation.js";
import { VIEW_WIDTH, VIEW_HEIGHT, UI_SCALE, UI_W, UI_H } from "../config/game.js";
import { col, FONT_BODY } from "../ui/theme.js";
import { sfx, startAmbience } from "../systems/sfx.js";

const DEFAULT_ROOM_WIDTH = VIEW_WIDTH * 4; // 4 paredes de 640px
const FLOOR_HEIGHT = 40;

/** Estado inicial vem do campo `initial` de cada entidade. */
function applyInitialState(room) {
    for (const entity of room.entities) {
        const key = stateKey(room.id, entity.id);
        if (entity.initial !== undefined && gameState.objectStates[key] === undefined) {
            gameState.objectStates[key] = entity.initial;
        }
    }
}

export function registerRoomScene(k, roomDef) {
    k.scene(roomDef.id, () => {
        // Salas com variantes (ex.: cozinha devastada/normal) escolhem o layout ao entrar.
        const room = roomDef.resolve ? roomDef.resolve(gameState) : roomDef;
        const ROOM_WIDTH = room.width || DEFAULT_ROOM_WIDTH;
        const wrap = room.wrapAround !== false;

        applyInitialState(room);
        gameState.currentRoom = room.id;

        // Sincroniza a luz com o interruptor da sala (se houver)
        const lightSwitch = room.entities.find((e) => e.actions?.includes("Alternar_Luz"));
        if (lightSwitch) {
            gameState.setRoomLight(room.id, gameState.objectStates[stateKey(room.id, lightSwitch.id)] === "on");
        }

        k.setCursor("default");
        k.setCamScale(1);
        fadeIn(k, 0.4);

        // Estado da UI desta cena
        const ui = {
            activeMenu: null,
            inDialog: false,
            inSettings: false,
            leaving: false,
            mobilePanX: 0,
        };
        const isBlocked = () => !!(ui.activeMenu || ui.inDialog || ui.inSettings || ui.leaving);

        applyNavigationConfig(navigationConfig.getActive(gameState.settings.controlMode), ui);
        setupLighting(k, room.id);
        setupHUD(k, ui);
        startAmbience();

        // Vinheta (bordas escuras) entre a escuridão da sala (z 900) e o HUD (z 1000)
        // De dia (infância) a vinheta é mais leve.
        k.add([k.sprite("vinheta"), k.pos(0, 0), k.fixed(), k.z(950), k.opacity(gameState.chapter === "infancia" ? 0.45 : 1)]);

        // Poeira no ar: alguns pontos claros que flutuam devagar (a casa parece "respirar")
        for (let i = 0; i < 14; i++) {
            const mote = k.add([
                k.rect(2, 2),
                k.pos(k.rand(0, VIEW_WIDTH), k.rand(20, VIEW_HEIGHT - 10)),
                k.color(col(k, "text")),
                k.opacity(0),
                k.fixed(),
                k.z(940),
                "tela",
            ]);
            const speed = k.rand(1.5, 4);
            const phase = k.rand(0, Math.PI * 2);
            const maxOp = k.rand(0.15, 0.4);
            mote.onUpdate(() => {
                mote.pos.y -= speed * k.dt();
                mote.pos.x += Math.sin(k.time() * 0.7 + phase) * 2 * k.dt();
                mote.opacity = maxOp * (0.5 + 0.5 * Math.sin(k.time() * 1.3 + phase));
                if (mote.pos.y < 40) { mote.pos.y = VIEW_HEIGHT - 4; mote.pos.x = k.rand(0, VIEW_WIDTH); }
            });
        }

        if (gameState.pendingDialog) {
            const pd = gameState.pendingDialog;
            gameState.pendingDialog = null;
            ui.inDialog = true;
            k.wait(0.45, () => showDialog(k, pd.title, pd.text, () => { ui.inDialog = false; }));
        }

        k.onKeyPress("i", () => {
            if (!isBlocked()) showInventoryPanel(k);
        });

        // ── Wrap-around: objetos reaparecem do outro lado ao girar a câmera ──
        // `meio` = distância de pos.x até o centro do objeto (paredes e entidades
        // usam o canto esquerdo como pos). Comparar o centro evita que, numa sala
        // de só 2 paredes, a parede da esquerda pule para o outro lado cedo demais
        // e deixe metade da tela preta.
        function wrapAround(meio = 0) {
            if (!wrap) return { id: "noWrap" };
            return {
                id: "wrapAround",
                require: ["pos"],
                update() {
                    const camX = k.getCamPos().x;
                    const half = ROOM_WIDTH / 2;
                    const c = this.pos.x + meio;
                    if (c < camX - half) this.pos.x += ROOM_WIDTH;
                    else if (c > camX + half) this.pos.x -= ROOM_WIDTH;
                },
            };
        }

        // ── Paredes ──
        // Sprite por parede: "<sala>.parede.1".."4" → "<sala>.parede" → cor sólida.
        // `room.wallSprite` permite trocar a base (ex.: variante devastada da cozinha).
        const wallCount = Math.ceil(ROOM_WIDTH / VIEW_WIDTH);
        const wallColor = k.Color.fromHex(room.wallColor || "#2a2a2a");
        for (let i = 0; i < wallCount; i++) {
            const x = i * VIEW_WIDTH;
            const sprite = resolveSprite(room.wallSprite || `${room.id}.parede`, String(i + 1));
            if (sprite) {
                k.add([k.sprite(sprite, { width: VIEW_WIDTH, height: VIEW_HEIGHT }), k.pos(x, 0), k.z(0), wrapAround(VIEW_WIDTH / 2)]);
                continue;
            }
            k.add([k.rect(VIEW_WIDTH, VIEW_HEIGHT), k.pos(x, 0), k.color(wallColor), k.z(0), wrapAround(VIEW_WIDTH / 2)]);
            k.add([k.rect(2, VIEW_HEIGHT), k.pos(x + VIEW_WIDTH - 2, 0), k.color(10, 10, 15), k.z(1), wrapAround(1)]);
            k.add([
                k.rect(VIEW_WIDTH, FLOOR_HEIGHT),
                k.pos(x, VIEW_HEIGHT - FLOOR_HEIGHT),
                k.color(k.Color.fromHex(room.floorColor || "#1c1917")),
                k.z(1),
                wrapAround(VIEW_WIDTH / 2),
            ]);
        }

        // Fundo vivo da sala (céu com nuvens atrás das janelas, folhas, etc.)
        room.ambient?.(k, { wrapAround, ROOM_WIDTH });

        // ── Entidades ──
        // Cada entidade é um nó raiz (posição + hitbox) com um filho "visual"
        // que é trocado quando o estado muda (sprite por estado ou placeholder).
        const nodes = new Map(); // entity.id → { entity, root, visualKey }

        function isHidden(entity) {
            const st = gameState.objectStates[stateKey(room.id, entity.id)];
            if (entity.hiddenWhen?.includes(st)) return true;
            if (entity.visibleWhen && !entity.visibleWhen(gameState)) return true;
            return false;
        }

        function buildVisual(node) {
            const { entity, root } = node;
            const st = gameState.objectStates[stateKey(room.id, entity.id)];
            const spriteBase = entity.sprite === undefined ? `${room.id}.${entity.id}` : entity.sprite;
            const sprite = resolveSprite(spriteBase, st);
            const visualKey = `${sprite}|${st}`;
            if (visualKey === node.visualKey) return;
            node.visualKey = visualKey;

            root.get("visual").forEach((c) => c.destroy());
            // Área clicável sem desenho próprio (a porta/janela já está pintada na parede)
            if (entity.hotspot && !sprite) return;
            if (sprite) {
                // Âncora no pé do objeto: balançar, respirar e o "aperto" ao tocar
                // giram/esticam a partir do chão, como coisa de verdade.
                const visual = root.add([
                    k.sprite(sprite, { width: entity.w, height: entity.h }),
                    k.pos(entity.w / 2, entity.h), k.anchor("bot"), k.rotate(0), k.scale(1), k.opacity(1),
                    "visual",
                ]);
                // As animações de cada objeto mexem em baseScale/baseAngle;
                // o "aperto" do toque (mola amortecida) entra por cima.
                visual.baseScale = k.vec2(1, 1);
                visual.baseAngle = 0;
                visual.tocadoEm = -99;
                visual.onUpdate(() => {
                    const t = k.time() - visual.tocadoEm;
                    const m = t < 0.8 ? 0.07 * Math.exp(-6 * t) * Math.cos(18 * t) : 0;
                    visual.scale = k.vec2(visual.baseScale.x * (1 + m), visual.baseScale.y * (1 - m));
                    visual.angle = visual.baseAngle;
                });
                entity.anim?.(k, visual, { root, state: st, entity });
                return;
            }
            // Placeholder: retângulo com a cor da entidade (clareia quando aberto/ligado)
            let color = k.Color.fromHex(entity.colors?.[st] || entity.color || "#888888");
            if (!entity.colors?.[st] && isOpenState(st)) color = color.lerp(k.WHITE, 0.5);
            root.add([k.rect(entity.w, entity.h), k.color(color), k.outline(1, color.darken(60)), "visual"]);
        }

        function spawnEntity(entity) {
            if (gameState.pickedUpItems.includes(stateKey(room.id, entity.id))) return;
            const root = k.add([
                k.pos(entity.x - entity.w / 2, entity.y - entity.h / 2),
                k.z(entity.z ?? 50),
                wrapAround(entity.w / 2),
            ]);
            const node = { entity, root, visualKey: null };
            nodes.set(entity.id, node);
            buildVisual(node);
            root.hidden = isHidden(entity);

            if (entity.actions?.length) {
                node.tooltip = makeTooltip(entity.label || "");
                root.onDestroy(() => node.tooltip.destroy());
            }
        }

        /** Etiqueta com o nome do objeto: pílula escura com texto cor de vela. */
        function makeTooltip(label) {
            const w = Math.ceil(k.formatText({ text: label, font: FONT_BODY, size: 10 }).width) + 8;
            const tip = k.add([
                k.rect(w, 11),
                k.pos(0, 0),
                k.anchor("bot"),
                k.color(col(k, "ink")),
                k.fixed(),
                k.z(5000),
            ]);
            tip.add([k.rect(w - 2, 9), k.anchor("bot"), k.pos(0, -1), k.color(col(k, "panel2"))]);
            tip.add([k.text(label, { font: FONT_BODY, size: 10 }), k.anchor("bot"), k.pos(0, -1), k.color(col(k, "candle"))]);
            tip.hidden = true;
            return tip;
        }

        // Contorno pulsante em volta do objeto sob o mouse: mostra "isso é clicável".
        const highlight = k.add([
            k.rect(1, 1, { fill: false }),
            k.pos(0, 0),
            k.outline(1, col(k, "candle")),
            k.opacity(0),
            k.z(899),
        ]);
        highlight.hidden = true;

        function refresh() {
            for (const node of nodes.values()) {
                if (!node.root.exists()) continue;
                buildVisual(node);
                node.root.hidden = isHidden(node.entity);
            }
        }

        function removeEntity(id) {
            const node = nodes.get(id);
            if (node?.root.exists()) node.root.destroy();
            nodes.delete(id);
        }

        room.entities.forEach(spawnEntity);
        if (import.meta.env.DEV) reportMissingSprites();

        const scene = { k, room, ui, refresh, removeEntity };

        // Atalho de depuração (só em `npm run dev`): no console do navegador,
        // __room.act("porta", "Usar") executa uma ação sem precisar clicar.
        if (import.meta.env.DEV) {
            window.__room = {
                scene,
                state: gameState,
                nodes,
                ui,
                act(id, action) {
                    const node = nodes.get(id);
                    if (!node) return console.warn(`Entidade "${id}" não está na sala ${room.id}`);
                    return runInteraction(scene, node.entity, action);
                },
                cam(x) { camX = x; },
                fecharMenu() { ui.activeMenu?.destroy(); ui.activeMenu = null; },
            };
        }

        // Evento de chegada da sala (ex.: o Oliver propondo o esconde-esconde).
        // Roda como uma interação, com o mesmo ctx dos objetos.
        if (room.onEnter) {
            ui.inDialog = true;
            k.wait(0.5, () => {
                ui.inDialog = false;
                runInteraction(scene, { id: "__chegada", label: room.name, on: { Chegar: room.onEnter } }, "Chegar");
            });
        }

        // ── Hover / clique ──
        // Percorre do maior z para o menor, para o objeto da frente ganhar.
        function getEntityUnderMouse(mouse) {
            let best = null;
            for (const node of nodes.values()) {
                const { entity, root } = node;
                if (!entity.actions?.length || !root.exists() || root.hidden) continue;
                const sp = k.toScreen(root.pos);
                const inside = mouse.x >= sp.x && mouse.x <= sp.x + entity.w
                    && mouse.y >= sp.y && mouse.y <= sp.y + entity.h;
                if (inside && (!best || (entity.z ?? 50) > (best.entity.z ?? 50))) best = node;
            }
            return best;
        }

        let hovered = null;
        k.onUpdate(() => {
            const mouse = k.mousePos();
            // Com o menu de ações aberto, o objeto escolhido continua destacado.
            const emCloseup = k.get("closeup").length > 0;
            const current = emCloseup ? null : ui.activeMenu ? (ui.menuTarget ?? null) : isBlocked() ? null : getEntityUnderMouse(mouse);
            if (current !== hovered) {
                if (hovered?.tooltip?.exists()) hovered.tooltip.hidden = true;
                if (current) {
                    current.tooltip.hidden = false;
                    if (!ui.activeMenu) sfx.hover();
                }
                if (!ui.activeMenu) k.setCursor(current ? "pointer" : "default");
                hovered = current;
            }
            highlight.hidden = !hovered;
            if (hovered) {
                const { entity, root } = hovered;
                highlight.pos = k.vec2(Math.round(root.pos.x) - 2, Math.round(root.pos.y) - 2);
                highlight.width = entity.w + 4;
                highlight.height = entity.h + 4;
                highlight.opacity = 0.55 + 0.35 * Math.sin(k.time() * 5);
                // Etiqueta fica em cima do objeto (ou embaixo, se não couber), sem sair da tela
                // A etiqueta vive na camada de interface (320x180): converte da tela.
                const sp = k.toScreen(root.pos).scale(1 / UI_SCALE);
                const ew = entity.w / UI_SCALE, eh = entity.h / UI_SCALE;
                const tw = hovered.tooltip.width;
                let ty = Math.round(sp.y) - 3;
                if (ty < 30) ty = Math.round(sp.y + eh) + 14;
                const tx = k.clamp(Math.round(sp.x + ew / 2), tw / 2 + 2, UI_W - tw / 2 - 2);
                hovered.tooltip.pos = k.vec2(Math.round(tx), Math.min(ty, UI_H - 2));
            }
        });

        k.onKeyPress("escape", () => {
            if (ui.activeMenu) {
                ui.activeMenu.destroy();
                ui.activeMenu = null;
                sfx.close();
            }
        });

        function openMenuAt(hit) {
            hit.root.get("visual").forEach((v) => { v.tocadoEm = k.time(); });
            // O menu vive na camada de interface (320x180): converte da tela.
            const sp = k.toScreen(hit.root.pos).scale(1 / UI_SCALE);
            const ew = hit.entity.w / UI_SCALE, eh = hit.entity.h / UI_SCALE;
            const EDGE = 40;
            const mX = k.clamp(sp.x + ew / 2, EDGE, UI_W - EDGE);
            const mY = k.clamp(sp.y + eh / 2, EDGE, UI_H - EDGE);

            const anchor = { x: sp.x, y: sp.y, w: ew, h: eh };
            ui.menuTarget = hit;
            ui.activeMenu = createRadialMenu(k, k.vec2(mX, mY), getAvailableActions(room, hit.entity), (action) => {
                ui.activeMenu = null;
                runInteraction(scene, hit.entity, action);
            }, null, anchor);
        }

        // No modo Tela/Touch o menu abre ao SOLTAR o dedo, para dar tempo de
        // saber se foi um toque ou um arrasto (arrastar gira a sala).
        const touchMode = () => gameState.settings.controlMode !== "mouse";
        const overHud = () => k.mousePos().y < 20 * UI_SCALE || k.get("navbtn", { recursive: true }).some((b) => !b.hidden && b.isHovering());
        const DRAG_START = 12;  // pixels da tela antes de um toque virar arrasto
        let press = null;       // { x, camX, dragging }

        k.onClick(() => {
            if (ui.activeMenu) {
                if (!ui.activeMenu.isHovering()) {
                    ui.activeMenu.destroy();
                    ui.activeMenu = null;
                    sfx.close();
                }
                return;
            }
            if (isBlocked()) return;
            if (touchMode()) {
                press = overHud() ? null : { x: k.mousePos().x, camX, dragging: false };
                return;
            }
            const hit = getEntityUnderMouse(k.mousePos());
            if (hit) openMenuAt(hit);
        });

        k.onMouseMove(() => {
            if (!press || !k.isMouseDown() || isBlocked()) return;
            const dx = k.mousePos().x - press.x;
            if (!press.dragging && Math.abs(dx) > DRAG_START) press.dragging = true;
            if (press.dragging) camX = press.camX - dx;
        });

        k.onMouseRelease(() => {
            const p = press;
            press = null;
            if (!p || p.dragging || isBlocked() || overHud()) return;
            const hit = getEntityUnderMouse(k.mousePos());
            if (hit) openMenuAt(hit);
        });

        // ── Câmera ──
        let camX = gameState.savedCamX ?? VIEW_WIDTH / 2;
        gameState.savedCamX = null;
        const camY = VIEW_HEIGHT / 2;
        let shownX = camX; // posição real da câmera, que persegue camX com suavidade
        k.setCamPos(camX, camY);

        if (ui.navigationConfig.enableKeyboardScroll) {
            k.onKeyDown("left", () => { if (!isBlocked()) camX -= ui.navigationConfig.keyboardScrollSpeed; });
            k.onKeyDown("right", () => { if (!isBlocked()) camX += ui.navigationConfig.keyboardScrollSpeed; });
        }

        k.onUpdate(() => {
            if (!isBlocked()) {
                const cfg = ui.navigationConfig;
                if (cfg.scrollZoneWidth > 0) {
                    const mouse = k.mousePos();
                    let speed = 0;
                    if (mouse.x < cfg.scrollZoneWidth) {
                        speed = -navigationConfig.calculateScrollSpeed(mouse.x, cfg.scrollZoneWidth, cfg.maxSpeed, cfg.speedFalloff);
                    } else if (mouse.x > k.width() - cfg.scrollZoneWidth) {
                        speed = navigationConfig.calculateScrollSpeed(k.width() - mouse.x, cfg.scrollZoneWidth, cfg.maxSpeed, cfg.speedFalloff);
                    }
                    camX += speed * k.dt();
                }
                if (cfg.showButtons && ui.mobilePanX !== 0) {
                    camX += ui.mobilePanX * cfg.maxSpeed * k.dt();
                }
            }
            if (!wrap) camX = k.clamp(camX, VIEW_WIDTH / 2, ROOM_WIDTH - VIEW_WIDTH / 2);
            // Cutscenes podem mover a câmera diretamente; só reescreve quando o jogador controla.
            if (!ui.leaving) {
                // Suaviza o movimento (sem "tranco" ao começar e parar de girar).
                // Arredonda para pixel inteiro: assim a pixel art não treme.
                shownX += (camX - shownX) * Math.min(1, k.dt() * 10);
                if (Math.abs(camX - shownX) < 0.3) shownX = camX;
                k.setCamPos(Math.round(shownX), camY);
            }
        });
    });
}
