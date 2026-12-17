// Configurações globais do jogo.

export const VIEW_WIDTH = 640;   // resolução interna das salas (pixel art, 16:9)
export const VIEW_HEIGHT = 360;
export const SCALE = 2;

// A interface (HUD, diálogos, menus) é desenhada numa camada com pixels 2x maiores,
// para o texto continuar legível no celular. Coordenadas de UI vão de 0..UI_W x 0..UI_H.
export const UI_SCALE = 2;
export const UI_W = VIEW_WIDTH / UI_SCALE;   // 320
export const UI_H = VIEW_HEIGHT / UI_SCALE;  // 180

// Nome mostrado na tela inicial.
export const GAME_TITLE = "Jogo Kaplay";

export const START_SCENE = "menu";
export const FIRST_ROOM = "quarto_menino";   // capítulo 1: infância, 1994
