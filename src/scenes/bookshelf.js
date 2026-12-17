import { UI_W, UI_H, UI_SCALE } from "../config/game.js";
// scenes/bookshelf.js
// Minigame da estante: close-up da estante do quarto 1.
// Passe o mouse para ler a lombada, clique para puxar um livro. O livro sem
// título, sem pó, esconde a chave velha. Arte e posições vêm de
// tools/arte/minigame_estante.py (src/data/estante_livros.json).

import { gameState } from "../core/state.js";
import { resolveSprite } from "../assets/loader.js";
import { addPanel, col, FONT_BODY } from "../ui/theme.js";
import { sfx } from "../systems/sfx.js";
import { advanceTime } from "../systems/timeAndLight.js";
import { fadeIn } from "../ui/transitions.js";
import LIVROS from "../data/estante_livros.json";

// Lombada (hover) e o que se vê ao puxar o livro.
const TEXTOS = {
    atlas: ["Atlas do mundo", "Um atlas antigo, com as páginas grudadas."],
    biblia: ["Bíblia", "Uma bíblia. O nome do dono foi riscado."],
    receitas: ["Receitas da vovó", "Receitas. Metade das folhas foi arrancada."],
    enciclopedia_a: ["Enciclopédia, vol. 1", "Volume 1. O resto da coleção sumiu."],
    enciclopedia_b: ["Enciclopédia, vol. 2", "Volume 2. \"Sedativo\" está grifado."],
    diario_bordo: ["Sem nome", "Um caderno fino, todo em branco."],
    poesia: ["Poemas", "Poemas, com uma página dobrada."],
    romance: ["Romance de banca", "Um romance barato, gasto de tanto uso."],
    medicina: ["Manual de enfermagem", "Enfermagem. Carimbo da clínica D.M."],
    sem_titulo: ["Sem título", "Sem título. A lombada está limpa, sem pó."],
    album: ["Álbum de fotos", "Um álbum de fotos vazio. Tiraram todas."],
    contos: ["Contos infantis", "Contos com olhos desenhados à mão."],
    listas: ["Folhas soltas", "Listas de nomes e horários de remédio."],
    psiquiatria: ["Tratado de psiquiatria", "Psiquiatria, sublinhado a lápis até a pág. 40."],
    biblia_infantil: ["Histórias para crianças", "Histórias bíblicas. A capa está descolando."],
};

const PULL = 0.3;    // quanto do livro sai da prateleira ao puxar (fração da altura)
const TILT = -7;     // inclinação do livro puxado, em graus

export function bookshelfScene(k) {
    k.scene("bookshelf", () => {
        k.setCursor("default");
                // Telas cheias desenhadas em 320x180 e ampliadas 2x pela câmera.
        const W = UI_W;
        const H = UI_H;
        k.setCamScale(UI_SCALE);
        k.setCamPos(W / 2, H / 2);

        // ── Fundo ──────────────────────────────────────────────────────────
        const bg = resolveSprite("estante_mg.fundo");
        if (bg) k.add([k.sprite(bg, { width: W, height: H }), k.pos(0, 0), k.z(0)]);
        else k.add([k.rect(W, H), k.pos(0, 0), k.color(col(k, "ink")), k.z(0)]);

        // ── Legenda embaixo ────────────────────────────────────────────────
        let caption = null;
        let captionText = "";
        function setCaption(txt) {
            if (txt === captionText) return;
            captionText = txt;
            if (caption) k.destroy(caption);
            caption = null;
            if (!txt) return;
            const tw = W - 16;
            const th = Math.ceil(k.formatText({ text: txt, font: FONT_BODY, size: 10, width: tw }).height);
            const ph = th + 8;
            caption = addPanel(k, { w: W - 4, h: ph, pos: k.vec2(2, H - ph - 2), z: 50, fixed: false });
            caption.add([
                k.text(txt, { font: FONT_BODY, size: 10, width: tw }),
                k.pos(6, 4),
                k.color(col(k, "text")),
            ]);
        }

        // ── Chave atrás do livro secreto ───────────────────────────────────
        const secretData = LIVROS.find((b) => b.secret);
        let key = null;
        if (secretData && !gameState.hasItem("chave_velha")) {
            const ks = resolveSprite("estante_mg.chave");
            key = k.add([
                ks ? k.sprite(ks) : k.rect(12, 7),
                k.pos(secretData.x + secretData.w / 2, secretData.bottom - 1),
                k.anchor("bot"),
                k.area(),
                k.z(5),
                "estante_chave",
            ]);
            if (!ks) key.color = col(k, "brass");
        }

        // ── Livros ─────────────────────────────────────────────────────────
        let pulled = null;   // o livro puxado no momento (só um por vez)
        LIVROS.forEach((b) => {
            const spr = resolveSprite(`estante_mg.${b.id}`);
            const node = k.add([
                spr ? k.sprite(spr) : k.rect(b.w, b.h),
                k.pos(b.x + b.w / 2, b.bottom),
                k.anchor("bot"),
                k.rotate(0),
                k.scale(1),
                k.area(),
                k.z(10),
                "estante_livro",
                { bookId: b.id, data: b, out: false },
            ]);
            if (!spr) node.color = col(k, "panel2");

            node.onHover(() => {
                k.setCursor("pointer");
                sfx.hover();
                if (!node.out) node.pos.y = b.bottom - 1;
                if (!pulled) setCaption(TEXTOS[b.id]?.[0] ?? "");
            });
            node.onHoverEnd(() => {
                k.setCursor("default");
                if (!node.out) node.pos.y = b.bottom;
            });
            node.onClick(() => toggle(node));
        });

        function slide(node, out) {
            const b = node.data;
            const y1 = out ? b.bottom - Math.round(b.h * PULL) : b.bottom;
            k.tween(node.pos.y, y1, 0.18, (v) => (node.pos.y = Math.round(v)), k.easings.easeOutQuad);
            k.tween(node.angle, out ? TILT : 0, 0.18, (v) => (node.angle = v), k.easings.easeOutQuad);
            k.tween(node.scale.x, out ? 1.05 : 1, 0.18, (v) => (node.scale = k.vec2(v)), k.easings.easeOutQuad);
            node.z = out ? 20 : 10;
            node.out = out;
        }

        function toggle(node) {
            if (pulled && pulled !== node) slide(pulled, false);
            if (node.out) {
                slide(node, false);
                pulled = null;
                sfx.close();
                setCaption(TEXTOS[node.bookId]?.[0] ?? "");
                return;
            }
            slide(node, true);
            pulled = node;
            sfx.open();
            advanceTime(1);
            let txt = TEXTOS[node.bookId]?.[1] ?? "";
            if (node.data.secret) {
                txt = key
                    ? "Atrás dele, no fundo, há uma chave."
                    : "Atrás dele não há mais nada.";
            }
            setCaption(txt);
        }

        if (key) {
            key.onHover(() => {
                if (!pulled?.data.secret) return;
                k.setCursor("pointer");
                setCaption("Uma chave velha e enferrujada.");
            });
            key.onHoverEnd(() => k.setCursor("default"));
            key.onClick(() => {
                // Só dá para pegar com o livro secreto puxado para fora.
                if (!pulled?.data.secret || !key) return;
                sfx.pickup();
                gameState.addItem("chave_velha");
                k.destroy(key);
                key = null;
                gameState.pendingDialog = {
                    title: "Chave velha",
                    text: "Atrás de um dos livros havia uma chave velha e enferrujada. Você guarda a chave.",
                };
                closeScene();
            });
        }

        // ── Voltar ─────────────────────────────────────────────────────────
        const backW = 44;
        const back = addPanel(k, { w: backW, h: 15, pos: k.vec2(W - backW - 3, 3), z: 60, fixed: false, tags: ["estante_voltar"] });
        back.add([k.text("Voltar", { font: FONT_BODY, size: 10 }), k.pos(backW / 2, 8), k.anchor("center"), k.color(col(k, "text"))]);
        back.onHover(() => { k.setCursor("pointer"); sfx.hover(); });
        back.onHoverEnd(() => k.setCursor("default"));
        back.onClick(() => closeScene());
        k.onKeyPress("escape", () => closeScene());

        setCaption("Um dos livros parece mais limpo.");
        fadeIn(k, 0.3);

        let closing = false;
        function closeScene() {
            if (closing) return;
            closing = true;
            k.setCursor("default");
            const veil = k.add([k.rect(W, H), k.pos(0, 0), k.color(0, 0, 0), k.opacity(0), k.z(9999)]);
            k.tween(0, 1, 0.22, (v) => (veil.opacity = v), k.easings.easeInQuad).then(() => {
                k.go(gameState.currentRoom || "quarto_um");
            });
        }
    });
}
