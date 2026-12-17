// Quadros de 48×64, ancorados nos pés. O tempo da cena também determina
// a passada, para o som e a posição não perderem sincronia em máquinas lentas.
export const DURACAO_CORRIDA = 4.45;
export const PORTA = { x: 394, y: 144, w: 46 };

// tempo, x, y, escala, quadro inicial, quantidade de quadros, quadros/s
const poses = [
    [0,    135, 299, 1.55, 0, 4, 10], // atravessa a janela
    [1.6,  350, 266, 1.26, 4, 4, 10], // vira de costas
    [2.4,  379, 243, 1.05, 8],
    [2.58, 380, 239, 1,    9],
    [2.76, 380, 239, 1,   10],
    [2.90, 380, 239, 1,   11],        // alcança o puxador
    [3.16, 385, 238, 1,   10],
    [3.32, 394, 237, 1,    0, 4, 9],
    [3.65, 413, 235, 0.96, 4, 4, 8],
    [4.05, 414, 229, 0.90, 8],
    [DURACAO_CORRIDA, 414, 229, 0.90, 9],
];

export function poseOliver(t) {
    const i = poses.findLastIndex(([inicio]) => inicio <= t);
    const [inicio, x, y, escala, base, n = 1, fps = 0] = poses[i];
    const [fim, x2, y2, escala2] = poses[i + 1] ?? poses[i];
    const u = fim === inicio ? 1 : (t - inicio) / (fim - inicio);
    const fase = Math.floor((t - inicio) * fps);
    const abertura = Math.max(0, Math.min(1, (t - 3) / 0.45, (DURACAO_CORRIDA - t) / 0.4));
    return {
        x: Math.round(x + (x2 - x) * u),
        y: Math.round(y + (y2 - y) * u),
        escala: escala + (escala2 - escala) * u,
        quadro: base + fase % n,
        passo: fps && fase % 2 === 1 ? inicio + fase / fps : null,
        abertura,
        luz: Math.min(1, Math.max(0, (4.05 - t) / 0.4)),
    };
}
