import { test } from "node:test";
import assert from "node:assert/strict";
import { ASSETS } from "../art/spec.mjs";
import { readPng, spriteFile, SPRITES_DIR } from "../scripts/art/lib.mjs";
import { checkImage } from "../scripts/art/pipeline.mjs";
import { PORTA } from "../src/systems/oliver.js";
import { ponteiros, oscilacao } from "../src/systems/relogio.js";

test("a janela usa o mesmo vão nas duas posições da porta", () => {
    const sprites = ASSETS.filter(a => a.palette === "quintal.hex");
    assert.equal(sprites.length, 4);
    for (const asset of sprites) {
        const img = readPng(spriteFile(asset));
        assert.deepEqual(checkImage(asset, img).errors, [], asset.name);
        if (asset.name.includes("porta")) {
            assert.deepEqual([img.width, img.height], [PORTA.w, PORTA.h]);
            assert.ok(img.data.every((v, i) => i % 4 !== 3 || v === 255));
        }
    }
});

test("o gramado é opaco em ambas as metades do quintal", () => {
    for (const n of [1, 2]) {
        const img = readPng(SPRITES_DIR + "/infancia/quintal_1994.parede." + n + ".png");
        const piso = img.data.subarray(img.width * 256 * 4);
        assert.ok(piso.every((v, i) => i % 4 !== 3 || v === 255));
    }
});

test("às 15h30 o ponteiro curto fica entre III e IV e o comprido aponta para VI", () => {
    assert.deepEqual(ponteiros(930), { hora: 105, minuto: 180 });
    assert.deepEqual(ponteiros(720), { hora: 0, minuto: 0 });
    assert.equal(oscilacao(0.5, false).posicao, 1);
    assert.ok(oscilacao(0.5, true).posicao < 1);
    assert.notEqual(oscilacao(0.49, false).sentido, oscilacao(0.51, false).sentido);
});
