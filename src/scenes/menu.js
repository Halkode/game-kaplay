// Tela inicial.
//
// A casa da família numa noite de céu estrelado: estrelas que piscam, estrela
// cadente, nuvens iluminadas pela lua, névoa, vaga-lumes, a janela do
// quarto acesa (e às vezes alguém passa nela) e, lá no fundo da mata, a porta
// da cabana que respira uma luz fraca.
//
// Arte de 640 × 360 com 16 px de margem em cada lado.
// As camadas andam um pouco com o mouse, ou sozinhas no celular,
// para dar profundidade. O título fica em GAME_TITLE (config/game.js).

import { VIEW_WIDTH as W, VIEW_HEIGHT as H, UI_W, UI_H } from "../config/game.js";
import { fadeOut } from "../ui/transitions.js";
import { resetGameState } from "../core/state.js";
import { GAME_TITLE } from "../config/game.js";
import { col, FONT_BODY, FONT_TITLE } from "../ui/theme.js";
import { sfx, startAmbience } from "../systems/sfx.js";
import { LUA, luar } from "./luar.js";
import { startInfancia } from "../systems/infancia.js";

const M = 16; // folga das camadas (em pixels da arte)

export function menuScene(k) {
    k.scene("menu", () => {
        k.setCamScale(1);
        k.setCamPos(W / 2, H / 2);
        k.setBackground(k.Color.fromHex("#05040b"));

        let isStarting = false;

        // ── Camadas com profundidade ──
        // cada camada é uma raiz "tela" (resolução cheia); o que está dentro dela
        // usa as coordenadas da própria arte (0..672 x 0..392)
        const camadas = [];
        function camada(prof, z) {
            const c = k.add([k.pos(-M, -M), k.fixed(), k.z(z), "tela"]);
            c.prof = prof;
            camadas.push(c);
            return c;
        }
        const ceu = camada(0.08, 0);
        const luaC = camada(0.08, 1);
        const distante = camada(0.18, 2);
        const perto = camada(0.36, 3);
        const morros = camada(0.44, 4);
        const casa = camada(0.7, 5);
        const nevoaC = camada(0.85, 6);
        const frente = camada(1, 7);

        ceu.add([k.sprite("menu.noite")]);
        luar(k, luaC, distante, perto, W + M * 2);
        morros.add([k.sprite("menu.campo"), k.pos(0, 170)]);
        casa.add([k.sprite("menu.fachada"), k.pos(180, 170)]);
        casa.add([k.sprite("menu.mangueira"), k.pos(2, 116)]);
        for (const x of [151, 249, 428, 526]) {
            casa.add([k.sprite("menu.cerca"), k.pos(x, 302), k.color(172, 187, 218)]);
        }
        for (const x of [-14, 548]) {
            const arbusto = frente.add([k.sprite("menu.arbusto"), k.pos(x, 298), k.color(158, 176, 200)]);
            arbusto.flipX = x > 0;
        }

        // profundidade: segue o mouse no computador; no celular, balança devagar
        let alvo = k.vec2(0, 0);
        let atual = k.vec2(0, 0);
        let ultimoMouse = -99;
        k.onMouseMove(() => { ultimoMouse = k.time(); });
        k.onUpdate(() => {
            const t = k.time();
            if (t - ultimoMouse < 3) {
                const m = k.mousePos();
                alvo = k.vec2(-(m.x / W - 0.5) * 2, -(m.y / H - 0.5) * 2);
            } else {
                alvo = k.vec2(Math.sin(t * 0.13) * 0.6, Math.sin(t * 0.09 + 1) * 0.4);
            }
            atual = atual.lerp(alvo, Math.min(1, k.dt() * 2.5));
            for (const c of camadas) {
                c.pos = k.vec2(-M + Math.round(atual.x * 14 * c.prof), -M + Math.round(atual.y * 8 * c.prof));
            }
        });

        // ── Estrelas que piscam ──
        const coresEstrela = ["#8a86b8", "#b9cce6", "#e2edff", "#ffe7c4"];
        for (let i = 0; i < 95; i++) {
            const x = k.randi(0, 672);
            const y = k.randi(0, 250);
            if (Math.hypot(x - LUA.x, y - LUA.y) < LUA.raio + 12) continue; // não em cima da lua
            const s = ceu.add([k.rect(1, 1), k.pos(x, y), k.color(k.Color.fromHex(k.choose(coresEstrela))), k.opacity(1)]);
            const ph = k.rand(0, 6.28);
            const vel = k.rand(0.6, 2.4);
            const base = k.rand(0.25, 0.9);
            s.onUpdate(() => { s.opacity = base * (0.55 + 0.45 * Math.sin(k.time() * vel + ph)); });
        }
        // as mais brilhantes, em cruz, crescendo e encolhendo
        for (let i = 0; i < 7; i++) {
            const x = k.randi(200, 660);
            const y = k.randi(10, 200);
            const s = ceu.add([k.sprite(i % 3 ? "menu.estrela.p" : "menu.estrela"), k.pos(x, y), k.anchor("center"), k.scale(1), k.opacity(1)]);
            const ph = k.rand(0, 6.28);
            const vel = k.rand(0.5, 1.4);
            s.onUpdate(() => {
                const v = 0.5 + 0.5 * Math.sin(k.time() * vel + ph);
                s.opacity = 0.35 + 0.65 * v;
                s.scale = k.vec2(v > 0.85 ? 1 : 0.6 + 0.4 * v);
            });
        }

        // ── Estrela cadente de vez em quando ──
        function estrelaCadente() {
            const x0 = k.rand(220, 640);
            const y0 = k.rand(10, 90);
            const ang = k.rand(0.35, 0.6);
            const dir = k.vec2(-Math.cos(ang), Math.sin(ang));
            const dist = k.rand(140, 260);
            const dur = k.rand(0.6, 1.0);
            const nasc = k.time();
            const obj = ceu.add([k.pos(0, 0)]);
            obj.onDraw(() => {
                const t = (k.time() - nasc) / dur;
                if (t >= 1) { obj.destroy(); return; }
                const cab = k.vec2(x0, y0).add(dir.scale(dist * t));
                const brilho = t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85;
                for (let i = 0; i < 14; i++) {
                    const a = cab.sub(dir.scale(i * 3));
                    const b = cab.sub(dir.scale(i * 3 + 3));
                    k.drawLine({ p1: a, p2: b, width: 1, color: k.Color.fromHex("#e2edff"), opacity: brilho * (1 - i / 14) });
                }
                k.drawRect({ pos: cab.sub(k.vec2(1, 1)), width: 2, height: 2, color: k.Color.fromHex("#ffffff"), opacity: brilho });
            });
            k.wait(k.rand(5, 11), estrelaCadente);
        }
        k.wait(2.5, estrelaCadente);

        // ── A porta da cabana, lá no fundo, respira uma luz fraca ──
        const porta = morros.add([k.rect(4, 8), k.pos(552, 283), k.color(171, 204, 255), k.opacity(0)]);
        let proxResp = k.time() + 4;
        porta.onUpdate(() => {
            const t = k.time() - proxResp;
            if (t > 0) {
                porta.opacity = 0.42 * Math.sin(Math.min(1, t / 3.2) * Math.PI);
                if (t > 3.2) proxResp = k.time() + k.rand(5, 10);
            } else porta.opacity = 0;
        });

        // ── A janela do quarto, acesa ──
        const JX = 246, JY = 209;
        const brilho = casa.add([k.sprite("menu.brilho"), k.pos(JX - 34, JY - 23), k.opacity(0.5)]);
        const janela = casa.add([k.rect(11, 15), k.pos(JX, JY), k.color(20, 13, 24), k.opacity(0)]);
        const sombra = casa.add([k.sprite("menu.sombra", { width: 6, height: 10 }), k.pos(JX, JY + 5), k.color(52, 40, 55), k.opacity(0)]);
        let blackout = 0;
        janela.onUpdate(() => {
            blackout -= k.dt();
            if (blackout <= 0 && k.chance(0.003)) blackout = k.rand(0.06, 0.2);
            const f = blackout > 0 ? 0.25 : 0.9 + 0.1 * Math.sin(k.time() * 9) * Math.sin(k.time() * 3.7);
            janela.opacity = 1 - f;
            brilho.opacity = 0.5 * f;
        });
        // às vezes alguém passa na janela
        function passaAlguem() {
            const ida = k.chance(0.5);
            const de = ida ? JX : JX + 5;
            const para = ida ? JX + 5 : JX;
            k.tween(0, 1, 2.4, (v) => {
                sombra.pos.x = Math.round(de + (para - de) * v);
                sombra.opacity = 0.85 * Math.sin(v * Math.PI);
            });
            k.wait(k.rand(9, 16), passaAlguem);
        }
        k.wait(5, passaAlguem);

        // ── O balanço vazio, mexendo sozinho ──
        const balanco = casa.add([k.sprite("menu.balanco"), k.pos(130, 232), k.anchor("top"), k.rotate(0)]);
        balanco.onUpdate(() => {
            const t = k.time();
            balanco.angle = 5 * Math.sin(t * 1.3) * (0.6 + 0.4 * Math.sin(t * 0.21));
        });

        // ── Névoa passando ──
        for (let i = 0; i < 5; i++) {
            const n = nevoaC.add([k.sprite("menu.nevoa"), k.pos(k.rand(-260, 672), 270 + i * 14), k.opacity(0.13 + 0.06 * (i % 2))]);
            const vel = 4 + i * 2.5;
            n.onUpdate(() => {
                n.pos.x += vel * k.dt();
                if (n.pos.x > 672) n.pos.x = -260;
            });
        }

        // ── Vaga-lumes no capim ──
        for (let i = 0; i < 10; i++) {
            const v = frente.add([k.rect(2, 2), k.pos(k.rand(20, 650), k.rand(300, 360)), k.color(k.Color.fromHex("#f2c063")), k.opacity(0)]);
            const ph = k.rand(0, 6.28);
            const cx = v.pos.x, cy = v.pos.y;
            v.onUpdate(() => {
                const t = k.time() + ph;
                v.pos = k.vec2(Math.round(cx + 18 * Math.sin(t * 0.31)), Math.round(cy + 8 * Math.sin(t * 0.53)));
                const p = Math.sin(t * 0.9);
                v.opacity = p > 0.4 ? (p - 0.4) / 0.6 : 0;
            });
        }

        // ── Título ──
        const titleY = 34;
        k.add([k.text(GAME_TITLE, { font: FONT_TITLE, size: 28 }), k.pos(UI_W / 2 + 1, titleY + 1), k.anchor("center"), k.color(col(k, "ink")), k.fixed()]);
        const titulo = k.add([k.text(GAME_TITLE, { font: FONT_TITLE, size: 28 }), k.pos(UI_W / 2, titleY), k.anchor("center"), k.color(col(k, "text")), k.opacity(0), k.fixed()]);
        k.tween(0, 1, 1.6, (v) => { titulo.opacity = v; }, k.easings.easeOutQuad);

        // ── Botão "Jogar" no estilo dos painéis ──
        function addButton(txt, p, f) {
            const w = 72;
            const btn = k.add([k.rect(w, 17), k.pos(p), k.anchor("center"), k.color(col(k, "ink")), k.area(), k.opacity(0), k.fixed()]);
            const border = btn.add([k.rect(w - 2, 15), k.anchor("center"), k.color(col(k, "brass")), k.opacity(0)]);
            const fill = btn.add([k.rect(w - 4, 13), k.anchor("center"), k.color(col(k, "panel")), k.opacity(0)]);
            const label = btn.add([k.text(txt, { font: FONT_TITLE, size: 10 }), k.anchor("center"), k.pos(0, 1), k.color(col(k, "text")), k.opacity(0)]);
            // aparece depois do título
            k.wait(0.9, () => k.tween(0, 1, 0.8, (v) => { [btn, border, fill, label].forEach((o) => { o.opacity = v; }); }));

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

        addButton("Jogar", k.vec2(UI_W / 2, 62), async () => {
            await fadeOut(k, 0.6);
            resetGameState(); // toda partida começa do zero
            startInfancia();
            k.go("intro_infancia");
        });

        const dica = k.add([
            k.text(navigator.maxTouchPoints > 0 ? "Toque nos objetos. Arraste para girar a sala." : "Clique nos objetos para interagir", { font: FONT_BODY, size: 10 }),
            k.pos(UI_W / 2, UI_H - 8),
            k.anchor("center"),
            k.color(col(k, "text")),
            k.opacity(0),
            k.fixed(),
        ]);
        k.wait(1.6, () => k.tween(0, 0.94, 1, (v) => { dica.opacity = v; }));
    });
}
