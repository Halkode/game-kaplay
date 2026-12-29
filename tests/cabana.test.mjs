import { test } from "node:test";
import assert from "node:assert/strict";
import { vistas } from "../scripts/art/cabana.mjs";
import { readPng, SPRITES_DIR, crop } from "../scripts/art/lib.mjs";
import { PORTA } from "../src/systems/oliver.js";

test("foto, janelas, quintal, menu com luar e exame usam a mesma fachada", () => {
    for (const [path, esperado] of vistas()) {
        const atual = readPng(path);
        assert.deepEqual([atual.width, atual.height], [esperado.width, esperado.height]);
        assert.ok(Buffer.from(atual.data).equals(esperado.data), path + ": rode node scripts/art/cabana.mjs");
    }
});

test("a abertura troca apenas a folha e deixa intactos a janela e o batente", () => {
    const ler = id => readPng(SPRITES_DIR + "/infancia/" + id + ".png");
    const a = ler("quintal_1994.cabana");
    const b = ler("quintal_1994.cabana.aberta");
    let mudaram = 0;
    for (let i = 0; i < a.data.length; i++) {
        if (a.data[i] === b.data[i]) continue;
        const x = Math.floor(i / 4) % a.width;
        const y = Math.floor(i / (4 * a.width));
        assert.ok(x >= 92 && x < 138 && y >= 96 && y < 192);
        mudaram++;
    }
    assert.ok(mudaram > 0);
    const { x, y, w, h } = PORTA;
    const fundo = crop(ler("closeup.janela.quintal"), x, y, w, h);
    assert.deepEqual(fundo.data, ler("closeup.janela.porta.aberta").data);
});
