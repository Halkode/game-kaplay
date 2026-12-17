import { UI_W, UI_H } from "./../config/game.js";
// Sistema de diálogos do jogo.
//
// Exports:
//   showDialog(k, title, content, onEnd)
//     Diálogo simples com typewriter. Clique (ou Espaço/Enter) avança/finaliza.
//
//   showDialogChain(k, pages, onEnd)
//     Sequência de diálogos automáticos. pages = [{title, content}, ...]
//
//   showChoiceDialog(k, title, content, choices, onChoice)
//     Diálogo com opções em lista. choices = [{label, value}, ...]
//     Clique na opção ou tecla 1, 2, 3...
//
// Visual: painel com borda de latão, título numa aba em cima da caixa,
// texto em fonte pixel, letras aparecendo com som e pausas na pontuação.
// Texto longo demais para a caixa é quebrado em páginas automaticamente.

import { addPanel, col, FONT_BODY, FONT_TITLE } from "./theme.js";
import { sfx } from "../systems/sfx.js";

const MARGIN = 6;            // distância da caixa até a borda da tela
const BOX_H = 50;
const PAD = 7;               // respiro interno
const LINE_GAP = 1;
const TEXT_MAX_H = BOX_H - PAD * 2 + 2;

// Ritmo do typewriter (segundos por letra) e pausas de respiração.
const CHAR_DELAY = 0.022;
const PAUSES = { ".": 0.22, "!": 0.22, "?": 0.22, ",": 0.09, ";": 0.12, ":": 0.12, "…": 0.3 };

// ── Utilitários internos ────────────────────────────────────────────────────

function textWidth(k) {
    return UI_W - MARGIN * 2 - PAD * 2;
}

function measure(k, txt) {
    return k.formatText({ text: txt, font: FONT_BODY, size: 10, width: textWidth(k), lineSpacing: LINE_GAP }).height;
}

/** Quebra um texto em páginas que cabem na caixa (por palavra, sem cortar no meio). */
function paginate(k, content) {
    // Linha em branco ("\n\n") sempre começa uma página nova.
    const paragraphs = content.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    return paragraphs.flatMap((p) => paginateParagraph(k, p));
}

function paginateParagraph(k, content) {
    if (measure(k, content) <= TEXT_MAX_H) return [content];
    // Quebra por palavra, mantendo as quebras de linha simples.
    const words = content.split(/ +/);
    const pages = [];
    let cur = "";
    for (const w of words) {
        const next = cur ? `${cur} ${w}` : w;
        if (cur && measure(k, next) > TEXT_MAX_H) {
            pages.push(cur);
            cur = w;
        } else {
            cur = next;
        }
    }
    if (cur) pages.push(cur);
    return pages;
}

/** Aba com o título, presa em cima da caixa (como uma etiqueta). */
function addTitleTab(k, box, title) {
    if (!title) return;
    const w = Math.ceil(k.formatText({ text: title, font: FONT_TITLE, size: 10 }).width) + 10;
    const tab = box.add([k.rect(w, 11), k.pos(PAD - 2, -9), k.color(col(k, "ink"))]);
    tab.add([k.rect(w - 2, 10), k.pos(1, 1), k.color(col(k, "brass"))]);
    tab.add([k.rect(w - 4, 9), k.pos(2, 2), k.color(col(k, "panel2"))]);
    tab.add([k.text(title, { font: FONT_TITLE, size: 10 }), k.pos(5, 2), k.color(col(k, "candle"))]);
}

/** Triângulo que balança no canto: "pode continuar". */
function addContinueHint(k, box) {
    const hint = box.add([
        k.polygon([k.vec2(0, 0), k.vec2(6, 0), k.vec2(3, 3)]),
        k.pos(box.width - PAD - 6, BOX_H - 8),
        k.color(col(k, "candle")),
        k.opacity(0),
    ]);
    const baseY = hint.pos.y;
    hint.onUpdate(() => {
        hint.pos.y = baseY + Math.round(Math.sin(k.time() * 6));
    });
    return hint;
}

function typewrite(k, box, content, onFinish) {
    const contentText = box.add([
        k.text("", { font: FONT_BODY, size: 10, width: textWidth(k), lineSpacing: LINE_GAP }),
        k.pos(PAD, PAD - 1),
        k.color(col(k, "text")),
    ]);

    let count = 0;
    let wait = 0.08; // pequeno respiro antes da primeira letra
    let finished = false;

    function finish() {
        if (finished) return;
        finished = true;
        count = content.length;
        contentText.text = content;
        if (onFinish) onFinish();
    }

    contentText.onUpdate(() => {
        if (finished) return;
        wait -= k.dt();
        while (wait <= 0 && !finished) {
            const ch = content[count];
            count += 1;
            contentText.text = content.substring(0, count);
            if (ch && ch !== " " && count % 2 === 0) sfx.blip();
            wait += CHAR_DELAY + (PAUSES[ch] ?? 0);
            if (count >= content.length) finish();
        }
    });

    return {
        skip: finish,
        get done() { return finished; },
    };
}

/** Escuta clique, Espaço e Enter enquanto o diálogo existir. */
function onAdvance(k, box, fn) {
    const handlers = [
        k.onClick(fn),
        k.onKeyPress("space", fn),
        k.onKeyPress("enter", fn),
    ];
    box.onDestroy(() => handlers.forEach((h) => h.cancel()));
}

/** Entrada suave: a caixa sobe 4px enquanto aparece. */
function popIn(k, box) {
    const y = box.pos.y;
    box.pos.y = y + 4;
    k.tween(y + 4, y, 0.12, (v) => { if (box.exists()) box.pos.y = Math.round(v); }, k.easings.easeOutQuad);
}

// ── API PÚBLICA ─────────────────────────────────────────────────────────────

/**
 * Diálogo simples com typewriter. Clique avança/finaliza.
 * Se o texto não couber, vira várias páginas com o mesmo título.
 * @param {function} [onShow] — callback executado imediatamente ao exibir o diálogo
 */
export function showDialog(k, title, content, onEnd, onShow) {
    if (onShow) onShow();
    const pages = paginate(k, String(content ?? ""));

    function showPage(i) {
        const box = addPanel(k, {
            w: UI_W - MARGIN * 2,
            h: BOX_H,
            pos: k.vec2(MARGIN, UI_H - BOX_H - MARGIN),
            tags: ["dialog"],
        });
        popIn(k, box);
        addTitleTab(k, box, title);
        const hint = addContinueHint(k, box);
        const tw = typewrite(k, box, pages[i], () => { hint.opacity = 1; });

        let ready = false;
        k.wait(0.05, () => { ready = true; }); // o clique que abriu não fecha na hora
        onAdvance(k, box, () => {
            if (!ready || !box.exists()) return;
            if (!tw.done) { tw.skip(); return; }
            sfx.click();
            box.destroy();
            if (i + 1 < pages.length) showPage(i + 1);
            else if (onEnd) onEnd();
        });
    }
    showPage(0);
}

/**
 * Sequência de múltiplos diálogos encadeados.
 * pages = [ { title, content, onShow? }, ... ]
 * onShow é chamado imediatamente quando cada diálogo é exibido.
 */
export function showDialogChain(k, pages, onEnd) {
    function showPage(index) {
        if (index >= pages.length) {
            if (onEnd) onEnd();
            return;
        }
        const { title, content, onShow } = pages[index];
        showDialog(k, title, content, () => showPage(index + 1), onShow);
    }
    showPage(0);
}

/**
 * Diálogo com escolha entre opções.
 * choices = [ { label: "Texto", value: "identificador" }, ... ]
 * onChoice(value) é chamado quando o jogador escolhe.
 */
export function showChoiceDialog(k, title, content, choices, onChoice) {
    const ROW_H = 11;
    const textH = Math.ceil(measure(k, content));
    const h = PAD + textH + 4 + choices.length * ROW_H + PAD - 2;
    const w = UI_W - MARGIN * 2;

    const box = addPanel(k, {
        w,
        h,
        pos: k.vec2(MARGIN, UI_H - h - MARGIN),
        tags: ["dialog", "choiceDialog"],
    });
    popIn(k, box);
    addTitleTab(k, box, title);

    box.add([
        k.text(content, { font: FONT_BODY, size: 10, width: textWidth(k), lineSpacing: LINE_GAP }),
        k.pos(PAD, PAD - 1),
        k.color(col(k, "text")),
    ]);

    // Divisória entre a fala e as opções
    const rowsY = PAD + textH + 2;
    box.add([k.rect(w - PAD * 2, 1), k.pos(PAD, rowsY), k.color(col(k, "line"))]);

    let chosen = false;
    function choose(choice) {
        if (chosen) return;
        chosen = true;
        sfx.click();
        k.setCursor("default");
        box.destroy();
        if (onChoice) onChoice(choice.value);
    }

    let ready = false;
    k.wait(0.1, () => { ready = true; });

    choices.forEach((choice, i) => {
        const row = box.add([
            k.rect(w - PAD * 2 + 4, ROW_H - 1),
            k.pos(PAD - 2, rowsY + 3 + i * ROW_H),
            k.color(col(k, "panel")),
            k.area(),
            "choiceRow",
        ]);
        const num = row.add([
            k.text(`${i + 1}`, { font: FONT_TITLE, size: 10 }),
            k.pos(3, 0),
            k.color(col(k, "candleDim")),
        ]);
        const label = row.add([
            k.text(choice.label, { font: FONT_BODY, size: 10 }),
            k.pos(12, 1),
            k.color(col(k, "textDim")),
        ]);

        row.onHover(() => {
            row.color = col(k, "panel2");
            label.color = col(k, "text");
            num.color = col(k, "candle");
            k.setCursor("pointer");
            sfx.hover();
        });
        row.onHoverEnd(() => {
            row.color = col(k, "panel");
            label.color = col(k, "textDim");
            num.color = col(k, "candleDim");
            k.setCursor("default");
        });
        row.onClick(() => { if (ready) choose(choice); });
    });

    // Teclas 1..n escolhem direto
    const keyHandlers = choices.slice(0, 9).map((choice, i) =>
        k.onKeyPress(String(i + 1), () => { if (ready) choose(choice); }));
    box.onDestroy(() => keyHandlers.forEach((h) => h.cancel()));
}

// ── Versões com Promise (usadas pelo sistema de interações) ─────────────────
// Permitem escrever a lógica em sequência: `await say(...)`, `const c = await ask(...)`.

/** Aceita páginas como { title, content } ou como tupla [title, content]. */
function _normalizePages(pages) {
    return pages.map((p) => (Array.isArray(p) ? { title: p[0], content: p[1] } : p));
}

export function say(k, title, content) {
    return new Promise((resolve) => showDialog(k, title, content, resolve));
}

export function sayChain(k, pages) {
    return new Promise((resolve) => showDialogChain(k, _normalizePages(pages), resolve));
}

export function ask(k, title, content, choices) {
    return new Promise((resolve) => showChoiceDialog(k, title, content, choices, resolve));
}
