// 1994 · Quintal. A cabana, a trilha para a mata, e o velho perto da cerca.

import { examinar } from "../../../systems/examesInfancia.js";
import { closeupVelhoVislumbre, finalCabana } from "../../../systems/infancia.js";
import { ceuDia } from "../../../systems/ceuDia.js";
import { animArvore, animCabana, animVelho, animVaral } from "../../../systems/animInfancia.js";

export const quintal1994 = {
    id: "quintal_1994",
    name: "Quintal",
    width: 1280,
    ambient: (k) => ceuDia(k, comps => k.add([...comps, k.fixed(), k.z(-3), "tela"]), 640, 4),

    entities: [
        {
            id: "porta_casa", label: "Porta da casa", hotspot: true, sprite: null,
            x: 224, y: 181, w: 88, h: 138,
            actions: ["Usar"],
            exit: { to: "sala_1994", text: "Você volta para dentro de casa." },
        },
        {
            id: "varal", label: "Varal",
            anim: animVaral,
            x: 532, y: 154, w: 180, h: 60,
            actions: ["Examinar"],
            on: {
                Examinar: (ctx) => examinar(ctx, "varal", [
                    ["Varal", "As roupas balançam. A camiseta azul do Oliver, a do número 7, ainda está molhada."],
                ]),
            },
        },
        {
            id: "cabana", label: "Cabana",
            anim: animCabana,
            x: 640 + 196, y: 218, w: 232, h: 208, z: 40,
            initial: "fechada",
            actions: ["Examinar", "Entrar"],
            on: {
                Examinar: (ctx) => examinar(ctx, "cabana", [
                    ["Cabana", "A cabana velha do fundo do quintal. O papai diz que ela já estava aqui antes da casa."],
                    ["Cabana", "As tábuas estalam, mesmo sem vento. Parece que ela está respirando."],
                ]),
                async Entrar(ctx) {
                    if (!ctx.has("lanterna_acesa")) {
                        return ctx.has("lanterna")
                            ? "Você abre uma fresta. Lá dentro é escuro como de noite. A lanterna sem pilha não serve."
                            : "Você abre uma fresta. Lá dentro é escuro como de noite. Sem luz, você não entra.";
                    }
                    const escolha = await ctx.choose("Cabana", "A porta range. O escuro lá dentro parece estar esperando.", {
                        entrar: "Entrar com a lanterna",
                        nao: "Ainda não",
                    });
                    if (escolha !== "entrar") return "Você solta a porta. Ela fecha sozinha, devagar.";
                    ctx.setState("aberta");
                    ctx.sfx.door();
                    ctx.leave();
                    await finalCabana(ctx.k);
                },
            },
        },
        {
            id: "trilha", label: "Trilha", hotspot: true, sprite: null,
            x: 640 + 390, y: 300, w: 110, h: 120,
            actions: ["Examinar", "Seguir"],
            on: {
                Examinar: (ctx) => examinar(ctx, "trilha", [
                    ["Trilha", "Na terra da trilha tem pegadinhas pequenas, de tênis. Vão para a mata, não para a cabana."],
                    ["Você", ctx.flag("espiou_janela")
                        ? "Mas eu vi o Oliver entrar na cabana... Vi, não vi?"
                        : "Então de onde veio aquele barulho de porta?"],
                ]),
                Seguir: "A mata é proibida. Lá depois das árvores tem a caverna, e a mamãe diz que a caverna come criança.",
            },
        },
        {
            id: "velho", label: "Velho", z: 30,
            anim: animVelho,
            x: 640 + 470, y: 236, w: 60, h: 136,
            initial: "parado",
            hiddenWhen: ["sumiu"],
            actions: ["Examinar"],
            on: {
                async Examinar(ctx) {
                    await closeupVelhoVislumbre(ctx.k);
                    ctx.setState("sumiu");
                    return "Quando você pisca, ele não está mais lá. Só a cerca e a mata.";
                },
            },
        },
        {
            id: "arvore", label: "Balanço",
            anim: animArvore,
            x: 640 + 590, y: 196, w: 240, h: 330, z: 20,
            actions: ["Examinar"],
            on: { Examinar: (ctx) => examinar(ctx, "balanco", "O balanço que o papai pendurou na mangueira. Ainda está balançando um pouquinho, sem ninguém.") },
        },
    ],
};
