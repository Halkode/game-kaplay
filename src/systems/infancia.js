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
import { ceuDia } from "./ceuDia.js";
import { ponteiros, oscilacao } from "./relogio.js";
import { PORTA, poseOliver, DURACAO_CORRIDA } from "./oliver.js";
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
function waitTap(k, text = "toque para voltar", x = UI_W / 2) {
    return new Promise((resolve) => {
        const suporte = k.add([k.rect(text.length * 6 + 10, 13), k.pos(x, UI_H - 9), k.anchor("center"), k.color(col(k, "ink")), k.opacity(0.86), k.fixed(), k.z(4)]);
        const hint = k.add([
            k.text(text, { font: FONT_BODY, size: 10 }),
            k.pos(x, UI_H - 8), k.anchor("center"), k.color(col(k, "candle")),
            k.opacity(0), k.fixed(), k.z(5),
        ]);
        hint.onUpdate(() => { hint.opacity = 0.86 + 0.14 * Math.sin(k.time() * 4); });
        let armed = false;
        k.wait(0.15, () => { armed = true; });
        function voltar() {
            if (!armed) return;
            eventos.forEach((ev) => ev.cancel());
            suporte.destroy();
            hint.destroy();
            sfx.close();
            resolve();
        }
        const eventos = [k.onMousePress(voltar), k.onKeyPress("space", voltar), k.onKeyPress("enter", voltar)];
    });
}

const wait = (k, s) => new Promise((r) => k.wait(s, r));

// ─────────────────────────────────────────────────────────────────────────────
// Quarto dos meninos: ilustrações de exame e esconde-esconde
// ─────────────────────────────────────────────────────────────────────────────

// Na sala, o cenário continua visível atrás da arte exclusiva de inspeção.
export function detalhe(k, sprite) {
    const cu = openCloseup(k);
    cu.layer([k.rect(W, H), k.pos(0, 0), k.color(col(k, "ink")), k.opacity(0.78)]);
    const arte = cu.layer([k.sprite(sprite), k.pos(W / 2, 138), k.anchor("center"), k.scale(2)]);
    return { ...cu, arte };
}

export async function closeupBau(ctx, abrir = false) {
    const { k } = ctx;
    const aberto = ctx.state === "aberto";
    const cu = detalhe(k, aberto ? "detalhe.bau.aberto" : "detalhe.bau.fechado");
    await wait(k, 0.4);
    if (!abrir || aberto) {
        await ctx.say(aberto
            ? "Só brinquedos. A lanterna você já pegou."
            : "A gente colou nossos nomes na frente. Metade das letras já caiu.");
    } else {
        ctx.setState("aberto");
        sfx.door();
        cu.arte.sprite = "detalhe.bau.aberto";
        await ctx.say("Baú", "A bola, o dinossauro... Tem alguma coisa debaixo do caminhão.");
        ctx.give("lanterna");
        sfx.pickup();
        cu.arte.sprite = "detalhe.item.lanterna";
        await ctx.say("Lanterna", "A lanterna do papai!");
        sfx.switchLight();
        await ctx.say("Lanterna", "Você aperta o botão. Nada. Está sem pilha.");
    }
    await cu.close();
}

export async function escondeEsconde(ctx) {
    const { k } = ctx;
    const cu = detalhe(k, "closeup.oliver.retrato");
    const moldura = cu.layer([k.rect(196, 196), k.anchor("center"), k.pos(320, 138), k.color(col(k, "brass"))]);
    cu.arte.z = 1;
    let fala = 0;
    cu.arte.onUpdate(() => {
        const piscar = (k.time() % 3.7) < 0.14;
        const falando = k.time() < fala && Math.sin(k.time() * 24) > 0;
        cu.arte.frame = (piscar ? 1 : 0) + (falando ? 2 : 0);
    });
    await wait(k, 0.4);
    await ctx.chain([
        "Hoje eu faço sete anos. Eu escolho a brincadeira!",
        "Esconde-esconde! Fecha os olhos e conta até trinta.",
        "E sem espiar, hein?",
    ].map((content) => ({
        title: "Oliver", content,
        onShow() { fala = k.time() + content.length * 0.035; },
    })));

    // Fecha os olhos. As pistas sonoras também aparecem em texto.
    const escuro = cu.layer([k.rect(W, H), k.pos(0, 0), k.color(col(k, "ink")), k.opacity(0), k.z(2)]);
    await k.tween(0, 1, 0.35, (v) => { escuro.opacity = v; });
    cu.arte.destroy();
    moldura.destroy();
    for (let i = 0; i < 7; i++) sfx.passo(1 - i * 0.1, i * 0.17);
    await ctx.say("Você", "Um... dois... três...");
    sfx.door();
    const escolha = await ctx.choose("Esconde-esconde", "Catorze... Quinze... Os passos descem a escada. A porta dos fundos bate.", {
        contar: "Continuar de olhos fechados",
        espiar: "Espiar pela janela",
    });
    const espiou = escolha === "espiar";
    ctx.setFlag("espiou_janela", espiou);
    if (!espiou) {
        await ctx.say("Você", "Dezesseis... dezessete... dezoito...");
        sfx.thud();
        await ctx.say("Quarto", "Outra porta bate. Dessa vez, lá no fundo do quintal.");
    }
    if (espiou) {
        cu.root.destroy(); // a janela entra direto do escuro
        await closeupJanela(k, { comOliver: true });
    } else {
        await cu.close();
    }
    await ctx.chain([
        ["Você", "...vinte e nove, TRINTA! Lá vou eu!"],
        ["Você", espiou
            ? "É escuro lá dentro. Cadê a lanterna do papai?"
            : "Será que foi a porta da cabana? Melhor levar a lanterna do papai."],
    ]);
}

export async function closeupJanela(k, { comOliver = false } = {}) {
    const cu = openCloseup(k);
    ceuDia(k, cu.layer, W, 6);
    cu.layer([k.sprite("closeup.janela.quintal"), k.pos(0, 0)]);
    let oliver, sombra, porta;
    const inicio = poseOliver(0);
    if (comOliver) {
        cu.layer([k.sprite("closeup.janela.porta.aberta"), k.pos(PORTA.x, PORTA.y)]);
        // Dobradiça à direita, puxador à esquerda.
        porta = cu.layer([k.sprite("closeup.janela.porta"), k.anchor("topright"), k.pos(PORTA.x + PORTA.w, PORTA.y), k.scale(1)]);
        sombra = cu.layer([k.circle(15), k.anchor("center"), k.pos(inicio.x, inicio.y - 2), k.color(col(k, "ink")), k.opacity(0.38), k.scale(inicio.escala, inicio.escala * 0.2)]);
        oliver = cu.layer([k.sprite("closeup.oliver.corrida"), k.pos(inicio.x, inicio.y), k.anchor("bot"), k.scale(inicio.escala), k.color(255, 255, 255)]);
    } else {
        cu.layer([k.sprite("closeup.janela.porta"), k.pos(PORTA.x, PORTA.y)]);
    }
    cu.layer([k.sprite("closeup.janela.moldura"), k.pos(0, 0)]);

    if (!comOliver) {
        await wait(k, 0.4);
        await say(k, "Janela", "O quintal está quieto. A porta da cabana continua fechada.");
        await waitTap(k);
        return cu.close();
    }

    // Para quem espia, parece uma corrida normal. A contradição fica no quintal.
    let ultimoPasso = null;
    let abriu = false;
    await k.tween(0, DURACAO_CORRIDA, DURACAO_CORRIDA, (t) => {
        const p = poseOliver(t);
        oliver.pos = k.vec2(p.x, p.y);
        oliver.frame = p.quadro;
        oliver.scale = k.vec2(p.escala);
        sombra.pos = k.vec2(p.x, p.y - 2);
        sombra.scale = k.vec2(p.escala, p.escala * 0.2);
        sombra.opacity = 0.38 * p.luz;
        const luz = Math.round(255 * p.luz);
        oliver.color = k.rgb(luz, luz, luz);
        oliver.hidden = p.luz === 0;
        porta.scale.x = 1 - 0.94 * p.abertura;
        if (!abriu && p.abertura > 0) {
            abriu = true;
            sfx.door();
        }
        if (p.passo !== null && p.passo !== ultimoPasso) {
            sfx.passo(0.45 * (1 - t / DURACAO_CORRIDA));
            ultimoPasso = p.passo;
        }
    });
    sfx.thud();
    await wait(k, 0.65);
    await sayChain(k, [
        ["Você", "Oliver...?"],
        ["Você", "A mamãe disse que ninguém entra lá. Nunca."],
    ]);
    return cu.close();
}

// ─────────────────────────────────────────────────────────────────────────────
// Relógio da sala: pêndulo, engrenagem e ponteiros na hora do jogo
// ─────────────────────────────────────────────────────────────────────────────

export async function closeupRelogio(k, texto) {
    const cu = openCloseup(k);
    cu.layer([k.sprite("closeup.relogio"), k.pos(0, 0)]);
    // Doze dentes em cada roda. Um deslocamento de meio passo encaixa os dentes.
    const eng = cu.layer([k.sprite("closeup.relogio.engrenagem"), k.pos(291, 265), k.anchor("center"), k.rotate(0)]);
    const eng2 = cu.layer([k.sprite("closeup.relogio.engrenagem"), k.pos(350, 265), k.anchor("center"), k.rotate(15)]);
    const pend = cu.layer([k.sprite("closeup.relogio.pendulo"), k.pos(320, 220), k.anchor("top"), k.rotate(0), k.scale(0.81)]);
    let ultimoLado;
    pend.onUpdate(() => {
        const { posicao, sentido } = oscilacao(k.time(), gameState.flags.relogio_lento);
        pend.angle = posicao * 12;
        if (ultimoLado !== undefined && sentido !== ultimoLado) {
            sfx.tick();
            eng.angle += 15;
            eng2.angle -= 15;
        }
        ultimoLado = sentido;
    });
    // ponteiros
    const cx = 320, cy = 118;
    cu.layer([{
        draw() {
            const { hora, minuto } = ponteiros(gameState.time);
            const ah = (hora - 90) * Math.PI / 180;
            const am = (minuto - 90) * Math.PI / 180;
            const c = k.rgb(43, 29, 38);
            k.drawLine({ p1: k.vec2(cx, cy), p2: k.vec2(cx + Math.cos(ah) * 44, cy + Math.sin(ah) * 44), width: 5, color: c });
            k.drawLine({ p1: k.vec2(cx, cy), p2: k.vec2(cx + Math.cos(am) * 57, cy + Math.sin(am) * 57), width: 3, color: c });
            k.drawCircle({ pos: k.vec2(cx, cy), radius: 5, color: k.rgb(184, 134, 47) });
        },
    }]);
    await wait(k, 0.4);
    if (texto) await sayChain(k, texto);
    await waitTap(k, "voltar", 273);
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

// Os dois encontros usam os mesmos olhos e a mesma respiração.
// O movimento é quantizado para manter o contorno do rosto nítido.
function animarVelho(k, rosto) {
    const inicio = k.time();
    return rosto.onUpdate(() => {
        const t = k.time() - inicio;
        const sprite = (t + 1) % 3.8 < 0.16 ? "closeup.velho.2" : "closeup.velho.1";
        if (rosto.sprite !== sprite) rosto.sprite = sprite;
        rosto.pos.y = -Math.round(1 - Math.cos(1.9 * t));
    });
}

export async function closeupVelhoVislumbre(k) {
    const cu = openCloseup(k);
    cu.layer([k.rect(W, H), k.pos(0, 0), k.color(0, 0, 0)]);
    const rosto = cu.layer([k.sprite("closeup.velho.1"), k.pos(0, 0), k.opacity(0)]);
    k.tween(0, 0.85, 1.2, (v) => { rosto.opacity = v; });
    animarVelho(k, rosto);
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
    // O carrinho menor já está pintado no chão da cabana.
    const fundo = cu.layer([k.rect(W, H), k.pos(0, 0), k.color(col(k, "ink")), k.z(11)]);
    fundo.add([
        k.sprite("detalhe.item.carrinho_oliver"), k.pos(W / 2, 138), k.anchor("center"), k.scale(2),
    ]);
    await say(k, "Você", "O carrinho vermelho do Oliver. Ele nunca larga esse carrinho.");
    fundo.destroy();
    sfx.giggle();
    await say(k, "Cabana", "Uma risadinha. Igualzinha à dele. Vem de trás de você.");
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
    const respiracao = animarVelho(k, rosto);
    luz.mirar(k.vec2(380, 140));
    luz.pos = k.vec2(380, 140);
    const alcance = k.time();
    mao.onUpdate(() => {
        const t = k.time() - alcance;
        const progresso = k.easings.easeOutSine(Math.min(1, t / 3.5));
        mao.pos.x = Math.round(420 - 20 * progresso + Math.sin(t * 17) * progresso);
        mao.pos.y = Math.round(H + 10 - (H - 140) * progresso);
    });
    await wait(k, 0.6);
    await say(k, "Velho", "Meni... no...");
    const escolha = await ask(k, "Você", "A mão dele vem na sua direção.", [
        { value: "correr", label: "Correr" },
        { value: "gritar", label: "Gritar pela mamãe" },
    ]);
    if (escolha === "gritar") await say(k, "Você", "MÃÃÃE! A voz sai fina. Ninguém ouve. Você corre.");

    // o lapso: o velho corre atrás, e a fala dele chega quebrada
    respiracao.cancel();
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
