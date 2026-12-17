// 1994 · Quarto dos meninos. O capítulo começa aqui, no aniversário do Oliver.

import { closeupJanela, closeupCalendario } from "../../../systems/infancia.js";
import { talvezMontarLanterna } from "./comum.js";
import { animCalendario, animGuardaRoupa, animBau, ceuComNuvens } from "../../../systems/animInfancia.js";

export const quartoMenino = {
    id: "quarto_menino",
    name: "Quarto",
    width: 1280,
    ambient: (k, h) => ceuComNuvens(k, h, { nuvens: 5, altura: 110 }),

    // A primeira vez: o Oliver propõe o esconde-esconde e você espia.
    async onEnter(ctx) {
        if (ctx.flag("intro_infancia")) return;
        ctx.setFlag("intro_infancia");
        await ctx.chain([
            ["Oliver", "Hoje eu faço sete anos, então eu escolho a brincadeira."],
            ["Oliver", "Esconde-esconde! Você conta até trinta, de olho fechado."],
            ["Oliver", "E sem espiar, hein!"],
            ["Quarto", "Passinhos correndo pela escada. Lá embaixo, a porta dos fundos bate."],
        ]);
        const escolha = await ctx.choose("Esconde-esconde", "Você fecha os olhos e começa a contar.", {
            contar: "Contar direitinho",
            espiar: "Espiar pela janela",
        });
        if (escolha === "contar") {
            await ctx.chain([
                ["Você", "Um... dois... três... quatro..."],
                ["Você", "...dezesseis... dezessete..."],
                ["Quarto", "No dezessete, a curiosidade ganha. Você abre um olho e corre até a janela."],
            ]);
        }
        await closeupJanela(ctx.k, { comOliver: true });
        await ctx.chain([
            ["Você", "...vinte e nove, TRINTA! Lá vou eu!"],
            ["Você", "Lá dentro da cabana deve estar escuro. Vou precisar de uma lanterna."],
        ]);
    },

    entities: [
        {
            id: "beliche", label: "Beliche",
            x: 160, y: 190, w: 200, h: 236,
            actions: ["Examinar", "Procurar"],
            on: {
                Examinar: [
                    ["Beliche", "A cama de cima é do Oliver. Ele ganhou a de cima porque é o mais novo, e o mais novo sempre ganha tudo."],
                    ["Beliche", "O ursinho dele está lá em cima, de olho na porta."],
                ],
                Procurar(ctx) {
                    ctx.sfx.giggle();
                    return [
                        ["Você", "Você se abaixa e olha embaixo da cama. Só poeira e uma meia perdida."],
                        ["Quarto", "Mas uma risadinha soa bem perto. Como se ele estivesse aqui, no quarto."],
                    ];
                },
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
            id: "janela", label: "Janela", hotspot: true,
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
                Examinar: "O baú vermelho de brinquedos. As letras coladas na frente eram para formar os nomes de vocês dois, mas metade caiu.",
                async Abrir(ctx) {
                    if (ctx.state === "aberto") return "Só brinquedos. A lanterna você já pegou.";
                    ctx.setState("aberto");
                    ctx.sfx.door();
                    ctx.give("lanterna");
                    ctx.sfx.pickup();
                    await ctx.chain([
                        ["Baú", "Carrinho sem roda, bola murcha, o boneco de dinossauro... e a lanterna do papai!"],
                        ["Lanterna", "Você aperta o botão. Nada. Está sem pilha."],
                    ]);
                    await talvezMontarLanterna(ctx);
                },
            },
        },
        {
            id: "porta", label: "Porta", hotspot: true,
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
                async Examinar(ctx) {
                    if (ctx.count() === 1) return "O guarda-roupa grande. No espelho da porta, você e o pijama de foguete que você se recusa a tirar.";
                    ctx.setState("reflexo");
                    ctx.sfx.scare();
                    await new Promise((r) => ctx.k.wait(0.35, r));
                    ctx.setState("normal");
                    return [
                        ["Espelho", "Por um instante o reflexo não era você. Era um homem alto, cansado."],
                        ["Espelho", "Tinha os seus olhos."],
                    ];
                },
                Procurar(ctx) {
                    ctx.sfx.giggle();
                    return "Você abre a porta de uma vez: \"Achei!\". Só casacos. A risadinha agora parece vir lá de baixo.";
                },
            },
        },
    ],
};
