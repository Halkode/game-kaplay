// Peças usadas pelas três salas de 1994.

/** Junta lanterna + pilhas numa lanterna que acende. */
export async function talvezMontarLanterna(ctx) {
    if (ctx.has("lanterna") && ctx.has("pilhas")) {
        ctx.take("lanterna");
        ctx.take("pilhas");
        ctx.give("lanterna_acesa");
        ctx.sfx.pickup();
        await ctx.chain([
            ["Lanterna", "Você enfia as pilhas na lanterna do papai e aperta o botão."],
            ["Lanterna", "Clique. Uma luz amarelinha, fraca, mas acende."],
        ]);
    }
}
