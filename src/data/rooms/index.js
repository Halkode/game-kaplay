// Registro de salas. Cada sala vira uma cena com o mesmo id (k.go("<id>")).
// Para criar uma sala nova: copie um arquivo desta pasta e adicione aqui.

import { quartoUm } from "./quarto_um.js";
import { corredor } from "./corredor.js";
import { quartoDois } from "./quarto_dois.js";
import { sala } from "./sala.js";
import { cozinha } from "./cozinha.js";
// Capítulo 1: infância (1994)
import { quartoMenino } from "./infancia/quarto_menino.js";
import { sala1994 } from "./infancia/sala_1994.js";
import { quintal1994 } from "./infancia/quintal_1994.js";

// As salas antigas (quarto_um...cozinha) continuam registradas, mas ainda não
// foram redesenhadas para 640x360 e não são alcançáveis a partir da infância.
export const ROOMS = [quartoMenino, sala1994, quintal1994, quartoUm, corredor, quartoDois, sala, cozinha];
