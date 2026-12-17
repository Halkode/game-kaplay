// Corredor do segundo andar. Liga o quarto inicial, o quarto dois e a escada.

export const corredor = {
    id: "corredor",
    name: "Corredor",
    wallColor: "#4a4a4a",

    entities: [
        {
            id: "papeis_chao", label: "Papéis",
            x: 100, y: 130, w: 20, h: 10, color: "#ffffff",
            initial: "unread",
            actions: ["Examinar"],
            on: {
                Examinar(ctx) {
                    if (ctx.state === "read") return "Você já leu esses papéis. As frases não saem da sua cabeça.";
                    ctx.setState("read");
                    ctx.setFlag("leu_relatorio_corredor");
                    return [
                        ["Papéis", "Relatórios médicos. As bordas estão manchadas, de umidade ou de coisa pior."],
                        ["Relatório", "\"Paciente F. Histórico de alucinações visuais. Transferida sem consentimento familiar.\""],
                        ["Relatório", "\"Última anotação, dia 14: paciente não responde. Quarto 2 isolado até nova ordem.\""],
                        ["Papéis", "Havia outra pessoa nesta casa. E alguém decidiu que ninguém precisava saber."],
                    ];
                },
            },
        },
        {
            id: "papeis_chao2", label: "Relatórios",
            x: 300, y: 135, w: 25, h: 12, color: "#f0f0f0",
            initial: "unread",
            actions: ["Examinar"],
            on: {
                Examinar(ctx) {
                    if (ctx.state === "read") return "Você já leu esses também.";
                    ctx.setState("read");
                    ctx.setFlag("leu_relatorio_corredor");
                    return [
                        ["Papéis", "Estes são mais antigos, com anotações à mão nas margens."],
                        ["Anotação", "\"Ela sabia do protocolo. Era um risco.\" Assinado com iniciais: D.M."],
                        ["Anotação", "\"Tudo foi movido antes da chegada da família. Quarto limpo. Registro apagado.\""],
                        ["Papéis", "Você está segurando a prova de algo que nunca deveria ter acontecido."],
                    ];
                },
            },
        },
        {
            id: "escada", label: "Escada",
            x: 480, y: 88, w: 30, h: 64, color: "#6b4c2a",
            initial: "accessible",
            actions: ["Examinar", "Usar"],
            exit: {
                to: "sala",
                text: "Você desce devagar. Cada degrau range sob seu peso.",
                arrivalTitle: "Sala", arrivalText: "A sala do primeiro andar. Mais fria do que você esperava.",
            },
            on: {
                Examinar: "Uma escada de madeira que desce para o primeiro andar. Os degraus parecem frágeis.",
                Usar(ctx) {
                    if (!ctx.flag("leu_relatorio_corredor")) {
                        return [
                            ["Escada", "Você põe o pé no primeiro degrau e trava."],
                            ["Escada", "Ainda não. Tem alguma coisa neste andar que você precisa entender antes."],
                        ];
                    }
                    return ctx.exit();
                },
            },
        },
        {
            id: "quadro_caido", label: "Quadro caído",
            x: 460, y: 128, w: 26, h: 18, color: "#c8a87a", z: 120,
            initial: "virado",
            actions: ["Examinar", "Pegar"],
            on: {
                Examinar: [
                    ["Quadro caído", "Está no chão, encostado na parede, como se tivesse caído e ninguém tivesse pendurado de novo."],
                    ["Verso do quadro", "Atrás, desenhada à caneta, uma planta da casa. Quatro cômodos marcados com X."],
                    ["Verso do quadro", "Um dos X fica no andar de baixo, num cômodo que não deveria existir."],
                ],
                Pegar: (ctx) => ctx.pickUp("mapa_casa", "Você leva o quadro. A planta no verso pode ser útil."),
            },
        },
        {
            id: "porta_esquerda", label: "Porta esquerda",
            x: 580, y: 94, w: 24, h: 52, color: "#5e3e26",
            initial: "trancada",
            actions: ["Examinar", "Usar"],
            exit: {
                to: "quarto_dois", requires: "chave_ventilacao",
                lockedText: "Trancada. O cadeado embutido pede uma chave pequena.",
                text: "A chave encaixa. A porta abre com um gemido longo.",
                arrivalTitle: "Outro quarto", arrivalText: "O ar aqui é parado. Alguém viveu neste quarto.",
            },
            on: {
                Examinar: [
                    ["Porta", "A madeira é mais escura que a das outras portas. No lugar da maçaneta, um cadeado embutido."],
                    ["Cadeado", "Precisa de uma chave pequena."],
                ],
            },
        },
        {
            id: "mancha_parede", label: "Mancha",
            x: 650, y: 42, w: 22, h: 22, color: "#8b4545",
            initial: "unexplained",
            actions: ["Examinar"],
            on: {
                Examinar(ctx) {
                    const tries = ctx.count();
                    if (tries === 1) return "Uma mancha marrom, seca há muito tempo. Você prefere acreditar que é tinta.";
                    if (tries === 2) return "Você encosta o dedo. Cheiro de ferrugem. Não é tinta.";
                    ctx.setFlag("viu_escrita_parede");
                    return [
                        ["Mancha", "Embaixo da mancha, alguém riscou letras tortas na parede:"],
                        ["Mancha", "\"ELA AINDA ESTÁ AQUI\""],
                        ["Mancha", "Você olha para os dois lados do corredor. Ninguém. Só o barulho da ventilação."],
                    ];
                },
            },
        },
        {
            id: "porta_quarto", label: "Porta do quarto", sprite: "porta_madeira",
            x: 700, y: 94, w: 24, h: 52, color: "#8b5e3c",
            initial: "fechada",
            actions: ["Examinar", "Usar"],
            exit: {
                to: "quarto_um",
                text: "Você volta para o quarto.",
                arrivalTitle: "Quarto", arrivalText: "De volta ao quarto onde você acordou.",
            },
        },
        {
            id: "ventilacao", label: "Ventilação",
            x: 830, y: 48, w: 18, h: 18, color: "#888888",
            initial: "noisy",
            actions: ["Examinar", "Usar"],
            on: {
                Examinar(ctx) {
                    if (ctx.count() === 1) return "Um barulho baixo e constante. Sai ar morno pela grelha, num ritmo que lembra uma respiração.";
                    return [
                        ["Ventilação", "Você encosta o ouvido. O barulho para. Atrás da grelha, alguma coisa de metal brilha."],
                        ["Ventilação", "Se tirar a grelha, talvez dê para alcançar."],
                    ];
                },
                async Usar(ctx) {
                    if (ctx.has("chave_ventilacao")) return "A grelha está aberta. Você já pegou o que havia dentro.";
                    const choice = await ctx.choose("Ventilação",
                        "Você solta a grelha. O metal lá dentro está fundo, e as bordas do duto são afiadas.",
                        { reach: "Enfiar o braço", leave: "Deixar para depois" });
                    if (choice === "leave") return ctx.say("Ventilação", "Você recoloca a grelha. Fica para depois.");

                    ctx.injure("rightArm", 8, "laceration"); // metal enferrujado
                    ctx.give("chave_ventilacao");
                    ctx.setState("aberta");
                    ctx.advance(5);
                    return [
                        ["Ventilação", "A borda enferrujada corta seu antebraço. Você morde o lábio para não gritar."],
                        ["Ventilação", "Seus dedos alcançam algo frio: uma chave pequena, amarrada num barbante."],
                        ["Chave pequena", "Alguém escondeu essa chave com cuidado, num lugar onde ninguém procuraria."],
                    ];
                },
            },
        },
    ],
};
