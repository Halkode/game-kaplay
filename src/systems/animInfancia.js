// Animações dos objetos e do fundo no capítulo da infância.
// Cada função recebe o "visual" do objeto (âncora no pé, ver roomScene) e
// mexe só em baseAngle/baseScale ou adiciona filhos com a tag "visual".

import { gameState } from "../core/state.js";
import { sfx } from "./sfx.js";

const rad = (g) => (g * Math.PI) / 180;

// Filho posicionado em coordenadas do sprite (0,0 = canto esquerdo de cima).
// O visual tem âncora "bot", então o canto de cima fica em (-w/2, -h).
function filho(k, visual, entity, comps, x, y) {
    return visual.add([...comps, k.pos(x - entity.w / 2, y - entity.h), "visual"]);
}

// ── Quarto ───────────────────────────────────────────────────────────────────

// Partículas locais à ilustração ou ao móvel. Somem junto com o pai.
export function poeira(k, pai, x, y, w, h) {
    for (let i = 0; i < 10; i++) {
        const px = k.rand(0, w);
        const fase = k.rand(0, 1);
        const ponto = pai.add([k.rect(1, 1), k.pos(0, 0), k.color(255, 225, 167), k.opacity(0)]);
        ponto.onUpdate(() => {
            const t = (k.time() * (0.07 + i * 0.004) + fase) % 1;
            ponto.pos.x = Math.round(x + px + 3 * Math.sin(t * 9 + i));
            ponto.pos.y = Math.round(y + h * t);
            ponto.opacity = 0.72 * Math.sin(t * Math.PI);
        });
    }
}

export function animBeliche(k, visual) {
    poeira(k, visual, -72, -217, 155, 155);
}

export function animCalendario(k, visual, { entity }) {
    // folha pendurada no prego: balança de leve, como se tivesse vento da janela
    visual.anchor = "top";
    visual.pos = k.vec2(entity.w / 2, 0);
    visual.onUpdate(() => {
        const t = k.time();
        visual.baseAngle = 1.6 * Math.sin(t * 1.3) + 0.6 * Math.sin(t * 3.1);
    });
}

export function animGuardaRoupa(k, visual, { entity, state }) {
    // brilho que passa pelo espelho de tempos em tempos
    const brilho = filho(k, visual, entity, [k.rect(5, 170), k.color(255, 255, 255), k.opacity(0)], 90, 28);
    const fino = filho(k, visual, entity, [k.rect(2, 170), k.color(255, 255, 255), k.opacity(0)], 98, 28);
    let proximo = k.time() + k.rand(1.5, 4);
    brilho.onUpdate(() => {
        const t = k.time() - proximo;
        if (t > 1.2) { proximo = k.time() + k.rand(4, 8); return; }
        if (t < 0) { brilho.opacity = 0; fino.opacity = 0; return; }
        const x = 88 + t / 1.2 * 52;
        brilho.pos.x = x - entity.w / 2; fino.pos.x = x + 8 - entity.w / 2;
        const op = state === "reflexo" ? 0 : 0.28 * Math.sin((t / 1.2) * Math.PI);
        brilho.opacity = op; fino.opacity = op * 0.7;
        brilho.hidden = fino.hidden = x > 134;
    });
}

export function animBau(k, visual, { state }) {
    // tampa fechada: de vez em quando um tremor, como se tivesse algo dentro
    if (state === "aberto") return;
    let proximo = k.time() + k.rand(5, 10);
    visual.onUpdate(() => {
        const t = k.time() - proximo;
        if (t > 0.35) { proximo = k.time() + k.rand(7, 14); visual.baseAngle = 0; return; }
        visual.baseAngle = t > 0 ? 1.2 * Math.sin(t * 60) * (1 - t / 0.35) : 0;
    });
}

// ── Sala ─────────────────────────────────────────────────────────────────────

export function animRelogio(k, visual, { entity }) {
    // ponteiros pela hora do jogo e pêndulo de verdade (tique a cada meia oscilação)
    const cx = 38, cy = 36;
    const horas = filho(k, visual, entity, [k.rect(2, 10), k.anchor("bot"), k.rotate(0), k.color(k.Color.fromHex("#1a1220"))], cx, cy);
    const minutos = filho(k, visual, entity, [k.rect(2, 15), k.anchor("bot"), k.rotate(0), k.color(k.Color.fromHex("#1a1220"))], cx, cy);
    const segundos = filho(k, visual, entity, [k.rect(1, 16), k.anchor("bot"), k.rotate(0), k.color(k.Color.fromHex("#b5442a"))], cx, cy);
    filho(k, visual, entity, [k.circle(2), k.anchor("center"), k.color(k.Color.fromHex("#e8c070"))], cx, cy);
    const pend = filho(k, visual, entity, [k.sprite("anim.relogio.pendulo"), k.anchor("top"), k.rotate(0), k.z(-1)], 37, 78);
    visual.onUpdate(() => {
        const t = k.time();
        // um vai-e-vem a cada 2 s; perto do fim do capítulo o pêndulo fica mais lento
        const lento = gameState.flags?.["relogio_lento"] ? 0.6 : 1;
        const fase = Math.sin(t * Math.PI * lento);
        pend.angle = 9 * fase;
        // tique no fim de cada balanço (só enquanto nada cobre a sala)
        const lado = Math.sign(Math.cos(t * Math.PI * lento));
        if (lado !== visual.ladoAnterior) {
            visual.ladoAnterior = lado;
            if (!gameState.mudo) sfx.relogio(lado > 0);
        }
        const min = (gameState.time ?? 930) + (t % 60) / 60;
        minutos.angle = (min % 60) * 6;
        horas.angle = ((min / 60) % 12) * 30;
        segundos.angle = Math.floor(t) * 6;
    });
}

export function animTv(k, visual, { entity, state }) {
    if (state !== "chiando") {
        // TV desligada: o vidro reflete a luz da janela, que pulsa de leve
        const reflexo = filho(k, visual, entity, [k.rect(68, 56), k.color(140, 190, 230), k.opacity(0)], 22, 18);
        reflexo.onUpdate(() => { reflexo.opacity = 0.06 + 0.04 * Math.sin(k.time() * 0.8); });
        return;
    }
    const quadros = [1, 2, 3].map((n) => filho(k, visual, entity, [k.sprite(`anim.tv.estatica.${n}`), k.opacity(1)], 22, 18));
    const brilho = filho(k, visual, entity, [k.rect(68, 56), k.color(255, 255, 255), k.opacity(0)], 22, 18);
    let i = 0, acc = 0;
    quadros[0].onUpdate(() => {
        acc += k.dt();
        if (acc < 0.06) return;
        acc = 0;
        i = (i + 1 + Math.floor(Math.random() * 2)) % 3;
        quadros.forEach((q, n) => {
            q.hidden = n !== i;
            q.flipX = Math.random() < 0.5;
            q.flipY = Math.random() < 0.5;
        });
        brilho.opacity = Math.random() * 0.12;
    });
}

// ── Quintal ──────────────────────────────────────────────────────────────────

export function animArvore(k, visual, { entity, root }) {
    // o tronco fica parado; a copa (outra camada) mexe de pixel em pixel com o
    // vento, o balanço vazio vai e volta sozinho, e folhas caem
    const balanco = filho(k, visual, entity, [k.sprite("anim.balanco"), k.anchor("top"), k.rotate(0)], 185, 176);
    const copa = filho(k, visual, entity, [k.sprite("anim.arvore.copa")], 0, 0);
    const copaX = copa.pos.x, copaY = copa.pos.y;
    visual.onUpdate(() => {
        const t = k.time();
        balanco.angle = 7 * Math.sin(t * 1.25);
        copa.pos.x = copaX + Math.round(1.3 * Math.sin(t * 0.9) + 0.6 * Math.sin(t * 2.3));
        copa.pos.y = copaY + Math.round(0.6 * Math.sin(t * 1.7 + 1));
    });
    let proxima = k.time() + k.rand(0.5, 2);
    root.onUpdate(() => {
        if (k.time() < proxima) return;
        proxima = k.time() + k.rand(1.5, 3.5);
        const cor = k.choose(["#2f6b3a", "#4d8f3b", "#8fbf4a", "#d9a441"]);
        const folha = root.add([
            k.rect(3, 2), k.pos(k.rand(40, 200), k.rand(50, 150)), k.color(k.Color.fromHex(cor)),
            k.rotate(k.rand(0, 360)), k.anchor("center"), k.opacity(1), k.z(5), "visual",
        ]);
        const fase = k.rand(0, 6), chao = entity.h - k.rand(4, 20);
        folha.onUpdate(() => {
            folha.pos.y += 18 * k.dt();
            folha.pos.x += Math.sin(k.time() * 2.5 + fase) * 22 * k.dt();
            folha.angle += 90 * k.dt();
            if (folha.pos.y >= chao) {
                folha.pos.y = chao;
                folha.opacity -= k.dt() * 0.5;
                if (folha.opacity <= 0) folha.destroy();
            }
        });
    });
}

export function animCabana(k, visual, { entity, root, state }) {
    // a cabana "respira" pela fresta da porta: o escuro lá dentro cresce e some
    // devagar, e às vezes ela puxa o ar e cai poeira do telhado
    let puxao = -99;
    const escuro = state === "aberta" ? null
        : filho(k, visual, entity, [k.sprite("anim.cabana.escuro"), k.opacity(0.5)], 86, 106);
    visual.onUpdate(() => {
        const t = k.time();
        if (Math.random() < k.dt() / 9) {
            puxao = t;
            for (let i = 0; i < 6; i++) poeira();
        }
        const p = t - puxao < 1.2 ? Math.sin(((t - puxao) / 1.2) * Math.PI) : 0;
        if (escuro) escuro.opacity = 0.35 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.1)) + 0.3 * p;
    });
    function poeira() {
        const g = root.add([
            k.rect(1, 1), k.pos(Math.round(k.rand(20, 200)), Math.round(k.rand(84, 96))),
            k.color(k.Color.fromHex(k.choose(["#a8724a", "#8a5a3a", "#c0bcc2"]))), k.opacity(1), k.z(5), "visual",
        ]);
        const chao = entity.h - k.rand(10, 30), vel = k.rand(14, 26);
        let y = g.pos.y;
        g.onUpdate(() => {
            y += vel * k.dt();
            g.pos.y = Math.round(y);
            if (y >= chao) { g.opacity -= k.dt() * 1.5; if (g.opacity <= 0) g.destroy(); }
        });
    }
}

export function animVelho(k, visual) {
    // balanço lento do corpo e uma falha de imagem de vez em quando
    let falha = -99;
    visual.onUpdate(() => {
        const t = k.time();
        visual.baseAngle = 1.4 * Math.sin(t * 0.7);
        if (Math.random() < k.dt() / 5) falha = t;
        const f = t - falha;
        visual.opacity = f < 0.25 ? (Math.floor(f * 40) % 2 ? 0.25 : 0.9) : 1;
        visual.baseScale = k.vec2(f < 0.25 ? 1.04 : 1, 1);
    });
}

export function animVaral(k, visual, { entity }) {
    // cada peça presa no varal balança com o vento, cada uma no seu tempo
    const pecas = [[6, 30], [48, 26], [86, 34], [132, 30]];
    const objs = pecas.map(([x, w], n) =>
        filho(k, visual, entity, [k.sprite(`anim.roupa.${n + 1}`), k.anchor("top"), k.rotate(0), k.scale(1)], x + w / 2, 0));
    visual.onUpdate(() => {
        const t = k.time();
        const rajada = Math.max(0, Math.sin(t * 0.35)) ** 3;
        objs.forEach((o, n) => {
            o.angle = (3 + 6 * rajada) * Math.sin(t * 2.2 + n * 0.9);
            o.scale = k.vec2(1 - 0.08 * rajada * Math.abs(Math.sin(t * 3 + n)), 1);
        });
    });
}

// ── Fundo: céu com nuvens andando (visto nas janelas e no quintal) ───────────

export function ceuComNuvens(k, { wrapAround, ROOM_WIDTH }, { nuvens = 6, altura = 150 } = {}) {
    for (let x = 0; x < ROOM_WIDTH; x += 640) {
        k.add([k.sprite("anim.ceu"), k.pos(x, 0), k.z(-3), wrapAround(320)]);
    }
    for (let i = 0; i < nuvens; i++) {
        const n = (i % 3) + 1;
        const larg = [96, 64, 44][n - 1];
        const vel = [7, 5, 3.5][n - 1] * k.rand(0.8, 1.2);
        const nuvem = k.add([
            k.sprite(`anim.nuvem.${n}`), k.pos(k.rand(0, ROOM_WIDTH), k.rand(8, altura)),
            k.opacity(0.95), k.z(-2), wrapAround(larg / 2),
        ]);
        nuvem.onUpdate(() => { nuvem.pos.x += vel * k.dt(); });
    }
}
