// Ângulos no sentido horário a partir de XII. A hora é a do roteiro.
export function ponteiros(minutos) {
    return { hora: (minutos % 720) / 2, minuto: (minutos % 60) * 6 };
}

export function oscilacao(tempo, lento) {
    const fase = tempo * Math.PI * (lento ? 0.6 : 1);
    return { posicao: Math.sin(fase), sentido: Math.sign(Math.cos(fase)) };
}
