// 1994 · Quarto dos meninos. O capítulo começa aqui, no aniversário do Oliver.

import { examinar } from "../../../systems/examesInfancia.js";
import { escondeEsconde, closeupBau, closeupJanela, closeupCalendario } from "../../../systems/infancia.js";
import { talvezMontarLanterna } from "./comum.js";
import { animBeliche, animCalendario, animGuardaRoupa, animBau, ceuComNuvens } from "../../../systems/animInfancia.js";

export const quartoMenino = {
    id: "quarto_menino",
    name: "Quarto",
    width: 1280,
    ambient: (k, h) => ceuComNuvens(k, h, { nuvens: 5, altura: 110 }),

    // A primeira vez: o Oliver propõe o esconde-esconde e você decide se espia.
    async onEnter(ctx) {
        if (ctx.flag("intro_infancia")) return;
        ctx.setFlag("intro_infancia");
        await escondeEsconde(ctx);
    },

    entities: [
        {
            id: "beliche", label: "Beliche",
            anim: animBeliche,
            x: 160, y: 190, w: 200, h: 236,
            actions: ["Examinar", "Procurar"],
            on: {
                Examinar: (ctx) => examinar(ctx, "beliche", [
                    ["Beliche", "A cama de cima é do Oliver. Ele ganhou a de cima porque é o mais novo, e o mais novo sempre ganha tudo."],
                    ["Beliche", "O ursinho dele está lá em cima, de olho na porta."],
                ]),
                Procurar: (ctx) => examinar(ctx, "cama", [
                    ["Você", "Você se abaixa e olha embaixo da cama. Só poeira e uma meia perdida."],
                    ["Quarto", "Mas uma risadinha soa bem perto. Como se ele estivesse aqui, no quarto."],
                ]),
            },
        },
        {
            id: "calendario", label: "Calendário",
            anim: animCalendario,
            x: 300, y: 92, w: 52, h: 68,
            actions: ["Examinar"],
            on: { Examinar: (ctx) => closeupCalendario(ctx.k) },
        },
        {
            id: "janela", label: "Janela", hotspot: true, sprite: null,
            x: 440, y: 128, w: 136, h: 128,
            actions: ["Examinar"],
            on: { Examinar: (ctx) => closeupJanela(ctx.k) },
        },
        {
            id: "bau", label: "Baú de brinquedos",
            anim: animBau,
            x: 580, y: 262, w: 112, h: 84,
            initial: "fechado",
            actions: ["Examinar", "Abrir"],
            on: {
                Examinar: (ctx) => closeupBau(ctx),
                async Abrir(ctx) {
                    await closeupBau(ctx, true);
                    await talvezMontarLanterna(ctx);
                },
            },
        },
        {
            id: "porta", label: "Porta", hotspot: true, sprite: null,
            x: 640 + 124, y: 185, w: 104, h: 186,
            actions: ["Usar"],
            exit: {
                to: "sala_1994",
                text: "Você desce a escada pulando os degraus, do jeito que a mamãe não deixa.",
                arrivalTitle: "Sala", arrivalText: "A sala cheira a bolo. Da cozinha, a mamãe cantarola.",
            },
        },
        {
            id: "guarda_roupa", label: "Guarda-roupa",
            anim: animGuardaRoupa,
            x: 640 + 470, y: 186, w: 156, h: 240,
            initial: "normal",
            actions: ["Examinar", "Procurar"],
            on: {
                Examinar(ctx) {
                    const primeira = ctx.count() === 1;
                    const texto = primeira
                        ? "O guarda-roupa grande. No espelho da porta, você e o pijama de foguete que você se recusa a tirar."
                        : [
                            ["Espelho", "Por um instante o reflexo não era você. Era um homem alto, cansado."],
                            ["Espelho", "Tinha os seus olhos."],
                        ];
                    return examinar(ctx, "espelho", texto, { animar: !primeira });
                },
                Procurar: (ctx) => examinar(ctx, "casacos",
                    'Você abre a porta de uma vez. "Achei!" Só casacos. A risadinha agora parece vir lá de baixo.'),
            },
        },
    ],
};
