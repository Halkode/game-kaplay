import kaplay from "kaplay";
import { loadAllSprites } from "./assets/loader.js";
import { registerScenes } from "./scenes/registerScenes.js";
import { loadFonts, loadIcons, installPixelText, installUiLayer } from "./ui/theme.js";
import { VIEW_WIDTH, VIEW_HEIGHT, SCALE, START_SCENE } from "./config/game.js";
import { gameState } from "./core/state.js";
import cursorUrl from "./assets/cursores/cursor.png?url";
import pointerUrl from "./assets/cursores/pointer.png?url";
import { unlockAudio } from "./systems/sfx.js";

const k = kaplay({
    width: VIEW_WIDTH,
    height: VIEW_HEIGHT,
    letterbox: true,
    crisp: true,
    scale: SCALE,
    // No celular a tela tem mais pixels que o CSS mostra; desenhar na densidade
    // real deixa o texto nítido.
    pixelDensity: Math.min(window.devicePixelRatio || 1, 3),
    debug: import.meta.env.DEV, // F1 abre o inspetor só em desenvolvimento
});

loadAllSprites(k);
loadFonts(k);
loadIcons(k);
installPixelText(k); // todo k.text() passa a usar as fontes pixel do jogo
installUiLayer(k);   // HUD e diálogos em 320x180, desenhados 2x por cima das salas 640x360
registerScenes(k);
if (import.meta.env.DEV) {
    window.__k = k; // console: __k.go("sala")
    window.__state = gameState; // usado por `npm run art:preview`
}

// Cursores customizados (URLs resolvidas pelo Vite, funcionam em qualquer subpasta)
const CURSORS = {
    default: `url('${cursorUrl}'), auto`,
    pointer: `url('${pointerUrl}'), pointer`,
};
const originalSetCursor = k.setCursor;
k.setCursor = (c) => originalSetCursor(c === "pointer" ? CURSORS.pointer : CURSORS.default);

k.onLoad(() => {
    k.setCursor("default");
    k.go(START_SCENE);
});

// ── Celular ─────────────────────────────────────────────────────────────────
// Tela cheia e paisagem só podem ser pedidas dentro de um toque de verdade
// (o Kaplay trata os cliques no frame seguinte, fora do gesto), então isto
// escuta o próprio navegador. Pede uma vez só; se o usuário sair da tela
// cheia, o jogo continua normal.
const isTouch = window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
let askedFullscreen = false;
window.addEventListener("pointerup", async () => {
    unlockAudio();
    if (!isTouch || askedFullscreen) return;
    askedFullscreen = true;
    try {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
            await document.documentElement.requestFullscreen({ navigationUI: "hide" });
        }
        await screen.orientation?.lock?.("landscape");
    } catch {
        // Navegador ou página incorporada não permite: segue sem tela cheia.
    }
}, { passive: true });
