import { UI_W, UI_H } from "./../config/game.js";
/**
 * Sistema de cutscenes cinemáticas.
 * Gerencia sequências de eventos, diálogos, animações e transições.
 */

import { gameState } from "../core/state.js";
import { showDialog, showDialogChain } from "../ui/dialog.js";
import { flashScreen, shakeCamera } from "./animations.js";
import { injurePart, getInjurySummary } from "./injuries.js";
import { resolveSprite } from "../assets/loader.js";
import { advanceTime } from "./timeAndLight.js";

/**
 * Sequência cinemática: Pulo pela janela
 * 
 * O jogador se aproxima, abre a janela, pula, fade escuro, diálogo de impacto.
 * Termina com transição para a cozinha.
 * 
 * @param {object} k — instância Kaplay
 * @param {object} stateContext — contexto da cena
 */
export function playWindowJumpSequence(k, stateContext) {
    stateContext.inDialog = true;

    const windowOverlay = _createWindowOverlay(k);

    showDialog(
        k,
        "Janela",
        "Você vai até a janela devagar. O assoalho range a cada passo. Lá fora, só escuro.",
        () => {
            stateContext.inDialog = false;

            // Animar câmera se movendo para a direita (onde está a janela)
            const startTime = k.time();
            const duration = 1.2; // segundos
            let camX = k.getCamPos().x;
            let animFinished = false;

            const animUpdate = k.onUpdate(() => {
                const elapsed = k.time() - startTime;
                if (elapsed >= duration) {
                    animUpdate.cancel();
                    animFinished = true;
                    // Animar a abertura da janela no overlay
                    _animateWindowOpening(k, windowOverlay, stateContext);
                    return;
                }
                camX += 60 * k.dt();
                k.setCamPos(camX, k.getCamPos().y);
            });
        }
    );
}

/**
 * Cria um overlay com o sprite detalhado da janela.
 * Mostra a janela fechada, depois abre.
 */
function _createWindowOverlay(k) {
    const overlay = k.add([
        k.rect(UI_W, UI_H),
        k.pos(0, 0),
        k.fixed(),
        k.color(0, 0, 0),
        k.opacity(0),
        k.z(5000),
    ]);

    // Sprite da janela fechada redimensionado para caber exatamente no canvas.
    // As imagens são 1024×1024 — sem width/height explícitos o Kaplay renderiza
    // no tamanho nativo, causando overflow massivo no canvas de 240×160.
    const sprite = resolveSprite("cena_janela", "fechada");
    const windowSprite = sprite
        ? overlay.add([k.sprite(sprite, { width: UI_W, height: UI_H }), k.pos(0, 0), k.fixed()])
        : null;

    // Armazenar referência para animação
    overlay.windowSprite = windowSprite;

    // Fade in suave do overlay
    k.tween(0, 0.8, 0.4, (v) => {
        if (overlay.exists()) overlay.opacity = v;
    }, k.easings.easeInQuad);

    return overlay;
}

/**
 * Anima a abertura da janela e continua a sequência.
 */
function _animateWindowOpening(k, windowOverlay, stateContext) {
    stateContext.inDialog = true;

    showDialogChain(
        k,
        [
            { title: "Janela", content: "Não dá mais para esperar. Se a porta não abre, sai por aqui." },
            { title: "Janela", content: "Você força o trinco. As duas folhas se abrem para fora, rangendo." },
            { title: "Janela", content: "Um vento gelado entra no quarto. A janela está aberta." },
        ],
        () => {
            stateContext.inDialog = false;

            // Trocar sprite da janela fechada para aberta, preservando dimensões.
            // Destruímos o sprite antigo e adicionamos o novo com as mesmas dimensões
            // para garantir que o PNG 1024×1024 não vaze para além do canvas.
            const openSprite = resolveSprite("cena_janela", "aberta");
            if (windowOverlay.exists() && openSprite) {
                if (windowOverlay.windowSprite?.exists()) k.destroy(windowOverlay.windowSprite);
                windowOverlay.windowSprite = windowOverlay.add([
                    k.sprite(openSprite, { width: UI_W, height: UI_H }),
                    k.pos(0, 0),
                    k.fixed(),
                ]);
            }

            k.wait(2, () => {
                // Destruir completamente o overlay ANTES de fazer fadeOut
                if (windowOverlay.exists()) {
                    k.destroy(windowOverlay);
                }

                // Pequena pausa antes do próximo fade
                k.wait(0.2, () => {
                    _playWindowJumpFadeOut(k, stateContext);
                });
            });
        }
    );
}

/**
 * Continuação: Fade escuro + diálogos de queda.
 */
function _playWindowJumpFadeOut(k, stateContext) {

    const fadeOverlay = k.add([
        k.rect(UI_W, UI_H),
        k.pos(0, 0),
        k.fixed(),
        k.color(0, 0, 0),
        k.opacity(0),
        k.z(9999),
    ]);

    k.tween(0, 1, 0.6, (v) => {
        if (fadeOverlay.exists()) fadeOverlay.opacity = v;
    }, k.easings.easeInQuad).then(() => {

        stateContext.inDialog = true;
        gameState.recordPathChoice("window");

        const impactSequence = [
            {
                title: "Queda",
                content: "Você pula. O ar frio bate no rosto e, por um segundo, você se sente livre.",
                onShow: () => {
                    // Sem dano durante queda
                }
            },
            {
                title: "Telhado",
                content: "Seus pés batem no telhado de baixo, com força.",
                onShow: () => {
                    injurePart("rightLeg", 45, "fracture", { force: true, showDialog: false });
                    injurePart("leftLeg", 35, "sprain", { force: true, showDialog: false });
                    shakeCamera(k, 5, 0.4);
                    flashScreen(k, 255, 100, 100, 0.3, 0.3);
                }
            },
            {
                title: "Telhado",
                content: "As telhas velhas não aguentam. Elas quebram sob o seu peso.",
                onShow: () => {
                    injurePart("torso", 40, "laceration", { force: true, showDialog: false });
                    injurePart("leftArm", 25, "bruise", { force: true, showDialog: false });
                    shakeCamera(k, 6, 0.5);
                    flashScreen(k, 255, 50, 50, 0.4, 0.35);
                }
            },
            {
                title: "Telhado",
                content: "Você escorrega. Seus dedos arranham a madeira podre, mas não seguram nada.",
                onShow: () => {
                    injurePart("head", 30, "laceration", { force: true, showDialog: false });
                    injurePart("rightArm", 20, "laceration", { force: true, showDialog: false });
                    shakeCamera(k, 4, 0.3);
                }
            },
        ];
        showDialogChain(k, impactSequence, () => {
            stateContext.inDialog = false;
            // Não destruímos o fadeOverlay aqui — a tela permanece preta,
            // evitando flash do cenário antigo. k.go() destruírá tudo da cena
            // atual automaticamente; roomScene.js faz o fade-in da cozinha.
            _playWindowJumpFadeIn(k, stateContext);
        });
    });
}

/** "Perna direita: Fratura" -> "uma fratura na perna direita" */
function _joinPt(list) {
    return list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} e ${list[list.length - 1]}`;
}

function _injuryPhrase(line) {
    const [part, wound] = line.split(": ").map((t) => t.toLowerCase());
    const prep = /^(tórax|braço)/.test(part) ? "no" : "na";
    const art = /^(fratura|torção)/.test(wound) ? "uma" : "um";
    return `${art} ${wound} ${prep} ${part}`;
}

/**
 * Continuação: diálogo de despertar com a tela ainda preta, depois vai para a cozinha.
 * O fadeOverlay da etapa anterior ainda existe com opacidade 1 — não criamos outro.
 * O roomScene.js cuida do fade-in ao entrar na cozinha.
 */
function _playWindowJumpFadeIn(k, stateContext) {
    stateContext.inDialog = true;

    // Você ficou desacordado um tempo: o relógio anda (e os ferimentos também).
    advanceTime(20);
    const injuries = getInjurySummary();
    const injuryText = injuries.length > 0
        ? `Você sente ${_joinPt(injuries.map(_injuryPhrase))}.`
        : "Por algum milagre, você não se machucou.";

    showDialog(
        k,
        "Cozinha",
        `Você acorda no chão frio da cozinha, no andar de baixo. Não sabe quanto tempo ficou apagado.\n\n${injuryText}`,
        () => {
            stateContext.inDialog = false;
            gameState.pendingDialog = null;
            // Tela ainda preta (fadeOverlay intacto até k.go() destruir a cena).
            // roomScene.js chama fadeIn(k, 0.4) ao entrar na cozinha.
            k.go("cozinha");
        }
    );
}
