// Finais do jogo. A porta/passagem que leva ao final define gameState.ending
// (campo `ending` na saída da entidade, em data/rooms/*.js).

export const ENDINGS = {
    porta_frente: {
        tag: "FINAL",
        name: "A porta da frente",
        color: "#c8a860",
        summary: [
            "Você destrancou a porta da sala e saiu.",
            "O ar frio da noite pareceu liberdade.",
            "Mas a nota avisava da câmera na porta.",
            "Alguém sabe que você saiu.",
        ],
        hint: "Dica: a fita falava de outra saída.",
    },
    despensa: {
        tag: "FINAL",
        name: "A passagem",
        color: "#80c0e8",
        summary: [
            "Você cortou a corda e entrou na despensa.",
            "A parede do fundo cedeu, como prometido.",
            "Ferido, você se arrasta para fora.",
            "Ela não conseguiu. Você conseguiu.",
        ],
        hint: "Dica: e se fosse pela porta do quarto?",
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
        hint: "Dica: o que mais havia no primeiro andar?",
    },
};

export const DEFAULT_ENDING = "porta_frente";
