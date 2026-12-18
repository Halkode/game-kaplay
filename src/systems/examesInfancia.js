// As ilustrações têm 150 × 96 pixels. As camadas animadas são filhas da
// ilustração e usam suas coordenadas, inclusive durante o zoom de entrada.
import { col } from "../ui/theme.js";
import { detalhe } from "./infancia.js";
import { poeira } from "./animInfancia.js";

const pausa = (k, segundos) => new Promise((resolve) => k.wait(segundos, resolve));

export async function examinar(ctx, id, texto, { animar = true } = {}) {
    const { k } = ctx;
    const cu = detalhe(k, "detalhe." + id);
    const arte = cu.arte;
    try {
        if (id !== "item.pilhas") {
            cu.layer([k.rect(304, 196), k.pos(arte.pos.clone()), k.anchor("center"), k.color(col(k, "brass"))]);
            arte.z = 1;
            const cena = arte.add([k.pos(-75, -48)]);
            if (animar) await efeitos[id]?.(ctx, cena, arte);
        }
        await ctx.show(texto);
    } finally {
        await cu.close();
    }
}

const efeitos = {
    beliche({ k, sfx }, cena) {
        poeira(k, cena, 85, 5, 57, 62);
        sfx.madeira();
    },
    async cama({ k, sfx }, cena) {
        poeira(k, cena, 72, 40, 48, 31);
        await pausa(k, 0.55);
        sfx.giggle();
    },
    async casacos({ k, sfx }) {
        sfx.tecido();
        await pausa(k, 0.65);
        sfx.giggle();
    },
    async espelho(ctx, cena, arte) {
        const { k, sfx } = ctx;
        await pausa(k, 0.75);
        sfx.scare();
        arte.sprite = "detalhe.espelho.adulto";
        await pausa(k, 0.85);
        arte.sprite = "detalhe.espelho";
    },
    async escada(ctx, cena) {
        const { k, sfx } = ctx;
        await pausa(k, 0.45);
        // A sombra atravessa apenas a parede iluminada do patamar.
        const contorno = [
            [-4, 0], [3, 0], [6, 4], [5, 10], [3, 13], [4, 16], [10, 18], [13, 22],
            [15, 39], [-14, 39], [-12, 21], [-9, 18], [-4, 16], [-4, 13], [-6, 9], [-6, 4],
        ];
        const sombra = cena.add([
            k.polygon(contorno.map(([x, y]) => k.vec2(x, y)), { triangulate: true }),
            k.pos(90, 3), k.color(col(k, "ink")), k.opacity(0),
        ]);
        sfx.passo(0.6);
        sfx.passo(0.4, 0.42);
        const inicio = k.time();
        sombra.onUpdate(() => {
            const t = Math.min(1, (k.time() - inicio) / 0.9);
            sombra.pos.x = Math.round(90 - 40 * t);
            sombra.opacity = 0.78 * Math.sin(Math.PI * t);
        });
        await pausa(k, 0.9);
        sombra.destroy();
    },
    sofa({ sfx }) { sfx.tecido(); },
    tv({ k, state, sfx }, cena) {
        if (state !== "chiando") return;
        const tela = [1, 2, 3].map(n => cena.add([
            k.sprite(`anim.tv.estatica.${n}`, { width: 54, height: 39 }), k.pos(45, 14), k.opacity(0.75),
        ]));
        // Por alguns quadros, a imagem do espelho atravessa o chuvisco.
        const sinal = cena.add([k.sprite("detalhe.espelho.adulto", { width: 54, height: 39 }),
            k.pos(45, 14), k.opacity(0), k.color(151, 192, 255)]);
        const inicio = k.time();
        sfx.chiado();
        cena.onUpdate(() => {
            const t = k.time() - inicio;
            const quadro = Math.floor(t * 16);
            tela.forEach((q, i) => {
                q.hidden = i !== quadro % 3;
                q.flipX = quadro % 2 === 0;
            });
            sinal.opacity = t > 1.1 && t < 1.55 ? 0.72 : 0;
        });
    },
    cozinha({ k }, cena) { poeira(k, cena, 51, 18, 55, 55); },
    "janela.sala"({ k }, cena) { poeira(k, cena, 31, 26, 37, 56); },
    varal({ k, sfx }, cena) {
        const inicio = k.time();
        for (const [x, atraso] of [[47, 0.45], [109, 1.7]]) {
            const gota = cena.add([k.rect(1, 2), k.pos(x, 54), k.color(col(k, "candle"))]);
            gota.hidden = true;
            gota.onUpdate(() => {
                const t = (k.time() - inicio - atraso) % 3.7;
                const caiu = t >= 0 && t < 0.45;
                if (!gota.hidden && !caiu) sfx.gota();
                gota.hidden = !caiu;
                gota.pos.y = 54 + Math.round(39 * (t / 0.45) ** 2);
            });
        }
    },
    cabana({ k, sfx }, cena) {
        const fresta = cena.add([k.rect(3, 69), k.pos(117, 15), k.color(8, 5, 9), k.opacity(0)]);
        fresta.onUpdate(() => { fresta.opacity = 0.5 + 0.47 * Math.sin(k.time() * 1.6); });
        sfx.madeira();
    },
    balanco({ k, sfx }, cena) {
        const inicio = k.time();
        const balanco = cena.add([k.sprite("anim.balanco", { width: 37, height: 71 }),
            k.pos(77, 7), k.anchor("top"), k.rotate(0)]);
        balanco.onUpdate(() => {
            const t = k.time() - inicio;
            balanco.angle = 13 * Math.cos(t * 3.8) * Math.exp(-0.48 * t);
        });
        sfx.madeira();
    },
};
