// Quarto dois (segundo andar). Onde "F." ficou isolada.
// Puzzle: diário (combinação 374) → quadro esconde o cofre → foto + relatório.
//         cama esconde a fita → rádio toca a gravação (pista da despensa).

export const quartoDois = {
    id: "quarto_dois",
    name: "Quarto Dois",
    wallColor: "#1e2a1e",

    entities: [
        {
            id: "interruptor", label: "Interruptor", sprite: "interruptor",
            x: 70, y: 94, w: 14, h: 14, color: "#555555",
            initial: "off",
            actions: ["Examinar", "Alternar_Luz"],
        },
        {
            id: "porta", label: "Porta", sprite: "porta_madeira",
            x: 150, y: 94, w: 24, h: 52, color: "#8b5e3c",
            initial: "fechada",
            actions: ["Examinar", "Usar"],
            exit: {
                to: "corredor",
                text: "Você sai do quarto.",
                arrivalTitle: "Corredor", arrivalText: "O corredor continua em silêncio.",
            },
        },
        {
            id: "calendario", label: "Calendário",
            x: 310, y: 58, w: 28, h: 22, color: "#d4c8a0",
            initial: "intacto",
            actions: ["Examinar"],
            on: {
                Examinar(ctx) {
                    ctx.setFlag("viu_calendario");
                    return [
                        ["Calendário", "Um calendário do ano passado, com quase todos os dias em branco."],
                        ["Calendário", "O dia 14 está circulado em vermelho. Dentro do círculo, uma palavra: \"NUNCA\"."],
                        ["Calendário", "A tinta vermelha é grossa demais para ser caneta."],
                    ];
                },
            },
        },
        {
            id: "janela_selada", label: "Janela selada",
            x: 380, y: 64, w: 36, h: 28, color: "#8098a8",
            initial: "selada",
            actions: ["Examinar", "Usar"],
            on: {
                Examinar: [
                    ["Janela selada", "Fita adesiva em todas as bordas, passada às pressas. Pelo lado de dentro."],
                    ["Janela selada", "Alguém não queria ser visto. Ou não queria deixar nada entrar."],
                ],
                Usar(ctx) {
                    if (ctx.state === "aberta") return "A fita já foi arrancada. O recado continua riscado na moldura.";
                    ctx.setState("aberta");
                    return [
                        ["Janela selada", "Você arranca a fita. Ela sai em pedaços e deixa cola no vidro."],
                        ["Janela selada", "Na moldura, riscado com algo afiado: \"ELES SABEM QUE VOCÊ ESTÁ AQUI\"."],
                        ["Janela selada", "Lá fora, só o jardim escuro. Mesmo assim, você sente que alguém está olhando."],
                    ];
                },
            },
        },
        {
            // Fica atrás do quadro; só aparece depois que o quadro é retirado.
            id: "cofre", label: "Cofre",
            x: 500, y: 80, w: 24, h: 20, color: "#3a3a3a",
            initial: "oculto", hiddenWhen: ["oculto"],
            actions: ["Examinar", "Usar"],
            on: {
                Examinar(ctx) {
                    if (ctx.state === "aberto") return "O cofre está aberto e vazio. O que havia dentro está com você.";
                    if (ctx.flag("leu_diario_quarto_dois")) return "Três discos. Você lembra da combinação do diário.";
                    return "Um cofre com três discos numerados. Sem a combinação, não abre.";
                },
                Usar(ctx) {
                    if (ctx.state === "aberto") return "Já está aberto.";
                    if (!ctx.flag("leu_diario_quarto_dois")) {
                        return [
                            ["Cofre", "Você gira os discos ao acaso. Nada."],
                            ["Cofre", "A combinação deve estar anotada em algum lugar deste quarto."],
                        ];
                    }
                    ctx.setState("aberto");
                    ctx.give("foto_data");
                    ctx.give("relatorio_medico");
                    ctx.setFlag("abriu_cofre");
                    return [
                        ["Cofre", "3, 7, 4. Um clique seco, e a porta do cofre abre."],
                        ["Fotografia", "Duas pessoas na frente da casa. No verso, uma data: dia 14."],
                        ["Fotografia", ctx.flag("viu_calendario")
                            ? "Dia 14, o mesmo dia circulado no calendário. Não é coincidência."
                            : "Dia 14. Essa data deve significar alguma coisa."],
                        ["Relatório médico", "Um relatório com carimbo: \"ARQUIVADO — NÃO REABRIR\". O nome foi apagado com tinta."],
                    ];
                },
            },
        },
        {
            id: "quadro", label: "Quadro na parede",
            x: 500, y: 80, w: 26, h: 22, color: "#b09060", z: 51,
            initial: "pendurado",
            actions: ["Examinar", "Pegar"],
            on: {
                Examinar: [
                    ["Quadro", "Uma aquarela desbotada de uma paisagem que você não reconhece."],
                    ["Quadro", "Está um pouco torto, como se algo atrás dele não deixasse encostar na parede."],
                ],
                async Pegar(ctx) {
                    ctx.setState("visivel", "cofre");
                    await ctx.pickUp(null);
                    return [
                        ["Quadro", "Você tira o quadro. Atrás dele, um cofre embutido na parede."],
                        ["Cofre", "Três discos com números. Falta descobrir a combinação."],
                    ];
                },
            },
        },
        {
            id: "cama", label: "Cama",
            x: 560, y: 110, w: 55, h: 32, color: "#2a2040",
            initial: "bagunçada",
            actions: ["Examinar", "Usar"],
            on: {
                Examinar: [
                    ["Cama", "Lençóis revirados e rasgados. Quem dormiu aqui não dormia tranquilo."],
                    ["Cama", "O colchão tem vários cortes retos. Alguém fez isso com uma faca, de propósito."],
                    ["Cama", "No corte maior, tem alguma coisa escura e dura, enfiada lá no fundo."],
                ],
                Usar(ctx) {
                    if (ctx.state === "revirada") return "Você já revirou o colchão. Não sobrou nada.";
                    ctx.setState("revirada");
                    ctx.setState("visivel", "fita_cassete");
                    ctx.advance(5);
                    return [
                        ["Cama", "Você vira o colchão. Está pesado e úmido, e você prefere não saber de quê."],
                        ["Cama", "Uma fita cassete cai no chão. Preta, sem etiqueta, amassada mas inteira."],
                    ];
                },
            },
        },
        {
            id: "fita_cassete", label: "Fita cassete",
            x: 580, y: 140, w: 12, h: 8, color: "#111111", z: 120,
            initial: "oculto", hiddenWhen: ["oculto"],
            actions: ["Examinar", "Pegar"],
            on: {
                Examinar: "Uma fita preta sem etiqueta. O plástico está cheio de marcas de dedo, de tanto ser segurado.",
                Pegar: (ctx) => ctx.pickUp("fita_cassete", "Você guarda a fita. Deve haver algo neste quarto que toque isso."),
            },
        },
        {
            id: "manchas_chao", label: "Manchas",
            x: 640, y: 150, w: 30, h: 8, color: "#5a2020",
            initial: "unexplained",
            actions: ["Examinar"],
            on: {
                Examinar(ctx) {
                    if (ctx.count() === 1) return "Manchas escuras no assoalho, velhas e cobertas de pó.";
                    return [
                        ["Manchas", "De perto, a forma fica clara: alguma coisa foi arrastada aqui."],
                        ["Manchas", "O rastro vai até a porta. Arrastaram algo, ou alguém, para fora deste quarto."],
                    ];
                },
            },
        },
        {
            id: "espelho_rachado", label: "Espelho rachado",
            x: 760, y: 66, w: 18, h: 32, color: "#7090a0",
            initial: "rachado",
            actions: ["Examinar"],
            on: {
                Examinar(ctx) {
                    const tries = ctx.count();
                    if (tries === 1) return "Um espelho rachado ao meio. Seu reflexo aparece partido em dois.";
                    if (tries === 2) return "Num dos pedaços, o quarto atrás de você aparece com a cama arrumada. Como era antes.";
                    return [
                        ["Espelho", "Você olha por tempo demais. Por um instante, o reflexo se atrasa em relação a você."],
                        ["Espelho", "Você desvia o olhar e não olha de novo."],
                    ];
                },
            },
        },
        {
            id: "mesa_diario", label: "Mesa",
            x: 820, y: 108, w: 32, h: 22, color: "#5a3a1a",
            initial: "intacto",
            actions: ["Examinar", "Usar"],
            on: {
                Examinar: [
                    ["Mesa", "Uma mesa pequena. Em cima, um copo seco e uma lamparina apagada."],
                    ["Diário", "Um diário aberto. A letra é tremida, escrita às pressas."],
                    ["Diário", "\"Dia 12. Eles vêm de madrugada. Troquei a combinação: 374. Só eu sei.\""],
                    ["Diário", "\"Dia 13. O médico de iniciais D.M. esteve aqui. Não deixei entrar. Amanhã me levam de qualquer forma.\""],
                ],
                Usar(ctx) {
                    if (ctx.flag("leu_diario_quarto_dois")) return ctx.say("Diário", "Você já leu o diário. A combinação era 374.");
                    ctx.setFlag("leu_diario_quarto_dois");
                    ctx.advance(10);
                    return [
                        ["Diário", "Você lê página por página. O tempo passa sem você perceber."],
                        ["Diário", "374. Deve ser a combinação do cofre."],
                        ["Diário", "\"Se alguém ler isso depois: procure o que está no cofre. Mostre para alguém de fora.\""],
                        ["Diário", "Você fecha o diário. O \"alguém\" que ela esperava é você."],
                    ];
                },
            },
        },
        {
            id: "radio", label: "Rádio",
            x: 880, y: 106, w: 24, h: 18, color: "#4a4030",
            initial: "desligado",
            actions: ["Examinar", "Usar"],
            on: {
                Examinar: [
                    ["Rádio", "Um rádio gravador dos anos 80. A entrada de fita parece funcionar."],
                    ["Rádio", "Está sem pilhas, mas ligado na tomada."],
                ],
                Usar(ctx) {
                    if (ctx.flag("ouviu_gravacao")) return "A fita acabou. O silêncio que ficou é pior do que a gravação.";
                    if (!ctx.has("fita_cassete")) {
                        return [
                            ["Rádio", "Você aperta Play. Nada."],
                            ["Rádio", "Não tem fita dentro."],
                        ];
                    }
                    // Momento narrativo central: aponta a saída pela despensa
                    ctx.setFlag("ouviu_gravacao");
                    ctx.take("fita_cassete");
                    ctx.setState("tocando");
                    ctx.advance(8);
                    return [
                        ["Rádio", "A fita encaixa. Você aperta Play. Um chiado longo."],
                        ["Voz", "\"Se você achou esta fita, também está preso aí. Eu fiquei no segundo quarto.\""],
                        ["Voz", "\"Não confie no médico de iniciais D.M. Ele trabalha para eles.\""],
                        ["Voz", "\"A saída real não é pela porta da frente. Tem uma passagem no fundo da despensa da cozinha.\""],
                        ["Voz", "\"Eu não consegui chegar lá. Você consegue. Por favor.\""],
                        ["Rádio", "A fita acaba. O rádio dá um clique e para. Você fica parado por um tempo."],
                        ["Rádio", "A despensa da cozinha. É para lá que você vai."],
                    ];
                },
            },
        },
    ],
};
