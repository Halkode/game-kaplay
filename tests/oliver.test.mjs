import { test } from "node:test";
import assert from "node:assert/strict";
import { PNG } from "pngjs";
import { ASSET_BY_NAME } from "../art/spec.mjs";
import { loadPalette, readPng, spriteFile } from "../scripts/art/lib.mjs";
import { checkImage } from "../scripts/art/pipeline.mjs";
import { poseOliver, PORTA, DURACAO_CORRIDA } from "../src/systems/oliver.js";

function imagem(nome) {
    const asset = ASSET_BY_NAME.get(nome);
    const img = readPng(spriteFile(asset));
    assert.deepEqual(checkImage(asset, img, loadPalette()).errors, [], nome);
    return img;
}

test("retratos e corrida têm quadros distintos, sem cortar os pés", () => {
    for (const [nome, colunas, linhas] of [["retrato", 2, 2], ["corrida", 4, 3]]) {
        const sheet = imagem("closeup.oliver." + nome);
        sheet.data = Buffer.from(sheet.data);
        const width = sheet.width / colunas, height = sheet.height / linhas;
        const frames = new Set();
        for (let i = 0; i < colunas * linhas; i++) {
            const frame = new PNG({ width, height });
            PNG.bitblt(sheet, frame, i % colunas * width, Math.floor(i / colunas) * height, width, height, 0, 0);
            frames.add(frame.data.toString("base64"));
            if (nome === "corrida") {
                const alpha = frame.data.filter((_, j) => j % 4 === 3);
                const pe = Math.floor(alpha.lastIndexOf(255) / width);
                assert.ok(pe === 61 || pe === 62, "pé desalinhado no quadro " + i);
            }
        }
        assert.equal(frames.size, colunas * linhas);
    }
});

test("baú e itens usam artes próprias na paleta de 1994", () => {
    for (const id of ["bau.aberto", "bau.fechado", "item.lanterna", "item.carrinho_oliver"]) {
        imagem("detalhe." + id);
    }
});

test("Oliver alcança a maçaneta antes da abertura e entra antes de a porta fechar", () => {
    const alcanca = poseOliver(2.95);
    assert.equal(alcanca.quadro, 11);
    assert.equal(alcanca.abertura, 0);
    assert.ok(Math.abs(alcanca.x + 19 - (PORTA.x + 5)) <= 2);
    const cruzando = poseOliver(3.65);
    assert.equal(cruzando.abertura, 1);
    assert.ok(cruzando.x > PORTA.x && cruzando.x < PORTA.x + PORTA.w);
    const fim = poseOliver(DURACAO_CORRIDA);
    assert.equal(fim.abertura, 0);
    assert.equal(fim.luz, 0);
});

test("a trajetória mantém escala e quadros válidos em diferentes taxas de atualização", () => {
    for (const fps of [15, 30, 60, 120]) {
        let anterior = poseOliver(0);
        for (let i = 1; i <= DURACAO_CORRIDA * fps; i++) {
            const p = poseOliver(i / fps);
            assert.ok(p.x >= anterior.x && p.y <= anterior.y);
            assert.ok(p.escala <= anterior.escala && p.escala > 0);
            assert.ok(p.quadro >= 0 && p.quadro < 12);
            assert.ok(p.luz === 1 || p.x > PORTA.x);
            anterior = p;
        }
    }
});
