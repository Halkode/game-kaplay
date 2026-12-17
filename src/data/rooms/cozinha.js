// Cozinha (primeiro andar). Tem duas variantes:
//   - devastada: o jogador pulou pela janela e caiu pelo telhado
//   - normal:    o jogador desceu pela escada e entrou pela sala
// A variante é escolhida toda vez que o jogador entra (resolve()).

import { CUTTING_ITEMS } from "../items.js";

// ── Objetos que existem nas duas variantes (mudam só de posição) ─────────────

const geladeira = {
    id: "geladeira", label: "Geladeira",
    w: 38, h: 62, color: "#7f8c8d",
    initial: "fechada",
    actions: ["Examinar", "Abrir"],
    on: {
        Examinar: [
            ["Geladeira", "Uma geladeira antiga, roncando sem parar. A borracha da porta está ressecada."],
            ["Geladeira", "Tem alguma coisa grudada na lateral, mas é só gordura velha."],
        ],
        Abrir(ctx) {
            if (ctx.state === "aberta") return "Está aberta. Só sobrou comida estragada.";
            ctx.setState("aberta");
            ctx.give("faca_cozinha");
            return [
                ["Geladeira", "A porta abre com um estalo de borracha descolando."],
                ["Geladeira", "Comida estragada, um pote de maionese e, na gaveta de legumes, uma faca enrolada num pano."],
                ["Faca", "Ninguém guarda faca na gaveta de legumes por acaso. Alguém escondeu ela aqui."],
            ];
        },
    },
};

const pia = {
    id: "pia", label: "Pia",
    w: 40, h: 30, color: "#2980b9",
    initial: "seca",
    actions: ["Examinar", "Usar"],
    on: {
        Examinar: "Uma pia de inox enferrujada. A torneira pinga sem ritmo, e cada gota soa alta demais no silêncio.",
        Usar(ctx) {
            ctx.advance(3);
            return [
                ["Pia", "Você abre a torneira. A água sai marrom por alguns segundos, depois clareia."],
                ["Pia", "Você bebe. Tem gosto de metal, mas ajuda com a garganta seca."],
            ];
        },
    },
};

const fogao = {
    id: "fogao", label: "Fogão",
    w: 40, h: 30, color: "#555555",
    initial: "apagado",
    actions: ["Examinar", "Usar"],
    on: {
        Examinar: [
            ["Fogão", "Todas as bocas apagadas. Uma delas está com a grade virada ao contrário."],
            ["Fogão", "Um cheiro fraco de gás. Pode ser um vazamento pequeno."],
        ],
        Usar: [
            ["Fogão", "Você gira o botão. Um clique, outro clique. Nada acende."],
            ["Fogão", "Dá para ouvir o gás saindo. Melhor não insistir."],
        ],
    },
};

const armario = {
    id: "armario", label: "Armário",
    w: 38, h: 65, color: "#4a3020",
    initial: "trancado",
    actions: ["Examinar", "Abrir"],
    on: {
        Examinar(ctx) {
            if (ctx.state === "aberto") return "Está aberto. Só sobraram panos velhos.";
            return [
                ["Armário", "Madeira escura, trancado. O trinco é mais novo que o armário, alguém colocou depois."],
                ["Armário", "Os parafusos estão frouxos. Com uma alavanca, dá para arrancar a dobradiça."],
            ];
        },
        Abrir(ctx) {
            if (ctx.state === "aberto") return "O armário já está aberto.";
            if (!ctx.hasAny(["perna_mesa", "fragmento_telha"])) {
                return [
                    ["Armário", "Você puxa a porta. Não abre."],
                    ["Armário", "A dobradiça está fraca. Com algo para fazer alavanca, abriria."],
                ];
            }
            ctx.setState("aberto");
            ctx.give("faca_cozinha");
            return [
                ["Armário", "Você encaixa a alavanca na dobradiça e força. A madeira range."],
                ["Armário", "O trinco salta. O armário abre."],
                ["Armário", "Dentro, entre panos velhos, uma faca de cozinha. Alguém deixou ela aqui de propósito."],
            ];
        },
    },
};

const portaSala = {
    id: "porta_sala", label: "Porta da sala", sprite: "porta_madeira",
    w: 24, h: 52, color: "#8b5e3c",
    initial: "fechada",
    actions: ["Examinar", "Usar"],
};

const at = (entity, x, y, extra = {}) => ({ ...entity, x, y, ...extra });

// ── Variante DEVASTADA (pulou pela janela) ───────────────────────────────────

const cozinhaDevastada = {
    id: "cozinha",
    name: "Cozinha (devastada)",
    wallColor: "#3a3028",
    wallSprite: "cozinha_devastada.parede",

    entities: [
        {
            id: "buraco_telhado", label: "Buraco no teto", sprite: "cozinha_devastada.buraco_telhado",
            x: 200, y: 50, w: 60, h: 20, color: "#1a1208",
            initial: "aberto",
            actions: ["Examinar"],
            on: {
                Examinar: [
                    ["Buraco no teto", "O buraco por onde você caiu. Lá em cima fica o quarto, agora fora de alcance."],
                    ["Buraco no teto", "Pelo buraco entra a luz da lua e um vento gelado."],
                ],
            },
        },
        {
            id: "mesa_quebrada", label: "Mesa quebrada", sprite: "cozinha_devastada.mesa_quebrada",
            x: 200, y: 120, w: 55, h: 22, color: "#5a3a1a",
            initial: "destruida",
            actions: ["Examinar", "Usar"],
            on: {
                Examinar: [
                    ["Mesa quebrada", "A mesa amorteceu sua queda. O tampo rachou bem no meio."],
                    ["Mesa quebrada", "Sem ela, você estaria bem pior. Ou nem estaria."],
                ],
                Usar: "Você tenta se apoiar nela. A madeira range e afunda. Não aguenta.",
            },
        },
        {
            id: "perna_mesa", label: "Perna da mesa", sprite: "cozinha_devastada.perna_mesa",
            x: 170, y: 148, w: 30, h: 8, color: "#6b4a2a", z: 120,
            actions: ["Examinar", "Pegar"],
            on: {
                Examinar: "Uma perna de mesa, de madeira maciça e pesada. Serviria de alavanca.",
                Pegar: (ctx) => ctx.pickUp("perna_mesa", "Você pega a perna da mesa. Firme e pesada, boa para fazer alavanca."),
            },
        },
        {
            id: "destrocos_telha", label: "Pedaço de telha", sprite: "cozinha_devastada.destrocos_telha",
            x: 140, y: 140, w: 20, h: 10, color: "#9a4a30", z: 121,
            actions: ["Examinar", "Pegar"],
            on: {
                Examinar: "Cacos de telha de cerâmica vermelha. Alguns têm a borda afiada.",
                Pegar: (ctx) => ctx.pickUp("fragmento_telha", "Você pega um caco afiado. Pode servir para cortar alguma coisa."),
            },
        },
        {
            id: "destrocos_telha2", label: "Caco de telha", sprite: "cozinha_devastada.destrocos_telha2",
            x: 240, y: 148, w: 18, h: 8, color: "#a85a38", z: 120,
            actions: ["Examinar", "Pegar"],
            on: {
                Examinar: "Um caco comprido e pontudo. Dá para se cortar fácil.",
                Pegar: (ctx) => ctx.pickUp("telha_pontiaguda", "Você enrola o caco pontudo na manga e guarda."),
            },
        },
        {
            id: "nota_chao", label: "Nota", sprite: "cozinha_devastada.nota_chao",
            x: 300, y: 150, w: 14, h: 10, color: "#e8e0c8", z: 150,
            initial: "unread",
            actions: ["Examinar"],
            on: {
                Examinar(ctx) {
                    if (ctx.state === "read") return "Você já leu essa nota.";
                    ctx.setState("read");
                    return [
                        ["Nota", "Amassada e manchada de água. A letra lembra a de alguém, mas você não sabe de quem."],
                        ["Nota", "\"Não use a porta principal. Câmera. Use a despensa: a parede do fundo cede.\""],
                        ["Nota", "A parede do fundo da despensa. É para lá que você precisa ir."],
                    ];
                },
            },
        },
        at(geladeira, 400, 95),
        at(pia, 520, 110),
        at(armario, 640, 92),
        at(fogao, 760, 110),
        {
            id: "porta_despensa", label: "Porta da despensa", sprite: "cozinha.porta_despensa",
            x: 860, y: 94, w: 24, h: 52, color: "#8b5e3c",
            initial: "amarrada",
            actions: ["Examinar", "Usar"],
            exit: {
                to: "quintal", ending: "despensa",
                text: "Você entra na despensa e empurra a parede do fundo. Ela cede, como a nota dizia.",
            },
            on: {
                Examinar(ctx) {
                    if (ctx.state === "aberta") return "A corda está cortada. A saída fica lá dentro.";
                    return [
                        ["Porta da despensa", "Uma porta simples, amarrada com uma corda grossa."],
                        ["Porta da despensa", "Só abre cortando a corda. Você precisa de algo afiado."],
                    ];
                },
                Usar(ctx) {
                    if (ctx.state === "aberta") return ctx.exit();
                    const tool = ctx.hasAny(CUTTING_ITEMS);
                    if (!tool) {
                        return [
                            ["Porta da despensa", "O nó está firme. Você puxa, mas não solta."],
                            ["Porta da despensa", "Algo afiado resolveria. Talvez um dos cacos de telha no chão."],
                        ];
                    }
                    ctx.setState("aberta");
                    ctx.advance(5);
                    return [
                        ["Porta da despensa", `Você corta a corda com ${ctx.itemWithArticle(tool)}. As fibras arrebentam uma a uma.`],
                        ["Porta da despensa", "A corda cai no chão. A porta está livre."],
                    ];
                },
            },
        },
        at(portaSala, 920, 94, {
            exit: {
                to: "sala", requires: "perna_mesa",
                lockedText: "Os escombros travam a porta. Você precisa de algo para fazer alavanca.",
                text: "Você força a porta com a perna da mesa. A madeira estala e cede.",
                arrivalTitle: "Sala", arrivalText: "A sala do primeiro andar, em silêncio.",
            },
        }),
    ],
};

// ── Variante NORMAL (entrou pela sala) ───────────────────────────────────────

const cozinhaNormal = {
    id: "cozinha",
    name: "Cozinha",
    wallColor: "#3a3028",

    entities: [
        at(geladeira, 100, 95),
        {
            id: "nota_geladeira", label: "Bilhete",
            x: 100, y: 80, w: 12, h: 8, color: "#f0e8a0", z: 120,
            initial: "unread",
            actions: ["Examinar"],
            on: {
                Examinar(ctx) {
                    if (ctx.state === "read") return "Você já leu esse bilhete.";
                    ctx.setState("read");
                    return [
                        ["Bilhete", "Um bilhete preso com ímã, escrito às pressas."],
                        ["Bilhete", "\"Se você está lendo isso, ainda há tempo. Não use as portas que eles trancaram.\""],
                        ["Bilhete", "\"Embaixo da mesa tem uma saída. Eles nunca encontraram.\""],
                    ];
                },
            },
        },
        at(fogao, 220, 110, { color: "#c0392b" }),
        at(pia, 340, 110),
        at(armario, 480, 92),
        {
            id: "mesa", label: "Mesa",
            x: 620, y: 108, w: 60, h: 40, color: "#8a5a2a",
            initial: "parada",
            actions: ["Examinar", "Usar"],
            on: {
                Examinar(ctx) {
                    if (ctx.state === "movida") return "A mesa já está afastada. O alçapão está à mostra.";
                    return [
                        ["Mesa", "Uma mesa de madeira pesada. Os pés deixaram marcas no chão, como se ela já tivesse sido arrastada antes."],
                        ["Mesa", "Embaixo dela, uma emenda no piso que não combina com o resto do assoalho."],
                    ];
                },
                Usar(ctx) {
                    if (ctx.state === "movida") return "A mesa já está de lado.";
                    ctx.setState("movida");
                    ctx.setState("visivel", "alcapao");
                    ctx.advance(5);
                    return [
                        ["Mesa", "Você empurra a mesa com o ombro. Ela arrasta devagar, centímetro por centímetro."],
                        ["Alçapão", "No chão, escondido pela mesa, um alçapão de madeira com uma argola de ferro."],
                        ["Alçapão", "Um ar frio sobe pelas frestas. Tem um espaço embaixo da casa."],
                    ];
                },
            },
        },
        {
            id: "alcapao", label: "Alçapão",
            x: 620, y: 148, w: 30, h: 12, color: "#2a1a0a",
            initial: "escondido", hiddenWhen: ["escondido"],
            actions: ["Examinar", "Usar"],
            // TODO: quando existir a cena do porão, trocar `to` para ela.
            exit: {
                to: "quintal", ending: "alcapao",
                text: "Você abre o alçapão. Uma escada de madeira desce no escuro até um túnel.",
            },
            on: {
                Examinar: [
                    ["Alçapão", "Uma tampa grossa com argola de ferro. Bem fechada, mas sem tranca."],
                    ["Alçapão", "Pelo frio que sobe, lá embaixo cabe uma pessoa."],
                ],
            },
        },
        {
            id: "porta_despensa", label: "Porta da despensa", sprite: "cozinha.porta_despensa",
            x: 760, y: 94, w: 24, h: 52, color: "#8b5e3c",
            initial: "trancada",
            actions: ["Examinar", "Usar"],
            exit: {
                to: "quintal", ending: "despensa",
                text: "Você entra na despensa e empurra a parede do fundo. Ela cede, como a fita dizia.",
            },
            on: {
                Examinar(ctx) {
                    if (ctx.state === "aberta") return "A porta está destrancada. A saída fica lá dentro.";
                    return [
                        ["Porta da despensa", "Uma porta estreita, fechada com um cadeado novo."],
                        ctx.has("chave_despensa")
                            ? ["Porta da despensa", "A chave da estante da sala deve servir."]
                            : ["Porta da despensa", "Sem a chave, não abre."],
                    ];
                },
                Usar(ctx) {
                    if (ctx.state === "aberta") return ctx.exit();
                    if (!ctx.has("chave_despensa")) {
                        return [
                            ["Porta da despensa", "Você puxa o cadeado. Não cede."],
                            ["Porta da despensa", "Alguém deve ter escondido a chave em algum lugar da casa."],
                        ];
                    }
                    ctx.setState("aberta");
                    ctx.advance(2);
                    return [
                        ["Porta da despensa", "A chave entra no cadeado e gira com esforço."],
                        ["Porta da despensa", "O cadeado cai no chão. A porta está livre."],
                    ];
                },
            },
        },
        {
            id: "janela", label: "Janela",
            x: 830, y: 72, w: 36, h: 28, color: "#a0bfcf",
            initial: "fechada",
            actions: ["Examinar"],
            on: {
                Examinar: [
                    ["Janela", "Uma janela pequena que dá para o jardim, com grade de ferro do lado de fora."],
                    ["Janela", "O jardim está escuro. Uma das barras está entortada, como se alguém tivesse forçado de fora."],
                ],
            },
        },
        at(portaSala, 900, 94, {
            exit: {
                to: "sala",
                text: "Você empurra a porta e volta para a sala.",
                arrivalTitle: "Sala", arrivalText: "De volta à sala.",
            },
        }),
    ],
};

export const cozinha = {
    id: "cozinha",
    resolve: (state) => (state.pathChoices.includes("window") ? cozinhaDevastada : cozinhaNormal),
};
