// 1994 · Sala. A mamãe está na cozinha; o relógio do vovô; a porta para o quintal.

import { examinar } from "../../../systems/examesInfancia.js";
import { closeupRelogio } from "../../../systems/infancia.js";
import { talvezMontarLanterna } from "./comum.js";
import { animRelogio, animTv, ceuComNuvens } from "../../../systems/animInfancia.js";

export const sala1994 = {
    id: "sala_1994",
    name: "Sala",
    width: 1280,
    ambient: (k, h) => ceuComNuvens(k, h, { nuvens: 5, altura: 110 }),

    entities: [
        {
            id: "escada", label: "Escada", hotspot: true, sprite: null,
            x: 88, y: 185, w: 96, h: 186,
            actions: ["Examinar", "Usar"],
            exit: { to: "quarto_menino", text: "Você sobe a escada de volta para o quarto." },
            on: {
                Examinar(ctx) {
                    if (ctx.count() === 1) {
                        return examinar(ctx, "escada", [
                            ["Escada", "Uma sombra alta passa no alto da escada. Um adulto."],
                            ["Você", "Mas o papai está no trabalho. E a mamãe está na cozinha."],
                        ]);
                    }
                    return examinar(ctx, "escada", "A escada para o quarto. Não tem ninguém lá em cima. Tem?", { animar: false });
                },
            },
        },
        {
            id: "relogio", label: "Relógio do vovô",
            anim: animRelogio,
            x: 180, y: 182, w: 76, h: 248,
            actions: ["Examinar"],
            on: {
                Examinar: (ctx) => closeupRelogio(ctx.k, ctx.count() === 1 ? [
                    ["Relógio", "O relógio do vovô. Tique, taque. Ele diz que esse relógio nunca atrasou um minuto."],
                    ["Relógio", "Três e meia. O bolo sai às quatro."],
                ] : [
                    ["Relógio", "Tique... taque... Parece que o pêndulo está mais devagar agora."],
                ]),
            },
        },
        {
            id: "sofa", label: "Sofá",
            x: 340, y: 250, w: 240, h: 112,
            initial: "com_controle",
            actions: ["Examinar", "Procurar"],
            on: {
                Examinar: (ctx) => examinar(ctx, "sofa", "O sofá verde, com o paninho de crochê da vovó. Ninguém pode sentar no braço."),
                async Procurar(ctx) {
                    if (ctx.state !== "com_controle") return "Atrás do sofá só tem poeira. O Oliver não está aqui.";
                    ctx.setState("sem_controle");
                    ctx.give("pilhas");
                    ctx.sfx.pickup();
                    await examinar(ctx, "item.pilhas", [
                        ["Sofá", "Atrás do sofá, nada de Oliver. Mas embaixo da almofada está o controle da TV."],
                        ["Você", "Você tira as duas pilhas do controle. O papai vai ficar bravo."],
                    ]);
                    await talvezMontarLanterna(ctx);
                },
            },
        },
        {
            id: "tv", label: "Televisão",
            anim: animTv,
            x: 545, y: 226, w: 132, h: 160,
            initial: "desligada",
            actions: ["Examinar", "Usar"],
            on: {
                Examinar: (ctx) => examinar(ctx, "tv", "A TV nova, de 20 polegadas, com o vídeo-cassete embaixo. As fitas do Oliver estão todas fora da caixa."),
                async Usar(ctx) {
                    if (ctx.state === "chiando") {
                        ctx.setState("desligada");
                        return "Você desliga a TV. O silêncio que fica é pior.";
                    }
                    ctx.setState("chiando");
                    ctx.sfx.switchLight();
                    return examinar(ctx, "tv", [
                        ["Televisão", "Só chuvisco, em todos os canais."],
                        ["Televisão", "No meio do chiado, uma voz de criança conta bem devagar: \"...vinte e oito... vinte e nove...\""],
                        ["Você", "É a sua voz."],
                    ]);
                },
            },
        },
        {
            id: "cozinha", label: "Cozinha", hotspot: true, sprite: null,
            x: 640 + 198, y: 185, w: 96, h: 186,
            actions: ["Examinar", "Chamar"],
            on: {
                Examinar: (ctx) => examinar(ctx, "cozinha", "A porta da cozinha. Cheiro de bolo de cenoura e o rádio baixinho."),
                Chamar(ctx) {
                    if (ctx.count() === 1) return examinar(ctx, "mae", [
                        ["Mamãe", "Achou o Oliver? Não vai pra perto da cabana, hein. Já falei mil vezes."],
                        ["Mamãe", "E não demora, que o bolo já tá no forno!"],
                    ]);
                    return examinar(ctx, "mae", [["Mamãe", "Tô ocupada, filho. Vai brincar."]]);
                },
            },
        },
        {
            id: "janela", label: "Janela", hotspot: true, sprite: null,
            x: 640 + 387, y: 129, w: 150, h: 126,
            actions: ["Examinar"],
            on: { Examinar: (ctx) => examinar(ctx, "janela.sala", "O quintal, a cerca e, lá no fundo, a cabana. A porta dela está fechada.") },
        },
        {
            id: "porta_fundos", label: "Porta dos fundos", hotspot: true, sprite: null,
            x: 640 + 571, y: 185, w: 90, h: 186,
            actions: ["Usar"],
            exit: {
                to: "quintal_1994",
                text: "Você sai pela porta dos fundos. O sol bate no rosto.",
                arrivalTitle: "Quintal", arrivalText: "Ninguém no balanço. Ninguém no varal. A cabana espera lá no fundo.",
            },
        },
    ],
};
