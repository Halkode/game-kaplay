// Quarto inicial (segundo andar). Onde o jogo começa.
//
// Cada entidade junta em um lugar só: posição/tamanho, visual (sprite ou cor de
// placeholder), estado inicial, ações do menu e a lógica (`on`).
// Sprite automático: src/assets/sprites/**/quarto_um.<id>.png (ver ASSETS.md).

import { playWindowJumpSequence } from "../../systems/cutscenes.js";

export const quartoUm = {
    id: "quarto_um",
    name: "Quarto",
    wallColor: "#2e3040",

    entities: [
        {
            id: "porta", label: "Porta", sprite: "porta_madeira",
            x: 120, y: 94, w: 24, h: 52, color: "#8b5e3c",
            initial: "fechada",
            actions: ["Examinar", "Usar"],
            exit: {
                to: "corredor", requires: "chave_velha",
                text: "Você gira a maçaneta devagar e sai para o corredor.",
                arrivalTitle: "Corredor", arrivalText: "O corredor está em silêncio. Cheiro de papel úmido.",
            },
            on: {
                Examinar: [
                    ["Porta", "Uma porta de madeira. A tinta está descascando nas bordas."],
                    ["Porta", "Há arranhões na madeira, como se alguém já tivesse tentado forçá-la por dentro."],
                    ["Fechadura", "É uma fechadura antiga. Pelo buraco da chave você não vê nada. Só escuro."],
                ],
                async Usar(ctx) {
                    if (ctx.state === "destrancada") return ctx.exit();

                    if (ctx.has("chave_velha")) {
                        ctx.setState("destrancada");
                        return [
                            ["Chave velha", "A chave entra com dificuldade. Suas mãos estão tremendo."],
                            ["Chave velha", "Um clique seco. A fechadura cede."],
                            ["Porta", "Destrancada. Agora é só sair."],
                        ];
                    }

                    const msgs = [
                        "A maçaneta não gira.",
                        "Você empurra com o ombro. A porta não cede, e o ombro reclama.",
                        "Continua trancada.",
                        "Forçar não vai resolver. Deve haver uma chave em algum lugar.",
                    ];
                    const tries = ctx.count();
                    const msg = msgs[Math.min(tries - 1, msgs.length - 1)];

                    if (tries === 2) {
                        ctx.advance(10);
                        const choice = await ctx.choose("Porta",
                            "Seu braço já dói. Continuar forçando pode machucar de verdade.",
                            { keep: "Forçar de novo", give_up: "Parar por enquanto" });
                        if (choice === "keep") {
                            ctx.advance(10);
                            ctx.injure("rightArm", 5, "bruise");
                            return ctx.say("Porta", "Você joga o peso contra a porta mais uma vez. Nada, só um hematoma novo.");
                        }
                        ctx.resetCount();
                        return ctx.say("Porta", "Você respira fundo e se afasta. Talvez exista outro jeito.");
                    }
                    if (tries >= 3) {
                        ctx.advance(15);
                        ctx.resetCount();
                    }
                    return ctx.say("Porta", msg);
                },
            },
        },
        {
            id: "interruptor", label: "Interruptor", sprite: "interruptor",
            x: 200, y: 92, w: 14, h: 14, color: "#555555",
            initial: "off",
            actions: ["Examinar", "Alternar_Luz"],
        },
        {
            id: "janela", label: "Janela",
            x: 360, y: 68, w: 40, h: 34, color: "#a0bfcf",
            initial: "fechada",
            actions: ["Examinar", "Abrir"],
            on: {
                Examinar: [
                    ["Janela", "Uma janela de guilhotina. Pelo vidro embaçado, uma noite sem lua."],
                    ["Janela", "Lá embaixo fica o telhado do primeiro andar. Parece firme, mas é longe."],
                ],
                async Abrir(ctx) {
                    ctx.setState("aberta");
                    await ctx.say("Você empurra a janela. Ela range, mas abre. Uma brisa fria corta o quarto.");
                    const choice = await ctx.choose("Janela",
                        "O telhado está três metros abaixo. Pular pode machucar, mas é uma saída.",
                        { jump: "Pular", close: "Fechar a janela" });
                    if (choice === "jump") {
                        ctx.leave();
                        playWindowJumpSequence(ctx.k, {});
                        return;
                    }
                    ctx.setState("fechada");
                    return ctx.say("Janela", "Você fecha a janela. Essa saída pode esperar.");
                },
            },
        },
        {
            id: "escrivaninha", label: "Escrivaninha",
            x: 430, y: 110, w: 30, h: 20, color: "#6b4c2a",
            initial: "intacto",
            actions: ["Examinar", "Usar"],
            on: {
                Examinar: [
                    ["Escrivaninha", "Uma escrivaninha de carvalho. As gavetas não têm puxador."],
                    ["Escrivaninha", "Em cima dela, uma xícara de café frio e um caderno aberto."],
                    ["Caderno", "\"Dia 3. Eles continuam lá fora. Não vou abrir. Escondi a chave na estante, atrás de um dos livros.\""],
                    ["Caderno", "\"Dia 7. Se eu não sair antes do amanhecer, a janela é a única saída. Mas o telhado...\""],
                ],
                async Usar(ctx) {
                    const choice = await ctx.choose("Escrivaninha",
                        "As gavetas estão emperradas e não têm puxador.",
                        { force: "Forçar as gavetas", leave: "Deixar quieto" });
                    if (choice === "force") {
                        ctx.advance(15);
                        return ctx.say("Escrivaninha", "Você puxa com força. Lascas de madeira entram nos seus dedos, e as gavetas não saem do lugar.");
                    }
                    return ctx.say("Escrivaninha", "Você deixa a escrivaninha como está.");
                },
            },
        },
        {
            id: "quadro", label: "Quadro",
            x: 600, y: 59, w: 30, h: 24, color: "#e3c87e",
            initial: "pendurado",
            actions: ["Examinar", "Pegar"],
            on: {
                Examinar: [
                    ["Quadro", "Uma pintura a óleo. Mostra um quarto escuro visto de fora, pela janela. É este quarto."],
                    ["Quadro", "A data no canto inferior: 1987. Alguém conhecia este lugar antes de você."],
                    ["Verso do quadro", "Colado atrás, um bilhete: \"Quando a porta não abre, a janela canta.\""],
                ],
                Pegar: (ctx) => ctx.pickUp("quadro_quarto", "Você tira o quadro da parede e leva com você. É pesado demais para ser só uma lembrança."),
            },
        },
        {
            id: "cama", label: "Cama",
            x: 560, y: 112, w: 52, h: 30, color: "#3a3060",
            initial: "arrumada",
            actions: ["Examinar", "Usar"],
            on: {
                Examinar: [
                    ["Cama", "Uma cama de solteiro. Os lençóis estão revirados. Alguém dormiu aqui recentemente."],
                    ["Cama", "Sob o travesseiro, você encontra uma fotografia."],
                    ["Fotografia", "Duas pessoas na frente desta mesma casa. No verso: \"Eles saberão o que fazer.\""],
                ],
                Usar(ctx) {
                    ctx.advance(30);
                    return "Você deita só por um momento. Quando abre os olhos, meia hora já passou.";
                },
            },
        },
        {
            id: "espelho", label: "Espelho",
            x: 780, y: 70, w: 20, h: 36, color: "#b0c8d4",
            initial: "intacto",
            actions: ["Examinar"],
            on: {
                async Examinar(ctx) {
                    const tries = ctx.count();
                    if (tries === 1) return "Você se olha. O rosto no espelho parece mais velho do que você lembrava.";
                    if (tries === 2) return "Você olha de novo. Por um instante, alguém aparece atrás de você no reflexo.";

                    const choice = await ctx.choose("Espelho",
                        "A figura no espelho não é você. É mais velha. Mais cansada.",
                        { face: "Encarar", ignore: "Desviar o olhar" });
                    if (choice === "face") {
                        ctx.advance(20);
                        return ctx.say("Espelho", "Você encara. O reflexo sorri. Parece o seu sorriso, mas você não sorriu.");
                    }
                    return ctx.say("Espelho", "Você desvia o olhar e não volta a olhar.");
                },
            },
        },
        {
            id: "estante", label: "Estante",
            x: 840, y: 102, w: 40, h: 36, color: "#4a3018",
            initial: "intacto",
            actions: ["Examinar", "Usar"],
            on: {
                // Abre o minigame da estante (scenes/bookshelf.js)
                Examinar: (ctx) => ctx.goTo("bookshelf"),
                async Usar(ctx) {
                    const choice = await ctx.choose("Estante",
                        "Livros antigos, cobertos de pó. Alguns parecem fora do lugar.",
                        { examine: "Mexer nos livros", leave: "Deixar" });
                    if (choice === "examine") return ctx.goTo("bookshelf");
                    return "Você deixa os livros onde estão.";
                },
            },
        },
    ],
};
