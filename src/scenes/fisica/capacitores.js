// Cena de Física — Capacitores (carga e energia armazenada).
// Contrato: mathlab.iso/1.
//
// Capacitor de placas paralelas ligado a uma bateria de tensão U:
//   Q = C·U            (carga de cada placa, em módulo)
//   E = C·U²/2         (energia armazenada no campo entre as placas)
// Com C em μF e U em V, Q sai direto em μC; a energia é convertida
// para mJ explicitamente (1 μF = 10⁻⁶ F; 1 J = 10³ mJ).
//
// A capacitância C é dada pelo slider e já resume geometria das
// placas e dielétrico — a separação desenhada é esquemática e fixa,
// sem inventar ε₀ numérico. Painel frontal/maquete sobre o tabuleiro.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Carga Q = C·U (μC, com C em μF e U em V) e energia armazenada
 *  E = C·U²/2 convertida para mJ: E[mJ] = ½·C[μF]·U²/1000. */
export function computeCapacitor(cMicroF, uV) {
  const chargeMicroC = cMicroF * uV;
  const energyMilliJ = (0.5 * cMicroF * uV * uV) / 1000;
  return { cMicroF, uV, chargeMicroC, energyMilliJ };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";

/** Número pt-BR sem zeros à direita: 120,0 → "120"; 0,720 → "0,72". */
function num(v, digits = 2) {
  let s = fmt(v, digits);
  if (s.includes(",")) s = s.replace(/0+$/, "").replace(/,$/, "");
  return s.replace("-", "−");
}

export const capacitorScene = {
  contract: "mathlab.iso/1",
  id: "fisica-capacitores",
  area: "Física",
  group: "Eletricidade",
  subject: "Capacitores",
  title: "Capacitores",
  subtitle: "Q = C·U · E = C·U²/2",
  parameters: [
    { id: "c", label: "Capacitância C", min: 1, max: 50, step: 1, default: 10, unit: "μF" },
    { id: "u", label: "Tensão da bateria U", min: 1, max: 24, step: 1, default: 12, unit: "V" },
  ],
  note: "Hipóteses: capacitor ideal de placas paralelas, sem fuga nem resistência dos fios, já carregado pela bateria. A capacitância C dada pelo slider já resume área das placas, distância entre elas e dielétrico — a separação desenhada é esquemática e fixa. Q é a carga de cada placa em módulo (+Q numa, −Q na outra; a carga total é zero). Com C em μF e U em V, Q sai em μC e a energia E = C·U²/2 é mostrada em mJ. O medidor de carga usa escala em raiz quadrada só para a barra continuar legível em toda a faixa.",
  steps: [
    { id: "placas", title: "Placas e bateria" },
    { id: "cargas", title: "As cargas se separam: +Q e −Q" },
    { id: "carga", title: "Q = C·U" },
    { id: "energia", title: "Energia armazenada C·U²/2" },
  ],
  legend: [
    { color: CORAL, label: "placa positiva (+Q)" },
    { color: BLUE, label: "placa negativa (−Q)" },
    { color: GOLD, label: "linhas de campo elétrico" },
    { color: TEAL, label: "bateria e medidor de carga" },
    { color: NAVY, label: "placas e fios" },
  ],
  stepContent(params, i) {
    const { c, u } = params;
    const k = computeCapacitor(c, u);
    return [
      {
        title: "Placas e bateria",
        text: `Duas placas condutoras frente a frente, ligadas aos terminais de uma bateria de U = ${num(u, 0)} V. A capacitância do conjunto é C = ${num(c, 0)} μF — esse valor já resume área, distância e dielétrico.`,
        formula: `C = <strong>${num(c, 0)} μF</strong> · U = <strong>${num(u, 0)} V</strong>`,
      },
      {
        title: "As cargas se separam: +Q e −Q",
        text: "Ao ligar, a bateria empurra elétrons de uma placa para a outra: uma fica com +Q e a outra com −Q, e entre elas nasce um campo elétrico uniforme, da placa positiva para a negativa. A carga total continua zero — houve separação, não criação de carga.",
        formula: `+Q numa placa · −Q na outra · campo da + para a −`,
      },
      {
        title: "Q = C·U",
        text: `A carga separada é proporcional à tensão: Q = C·U. Com C em μF e U em V, o resultado já sai em μC: Q = ${num(c, 0)} × ${num(u, 0)} = ${num(k.chargeMicroC, 0)} μC em cada placa. Dobrar U dobra Q; dobrar C também.`,
        formula: `Q = C·U = ${num(c, 0)} μF × ${num(u, 0)} V = <strong>${num(k.chargeMicroC, 0)} μC</strong>`,
      },
      {
        title: "Energia armazenada C·U²/2",
        text: `Separar as cargas custou trabalho, guardado no campo elétrico entre as placas: E = C·U²/2. Aqui, E = ${num(k.energyMilliJ)} mJ. Repare no U²: dobrar a tensão quadruplica a energia — é por isso que capacitores guardam energia de forma tão sensível à tensão.`,
        formula: `E = C·U²/2 = ${num(c, 0)} × ${num(u, 0)}²/2 = <strong>${num(k.energyMilliJ)} mJ</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { c, u } = params;
    const k = computeCapacitor(c, u);
    return `Maquete frontal sobre o tabuleiro isométrico de um capacitor de placas paralelas ligado a uma bateria de ${num(u, 0)} volts. A placa da esquerda, coral, carrega mais Q e a da direita, azul, menos Q, com linhas de campo elétrico apontando da placa positiva para a negativa. A capacitância é ${num(c, 0)} microfarads, então a carga de cada placa é Q igual a C vezes U, ou seja, ${num(k.chargeMicroC, 0)} microcoulombs. A energia armazenada no campo é C vezes U ao quadrado sobre dois, igual a ${num(k.energyMilliJ)} milijoules. Um medidor lateral mostra a carga separada.`;
  },
  draw(r, params, progress) {
    const { c, u } = params;
    const k = computeCapacitor(c, u);
    const mobile = r.width < 560;
    r.title("CAPACITORES", "Q = C·U · E = C·U²/2");
    r.fit(-3.7, 4.3, 6.25);
    r.board(9, 4.8);

    const left = mobile ? 18 : 46;
    const right = r.width - left;
    const top = r.titleSafe() + (mobile ? 12 : 20);
    const bottom = r.height - (mobile ? 62 : 76);
    const ctx = r.ctx;
    const size = mobile ? 11.5 : 15;
    const ext = mobile ? [10, -7] : [18, -12]; // extrusão da maquete

    // Geometria: placas verticais frente a frente, bateria embaixo,
    // medidor de carga à direita. Separação esquemática fixa.
    const cx = left + (right - left) * (mobile ? 0.40 : 0.42);
    const gap = mobile ? 92 : 190;
    const plateH = (bottom - top) * (mobile ? 0.52 : 0.56);
    const plateT = mobile ? 9 : 14;
    const cy = top + (bottom - top) * 0.40;
    const xPos = cx - gap / 2; // placa + (esquerda)
    const xNeg = cx + gap / 2; // placa − (direita)
    const yTop = cy - plateH / 2, yBot = cy + plateH / 2;
    const batY = bottom - (mobile ? 34 : 44);
    const batW = mobile ? 64 : 96, batH = mobile ? 26 : 34;

    // Sombra e fundo do painel.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(r.width / 2, bottom + 12, (right - left) * 0.46,
      mobile ? 8 : 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10,35,66,.13)";
    ctx.fill();
    ctx.restore();
    r.poly([[left, top], [right, top], [right, bottom], [left, bottom]],
      "rgba(255,250,240,.55)", "rgba(10,35,66,.4)", 2);

    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, right - left, bottom - top);
    ctx.clip();

    const chargeIn = easeOutCubic(clamp((progress - 0.27) / 0.2, 0, 1));
    const energyIn = easeOutCubic(clamp((progress - 0.76) / 0.12, 0, 1));

    // Brilho do campo (passo 4): energia guardada entre as placas.
    if (energyIn > 0) {
      ctx.save();
      ctx.globalAlpha = 0.30 * energyIn;
      r.poly([[xPos + plateT, yTop], [xNeg, yTop], [xNeg, yBot],
        [xPos + plateT, yBot]], GOLD, null);
      ctx.restore();
    }

    // Fios: de cada placa desce até a bateria (terminal + à esquerda).
    const wireY = batY - batH / 2;
    r.line([xPos + plateT / 2, yBot], [xPos + plateT / 2, wireY], NAVY, 3);
    r.line([xPos + plateT / 2, wireY], [cx - batW / 4, wireY], NAVY, 3);
    r.line([xNeg + plateT / 2, yBot], [xNeg + plateT / 2, wireY], NAVY, 3);
    r.line([xNeg + plateT / 2, wireY], [cx + batW / 4, wireY], NAVY, 3);

    // Placas com extrusão isométrica (topo e lateral da maquete).
    const plate = (x, color, dark) => {
      r.poly([[x + ext[0], yTop + ext[1]], [x + plateT + ext[0], yTop + ext[1]],
        [x + plateT, yTop], [x, yTop]], dark, null);
      r.poly([[x + plateT, yTop], [x + plateT + ext[0], yTop + ext[1]],
        [x + plateT + ext[0], yBot + ext[1]], [x + plateT, yBot]], dark, null);
      r.poly([[x, yTop], [x + plateT, yTop], [x + plateT, yBot], [x, yBot]],
        color, NAVY, 2);
    };
    plate(xPos, chargeIn > 0 ? "#f6a08f" : "#c9d4e2", "#c7432f");
    plate(xNeg, chargeIn > 0 ? "#8fb8dd" : "#c9d4e2", "#1d5c8f");

    // Linhas de campo: setas da placa + para a − (passo 2 em diante).
    const rows = 5;
    if (chargeIn > 0) {
      ctx.save();
      ctx.globalAlpha = chargeIn;
      for (let j = 0; j < rows; j++) {
        const y = yTop + (plateH * (j + 0.5)) / rows;
        const xa = xPos + plateT + (mobile ? 16 : 26);
        const xb = xNeg - (mobile ? 16 : 26);
        const tip = xa + (xb - xa) * chargeIn;
        r.line([xa, y], [tip, y], "#b57f04", mobile ? 2.4 : 3.2);
        if (chargeIn > 0.85)
          r.poly([[tip - 9, y - 4.5], [tip - 9, y + 4.5], [tip, y]],
            "#b57f04", null);
        // Símbolos de carga junto às faces internas.
        r.text("+", xPos + plateT + (mobile ? 8 : 13), y,
          mobile ? 15 : 20, "center", 900, "#c7432f");
        r.text("−", xNeg - (mobile ? 8 : 13), y,
          mobile ? 15 : 20, "center", 900, "#1d5c8f");
      }
      ctx.restore();
    }

    // Bateria: corpo, terminais +/− e tensão.
    r.poly([[cx - batW / 2, batY - batH / 2], [cx + batW / 2, batY - batH / 2],
      [cx + batW / 2, batY + batH / 2], [cx - batW / 2, batY + batH / 2]],
      TEAL, NAVY, 2);
    r.text("+", cx - batW / 4, batY, mobile ? 15 : 19, "center", 900, "#ffffff");
    r.text("−", cx + batW / 4, batY, mobile ? 15 : 19, "center", 900, "#ffffff");
    r.text(mobile ? `${num(u, 0)} V` : `bateria U = ${num(u, 0)} V`,
      cx, batY + batH / 2 + (mobile ? 11 : 14), size, "center", 900, NAVY);

    // Medidor de carga à direita: barra vertical (escala √, declarada).
    const meterX = right - (mobile ? 34 : 64);
    const meterW = mobile ? 16 : 24;
    const meterTop = top + (mobile ? 26 : 34);
    const meterBot = bottom - (mobile ? 30 : 40);
    const qMax = 50 * 24; // C máx × U máx dos sliders
    const fill = Math.sqrt(clamp(k.chargeMicroC / qMax, 0, 1)) * chargeIn;
    r.poly([[meterX, meterTop], [meterX + meterW, meterTop],
      [meterX + meterW, meterBot], [meterX, meterBot]],
      "rgba(10,35,66,.10)", NAVY, 2);
    if (fill > 0) {
      const fh = (meterBot - meterTop) * fill;
      r.poly([[meterX, meterBot - fh], [meterX + meterW, meterBot - fh],
        [meterX + meterW, meterBot], [meterX, meterBot]], TEAL, null);
    }
    r.text("Q", meterX + meterW / 2, meterTop - (mobile ? 9 : 12),
      size, "center", 900, NAVY);
    if (chargeIn > 0.6)
      r.text(`${num(k.chargeMicroC, 0)} μC`, meterX + meterW / 2,
        meterBot + (mobile ? 12 : 15), mobile ? 11 : 13.5, "center", 900, "#0d6e64");
    ctx.restore(); // fim do recorte ao painel

    // Rótulos das placas e da capacitância.
    r.text(mobile ? "+Q" : "placa +Q", xPos + plateT / 2 - (mobile ? 14 : 0),
      Math.max(top + 14, yTop + ext[1] - (mobile ? 10 : 13)),
      size, "center", 900, "#c7432f");
    r.text(mobile ? "−Q" : "placa −Q", xNeg + plateT / 2 + (mobile ? 14 : 0),
      Math.max(top + 14, yTop + ext[1] - (mobile ? 10 : 13)),
      size, "center", 900, "#1d5c8f");
    if (!mobile)
      r.text(`C = ${num(c, 0)} μF`, left + 12, top + 17, 15, "left", 900, NAVY);

    // Fórmula do passo em foco, canto superior direito (longe do medidor).
    const chipY = top + (mobile ? 12 : 17);
    if (progress > 0.5 && progress < 0.75) {
      r.text(mobile ? `Q = ${num(k.chargeMicroC, 0)} μC`
          : `Q = C·U = ${num(k.chargeMicroC, 0)} μC`,
        right - (mobile ? 52 : 96), chipY, mobile ? 12 : 17, "right", 900, NAVY);
    } else if (progress >= 0.75 && progress <= 0.88) {
      r.text(mobile ? `E = ${num(k.energyMilliJ)} mJ`
          : `E = C·U²/2 = ${num(k.energyMilliJ)} mJ`,
        right - (mobile ? 52 : 96), chipY, mobile ? 12 : 17, "right", 900, "#9a6d02");
    }

    if (progress > 0.88) {
      const eq = mobile
        ? `Q = ${num(k.chargeMicroC, 0)} μC · E = ${num(k.energyMilliJ)} mJ`
        : `Q = C·U = ${num(c, 0)} × ${num(u, 0)} = ${num(k.chargeMicroC, 0)} μC · E = C·U²/2 = ${num(k.energyMilliJ)} mJ`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 16.5 : 25, "center", 900);
    }
  },
};
