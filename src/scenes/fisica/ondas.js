// Cena de Física — Ondas (comprimento de onda, frequência e velocidade).
// Contrato: mathlab.iso/1.
//
// Uma corda vibrando desenhada como senoide verdadeira em painel frontal
// sobre o tabuleiro-palco (a forma senoidal importa, então ela é desenhada
// ponto a ponto em coordenadas de tela, não projetada isométrica):
//   v = λ·f      (velocidade de propagação)
//   T = 1/f      (período: tempo de um ciclo completo)
// O painel representa 6 m de corda, então o λ desenhado é proporcional ao
// λ do slider. A amplitude é desenhada exagerada para leitura (uma
// amplitude de poucos cm sumiria numa corda de 6 m) — e, neste modelo,
// ela não altera v: quem manda na velocidade é o meio.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Velocidade v = λ·f (m/s, com λ em m e f em Hz) e período T = 1/f (s). */
export function computeWave({ lambda, f }) {
  return { v: lambda * f, period: 1 / f };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";
const PANEL_METERS = 6; // largura de corda representada pelo painel

/** Número pt-BR sem zeros à direita: 10,0 → "10"; 0,20 → "0,2". */
function num(v, digits = 2) {
  let s = fmt(v, digits);
  if (s.includes(",")) s = s.replace(/0+$/, "").replace(/,$/, "");
  return s.replace("-", "−");
}

export const wavesScene = {
  contract: "mathlab.iso/1",
  id: "fisica-ondas",
  area: "Física",
  group: "Ondas e moderna",
  subject: "Ondas",
  title: "Ondas",
  subtitle: "v = λ·f · T = 1/f",
  parameters: [
    { id: "lambda", label: "Comprimento de onda λ", min: 1, max: 4, step: 0.5, default: 2, unit: "m" },
    { id: "f", label: "Frequência f", min: 1, max: 10, step: 1, default: 5, unit: "Hz" },
    { id: "amplitude", label: "Amplitude A (visual)", min: 1, max: 8, step: 1, default: 4, unit: "cm" },
  ],
  note: "Hipóteses: onda senoidal ideal propagando-se num meio homogêneo, sem amortecimento. A velocidade v depende do meio (tensão e densidade da corda, por exemplo); a relação v = λ·f liga essa velocidade ao comprimento de onda e à frequência — neste modelo, mudar a amplitude não altera v. O painel representa 6 m de corda e o λ desenhado é proporcional ao do slider; a amplitude é desenhada exagerada só para leitura, pois poucos centímetros sumiriam nessa escala. A corda vibra na transversal (perpendicular à propagação); no som, a vibração é longitudinal (paralela).",
  steps: [
    { id: "anatomia", title: "Cristas, vales e amplitude" },
    { id: "lambda-periodo", title: "λ e período T = 1/f" },
    { id: "velocidade", title: "Velocidade v = λ·f" },
    { id: "tipos", title: "Transversal × longitudinal" },
  ],
  legend: [
    { color: BLUE, label: "corda vibrando (senoide)" },
    { color: CORAL, label: "cristas e vales" },
    { color: GOLD, label: "comprimento de onda λ" },
    { color: TEAL, label: "amplitude A e propagação" },
    { color: NAVY, label: "posição de equilíbrio" },
  ],
  stepContent(params, i) {
    const { lambda, f, amplitude } = params;
    const k = computeWave({ lambda, f });
    return [
      {
        title: "Cristas, vales e amplitude",
        text: `A corda vibra para cima e para baixo em torno da posição de equilíbrio (linha tracejada). Os pontos mais altos são as cristas, os mais baixos são os vales, e a distância do equilíbrio até uma crista é a amplitude A = ${num(amplitude, 0)} cm. Repare: a corda não viaja com a onda — cada ponto só oscila no lugar; quem se propaga é a perturbação, com a energia.`,
        formula: `A = <strong>${num(amplitude, 0)} cm</strong> · crista = topo · vale = fundo`,
      },
      {
        title: "λ e período T = 1/f",
        text: `O comprimento de onda λ é a distância entre duas cristas vizinhas: aqui λ = ${num(lambda)} m. A frequência f = ${num(f, 0)} Hz diz quantos ciclos passam por segundo, e o período T = 1/f é o tempo de um ciclo completo: T = 1/${num(f, 0)} = ${num(k.period)} s.`,
        formula: `λ = <strong>${num(lambda)} m</strong> · T = 1/f = 1/${num(f, 0)} = <strong>${num(k.period)} s</strong>`,
      },
      {
        title: "Velocidade v = λ·f",
        text: `Em cada período, a onda avança exatamente um comprimento de onda. Logo v = λ/T = λ·f = ${num(lambda)} × ${num(f, 0)} = ${num(k.v)} m/s. Quem fixa essa velocidade é o meio — se o meio não muda, aumentar f encurta λ na mesma proporção, e mudar a amplitude não altera v neste modelo.`,
        formula: `v = λ·f = ${num(lambda)} m × ${num(f, 0)} Hz = <strong>${num(k.v)} m/s</strong>`,
      },
      {
        title: "Transversal × longitudinal",
        text: "Na corda, a vibração é perpendicular à direção de propagação: onda transversal (como na luz). No som, o ar vibra para frente e para trás, paralelo à propagação, formando compressões e rarefações: onda longitudinal. Nos dois casos valem as mesmas relações v = λ·f e T = 1/f — o que muda é o meio e, com ele, a velocidade.",
        formula: `transversal: vibra perpendicular à propagação · longitudinal: vibra paralela`,
      },
    ][i];
  },
  describe(params) {
    const { lambda, f, amplitude } = params;
    const k = computeWave({ lambda, f });
    return `Painel frontal sobre o tabuleiro isométrico mostrando uma corda vibrando em forma de senoide, propagando-se para a direita. As cristas e os vales estão marcados com pontos corais, a amplitude de ${num(amplitude, 0)} centímetros é indicada por uma seta vertical do equilíbrio até uma crista, e o comprimento de onda de ${num(lambda)} metros é medido entre duas cristas vizinhas. Com frequência de ${num(f, 0)} hertz, o período é T igual a um sobre f, ou seja, ${num(k.period)} segundos, e a velocidade de propagação é v igual a lambda vezes f, igual a ${num(k.v)} metros por segundo. A velocidade depende do meio e, neste modelo, a amplitude não a altera.`;
  },
  draw(r, params, progress) {
    const { lambda, f, amplitude } = params;
    const k = computeWave({ lambda, f });
    const mobile = r.width < 560;
    r.title("ONDAS", "v = λ·f · T = 1/f");
    r.fit(-3.7, 4.3, 6.25);
    r.board(9, 4.8);

    const left = mobile ? 18 : 46;
    const right = r.width - left;
    const top = r.titleSafe() + (mobile ? 12 : 20);
    const bottom = r.height - (mobile ? 62 : 76);
    const ctx = r.ctx;
    const size = mobile ? 11.5 : 15;

    // Geometria da senoide: painel = 6 m de corda, λ proporcional;
    // amplitude exagerada (declarado na nota) para continuar legível.
    const x0 = left + (mobile ? 12 : 22);
    const x1 = right - (mobile ? 12 : 22);
    const lambdaPx = ((x1 - x0) * lambda) / PANEL_METERS;
    const ampPx = mobile ? 6 + amplitude * 3.5 : 10 + amplitude * 6;
    const cy = top + (bottom - top) * 0.42;
    const waveY = (x) => cy - ampPx * Math.sin((2 * Math.PI * (x - x0)) / lambdaPx);
    // Cristas onde o seno vale 1; vales onde vale −1.
    const crests = [];
    for (let x = x0 + lambdaPx / 4; x <= x1; x += lambdaPx) crests.push(x);
    const troughs = [];
    for (let x = x0 + (3 * lambdaPx) / 4; x <= x1; x += lambdaPx) troughs.push(x);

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

    const marksIn = easeOutCubic(clamp((progress - 0.02) / 0.18, 0, 1));
    const lambdaIn = easeOutCubic(clamp((progress - 0.27) / 0.2, 0, 1));
    const speedIn = easeOutCubic(clamp((progress - 0.53) / 0.2, 0, 1));
    const typesIn = easeOutCubic(clamp((progress - 0.78) / 0.14, 0, 1));

    // Posição de equilíbrio e sentido de propagação.
    r.line([x0, cy], [x1, cy], "rgba(10,35,66,.55)", 1.8, [7, 6]);
    r.line([x1 - (mobile ? 26 : 40), cy], [x1, cy], TEAL, mobile ? 3 : 4);
    r.poly([[x1 - 10, cy - 5], [x1 - 10, cy + 5], [x1, cy]], TEAL, null);

    // A senoide, desenhada ponto a ponto (forma verdadeira).
    const grow = easeOutCubic(clamp(progress / 0.16, 0, 1));
    const xEnd = x0 + (x1 - x0) * grow;
    const stepPx = 3;
    for (let x = x0; x < xEnd; x += stepPx) {
      const xn = Math.min(x + stepPx, xEnd);
      r.line([x, waveY(x)], [xn, waveY(xn)], BLUE, mobile ? 3.2 : 4.2);
    }

    // Cristas e vales marcados, com rótulos na primeira ocorrência.
    if (marksIn > 0.02) {
      ctx.save();
      ctx.globalAlpha = marksIn;
      crests.forEach((x) => r.circle(x, cy - ampPx, mobile ? 4.5 : 6, CORAL, "#fffaf0", 2));
      troughs.forEach((x) => r.circle(x, cy + ampPx, mobile ? 4.5 : 6, CORAL, "#fffaf0", 2));
      // Rótulos crista/vale só no passo 1: depois a seta do λ ocupa o topo.
      if (marksIn > 0.6 && lambdaIn <= 0.5 && crests.length) {
        r.text("crista", clamp(crests[0] + (mobile ? 30 : 44), left + 30, right - 30),
          Math.max(top + 12, cy - ampPx - (mobile ? 12 : 16)),
          size, "center", 900, "#c94f3d");
        if (troughs.length)
          r.text("vale", clamp(troughs[0] + (mobile ? 26 : 38), left + 26, right - 26),
            Math.min(bottom - 12, cy + ampPx + (mobile ? 13 : 17)),
            size, "center", 900, "#c94f3d");
      }
      // Amplitude: seta vertical do equilíbrio até a segunda crista
      // (ou a primeira, se só houver uma no painel).
      const ax = crests[Math.min(1, crests.length - 1)];
      if (ax !== undefined) {
        const bx = ax + (mobile ? 12 : 18);
        r.line([bx, cy], [bx, cy - ampPx], TEAL, mobile ? 2.6 : 3.4);
        r.poly([[bx - 4.5, cy - ampPx + 8], [bx + 4.5, cy - ampPx + 8],
          [bx, cy - ampPx]], TEAL, null);
        r.poly([[bx - 4.5, cy - 8], [bx + 4.5, cy - 8], [bx, cy]], TEAL, null);
        if (marksIn > 0.6)
          r.text(`A = ${num(amplitude, 0)} cm`,
            clamp(bx + (mobile ? 34 : 48), left + 42, right - 42),
            cy - ampPx / 2, size, "center", 900, "#0d6e64");
      }
      ctx.restore();
    }

    // λ entre as duas primeiras cristas: guias tracejadas até a seta
    // dupla no topo do painel, longe da senoide.
    if (lambdaIn > 0.02 && crests.length >= 2) {
      const arrowY = top + (mobile ? 20 : 26);
      ctx.save();
      ctx.globalAlpha = lambdaIn;
      [crests[0], crests[1]].forEach((x) =>
        r.line([x, cy - ampPx - 8], [x, arrowY], "rgba(181,127,4,.75)", 1.8, [5, 5]));
      const xa = crests[0], xb = crests[0] + (crests[1] - crests[0]) * lambdaIn;
      r.line([xa, arrowY], [xb, arrowY], "#b57f04", mobile ? 2.6 : 3.4);
      r.poly([[xa + 9, arrowY - 4.5], [xa + 9, arrowY + 4.5], [xa, arrowY]], "#b57f04", null);
      if (lambdaIn > 0.85)
        r.poly([[xb - 9, arrowY - 4.5], [xb - 9, arrowY + 4.5], [xb, arrowY]], "#b57f04", null);
      if (lambdaIn > 0.6)
        r.text(`λ = ${num(lambda)} m`, (crests[0] + crests[1]) / 2,
          arrowY + (mobile ? 13 : 16), mobile ? 12.5 : 16, "center", 900, "#9a6d02");
      ctx.restore();
    }

    // Faixa de anotações na base do painel, uma por passo em foco.
    const noteY = bottom - (mobile ? 16 : 22);
    if (marksIn > 0.6 && lambdaIn <= 0.5) {
      r.text(mobile ? "a perturbação se propaga →" : "a perturbação se propaga para a direita →",
        r.width / 2, noteY, mobile ? 12.5 : 16, "center", 900, "#0d6e64");
    } else if (lambdaIn > 0.6 && speedIn <= 0.5) {
      r.text(mobile ? `f = ${num(f, 0)} Hz · T = 1/f = ${num(k.period)} s`
          : `frequência f = ${num(f, 0)} Hz · período T = 1/f = ${num(k.period)} s`,
        r.width / 2, noteY, mobile ? 12.5 : 16, "center", 900, NAVY);
    } else if (speedIn > 0.5 && typesIn <= 0.5) {
      r.text(mobile ? `v = λ·f = ${num(lambda)} × ${num(f, 0)} = ${num(k.v)} m/s`
          : `v = λ·f = ${num(lambda)} m × ${num(f, 0)} Hz = ${num(k.v)} m/s · A não altera v`,
        r.width / 2, noteY, mobile ? 12.5 : 16, "center", 900, NAVY);
    } else if (typesIn > 0.5) {
      r.text(mobile ? "transversal: perpendicular · longitudinal: paralela"
          : "transversal: perpendicular à propagação · longitudinal: paralela",
        r.width / 2, noteY, mobile ? 12.5 : 16, "center", 900, NAVY);
    }
    ctx.restore(); // fim do recorte ao painel

    if (progress > 0.88) {
      const eq = mobile
        ? `v = λ·f = ${num(k.v)} m/s · T = ${num(k.period)} s`
        : `v = λ·f = ${num(lambda)} × ${num(f, 0)} = ${num(k.v)} m/s · T = 1/f = ${num(k.period)} s`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 16.5 : 25, "center", 900);
    }
  },
};
