// Cena de Física — Associação de resistores (série e paralelo).
// Contrato: mathlab.iso/1. Resistores ôhmicos ideais ligados a uma fonte
// ideal de tensão U: na série a corrente é a mesma e as tensões se somam;
// no paralelo a tensão é a mesma e as correntes se somam.
//
// Escolha de projeção: painel FRONTAL sobre o tabuleiro-palco, para o
// circuito ser lido como esquema (fios retos, ramos verticais). A
// espessura das setas e o espaçamento dos pontos são esquemáticos,
// proporcionais à corrente de cada trecho; os rótulos mostram os
// valores reais. Sentido convencional da corrente (do + para o −).
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Associação de dois resistores ôhmicos (tipo 0 = série, 1 = paralelo)
 *  sob tensão U. Série: Req = R₁ + R₂, mesma corrente i = U/Req nos
 *  dois e quedas U₁ = i·R₁, U₂ = i·R₂ (U₁ + U₂ = U). Paralelo:
 *  1/Req = 1/R₁ + 1/R₂, mesma tensão U nos dois e correntes
 *  i₁ = U/R₁, i₂ = U/R₂ que se somam na corrente total. */
export function computeResistors(r1Ohm, r2Ohm, uV, tipo) {
  if (tipo === 1) {
    const req = (r1Ohm * r2Ohm) / (r1Ohm + r2Ohm);
    const i1 = uV / r1Ohm;
    const i2 = uV / r2Ohm;
    return {
      tipo, r1: r1Ohm, r2: r2Ohm, u: uV,
      req, iTotal: i1 + i2, i1, i2, u1: uV, u2: uV,
    };
  }
  const req = r1Ohm + r2Ohm;
  const i = uV / req;
  return {
    tipo, r1: r1Ohm, r2: r2Ohm, u: uV,
    req, iTotal: i, i1: i, i2: i, u1: i * r1Ohm, u2: i * r2Ohm,
  };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";

/** Número pt-BR sem zeros à direita: 2,0 → "2"; 0,50 → "0,5". */
function num(v, digits = 2) {
  let s = fmt(v, digits);
  if (s.includes(",")) s = s.replace(/0+$/, "").replace(/,$/, "");
  return s.replace("-", "−");
}

/** Seta de corrente de a até b; espessura esquemática ~ corrente. */
function currentArrow(r, a, b, amps, alpha) {
  if (alpha <= 0.02) return;
  const w = clamp(2.2 + amps * 0.55, 2.6, 7);
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  const tip = [a[0] + dx * alpha, a[1] + dy * alpha];
  r.line(a, tip, CORAL, w);
  if (alpha < 0.8) return;
  const h = 11 + w;
  r.poly([
    [tip[0] - ux * h - uy * h * 0.42, tip[1] - uy * h + ux * h * 0.42],
    [tip[0] - ux * h + uy * h * 0.42, tip[1] - uy * h - ux * h * 0.42],
    tip,
  ], CORAL, null);
}

/** Pontos circulando num trecho reto; trecho com mais corrente tem
 *  pontos mais juntos (esquemático). offset anda com o progresso. */
function flowDots(r, a, b, amps, offset, alpha) {
  if (alpha <= 0.02) return;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (len < 12) return;
  const spacing = clamp(88 - amps * 7, 36, 82);
  const start = ((offset % spacing) + spacing) % spacing;
  const rad = clamp(2.6 + amps * 0.28, 3, 5.2);
  r.ctx.save();
  r.ctx.globalAlpha = alpha;
  for (let d = start; d < len; d += spacing)
    r.circle(a[0] + (dx * d) / len, a[1] + (dy * d) / len, rad, GOLD, NAVY, 1.2);
  r.ctx.restore();
}

/** Corpo do resistor (retângulo com zigue-zague) centrado em (cx, cy);
 *  vertical=true gira o corpo para os ramos do paralelo. */
function resistorBody(r, cx, cy, len, thick, color, vertical) {
  const w = vertical ? thick : len;
  const h = vertical ? len : thick;
  r.poly([
    [cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2],
    [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2],
  ], "rgba(255,250,240,.92)", color, 3);
  const n = 6, amp = thick * 0.3;
  const pts = [];
  for (let k = 0; k <= n; k++) {
    const t = -len / 2 + 6 + ((len - 12) * k) / n;
    const off = k === 0 || k === n ? 0 : (k % 2 ? -amp : amp);
    pts.push(vertical ? [cx + off, cy + t] : [cx + t, cy + off]);
  }
  for (let k = 0; k < n; k++) r.line(pts[k], pts[k + 1], color, 2.4);
}

export const resistorsScene = {
  contract: "mathlab.iso/1",
  id: "fisica-resistores",
  area: "Física",
  group: "Eletricidade",
  subject: "Associação de resistores",
  title: "Resistores",
  subtitle: "série e paralelo: quem se divide é a corrente ou a tensão",
  parameters: [
    { id: "r1", label: "Resistor R₁", min: 1, max: 12, step: 1, default: 6, unit: "Ω" },
    { id: "r2", label: "Resistor R₂", min: 1, max: 12, step: 1, default: 3, unit: "Ω" },
    { id: "u", label: "Tensão da fonte U", min: 2, max: 24, step: 1, default: 18, unit: "V" },
    { id: "tipo", label: "Tipo (0 série · 1 paralelo)", min: 0, max: 1, step: 1, default: 0, unit: "0/1" },
  ],
  note: "Hipóteses: resistores ôhmicos ideais (R constante), fonte ideal que mantém a tensão U, fios sem resistência. Na série (tipo 0) a corrente é a mesma nos dois resistores e as quedas de tensão se somam; no paralelo (tipo 1) a tensão é a mesma nos dois e as correntes dos ramos se somam. O painel é frontal, como um esquema de circuito; espessura das setas e espaçamento dos pontos são esquemáticos, proporcionais à corrente de cada trecho — os rótulos mostram os valores reais. Corrente no sentido convencional, do terminal + para o −.",
  steps: [
    { id: "associacao", title: "A associação escolhida" },
    { id: "equivalente", title: "Resistência equivalente" },
    { id: "corrente-total", title: "Corrente total" },
    { id: "divisao", title: "Quem se divide" },
  ],
  legend: [
    { color: GOLD, label: "fonte (bateria) e pontos da corrente" },
    { color: TEAL, label: "resistor R₁" },
    { color: BLUE, label: "resistor R₂" },
    { color: CORAL, label: "setas da corrente (espessura ~ i)" },
    { color: NAVY, label: "fios ideais e nós" },
  ],
  stepContent(params, i) {
    const { r1, r2, u, tipo } = params;
    const c = computeResistors(r1, r2, u, tipo);
    const serie = tipo === 0;
    return [
      {
        title: "A associação escolhida",
        text: serie
          ? `Na associação em série (tipo 0), R₁ = ${fmt(r1, 0)} Ω e R₂ = ${fmt(r2, 0)} Ω estão um depois do outro no mesmo caminho: a corrente que sai da fonte de U = ${fmt(u, 0)} V atravessa os dois, sem desvio possível.`
          : `Na associação em paralelo (tipo 1), R₁ = ${fmt(r1, 0)} Ω e R₂ = ${fmt(r2, 0)} Ω estão em ramos diferentes, ligados aos mesmos dois nós: cada ramo recebe a tensão inteira da fonte, U = ${fmt(u, 0)} V, e a corrente se reparte entre eles.`,
        formula: serie
          ? `série: <strong>mesma corrente</strong> nos dois resistores`
          : `paralelo: <strong>mesma tensão</strong> nos dois resistores`,
      },
      {
        title: "Resistência equivalente",
        text: serie
          ? "Em série, as resistências se somam: o caminho fica mais difícil e a resistência equivalente é maior que cada resistor sozinho."
          : "Em paralelo, somam-se os inversos: abrir um segundo caminho facilita a passagem da corrente, e a resistência equivalente fica menor que o menor resistor.",
        formula: serie
          ? `Req = R₁ + R₂ = ${fmt(r1, 0)} + ${fmt(r2, 0)} = <strong>${num(c.req)} Ω</strong>`
          : `1/Req = 1/${fmt(r1, 0)} + 1/${fmt(r2, 0)} → Req = <strong>${num(c.req)} Ω</strong>`,
      },
      {
        title: "Corrente total",
        text: serie
          ? "A fonte enxerga um único resistor Req. Pela lei de Ohm, a corrente que ela fornece é i = U/Req — e é essa mesma corrente que atravessa R₁ e R₂."
          : "A fonte enxerga um único resistor Req e fornece i = U/Req. Repare: com os mesmos resistores, o paralelo puxa bem mais corrente da fonte que a série, porque Req é menor.",
        formula: `i = U/Req = ${fmt(u, 0)}/${num(c.req)} = <strong>${num(c.iTotal)} A</strong>`,
      },
      {
        title: "Quem se divide",
        text: serie
          ? `Na série quem se divide é a tensão: cada resistor fica com uma queda U = i·R, maior no resistor maior. Somando as quedas, voltamos aos ${fmt(u, 0)} V da fonte.`
          : `No paralelo quem se divide é a corrente: cada ramo obedece a i = U/R com a tensão inteira, então o ramo de menor resistência carrega mais corrente. Somando os ramos, voltamos à corrente total.`,
        formula: serie
          ? `U₁ = ${num(c.iTotal)}·${fmt(r1, 0)} = <strong>${num(c.u1)} V</strong> · U₂ = ${num(c.iTotal)}·${fmt(r2, 0)} = <strong>${num(c.u2)} V</strong>`
          : `i₁ = ${fmt(u, 0)}/${fmt(r1, 0)} = <strong>${num(c.i1)} A</strong> · i₂ = ${fmt(u, 0)}/${fmt(r2, 0)} = <strong>${num(c.i2)} A</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { r1, r2, u, tipo } = params;
    const c = computeResistors(r1, r2, u, tipo);
    if (tipo === 0)
      return `Painel frontal sobre o tabuleiro isométrico com um circuito em série: uma bateria de ${fmt(u, 0)} volts alimenta os resistores R₁ de ${fmt(r1, 0)} ohms e R₂ de ${fmt(r2, 0)} ohms ligados um depois do outro no fio superior. A resistência equivalente é a soma, ${num(c.req)} ohms, e a corrente, igual nos dois resistores, é ${num(c.iTotal)} ampères. A tensão se divide: ${num(c.u1)} volts sobre R₁ e ${num(c.u2)} volts sobre R₂, somando os ${fmt(u, 0)} volts da fonte. Setas e pontos circulando mostram o sentido convencional da corrente.`;
    return `Painel frontal sobre o tabuleiro isométrico com um circuito em paralelo: uma bateria de ${fmt(u, 0)} volts alimenta dois ramos verticais, um com o resistor R₁ de ${fmt(r1, 0)} ohms e outro com R₂ de ${fmt(r2, 0)} ohms, ligados aos mesmos nós. A resistência equivalente é ${num(c.req)} ohms, menor que cada resistor, e a fonte fornece ${num(c.iTotal)} ampères no total. A tensão é a mesma nos dois ramos e a corrente se divide: ${num(c.i1)} ampères em R₁ e ${num(c.i2)} ampères em R₂, mais corrente no ramo de menor resistência. Setas mais grossas e pontos mais juntos marcam os trechos de maior corrente.`;
  },
  draw(r, params, progress) {
    const { r1, r2, u, tipo } = params;
    const c = computeResistors(r1, r2, u, tipo);
    const serie = tipo === 0;
    const mobile = r.width < 560;
    r.title("RESISTORES", serie ? "série: mesma corrente, tensão se divide"
      : "paralelo: mesma tensão, corrente se divide");
    r.fit(-3.7, 4.3, 6.25);
    r.board(9, 4.8);

    // Painel frontal: abaixo da faixa do título, acima da equação final.
    const left = mobile ? 18 : 46;
    const right = r.width - left;
    const top = r.titleSafe() + (mobile ? 12 : 20);
    const bottom = r.height - (mobile ? 62 : 76);
    const ctx = r.ctx;
    const size = mobile ? 11.5 : 15;

    // Geometria do circuito: bateria no fio esquerdo (+ em cima),
    // corrente convencional no sentido horário.
    const xBat = left + (right - left) * (mobile ? 0.17 : 0.15);
    const xRight = right - (right - left) * 0.09;
    const yTop = top + (bottom - top) * 0.3;
    const yBot = bottom - (bottom - top) * 0.2;
    const yMid = (yTop + yBot) / 2;
    const bodyLen = mobile ? 56 : 92;
    const bodyThick = mobile ? 24 : 34;
    // Série: resistores no fio superior. Paralelo: ramos verticais.
    const sx1 = xBat + (xRight - xBat) * 0.36;
    const sx2 = xBat + (xRight - xBat) * 0.74;
    const bx1 = xBat + (xRight - xBat) * 0.48;
    const bx2 = xBat + (xRight - xBat) * 0.82;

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
    ctx.globalAlpha = easeOutCubic(clamp(progress / 0.18, 0, 1));

    const wire = mobile ? 3 : 3.6;
    // Fios: contorno do circuito (bateria interrompe o fio esquerdo).
    r.line([xBat, yMid - 9], [xBat, yTop], NAVY, wire);
    r.line([xBat, yTop], [xRight, yTop], NAVY, wire);
    r.line([xRight, yTop], [xRight, yBot], NAVY, wire);
    r.line([xRight, yBot], [xBat, yBot], NAVY, wire);
    r.line([xBat, yBot], [xBat, yMid + 9], NAVY, wire);
    if (!serie) {
      r.line([bx1, yTop], [bx1, yBot], NAVY, wire);
      r.line([bx2, yTop], [bx2, yBot], NAVY, wire);
      // Nós onde os ramos encontram os trilhos.
      [[bx1, yTop], [bx2, yTop], [bx1, yBot], [bx2, yBot]]
        .forEach(([x, y]) => r.circle(x, y, 4.5, NAVY, null));
    }

    // Bateria: placa longa (+) em cima, curta e grossa (−) embaixo.
    const plate = mobile ? 30 : 40;
    r.line([xBat - plate / 2, yMid - 9], [xBat + plate / 2, yMid - 9], GOLD, 4);
    r.line([xBat - plate / 4, yMid + 9], [xBat + plate / 4, yMid + 9], NAVY, 7);
    r.text("+", xBat + plate / 2 + 11, yMid - 9, size + 2, "center", 900, "#b57f04");
    r.text("−", xBat + plate / 2 + 11, yMid + 9, size + 2, "center", 900, NAVY);
    r.text(mobile ? `U = ${fmt(u, 0)} V` : `bateria · U = ${fmt(u, 0)} V`,
      left + 10, yBot + (mobile ? 16 : 22), size, "left", 900, NAVY);

    // Resistores e rótulos R₁/R₂.
    if (serie) {
      resistorBody(r, sx1, yTop, bodyLen, bodyThick, TEAL, false);
      resistorBody(r, sx2, yTop, bodyLen, bodyThick, BLUE, false);
      r.text(`R₁ = ${fmt(r1, 0)} Ω`, sx1, yTop - bodyThick / 2 - (mobile ? 11 : 15),
        size, "center", 900, "#0d6e64");
      r.text(`R₂ = ${fmt(r2, 0)} Ω`, sx2, yTop - bodyThick / 2 - (mobile ? 11 : 15),
        size, "center", 900, BLUE);
    } else {
      resistorBody(r, bx1, yMid, bodyLen, bodyThick, TEAL, true);
      resistorBody(r, bx2, yMid, bodyLen, bodyThick, BLUE, true);
      r.text(`R₁ = ${fmt(r1, 0)} Ω`, bx1, yTop - (mobile ? 13 : 17),
        size, "center", 900, "#0d6e64");
      r.text(`R₂ = ${fmt(r2, 0)} Ω`, bx2, yTop - (mobile ? 13 : 17),
        size, "center", 900, BLUE);
    }

    // Corrente (passo 3 em diante): setas + pontos circulando.
    const curIn = easeOutCubic(clamp((progress - 0.5) / 0.16, 0, 1));
    const offset = progress * 260;
    if (curIn > 0) {
      if (serie) {
        const a1 = [xBat + 14, yTop], b1 = [sx1 - bodyLen / 2 - 12, yTop];
        const a2 = [sx1 + bodyLen / 2 + 12, yTop], b2 = [sx2 - bodyLen / 2 - 12, yTop];
        currentArrow(r, a1, b1, c.iTotal, curIn);
        currentArrow(r, a2, b2, c.iTotal, curIn);
        flowDots(r, [xBat, yTop], [xRight, yTop], c.iTotal, offset, curIn);
        flowDots(r, [xRight, yTop], [xRight, yBot], c.iTotal, offset, curIn);
        flowDots(r, [xRight, yBot], [xBat, yBot], c.iTotal, offset, curIn);
        if (curIn > 0.6)
          r.text(`i = ${num(c.iTotal)} A`, (a1[0] + b1[0]) / 2,
            yTop + (mobile ? 16 : 21), size, "center", 900, "#c7432f");
      } else {
        // Trecho principal (antes do primeiro nó) carrega a total.
        const aM = [xBat + 14, yTop], bM = [bx1 - 16, yTop];
        currentArrow(r, aM, bM, c.iTotal, curIn);
        currentArrow(r, [bx1, yTop + 12], [bx1, yMid - bodyLen / 2 - 10], c.i1, curIn);
        currentArrow(r, [bx2, yTop + 12], [bx2, yMid - bodyLen / 2 - 10], c.i2, curIn);
        flowDots(r, [xBat, yTop], [bx1, yTop], c.iTotal, offset, curIn);
        flowDots(r, [bx1, yTop], [bx2, yTop], c.i2, offset, curIn);
        flowDots(r, [bx1, yTop], [bx1, yBot], c.i1, offset, curIn);
        flowDots(r, [bx2, yTop], [bx2, yBot], c.i2, offset, curIn);
        flowDots(r, [bx1, yBot], [xBat, yBot], c.iTotal, offset, curIn);
        if (curIn > 0.6)
          r.text(`i = ${num(c.iTotal)} A`, (aM[0] + bM[0]) / 2,
            yTop + (mobile ? 16 : 21), size, "center", 900, "#c7432f");
      }
    }

    // Divisão (passo 4): quedas U₁/U₂ na série, correntes i₁/i₂ no paralelo.
    const divIn = easeOutCubic(clamp((progress - 0.75) / 0.14, 0, 1));
    if (divIn > 0) {
      ctx.save();
      ctx.globalAlpha *= divIn;
      if (serie) {
        r.text(`U₁ = ${num(c.u1)} V`, sx1, yTop + bodyThick / 2 + (mobile ? 14 : 19),
          size, "center", 900, "#0d6e64");
        r.text(`U₂ = ${num(c.u2)} V`, sx2, yTop + bodyThick / 2 + (mobile ? 14 : 19),
          size, "center", 900, BLUE);
        if (!mobile)
          r.text("mesma i nos dois · U₁ + U₂ = U", (sx1 + sx2) / 2,
            yMid + 26, 14, "center", 800, "#5b6b7a");
      } else {
        r.text(`i₁ = ${num(c.i1)} A`, bx1 - bodyThick / 2 - (mobile ? 8 : 12),
          yMid, size, "right", 900, "#0d6e64");
        r.text(`i₂ = ${num(c.i2)} A`, bx2 + bodyThick / 2 + (mobile ? 8 : 12),
          yMid, size, "left", 900, BLUE);
        if (!mobile)
          r.text("mesma U nos dois ramos · i = i₁ + i₂",
            (xBat + bx1) / 2, yMid + 26, 14, "center", 800, "#5b6b7a");
      }
      ctx.restore();
    }
    ctx.restore(); // fim do recorte ao painel

    // Fórmula do passo em foco, canto superior direito do painel.
    const chipY = top + (mobile ? 12 : 17);
    if (progress > 0.25 && progress < 0.5) {
      r.text(serie
        ? `Req = ${fmt(r1, 0)} + ${fmt(r2, 0)} = ${num(c.req)} Ω`
        : `1/Req = 1/${fmt(r1, 0)} + 1/${fmt(r2, 0)} → ${num(c.req)} Ω`,
        right - 10, chipY, mobile ? 12 : 17, "right", 900, NAVY);
    } else if (progress >= 0.5 && progress < 0.75) {
      r.text(`i = U/Req = ${fmt(u, 0)}/${num(c.req)} = ${num(c.iTotal)} A`,
        right - 10, chipY, mobile ? 12 : 17, "right", 900, "#c7432f");
    } else if (progress >= 0.75 && progress <= 0.88) {
      r.text(serie
        ? `U₁ + U₂ = ${num(c.u1)} + ${num(c.u2)} = ${fmt(u, 0)} V`
        : `i₁ + i₂ = ${num(c.i1)} + ${num(c.i2)} = ${num(c.iTotal)} A`,
        right - 10, chipY, mobile ? 12 : 17, "right", 900, NAVY);
    }

    if (progress > 0.88) {
      const eq = mobile
        ? `Req = ${num(c.req)} Ω · i = ${num(c.iTotal)} A`
        : serie
          ? `Req = ${fmt(r1, 0)} + ${fmt(r2, 0)} = ${num(c.req)} Ω · i = ${num(c.iTotal)} A · U₁ = ${num(c.u1)} V, U₂ = ${num(c.u2)} V`
          : `1/Req = 1/${fmt(r1, 0)} + 1/${fmt(r2, 0)} → Req = ${num(c.req)} Ω · i = ${num(c.i1)} + ${num(c.i2)} = ${num(c.iTotal)} A`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 16.5 : 25, "center", 900);
    }
  },
};
