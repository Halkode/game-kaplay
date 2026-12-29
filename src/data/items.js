// Catálogo de itens. O inventário guarda apenas o id; nome e descrição vêm daqui.
// Ícone: src/assets/sprites/itens/item.<id>.png (16x16). Sem arquivo → placeholder.

export const ITEMS = {
    // 1994
    lanterna:          { detalhe: "detalhe.item.lanterna", name: "Lanterna",           artigo: "a lanterna",         description: "A lanterna do papai. Sem pilha." },
    pilhas:            { detalhe: "detalhe.item.pilhas", name: "Pilhas",             artigo: "as pilhas",          description: "Duas pilhas pequenas, tiradas do controle da TV." },
    lanterna_acesa:    { detalhe: "detalhe.item.lanterna", name: "Lanterna com pilha", artigo: "a lanterna",         description: "Acende. Luz amarelinha e fraca." },
    carrinho_oliver:   { detalhe: "detalhe.item.carrinho_oliver", name: "Carrinho do Oliver", artigo: "o carrinho do Oliver", description: "Vermelho, com a tinta gasta de tanto brincar. Estava no chão da cabana." },

    chave_velha:       { name: "Chave velha",        artigo: "a chave velha",       description: "Enferrujada. Estava atrás de um livro da estante." },
    quadro_quarto:     { name: "Quadro", artigo: "o quadro",             description: "Pintura de 1987. No verso: \"Quando a porta não abre, a janela canta.\"" },
    chave_ventilacao:  { name: "Chave pequena", artigo: "a chave pequena",      description: "Amarrada a um barbante. Estava dentro da ventilação." },
    mapa_casa:         { name: "Mapa da casa", artigo: "o mapa da casa",       description: "Planta da casa. Há um X na despensa da cozinha e outro embaixo da mesa." },
    foto_data:         { name: "Foto com data", artigo: "a foto com data",      description: "Duas pessoas em frente à casa. No verso: dia 14." },
    relatorio_medico:  { name: "Relatório médico", artigo: "o relatório médico",   description: "\"ARQUIVADO — NÃO REABRIR\". O nome foi apagado." },
    fita_cassete:      { name: "Fita cassete", artigo: "a fita cassete",       description: "Preta, sem rótulo. Muito manuseada." },
    cartao_dm:         { name: "Cartão D.M.", artigo: "o cartão D.M.",        description: "\"Rua das Acácias, 7 — Subsolo. Clínica D.M.\"" },
    chave_despensa:    { name: "Chave da despensa", artigo: "a chave da despensa",  description: "Etiqueta de papel com letra de criança." },
    fragmento_telha:   { name: "Pedaço de telha", artigo: "o pedaço de telha", description: "Cerâmica vermelha, borda afiada." },
    telha_pontiaguda:  { name: "Caco de telha",      artigo: "o caco de telha",   description: "Um caco comprido e pontudo." },
    perna_mesa:        { name: "Perna da mesa", artigo: "a perna da mesa",      description: "Madeira maciça. Serve como alavanca." },
    faca_cozinha:      { name: "Faca de cozinha",    artigo: "a faca",             description: "Estava escondida de propósito." },
};

/** Itens que servem para cortar (corda da despensa, etc.). */
export const CUTTING_ITEMS = ["faca_cozinha", "fragmento_telha", "telha_pontiaguda"];

export function itemName(id) {
    return ITEMS[id]?.name ?? id;
}

/** Nome do item com artigo, para usar no meio da frase ("com o caco de telha"). */
export function itemWithArticle(id) {
    const it = ITEMS[id];
    if (!it) return id;
    return it.artigo ?? it.name.charAt(0).toLowerCase() + it.name.slice(1);
}
