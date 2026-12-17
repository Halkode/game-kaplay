// Capítulo 1: infância, 14 de março de 1994.
//
// Close-ups: quando o jogador olha algo de perto, a tela inteira (640x360)
// mostra uma cena desenhada com muito mais detalhe, em camadas que se mexem.
// Tudo aqui usa a tag "tela": fica na resolução cheia, fora da camada de
// interface (que é 2x). Os diálogos continuam por cima, na camada de interface.

import { VIEW_WIDTH as W, VIEW_HEIGHT as H, UI_W, UI_H } from "../config/game.js";
import { gameState } from "../core/state.js";
import { say, sayChain, ask } from "../ui/dialog.js";
import { col, FONT_BODY, FONT_TITLE } from "../ui/theme.js";
import { sfx, stopAmbience } from "./sfx.js";
import { shakeCamera, flashScreen } from "./animations.js";
import { fadeOut } from "../ui/transitions.js";

const Z = 970; // acima da sala e da vinheta, abaixo da camada de interface (1000)

/** Começa o capítulo: tarde de sol, data no topo. */
export function startInfancia() {
    gameState.chapter = "infancia";
    gameState.dateLabel = "14 mar 1994";
    gameState.time = 15 * 60 + 30;
}

// ─────────────────────────────────────────────────────────────────────────────
// Base do close-up
// ─────────────────────────────────────────────────────────────────────────────

function openCloseup(k) {
    // a cena entra com um leve "chegar perto" (zoom a partir do centro)
    const root = k.add([k.pos(W / 2, H / 2), k.scale(1.08), k.fixed(), k.z(Z), "tela", "closeup"]);
    const inner = root.add([k.pos(-W / 2, -H / 2)]);
    k.tween(1.08, 1, 0.6, (v) => { if (root.exists()) root.scale = k.vec2(v); }, k.easings.easeOutCubic);
    // entra com um fade curto a partir do preto
    const veil = k.add([k.rect(W, H), k.pos(0, 0), k.color(0, 0, 0), k.opacity(1), k.fixed(), k.z(Z + 20), "tela"]);
    k.tween(1, 0, 0.35, (v) => { if (veil.exists()) veil.opacity = v; }).then(() => veil.destroy());
    const layer = (comps) => inner.add(comps);
    const close = () => new Promise((resolve) => {
        const out = k.add([k.rect(W, H), k.pos(0, 0), k.color(0, 0, 0), k.opacity(0), k.fixed(), k.z(Z + 20), "tela"]);
        k.tween(0, 1, 0.25, (v) => { if (out.exists()) out.opacity = v; }).then(() => {
            root.destroy();
            k.tween(1, 0, 0.25, (v) => { if (out.exists()) out.opacity = v; }).then(() => { out.destroy(); resolve(); });
        });
    });
    return { root, layer, close };
}

/** Espera um toque/clique em qualquer lugar (mostra "toque para voltar"). */
function waitTap(k, text = "toque para voltar") {
    return new Promise((resolve) => {
        const hint = k.add([
            k.text(text, { font: FONT_BODY, size: 10 }),
            k.pos(UI_W / 2, UI_H - 8), k.anchor("center"), k.color(col(k, "candle")),
            k.opacity(0), k.fixed(), k.z(5),
        ]);
        hint.onUpdate(() => { hint.opacity = 0.5 + 0.4 * Math.sin(k.time() * 4); });
        let armed = false;
        k.wait(0.15, () => { armed = true; });
        const ev = k.onMousePress(() => {
            if (!armed) return;
            ev.cancel(); hint.destroy(); sfx.close(); resolve();
        });
    });
}

const wait = (k, s) => new Promise((r) => k.wait(s, r));

function tweenPos(k, obj, to, dur, ease) {
    const from = obj.pos.clone();
    return k.tween(0, 1, dur, (t) => { obj.pos = from.lerp(to, t); }, ease || k.easings.linear);
}

// ─────────────────────────────────────────────────────────────────────────────
// Janela do quarto: céu andando, e (na primeira vez) o Oliver correndo
// ─────────────────────────────────────────────────────────────────────────────

const PORTA = { x: 394, y: 144 }; // porta da cabana dentro do close-up

export async function closeupJanela(k, { comOliver = false } = {}) {
    const cu = openCloseup(k);
    // céu em duas cópias lado a lado, deslizando
    const ceu = [0, 1280].map((x) => cu.layer([k.sprite("closeup.janela.ceu"), k.pos(x, 0)]));
    ceu.forEach((c) => c.onUpdate(() => { c.pos.x -= 6 * k.dt(); if (c.pos.x <= -1280) c.pos.x += 2560; }));
    cu.layer([k.sprite("closeup.janela.quintal"), k.pos(0, 0)]);
    const porta = cu.layer([k.sprite("closeup.janela.porta"), k.pos(PORTA.x, PORTA.y)]);
    // folhas tremendo de leve na árvore: um brilho que passeia
    const brilho = cu.layer([k.rect(3, 2), k.pos(150, 80), k.color(col(k, "#a8cc62")), k.opacity(0.8)]);
    brilho.onUpdate(() => { brilho.pos.x = 120 + 40 * Math.sin(k.time() * 0.9); brilho.pos.y = 70 + 30 * Math.cos(k.time() * 0.6); });

    let oliver = null;
    if (comOliver) {
        oliver = cu.layer([k.sprite("closeup.oliver.1"), k.pos(214, 298), k.anchor("bot"), k.scale(1.5)]);
        let f = 0;
        oliver.onUpdate(() => {
            f += k.dt() * 10;
            oliver.sprite = `closeup.oliver.${(Math.floor(f) % 4) + 1}`;
        });
    }
    cu.layer([k.sprite("closeup.janela.moldura"), k.pos(0, 0)]);

    if (!comOliver) {
        await wait(k, 0.4);
        await say(k, "Janela", "O quintal está quieto. A porta da cabana continua fechada.");
        await waitTap(k);
        return cu.close();
    }

    // O Oliver atravessa o quintal, ficando menor, e vai direto para a cabana.
    await wait(k, 0.5);
    const alvo = k.vec2(PORTA.x + 23, PORTA.y + 92);
    k.tween(1.5, 0.8, 2.6, (s) => { oliver.scale = k.vec2(s); });
    await tweenPos(k, oliver, alvo, 2.6, k.easings.easeInOutSine);
    // na frente da porta ele pisca, como uma imagem que falha
    for (let i = 0; i < 3; i++) {
        oliver.hidden = true; await wait(k, 0.07);
        oliver.hidden = false; await wait(k, 0.1);
    }
    porta.sprite = "closeup.janela.porta.aberta";
    sfx.door();
    await wait(k, 0.35);
    oliver.destroy();
    await wait(k, 0.6);
    porta.sprite = "closeup.janela.porta";
    sfx.thud();
    shakeCamera(k, 2, 0.2);
    await wait(k, 0.5);
    await sayChain(k, [
        ["Você", "Ele entrou na cabana?"],
        ["Você", "A porta fechou sozinha. Ninguém empurrou."],
        ["Você", "A mamãe disse que ninguém entra lá. Nunca."],
    ]);
    await waitTap(k);
    return cu.close();
}

// ─────────────────────────────────────────────────────────────────────────────
// Relógio da sala: pêndulo, engrenagem e ponteiros na hora do jogo
// ─────────────────────────────────────────────────────────────────────────────

export async function closeupRelogio(k, texto) {
    const cu = openCloseup(k);
    cu.layer([k.sprite("closeup.relogio"), k.pos(0, 0)]);
    const eng = cu.layer([k.sprite("closeup.relogio.engrenagem"), k.pos(304, 284), k.anchor("center"), k.rotate(0)]);
    const eng2 = cu.layer([k.sprite("closeup.relogio.engrenagem"), k.pos(364, 318), k.anchor("center"), k.rotate(0), k.scale(0.7)]);
    const pend = cu.layer([k.sprite("closeup.relogio.pendulo"), k.pos(320, 196), k.anchor("top"), k.rotate(0)]);
    let ultimoLado = 0;
    pend.onUpdate(() => {
        const a = Math.sin(k.time() * Math.PI) * 14;
        pend.angle = a;
        const lado = Math.sign(a);
        if (lado !== ultimoLado) { ultimoLado = lado; sfx.tick(); eng.angle += 15; eng2.angle -= 21; }
    });
    // ponteiros
    const cx = 320, cy = 118;
    cu.layer([{
        draw() {
            const t = gameState.time;
            const ah = ((t / 60) % 12) / 12 * Math.PI * 2 - Math.PI / 2;
            const am = (t % 60) / 60 * Math.PI * 2 - Math.PI / 2;
            const c = k.rgb(43, 29, 38);
            k.drawLine({ p1: k.vec2(cx, cy), p2: k.vec2(cx + Math.cos(ah) * 44, cy + Math.sin(ah) * 44), width: 5, color: c });
            k.drawLine({ p1: k.vec2(cx, cy), p2: k.vec2(cx + Math.cos(am) * 70, cy + Math.sin(am) * 70), width: 3, color: c });
            k.drawCircle({ pos: k.vec2(cx, cy), radius: 5, color: k.rgb(184, 134, 47) });
        },
    }]);
    await wait(k, 0.4);
    if (texto) await sayChain(k, texto);
    await waitTap(k);
    return cu.close();
}

// ─────────────────────────────────────────────────────────────────────────────
// Calendário: março de 1994, o dia 14 circulado
// ─────────────────────────────────────────────────────────────────────────────

export async function closeupCalendario(k) {
    const cu = openCloseup(k);
    cu.layer([k.sprite("closeup.calendario"), k.pos(0, 0)]);
    const x0 = 180, y0 = 164, cw = 40, ch = 32;
    cu.layer([k.text("MARÇO  1994", { font: FONT_TITLE, size: 20 }), k.pos(320, 141), k.anchor("center"), k.color(k.rgb(255, 248, 234))]);
    "DSTQQSS".split("").forEach((d, i) => {
        cu.layer([k.text(d, { font: FONT_BODY, size: 10 }), k.pos(x0 + i * cw + 4, y0 - 1), k.color(k.rgb(122, 46, 42))]);
    });
    let dia = 1;
    for (let row = 0; row < 6 && dia <= 31; row++) {
        for (let c = 0; c < 7 && dia <= 31; c++) {
            if (row === 0 && c < 2) continue; // 1º de março de 1994 foi uma terça
            const x = x0 + c * cw, y = y0 + row * ch;
            cu.layer([k.text(String(dia), { font: FONT_BODY, size: 10 }), k.pos(x + 4, y + 9),
                k.color(c === 0 ? k.rgb(168, 68, 58) : k.rgb(61, 42, 46))]);
            if (dia === 14) {
                // círculo de caneta vermelha, meio torto, e o recado
                cu.layer([{
                    draw() {
                        const pts = [];
                        for (let i = 0; i <= 26; i++) {
                            const a = (i / 24) * Math.PI * 2;
                            pts.push(k.vec2(x + 20 + Math.cos(a) * (19 + (i % 3)), y + 16 + Math.sin(a) * (14 + (i % 2))));
                        }
                        k.drawLines({ pts, width: 2, color: k.rgb(208, 102, 74) });
                    },
                }]);
                cu.layer([k.text("Oliver\n7 anos!", { font: FONT_BODY, size: 10, lineSpacing: -2 }), k.pos(x + 2, y + 19), k.color(k.rgb(168, 68, 58)), k.rotate(-6)]);
            }
            dia++;
        }
    }
    await wait(k, 0.4);
    await sayChain(k, [
        ["Calendário", "Março de 1994. A mamãe circulou o dia 14 de caneta vermelha."],
        ["Calendário", "Embaixo, na letra torta do Oliver: \"7 anos!\". Hoje é o aniversário dele."],
    ]);
    await waitTap(k);
    return cu.close();
}

// ─────────────────────────────────────────────────────────────────────────────
// O velho no quintal: um vislumbre
// ─────────────────────────────────────────────────────────────────────────────

/** Luz de lanterna: escuro com um círculo de luz que segue o dedo, tremendo. */
function lanterna(cu, k) {
    const luz = cu.layer([k.sprite("closeup.lanterna"), k.pos(W / 2, H / 2), k.anchor("center"), k.z(10)]);
    let alvo = k.vec2(W / 2, H / 2);
    luz.seguir = true;
    luz.mirar = (p) => { luz.seguir = false; alvo = p; };
    luz.onUpdate(() => {
        // em tela de toque o "mouse" fica onde o dedo tocou por último
        const m = k.mousePos();
        if (luz.seguir && (m.x > 0 || m.y > 0)) alvo = k.vec2(k.clamp(m.x, 60, W - 60), k.clamp(m.y, 40, H - 40));
        const tremor = k.vec2(Math.sin(k.time() * 23) * 1.5, Math.cos(k.time() * 17) * 1.5);
        luz.pos = luz.pos.lerp(alvo, Math.min(1, k.dt() * 5)).add(tremor);
    });
    return luz;
}

export async function closeupVelhoVislumbre(k) {
    const cu = openCloseup(k);
    cu.layer([k.rect(W, H), k.pos(0, 0), k.color(0, 0, 0)]);
    const rosto = cu.layer([k.sprite("closeup.velho.1"), k.pos(0, 0), k.opacity(0)]);
    k.tween(0, 0.85, 1.2, (v) => { rosto.opacity = v; });
    // pisca devagar
    rosto.onUpdate(() => {
        const t = k.time() % 3.2;
        rosto.sprite = t < 0.12 ? "closeup.velho.2" : "closeup.velho.1";
    });
    const sombra = cu.layer([k.rect(W, H), k.pos(0, 0), k.color(col(k, "#1a1220")), k.opacity(0.35)]);
    sombra.onUpdate(() => { sombra.opacity = 0.3 + 0.1 * Math.sin(k.time() * 2); });
    sfx.scare();
    await wait(k, 1.3);
    await sayChain(k, [
        ["Você", "Tem um velho parado lá no fundo, perto da cerca."],
        ["Você", "Ele está olhando pra cá. Pra você."],
        ["Você", "O rosto dele parece... derretido de um lado."],
    ]);
    await waitTap(k);
    return cu.close();
}

// ─────────────────────────────────────────────────────────────────────────────
// Final do capítulo: dentro da cabana
// ─────────────────────────────────────────────────────────────────────────────

export async function finalCabana(k) {
    const cu = openCloseup(k);
    cu.layer([k.sprite("closeup.cabana_dentro"), k.pos(0, 0)]);
    const luz = lanterna(cu, k);
    await wait(k, 0.6);
    await sayChain(k, [
        ["Você", "Oliver? Achei você!"],
        ["Cabana", "Ninguém responde. O ar aqui dentro é frio, frio como de noite."],
    ]);
    await say(k, "Cabana", "Passe a lanterna pelo chão. Toque onde quiser iluminar.");
    // espera a luz chegar perto do carrinho
    await new Promise((resolve) => {
        const ev = luz.onUpdate(() => { if (luz.pos.dist(k.vec2(330, 205)) < 70) { ev.cancel(); resolve(); } });
    });
    luz.mirar(k.vec2(330, 205));
    await wait(k, 0.4);
    sfx.giggle();
    await sayChain(k, [
        ["Você", "O carrinho vermelho do Oliver. Ele nunca larga esse carrinho."],
        ["Cabana", "Uma risadinha. Igualzinha à dele. Vem de trás de você."],
    ]);
    gameState.inventory.includes("carrinho_oliver") || gameState.inventory.push("carrinho_oliver");
    sfx.pickup();

    // o velho aparece na luz
    const rosto = cu.layer([k.sprite("closeup.velho.1"), k.pos(0, 0), k.opacity(0), k.z(5)]);
    const mao = cu.layer([k.sprite("closeup.velho.mao"), k.pos(420, H + 10), k.z(11)]);
    luz.z = 10;
    sfx.scare();
    flashScreen(k, 255, 255, 255, 0.5, 0.12);
    shakeCamera(k, 4, 0.35);
    rosto.opacity = 1;
    luz.mirar(k.vec2(380, 140));
    luz.pos = k.vec2(380, 140);
    tweenPos(k, mao, k.vec2(400, 150), 3.5, k.easings.easeOutSine);
    await wait(k, 0.6);
    await say(k, "Velho", "Meni... no...");
    const escolha = await ask(k, "Você", "A mão dele vem na sua direção.", [
        { value: "correr", label: "Correr" },
        { value: "gritar", label: "Gritar pela mamãe" },
    ]);
    if (escolha === "gritar") await say(k, "Você", "MÃÃÃE! A voz sai fina. Ninguém ouve. Você corre.");

    // o lapso: o velho corre atrás, e a fala dele chega quebrada
    rosto.sprite = "closeup.velho.3";
    shakeCamera(k, 6, 0.6);
    sfx.scare();
    await say(k, "Velho", "N_o f__ c_lpa s_a! N_o f__ c_lpa s_a!");
    await sayChain(k, [
        ["Você", "Você corre. Corre sem olhar pra trás, até a cozinha, até o colo da mamãe."],
    ]);
    await fadeOut(k, 0.8);
    cu.root.destroy();
    stopAmbience();
    k.go("fim_infancia");
}

/** Cartelas do fim do capítulo, depois volta ao menu. */
export function registerFimInfancia(k) {
    k.scene("fim_infancia", () => {
        k.setCamScale(1);
        k.setCamPos(W / 2, H / 2);
        k.add([k.rect(W, H), k.pos(0, 0), k.color(0, 0, 0), k.fixed(), "tela"]);
        const linhas = [
            ["14 de março de 1994.", FONT_BODY, 10],
            ["Oliver nunca foi encontrado.", FONT_BODY, 10],
            ["Procuraram na cabana por semanas.", FONT_BODY, 10],
            ["2002", FONT_TITLE, 30],
            ["continua", FONT_BODY, 10],
        ];
        let i = 0;
        let atual = null;
        let timer = null;
        function proxima() {
            timer?.cancel();
            if (atual) atual.destroy();
            if (i >= linhas.length) {
                k.go("menu");
                return;
            }
            const [t, f, s] = linhas[i++];
            atual = k.add([k.text(t, { font: f, size: s }), k.pos(UI_W / 2, UI_H / 2), k.anchor("center"),
                k.color(col(k, i === 4 ? "candle" : "text")), k.opacity(0), k.fixed()]);
            const o = atual;
            k.tween(0, 1, 0.8, (v) => { if (o.exists()) o.opacity = v; });
            timer = k.wait(2.6, proxima);
        }
        k.wait(0.6, proxima);
        k.onMousePress(() => { if (i > 0) proxima(); });
    });
}
