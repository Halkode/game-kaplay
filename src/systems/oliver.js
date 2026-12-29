// Quadros de 48×64, ancorados nos pés. O tempo da cena também determina
// a passada, para o som e a posição não perderem sincronia em máquinas lentas.
export const DURACAO_CORRIDA = 4.45;
export const PORTA = { x: 406, y: 160, w: 34, h: 72 };

// tempo, x, y, escala, quadro inicial, quantidade de quadros, quadros/s
const poses = [
    [0,    135, 299, 1.45, 0, 4, 10],
    [1.6,  358, 268, 1.15, 4, 4, 10],
    [2.4,  391, 244, 1.00, 8],
    [2.58, 392, 239, 0.96, 9],
    [2.76, 394, 238, 0.96, 10],
    [2.90, 394, 238, 0.96, 11], // mão no puxador
    [3.16, 396, 238, 0.95, 10],
    [3.32, 406, 237, 0.93, 0, 4, 9],
    [3.65, 422, 235, 0.89, 4, 4, 8],
    [4.05, 423, 231, 0.85, 8],
    [DURACAO_CORRIDA, 423, 231, 0.85, 9],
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
