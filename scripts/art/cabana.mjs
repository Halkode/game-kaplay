// Execute "node scripts/art/cabana.mjs" após editar art/fontes/cabana.png.
// As placas de fundo ficam fora do bundle. O jogo carrega só os PNGs finais.
import { ART_DIR, SPRITES_DIR, createImage, crop, loadPalette, quantize, readPng, resizeMode, writePng } from "./lib.mjs";
import { PORTA } from "../../src/systems/oliver.js";
import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";

const fonte = nome => readPng(ART_DIR + "/fontes/" + nome + ".png");
const arquivo = nome => SPRITES_DIR + "/" + (nome.startsWith("menu.") || nome === "intro.foto" ? "menu/" : "infancia/") + nome + ".png";
const ler = nome => readPng(arquivo(nome));

function colar(dest, src, x, y, escala = 1) {
    for (let j = 0; j < src.height * escala; j++) {
        for (let i = 0; i < src.width * escala; i++) {
            const p = (Math.floor(j / escala) * src.width + Math.floor(i / escala)) * 4;
            if (src.data[p + 3]) dest.data.set(src.data.subarray(p, p + 4), ((y + j) * dest.width + x + i) * 4);
        }
    }
}

// O puxador fica sempre à esquerda. A folha gira sobre a borda direita.
function vao(w, h) {
    const porta = createImage(w, h);
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const batente = x >= w - 3 || y < 3 || y === h - 1;
            porta.data.set(batente ? [43, 29, 38, 255] : [26, 18, 32, 255], (y * w + x) * 4);
        }
    }
    return porta;
}

export function vistas() {
    const modelo = fonte("cabana");
    const saida = new Map();
    const incluir = (nome, img) => saida.set(arquivo(nome), img);
    // Nas reduções, agrupar a madeira em blocos da paleta antes do zoom 2×.
    const madeira = loadPalette(ART_DIR + "/casa1994.hex");
    const reduzir = (w, h) => {
        const img = createImage(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const sx = i => Math.round(i * modelo.width / w);
            const sy = i => Math.round(i * modelo.height / h);
            const rgb = [0, 0, 0];
            let n = 0;
            for (let j = sy(y); j < sy(y + 1); j++) for (let i = sx(x); i < sx(x + 1); i++) {
                const p = (j * modelo.width + i) * 4;
                if (!modelo.data[p + 3]) continue;
                for (let c = 0; c < 3; c++) rgb[c] += modelo.data[p + c];
                n++;
            }
            if (2 * n < (sx(x + 1) - sx(x)) * (sy(y + 1) - sy(y))) continue;
            img.data.set([...madeira.nearest(...rgb.map(v => Math.round(v / n))), 255], (y * w + x) * 4);
        }
        return img;
    };
    const lembranca = img => quantize(img, loadPalette(ART_DIR + "/infancia.hex"));
    const quintal = createImage(232, 208);
    colar(quintal, reduzir(110, 100), 6, 6, 2);
    incluir("quintal_1994.cabana", quintal);
    const aberta = crop(quintal, 0, 0, 232, 208);
    colar(aberta, vao(46, 96), 92, 96);
    colar(aberta, resizeMode(crop(quintal, 92, 96, 46, 96), 3, 96), 135, 96);
    incluir("quintal_1994.cabana.aberta", aberta);
    // Recorte na resolução original para conservar os veios e as ferragens.
    incluir("detalhe.cabana", crop(modelo, 22, 88, 150, 96));

    const vista = fonte("vista");
    colar(vista, reduzir(82, 74), 342, 94, 2);
    const { x, y, w, h } = PORTA;
    incluir("closeup.janela.porta", crop(vista, x, y, w, h));
    const escuro = vao(w, h);
    incluir("closeup.janela.porta.aberta", escuro);
    const fundo = crop(vista, 0, 0, vista.width, vista.height);
    colar(fundo, escuro, x, y);
    incluir("closeup.janela.quintal", fundo);

    // As molduras são independentes da paisagem. Recortar antes de reduzir
    // evita esticar a fachada para preencher uma janela mais estreita.
    const dia = createImage(640, 360);
    colar(dia, crop(ler("closeup.janela.ceu"), 0, 0, 640, 220), 0, 0);
    colar(dia, vista, 0, 0);
    const quarto = ler("quarto_menino.parede.1");
    const sala = ler("sala_1994.parede.2");
    const exame = ler("detalhe.janela.sala");
    const paisagem = (sx, sy, sw, sh, largura, altura) => resizeMode(crop(dia, sx, sy, sw, sh), largura, altura);
    const baixo = paisagem(58, 0, 482, 340, 108, 77);
    for (const [x1, x2] of [[23, 70], [77, 130]]) {
        for (const [y1, y2] of [[0, 15], [22, 77]]) {
            colar(exame, lembranca(crop(baixo, x1 - 23, y1, x2 - x1, y2 - y1)), x1, y1);
        }
    }
    incluir("detalhe.janela.sala", exame);
    for (const [dest, dx, dy, largura, altura] of [[quarto, 379, 72, 122, 114], [sala, 320, 74, 134, 110]]) {
        const h = Math.round(410 * altura / largura);
        const recorte = createImage(410, h);
        const margem = Math.max(0, h - 360);
        if (margem) colar(recorte, crop(dia, 136, 0, 410, margem), 0, 0);
        colar(recorte, crop(dia, 136, 0, 410, h - margem), 0, margem);
        const janela = resizeMode(recorte, largura, altura);
        const meio = largura / 2;
        colar(dest, janela, dx, dy);
        const madeira = crop(ler("closeup.janela.moldura"), 200, 75, 1, 1);
        for (let j = 0; j < altura; j++) {
            for (let i = 0; i < largura; i++) {
                if ((i >= meio - 3 && i < meio + 3) || (j >= 19 && j < 24))
                    colar(dest, madeira, dx + i, dy + j);
            }
        }
    }
    incluir("quarto_menino.parede.1", quarto);
    incluir("sala_1994.parede.2", sala);

    const foto = ler("intro.foto");
    const trecho = fonte("foto-fundo");
    colar(foto, trecho, 240, 63);
    const mini = lembranca(reduzir(50, 45));
    // A cerca e o arbusto ficam na frente, como no instante da foto.
    for (let j = 0; j < mini.height; j++) {
        for (let i = 0; i < mini.width; i++) {
            if ((j >= 38 && i < 28) || (i >= 29 && j > 26 + Math.max(0, 41 - i) * 0.7))
                mini.data[(j * mini.width + i) * 4 + 3] = 0;
        }
    }
    colar(foto, mini, 244, 69);
    incluir("intro.foto", foto);

    // O menu com paralaxe pode ser integrado separadamente do capítulo.
    if (existsSync(arquivo("menu.campo"))) {
        const campo = ler("menu.campo");
        const luar = loadPalette(ART_DIR + "/luar.hex");
        const noite = reduzir(30, 27);
        for (let i = 0; i < noite.data.length; i += 4) {
            const luz = (noite.data[i] + noite.data[i + 1]) / 460;
            noite.data.set(luar.nearest(7 + 55 * luz, 14 + 85 * luz, 33 + 126 * luz), i);
        }
        colar(campo, crop(campo, 577, 102, 30, 20), 545, 102);
        colar(campo, noite, 543, 96);
        incluir("menu.campo", campo);
    }
    return saida;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    for (const [file, img] of vistas()) writePng(file, img);
}
