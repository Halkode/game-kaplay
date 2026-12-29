import { test } from "node:test";
import assert from "node:assert/strict";
import { ASSETS, ASSET_BY_NAME } from "../art/spec.mjs";
import { loadPalette, readPng, spriteFile } from "../scripts/art/lib.mjs";
import { checkImage } from "../scripts/art/pipeline.mjs";

function validar(nome) {
    const asset = ASSET_BY_NAME.get(nome);
    assert.ok(asset, nome);
    const img = readPng(spriteFile(asset));
    const { errors } = checkImage(asset, img, loadPalette());
    assert.deepEqual(errors, [], nome + ": " + errors.join(", "));
    return img;
}

test("os exames de 1994 preenchem a moldura com ilustrações distintas", () => {
    const cenas = [
        "beliche", "cama", "espelho", "espelho.adulto", "casacos",
        "escada", "sofa", "tv", "cozinha", "mae", "janela.sala",
        "varal", "cabana", "trilha", "balanco",
    ];
    const imagens = new Set();
    for (const id of cenas) {
        const { width, height, data } = validar("detalhe." + id);
        assert.deepEqual([width, height], [150, 96], id);
        assert.ok(data.every((c, i) => i % 4 !== 3 || c === 255), id);
        imagens.add(Buffer.from(data).toString("base64"));
    }
    assert.equal(imagens.size, cenas.length);
});

test("as pilhas têm duas silhuetas separadas e fundo transparente", () => {
    const { data, width, height } = validar("detalhe.item.pilhas");
    const meio = Math.floor(height / 2) * width;
    const linha = Array.from({ length: width }, (_, x) => data[4 * (meio + x) + 3] ? "1" : "0");
    assert.match(linha.join(""), /^0+1+0+1+0+$/);
});

test("os móveis, estados e ícones de 1994 seguem a paleta da casa", () => {
    for (const asset of ASSETS.filter(a => a.palette === "casa1994.hex")) validar(asset.name);
});
