// Sala (primeiro andar). Saída para o quintal e porta da cozinha.

export const sala = {
    id: "sala",
    name: "Sala",
    wallColor: "#2a2218",

    entities: [
        {
            id: "porta_cozinha", label: "Porta da cozinha", sprite: "porta_madeira",
            x: 120, y: 94, w: 24, h: 52, color: "#8b5e3c",
            initial: "fechada",
            actions: ["Examinar", "Usar"],
            exit: {
                to: "cozinha",
                text: "Você abre a porta e entra na cozinha.",
                arrivalTitle: "Cozinha", arrivalText: "Cheiro de comida estragada.",
            },
        },
        {
            id: "interruptor", label: "Interruptor", sprite: "interruptor",
            x: 220, y: 94, w: 14, h: 14, color: "#555555",
            initial: "off",
            actions: ["Examinar", "Alternar_Luz"],
        },
        {
            id: "telefone", label: "Telefone",
            x: 340, y: 96, w: 18, h: 16, color: "#3a3020",
            initial: "mudo",
            actions: ["Examinar", "Usar"],
            on: {
                Examinar: [
                    ["Telefone", "Um telefone de parede. O fio não foi cortado: foi arrancado."],
                    ["Telefone", "O aparelho está arranhado, como se alguém tivesse insistido em usar mesmo assim."],
                ],
                Usar(ctx) {
                    const tries = ctx.count();
                    if (tries === 1) return "Silêncio total. Claro, o fio foi arrancado.";
                    if (tries === 2) {
                        return [
                            ["Telefone", "Você leva o fone ao ouvido de novo, mesmo sabendo que não faz sentido."],
                            ["Telefone", "Uma respiração. Lenta, regular. Alguém está ouvindo do outro lado."],
                            ["Telefone", "Antes que você diga qualquer coisa, a linha faz um clique. Silêncio."],
                        ];
                    }
                    return "Desta vez, nada. Nem a respiração.";
                },
            },
        },
        {
            id: "televisao", label: "Televisão",
            x: 460, y: 92, w: 44, h: 32, color: "#cccccc",
            initial: "estatica",
            colors: { desligada: "#202020" },
            actions: ["Examinar", "Usar"],
            on: {
                Examinar(ctx) {
                    if (ctx.state === "desligada") return "A tela está desligada. Você vê seu reflexo no vidro escuro.";
                    const tries = ctx.count();
                    if (tries === 1) return ctx.say("Televisão", "A tela chia com estática. Nenhum canal pega.");
                    if (tries === 2) {
                        return [
                            ["Televisão", "Você olha de novo. A estática pulsa num ritmo, como uma respiração."],
                            ["Televisão", "Por um instante, aparece a silhueta de uma pessoa. Depois, só estática."],
                            ["Televisão", "Você pisca. Nada. Só o seu reflexo no canto da tela."],
                        ];
                    }
                    ctx.setState("desligada");
                    return [
                        ["Televisão", "O chiado fica alto de repente, quase insuportável."],
                        ["Televisão", "A tela pisca e mostra uma palavra: \"SAIA\"."],
                        ["Televisão", "A televisão se apaga sozinha. A sala fica silenciosa demais."],
                    ];
                },
                Usar(ctx) {
                    if (ctx.state === "desligada") return "Você aperta o botão. A TV não liga mais.";
                    ctx.setState("desligada");
                    return "Você desliga a televisão. O silêncio que fica parece mais pesado.";
                },
            },
        },
        {
            id: "quadro_fotos", label: "Quadro de fotos",
            x: 600, y: 60, w: 30, h: 24, color: "#b09060",
            initial: "intacto",
            actions: ["Examinar"],
            on: {
                Examinar(ctx) {
                    if (ctx.flag("abriu_cofre") || ctx.flag("leu_diario_quarto_dois")) {
                        return [
                            ["Fotos na parede", "Várias fotos emolduradas. Você não reconhece ninguém, exceto uma pessoa."],
                            ["Fotos na parede", "A mulher da última foto é a mesma da fotografia do cofre."],
                            ["Fotos na parede", "Embaixo da foto, escrito à mão: \"F., antes de tudo\"."],
                            ["Fotos na parede", "Ela viveu nesta casa. Depois, alguém tentou apagar qualquer sinal dela."],
                        ];
                    }
                    return [
                        ["Fotos na parede", "Várias fotos emolduradas de pessoas que você não conhece."],
                        ["Fotos na parede", "Uma mulher aparece em três fotos. Nas duas primeiras ela sorri. Na última, não."],
                    ];
                },
            },
        },
        {
            id: "sofa", label: "Sofá",
            x: 720, y: 118, w: 65, h: 30, color: "#5a4030",
            initial: "intacto",
            actions: ["Examinar", "Usar"],
            on: {
                Examinar: [
                    ["Sofá", "Um sofá de couro gasto. Todas as almofadas estão com o zíper aberto."],
                    ["Sofá", "Cheiro de cigarro velho e de alguma coisa doce. Alguém passou muito tempo sentado aqui."],
                ],
                Usar(ctx) {
                    if (ctx.state === "revirado") return "Você já revirou as almofadas.";
                    ctx.setState("revirado");
                    ctx.setState("visivel", "cartao_visita");
                    return [
                        ["Sofá", "Você levanta as almofadas uma por uma. Na última, tem algo preso no forro rasgado."],
                        ["Cartão de visita", "Um cartão de visita cai no chão. Dá para ler o endereço: \"Rua das Acácias, 7, Subsolo\"."],
                        ["Cartão de visita", "No verso, um carimbo: \"CLÍNICA D.M. — AVALIAÇÃO PSIQUIÁTRICA PARTICULAR\"."],
                    ];
                },
            },
        },
        {
            id: "cartao_visita", label: "Cartão de visita",
            x: 750, y: 148, w: 12, h: 8, color: "#f0ece0", z: 120,
            initial: "oculto", hiddenWhen: ["oculto"],
            actions: ["Examinar", "Pegar"],
            on: {
                Examinar: "\"Rua das Acácias, 7, Subsolo. Clínica D.M.\" As mesmas iniciais dos relatórios.",
                Pegar: (ctx) => ctx.pickUp("cartao_dm", "Você guarda o cartão. Pode ser ali que tudo começou."),
            },
        },
        {
            id: "estante", label: "Estante",
            x: 860, y: 96, w: 38, h: 62, color: "#4a3018",
            initial: "intacto",
            actions: ["Examinar", "Usar"],
            on: {
                Examinar: [
                    ["Estante", "Fileiras de livros empoeirados. Quase nenhum tem título legível."],
                    ["Estante", "Um deles chama atenção: a lombada é lisa e tem uma borda de metal. Não é um livro de verdade."],
                ],
                Usar(ctx) {
                    if (ctx.state === "aberta") return "O livro oco está aberto e vazio.";
                    ctx.setState("aberta");
                    ctx.give("chave_despensa");
                    return [
                        ["Estante", "Você puxa o livro sem título. É oco, uma caixinha disfarçada."],
                        ["Chave da despensa", "Dentro, uma chave com etiqueta de papel: \"DESPENSA\". A letra parece de criança."],
                        ["Chave da despensa", "Alguém escondeu essa chave aqui para a pessoa certa encontrar."],
                    ];
                },
            },
        },
        {
            id: "porta_exterior", label: "Porta para o quintal",
            x: 920, y: 92, w: 26, h: 56, color: "#6b4020",
            initial: "trancada",
            actions: ["Examinar", "Usar"],
            exit: {
                to: "quintal", requires: "chave_despensa", ending: "porta_frente",
                lockedText: "Trancada. Para sair por aqui, você precisa de uma chave.",
                text: "A chave gira. A porta destranca com um clique pesado.",
            },
            on: {
                Examinar(ctx) {
                    if (ctx.flag("ouviu_gravacao")) {
                        return [
                            ["Porta da frente", "A porta da rua. A voz na fita falou da despensa, mas esta porta também é uma saída."],
                            ["Porta da frente", "Está trancada. Com a chave certa, abre."],
                        ];
                    }
                    return [
                        ["Porta da frente", "A porta da rua. Trancada."],
                        ["Porta da frente", "Para sair por aqui, você precisa encontrar a chave."],
                    ];
                },
            },
        },
    ],
};
