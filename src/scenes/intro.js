// Introdução do capítulo 1: a lembrança do protagonista, já adulto, olhando
// uma foto velha dele com o Oliver no balanço. Depois, a data, e a sala.
//
// Toque/clique: completa a frase que está sendo escrita, ou passa para a próxima.
// "pular" vai direto para o jogo.

import { VIEW_WIDTH as W, VIEW_HEIGHT as H, UI_W, UI_H, FIRST_ROOM } from "../config/game.js";
import { col, FONT_BODY, FONT_TITLE } from "../ui/theme.js";
import { sfx } from "../systems/sfx.js";
import { fadeOut } from "../ui/transitions.js";

const FALAS = [
    ["Eu não sabia que aquela poderia ser a última vez", "que eu brincava tranquilo com o meu irmão."],
    ["Muito tempo já se passou.", "Mas eu ainda me lembro..."],
];

export function introScene(k) {
    k.scene("intro_infancia", () => {
        k.setCamScale(1);
        k.setCamPos(W / 2, H / 2);
        k.setBackground(k.Color.fromHex("#05040b"));

        let acabou = false;
        const espera = (s) => new Promise((r) => k.wait(s, r));

        // ── A foto, com a borda gasta, entrando devagar ──
        const foto = k.add([k.sprite("intro.foto"), k.pos(W / 2, 128), k.anchor("center"), k.rotate(-4), k.opacity(0), k.fixed(), k.z(2), "tela"]);
        const sombraFoto = k.add([k.rect(222, 162), k.pos(W / 2 + 5, 133), k.anchor("center"), k.rotate(-4), k.color(0, 0, 0), k.opacity(0), k.fixed(), k.z(1), "tela"]);
        const t0 = k.time();
        foto.onUpdate(() => {
            const t = k.time() - t0;
            const a = -4 + 2.5 * Math.min(1, t / 12);           // vai se ajeitando na mão
            foto.angle = a; sombraFoto.angle = a;
            foto.pos.y = 128 + Math.sin(t * 0.8) * 1.5;           // a mão treme de leve
        });
        k.tween(0, 1, 2.2, (v) => { foto.opacity = v; sombraFoto.opacity = 0.45 * v; }, k.easings.easeOutQuad);

        // poeira na luz
        for (let i = 0; i < 40; i++) {
            const p = k.add([k.rect(1, 1), k.pos(k.rand(0, W), k.rand(0, H)), k.color(k.Color.fromHex("#e0c99a")), k.opacity(0), k.fixed(), k.z(3), "tela"]);
            const vel = k.rand(3, 9), ph = k.rand(0, 6.28), base = k.rand(0.15, 0.5);
            p.onUpdate(() => {
                p.pos.y -= vel * k.dt();
                p.pos.x += Math.sin(k.time() * 0.7 + ph) * 0.1;
                if (p.pos.y < -2) { p.pos.y = H + 2; p.pos.x = k.rand(0, W); }
                p.opacity = base * (0.5 + 0.5 * Math.sin(k.time() * 1.3 + ph)) * Math.min(1, (k.time() - t0) / 2);
            });
        }

        // ── Texto, escrito letra por letra ──
        const linhas = [0, 1].map((i) => k.add([
            k.text("", { font: FONT_BODY, size: 10 }), k.pos(UI_W / 2, 132 + i * 12), k.anchor("center"),
            k.color(col(k, "text")), k.opacity(1), k.fixed(),
        ]));

        let completar = null;   // função que termina a frase atual na hora
        let avancar = null;     // resolve a espera entre frases

        const pular = k.add([k.text("pular", { font: FONT_BODY, size: 10 }), k.pos(UI_W - 8, 8), k.anchor("topright"),
            k.color(col(k, "textDim")), k.opacity(0.6), k.area(), k.fixed()]);
        pular.onHover(() => { pular.opacity = 1; k.setCursor("pointer"); });
        pular.onHoverEnd(() => { pular.opacity = 0.6; k.setCursor("default"); });

        let pulando = false;
        async function irParaOJogo() {
            if (pulando) return;
            pulando = true;
            k.setCursor("default");
            await fadeOut(k, 0.8);
            k.go(FIRST_ROOM);
        }

        k.onMousePress(() => {
            if (pulando) return;
            if (pular.isHovering()) { sfx.click(); irParaOJogo(); return; }
            if (completar) completar();
            else if (avancar) avancar();
        });

        function escrever(obj, texto) {
            return new Promise((resolve) => {
                let n = 0;
                const ev = k.loop(0.045, () => {
                    n++;
                    obj.text = texto.slice(0, n);
                    if (n % 3 === 0 && texto[n - 1] !== " ") sfx.relogio(n % 2 === 0);
                    if (n >= texto.length) fim();
                });
                function fim() { ev.cancel(); obj.text = texto; completar = null; resolve(); }
                completar = fim;
            });
        }

        function esperarOuTocar(s) {
            return new Promise((resolve) => {
                const tm = k.wait(s, () => { avancar = null; resolve(); });
                avancar = () => { tm.cancel(); avancar = null; resolve(); };
            });
        }

        async function roteiro() {
            await espera(1.6);
            for (const [a, b] of FALAS) {
                linhas.forEach((l) => { l.text = ""; l.opacity = 1; });
                await escrever(linhas[0], a);
                await esperarOuTocar(0.35);
                await escrever(linhas[1], b);
                await esperarOuTocar(2.8);
                if (pulando) return;
                await new Promise((r) => k.tween(1, 0, 0.6, (v) => linhas.forEach((l) => { l.opacity = v; })).then(r));
            }
            if (pulando) return;
            // a risada do Oliver, de longe, e a foto some
            sfx.giggle();
            await new Promise((r) => k.tween(1, 0, 1.6, (v) => { foto.opacity = v; sombraFoto.opacity = 0.45 * v; }).then(r));
            await espera(0.4);
            const data = k.add([k.text("14 de março de 1994", { font: FONT_TITLE, size: 16 }), k.pos(UI_W / 2, UI_H / 2), k.anchor("center"),
                k.color(col(k, "candle")), k.opacity(0), k.fixed()]);
            await new Promise((r) => k.tween(0, 1, 1, (v) => { data.opacity = v; }).then(r));
            await esperarOuTocar(2);
            acabou = true;
            irParaOJogo();
        }
        roteiro();
    });
}
