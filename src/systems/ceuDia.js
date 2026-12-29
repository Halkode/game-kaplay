// Pares espelhados mantêm as bordas do céu contínuas ao passar a câmera.
// O movimento é calculado no tempo e arredondado só na hora de desenhar.
export function ceuDia(k, adicionar, largura, velocidade) {
    const faixa = 660;
    const inicio = k.time();
    for (let i = 0; i <= Math.ceil(largura / faixa) + 1; i++) {
        const nuvem = adicionar([k.sprite("closeup.janela.ceu"), k.pos(i * faixa, 0)]);
        nuvem.flipX = i % 2 !== 0;
        nuvem.onUpdate(() => {
            const dx = Math.round((k.time() - inicio) * velocidade) % (faixa * 2);
            nuvem.pos.x = i * faixa - dx;
        });
    }
}
