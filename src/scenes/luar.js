// Coordenadas da arte, incluindo a margem de 16 px. O halo está no céu.
export const LUA = { x: 150, y: 80, raio: 32 };

// A volta inteira acontece fora da tela, inclusive nos extremos do parallax.
export function deriva(inicio, tempo, velocidade, largura, tela) {
    const ciclo = tela + largura;
    return Math.round((inicio + largura + tempo * velocidade) % ciclo) - largura;
}

export function luar(k, ceu, distante, perto, largura) {
    ceu.add([k.sprite("menu.cheia"), k.pos(LUA.x, LUA.y), k.anchor("center")]);
    const inicio = k.time();

    // Atrás dos morros, as nuvens pequenas atravessam o horizonte.
    for (const x of [-100, 112, 335, 530]) {
        const nuvem = distante.add([
            k.sprite("menu.cumulus", { width: 226, height: 89 }),
            k.pos(x, 167 + Math.round(9 * Math.sin(x))), k.opacity(0.56),
            k.color(106, 139, 202),
        ]);
        nuvem.flipX = x > 200;
        nuvem.onUpdate(() => {
            nuvem.pos.x = deriva(x, k.time() - inicio, 2, 226, largura);
        });
    }

    // As massas laterais se deslocam pouco para preservar a abertura do título.
    // Ao se aproximarem da lua, os recortes mais claros ganham luz primeiro.
    function banco(sprite, x, y, escala, fase, inverter, luz) {
        const nuvem = perto.add([
            k.sprite("menu." + sprite), k.pos(x, y), k.scale(escala), k.color(255, 255, 255),
        ]);
        nuvem.flipX = inverter;
        nuvem.onUpdate(() => {
            const t = k.time() - inicio;
            nuvem.pos.x = x + Math.round(31 * Math.sin(t * 0.135 + fase));
            nuvem.pos.y = y + Math.round(3 * Math.sin(t * 0.22 + fase));
            const dx = nuvem.pos.x + nuvem.width * escala / 2 - LUA.x;
            const intensidade = luz + 0.35 * Math.exp(-dx * dx / 22000);
            nuvem.color = k.rgb(213 * intensidade, 233 * intensidade, 255 * intensidade);
        });
    }
    banco("cumulus", -71, 110, 1.14, 0, false, 0.62);
    banco("banco", 445, 130, 1.3, 1.1, false, 0.66);
    banco("cumulus", 514, 65, 1.46, 2.8, true, 0.45);

    // Faixas finas cruzam a frente da lua sem encobrir o botão.
    for (const x of [-43, 427]) {
        const faixa = perto.add([k.sprite("menu.filamento"), k.pos(x, 91), k.opacity(0.6)]);
        faixa.onUpdate(() => {
            faixa.pos.x = deriva(x, k.time() - inicio, 8, 194, largura);
            const dx = faixa.pos.x + 97 - LUA.x;
            faixa.opacity = 0.22 + 0.55 * Math.exp(-dx * dx / 13500);
        });
    }
}
