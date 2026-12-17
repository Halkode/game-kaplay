// Finais do jogo. A porta/passagem que leva ao final define gameState.ending
// (campo `ending` na saída da entidade, em data/rooms/*.js).

export const ENDINGS = {
    porta_frente: {
        tag: "FINAL",
        name: "A porta da frente",
        color: "#c8a860",
        summary: [
            "Você puxou o ferrolho da porta da frente.",
            "O ar frio da noite pareceu liberdade.",
            "Em cima do batente, a câmera piscava.",
            "Alguém sabe que você saiu.",
        ],
        hint: "Dica: a fita falava de outra saída.",
    },
    despensa: {
        tag: "FINAL",
        name: "A passagem",
        color: "#80c0e8",
        summary: [
            "Você abriu a despensa e entrou.",
            "A parede do fundo cedeu, como prometido.",
            "Do outro lado, o quintal e o escuro.",
            "Ela não conseguiu. Você conseguiu.",
        ],
        hint: "Dica: a cozinha esconde mais uma saída.",
    },
    alcapao: {
        tag: "FINAL",
        name: "Debaixo da mesa",
        color: "#90b080",
        summary: [
            "Você moveu a mesa e desceu pelo alçapão.",
            "O túnel úmido dava no jardim dos fundos.",
            "\"Eles nunca encontraram\", dizia o bilhete.",
            "Agora você sabe por quê.",
        ],
        hint: "Dica: a fita falava de uma passagem na despensa.",
    },
};

export const DEFAULT_ENDING = "porta_frente";

// Provas contra a clínica D.M. Quantas você leva aparece na tela final.
export const EVIDENCE = [
    { item: "foto_data" },
    { item: "relatorio_medico" },
    { item: "cartao_dm" },
    { flag: "ouviu_gravacao" },
];

export function countEvidence(state) {
    return EVIDENCE.filter((e) => (e.item ? state.inventory.includes(e.item) : !!state.flags[e.flag])).length;
}
