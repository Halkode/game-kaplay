// Identidade visual do jogo: paleta, fontes pixel e ícones desenhados em código.
//
// Tudo que é "cor de interface" sai daqui, para o jogo inteiro falar a mesma língua.
// A paleta é curta de propósito (estilo pixel art): tons frios para a casa,
// um amarelo de vela para o que é interativo e um vermelho para perigo.

import jerseyUrl from "../assets/fontes/Jersey10-Regular.ttf?url";
import { UI_SCALE, UI_W, UI_H } from "../config/game.js";

export const PALETTE = {
    ink: "#0b0a10",      // preto azulado (contornos, fundo de painel)
    panel: "#15121c",    // fundo de caixas
    panel2: "#221c2b",   // fundo de botão / faixa
    line: "#3a3142",     // divisórias
    brass: "#8a6f4e",    // borda de painel (latão gasto)
    candle: "#e8c66a",   // destaque: o que dá para clicar
    candleDim: "#a8894a",
    text: "#ece4d2",     // texto principal
    textDim: "#9a9083",  // texto secundário
    cold: "#7fa6b8",     // luz fria (janela, lua)
    danger: "#c8463c",   // ferimentos, perigo
    ok: "#7fae6a",
};

export const col = (k, name) => k.Color.fromHex(PALETTE[name] ?? name);

// ── Fontes ──────────────────────────────────────────────────────────────────
// Jersey 10 (SIL Open Font License): fonte pixel cheia e legível mesmo no celular.
// Texto corrido e títulos usam a mesma fonte; o que muda é cor e tamanho.
// Fonte pixel só fica nítida em múltiplos inteiros do tamanho de origem,
// por isso todo texto do jogo é mapeado para 10 ou 20.
export const FONT_BODY = "texto";
export const FONT_TITLE = "titulo";

export function loadFonts(k) {
    k.loadFont(FONT_BODY, jerseyUrl, { size: 10, filter: "nearest" });
    k.loadFont(FONT_TITLE, jerseyUrl, { size: 10, filter: "nearest" });
}

/**
 * Faz todo `k.text()` usar as fontes pixel sem precisar mexer em cada tela.
 * Tamanhos antigos (5–18, pensados para a fonte padrão) viram:
 *   até 12 → 10 px
 *   13+    → 20 px (títulos grandes)
 * Quem passar `font` explicitamente continua no controle.
 */
export function installPixelText(k) {
    const original = k.text;
    k.text = (txt, opt = {}) => {
        if (opt.font) return original(txt, opt);
        const size = opt.size ?? 10;
        let font = FONT_BODY, px = 10;
        if (size >= 13) { font = FONT_TITLE; px = 20; }
        else if (size >= 7) { font = FONT_TITLE; px = 10; }
        return original(txt, { lineSpacing: 1, ...opt, font, size: px });
    };
}

// ── Ícones pixel ────────────────────────────────────────────────────────────
// Cada ícone é uma grade de caracteres; cada letra aponta para uma cor da paleta.
// Assim dá para desenhar UI sem depender de emoji (que cada sistema mostra diferente).
const ICONS = {
    engrenagem: {
        colors: { "#": "textDim", "o": "ink" },
        rows: [
            "...#.#...",
            "..#####..",
            ".##...##.",
            "##..o..##",
            ".#.ooo.#.",
            "##..o..##",
            ".##...##.",
            "..#####..",
            "...#.#...",
        ],
    },
    coracao: {
        colors: { "#": "danger", "h": "#f08a7e", "d": "#7a2420" },
        rows: [
            ".##...##.",
            "#hh#.####",
            "#h#######",
            "#########",
            ".#######.",
            "..#####d.",
            "...###d..",
            "....#d...",
        ],
    },
    seta: {
        colors: { "#": "candle" },
        rows: ["#....", "##...", "###..", "##...", "#...."],
    },
    olho: {
        colors: { "#": "text", "o": "ink" },
        rows: [".#####.", "#..o..#", "#.ooo.#", "#..o..#", ".#####."],
    },
    mao: {
        colors: { "#": "text" },
        rows: ["..#.#..", ".##.##.", ".#####.", "######.", ".#####.", "..###.."],
    },
    pegar: {
        colors: { "#": "text" },
        rows: ["...#...", "...#...", ".#.#.#.", "..###..", "...#...", "#######"],
    },
    luz: {
        colors: { "#": "candle", "b": "textDim" },
        rows: [".###.", "#####", "#####", ".###.", "..b..", ".bbb."],
    },
    porta: {
        colors: { "#": "text", "o": "candle" },
        rows: ["#####", "#...#", "#...#", "#..o#", "#...#", "#####"],
    },
};

export function loadIcons(k) {
    for (const [name, icon] of Object.entries(ICONS)) {
        const h = icon.rows.length;
        const w = Math.max(...icon.rows.map((r) => r.length));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        icon.rows.forEach((row, y) => {
            [...row].forEach((ch, x) => {
                const c = icon.colors[ch];
                if (!c) return;
                ctx.fillStyle = PALETTE[c] ?? c;
                ctx.fillRect(x, y, 1, 1);
            });
        });
        k.loadSprite(`icone_${name}`, canvas);
    }
    loadVignette(k);
}

/** Vinheta: escurece as bordas da tela para dar clima e guiar o olhar ao centro. */
function loadVignette(k) {
    const W = UI_W, H = UI_H;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(W, H);
    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const dx = (x - W / 2) / (W / 2);
            const dy = (y - H / 2) / (H / 2);
            const d = Math.sqrt(dx * dx * 0.8 + dy * dy);
            // Degraus de opacidade (em vez de degradê liso) combinam com pixel art
            const a = d < 0.7 ? 0 : Math.min(0.75, Math.round((d - 0.7) * 6) / 6 * 0.75);
            const i = (y * W + x) * 4;
            img.data[i] = 5; img.data[i + 1] = 4; img.data[i + 2] = 10;
            img.data[i + 3] = Math.round(a * 255);
        }
    }
    ctx.putImageData(img, 0, 0);
    k.loadSprite("vinheta", canvas);
}

/** Mapeia o nome interno da ação para o texto e o ícone mostrados ao jogador. */
const ACTION_LOOK = {
    Examinar: { label: "Olhar", icon: "olho" },
    Usar: { label: "Usar", icon: "mao" },
    Pegar: { label: "Pegar", icon: "pegar" },
    Abrir: { label: "Abrir", icon: "porta" },
    Alternar_Luz: { label: "Luz", icon: "luz" },
    "Ligar Luz": { label: "Acender", icon: "luz" },
    "Desligar Luz": { label: "Apagar", icon: "luz" },
    Fechar: { label: "Fechar", icon: "porta" },
    Entrar: { label: "Entrar", icon: "porta" },
    Procurar: { label: "Procurar", icon: "pegar" },
};

export function actionLook(action) {
    return ACTION_LOOK[action] ?? { label: action.replace(/_/g, " "), icon: "mao" };
}

/**
 * Painel no estilo do jogo: contorno escuro, borda de latão e um brilho de 1px no topo.
 * Retorna o objeto raiz (rect) para receber filhos.
 */
export function addPanel(k, { w, h, pos, z = 10000, fixed = true, tags = [] }) {
    // Camadas de retângulos cheios (e não `outline`) para as bordas caírem
    // exatamente em pixels inteiros: contorno escuro → latão → fundo.
    const comps = [k.rect(w, h), k.pos(pos), k.color(col(k, "ink")), k.z(z), k.area(), ...tags];
    if (fixed) comps.push(k.fixed());
    const panel = k.add(comps);
    panel.add([k.rect(w - 2, h - 2), k.pos(1, 1), k.color(col(k, "brass"))]);
    panel.add([k.rect(w - 4, h - 4), k.pos(2, 2), k.color(col(k, "panel"))]);
    panel.add([k.rect(w - 4, 1), k.pos(2, 2), k.color(col(k, "panel2"))]); // brilho no topo
    return panel;
}

// ── Camada de interface ─────────────────────────────────────────────────────
// As salas são 640x360, mas a interface é pensada em 320x180 e desenhada 2x,
// para o texto e os botões terem bom tamanho no celular.
// Todo objeto de topo com `fixed()` vai para dentro de uma raiz com scale(2).
// Quem precisa ficar na resolução cheia da tela (close-ups, luz) leva a tag "tela".
export function installUiLayer(k) {
    const originalAdd = k.add.bind(k);
    let root = null;
    const uiRoot = () => {
        if (!root || !root.exists()) {
            root = originalAdd([k.pos(0, 0), k.scale(UI_SCALE), k.fixed(), k.z(1000), "uiroot"]);
        }
        return root;
    };
    k.add = (comps) => {
        if (Array.isArray(comps) && !comps.includes("tela") && comps.some((c) => c && c.id === "fixed")) {
            return uiRoot().add(comps);
        }
        return originalAdd(comps);
    };
}
