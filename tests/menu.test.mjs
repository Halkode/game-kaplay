import { test } from "node:test";
import assert from "node:assert/strict";
import { ASSETS } from "../art/spec.mjs";
import { readPng, spriteFile } from "../scripts/art/lib.mjs";
import { checkImage } from "../scripts/art/pipeline.mjs";
import { deriva, LUA } from "../src/scenes/luar.js";

test("as dez camadas do luar têm paleta, tamanho e transparência corretos", () => {
    const camadas = ASSETS.filter(a => a.palette === "luar.hex");
    assert.equal(camadas.length, 10);
    for (const a of camadas) {
        const img = readPng(spriteFile(a));
        assert.deepEqual(checkImage(a, img).errors, [], a.name);
        if (a.name === "menu.cheia") assert.equal(img.width, LUA.raio * 2);
    }
});

test("a nuvem volta pelo outro lado só depois de sair da margem do parallax", () => {
    for (const [x, velocidade, largura] of [[-100, 2, 226], [427, 8, 194]]) {
        const pos = t => deriva(x, t, velocidade, largura, 672);
        const volta = (672 - x) / velocidade;
        assert.equal(pos(0), x);
        assert.equal(pos(volta - 0.01), 672);
        assert.equal(pos(volta), -largura);
        assert.equal(pos((672 + largura) / velocidade), x);
    }
});
