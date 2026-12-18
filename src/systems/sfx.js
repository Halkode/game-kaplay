// Sons sintetizados na hora com Web Audio — nenhum arquivo de áudio necessário.
//
// O jogo não tinha som nenhum. Aqui ficam efeitos curtos (clique, passar o mouse,
// letras do diálogo, porta, pegar item, susto) e um zumbido ambiente baixo que dá
// a sensação de casa vazia à noite. Tudo respeita gameState.settings.sound.

import { gameState } from "../core/state.js";

let ctx = null;
let master = null;
let ambience = null;

function audio() {
    if (!gameState.settings.sound) return null;
    if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.5;
        master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
}

/** Chamado dentro de um toque/clique real do navegador: celulares só liberam áudio assim. */
export function unlockAudio() {
    audio();
}

function tone({ freq = 440, type = "square", dur = 0.06, vol = 0.12, slide = 0, delay = 0 }) {
    const a = audio();
    if (!a) return;
    const t = a.currentTime + delay;
    const osc = a.createOscillator();
    const g = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
}

function noise({ dur = 0.2, vol = 0.15, filter = 1200, type = "lowpass", delay = 0 }) {
    const a = audio();
    if (!a) return;
    const t = a.currentTime + delay;
    const len = Math.max(1, Math.floor(a.sampleRate * dur));
    const buf = a.createBuffer(1, len, a.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = a.createBufferSource();
    src.buffer = buf;
    const f = a.createBiquadFilter();
    f.type = type;
    f.frequency.value = filter;
    const g = a.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(master);
    src.start(t);
}

export const sfx = {
    hover() { tone({ freq: 880, type: "triangle", dur: 0.03, vol: 0.04 }); },
    click() { tone({ freq: 520, type: "square", dur: 0.05, vol: 0.06, slide: -200 }); },
    open() { tone({ freq: 300, type: "triangle", dur: 0.09, vol: 0.08, slide: 240 }); },
    close() { tone({ freq: 420, type: "triangle", dur: 0.08, vol: 0.07, slide: -220 }); },
    /** Letra do diálogo: pitch varia um pouco para não soar como metralhadora. */
    blip() { tone({ freq: 190 + Math.random() * 40, type: "square", dur: 0.025, vol: 0.035 }); },
    pickup() {
        tone({ freq: 660, type: "square", dur: 0.07, vol: 0.07 });
        tone({ freq: 990, type: "square", dur: 0.1, vol: 0.07, delay: 0.07 });
    },
    passo(intensidade, delay = 0) {
        tone({ freq: 135, type: "sine", slide: -60, dur: 0.13, vol: 0.18 * intensidade, delay });
        noise({ filter: 850, dur: 0.09, vol: 0.24 * intensidade, delay });
    },
    madeira() {
        noise({ dur: 0.45, filter: 640, vol: 0.09 });
        tone({ type: "triangle", freq: 184, slide: -74, dur: 0.55, vol: 0.045 });
        tone({ type: "triangle", freq: 139, slide: 28, dur: 0.25, delay: 0.18, vol: 0.03 });
    },
    tecido() {
        noise({ dur: 0.45, filter: 1600, vol: 0.08 });
        noise({ dur: 0.35, filter: 950, vol: 0.09, delay: 0.19 });
    },
    chiado() { noise({ dur: 1.2, type: "bandpass", filter: 3400, vol: 0.13 }); },
    gota() { tone({ freq: 540, type: "sine", dur: 0.09, vol: 0.048, slide: 370 }); },
    door() { noise({ dur: 0.35, vol: 0.18, filter: 500 }); tone({ freq: 90, type: "sawtooth", dur: 0.3, vol: 0.05, slide: -30 }); },
    locked() { noise({ dur: 0.08, vol: 0.2, filter: 2500, type: "bandpass" }); noise({ dur: 0.08, vol: 0.2, filter: 2500, type: "bandpass", delay: 0.11 }); },
    thud() { noise({ dur: 0.4, vol: 0.35, filter: 220 }); tone({ freq: 70, type: "sine", dur: 0.4, vol: 0.25, slide: -40 }); },
    scare() { tone({ freq: 140, type: "sawtooth", dur: 0.7, vol: 0.08, slide: 400 }); noise({ dur: 0.6, vol: 0.1, filter: 3000, type: "highpass" }); },
    /** Risadinha de criança, abafada (vem de algum lugar da casa). */
    giggle() {
        [0, 0.11, 0.2, 0.31, 0.4].forEach((d, i) => tone({ freq: 620 + (i % 2) * 90 + Math.random() * 30, type: "triangle", dur: 0.07, vol: 0.05, slide: -120, delay: d }));
    },
    tick() { noise({ dur: 0.02, vol: 0.12, filter: 3000, type: "bandpass" }); },
    // tique-taque baixinho do relógio da sala (alternando o tom)
    relogio(taque) { noise({ dur: 0.018, vol: 0.05, filter: taque ? 2200 : 3200, type: "bandpass" }); },
    switchLight() { tone({ freq: 1400, type: "square", dur: 0.015, vol: 0.08 }); noise({ dur: 0.04, vol: 0.1, filter: 4000, type: "highpass" }); },
};

/** Zumbido ambiente: dois osciladores graves levemente desafinados + chiado bem baixo. */
export function startAmbience() {
    const a = audio();
    if (!a || ambience) return;
    const g = a.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.05, a.currentTime + 3);
    g.connect(master);
    const oscs = [55, 55.7, 110.3].map((f, i) => {
        const o = a.createOscillator();
        o.type = i === 2 ? "sine" : "triangle";
        o.frequency.value = f;
        const og = a.createGain();
        og.gain.value = i === 2 ? 0.25 : 0.6;
        o.connect(og).connect(g);
        o.start();
        return o;
    });
    ambience = { g, oscs };
}

export function stopAmbience() {
    if (!ambience || !ctx) return;
    const { g, oscs } = ambience;
    g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
    oscs.forEach((o) => o.stop(ctx.currentTime + 0.6));
    ambience = null;
}
