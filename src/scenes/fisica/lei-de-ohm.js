// Cena de Física — Corrente elétrica e lei de Ohm.
// Contrato: mathlab.iso/1. Circuito em painel FRONTAL sobre o
// tabuleiro-palco: bateria (símbolo de pilha), resistor em zigue-zague,
// lâmpada e amperímetro esquemático num laço retangular.
// i = U/R e, como bônus, P = U·i. Sentido CONVENCIONAL da corrente
// declarado: fora da bateria, do terminal + para o − (horário no
// desenho). Brilho da lâmpada e velocidade dos pontos de carga são
// qualitativos/esquemáticos (saturam) — os valores reais estão nos
// rótulos.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Lei de Ohm: i = U/R (ampères), com a potência dissipada P = U·i
 *  (watts) como bônus. U em volts, R em ohms (R > 0). */
export function computeOhm(uV, rOhm) {
  const i = uV / rOhm;
  return { u: uV, r: rOhm, i, powerW: uV * i };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";

/** Número pt-BR sem zeros à direita, menos tipográfico: 1,71; 2. */
function num(v, digits = 2) {
  let s = fmt(v, digits);
  if (s.includes(",")) s = s.replace(/0+$/, "").replace(/,$/, "");
  return s.replace("-", "−");
}

/** Seta curta de sentido da corrente sobre um fio horizontal/vertical. */
function arrow(r, x, y, dx, dy, color, size = 11) {
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  r.poly([
    [x - ux * size - uy * size * 0.45, y - uy * size + ux * size * 0.45],
    [x - ux * size + uy * size * 0.45, y - uy * size - ux * size * 0.45],
    [x + ux * size * 0.6, y + uy * size * 0.6],
  ], color, null);
}

export const ohmScene = {
  contract: "mathlab.iso/1",
  id: "fisica-lei-de-ohm",
  area: "Física",
  group: "Eletricidade",
  subject: "Corrente elétrica e lei de Ohm",
  title: "Lei de Ohm",
  subtitle: "i = U/R · P = U·i",
  parameters: [
    { id: "U", label: "Tensão da bateria U", min: 0, max: 24, step: 1, default: 12, unit: "V" },
    { id: "R", label: "Resistência R", min: 1, max: 24, step: 1, default: 6, unit: "Ω" },
  ],
  note: "Hipóteses: bateria ideal (mantém a DDP U), fios sem resistência e resistor ôhmico de resistência R constante; a lâmpada é só indicadora visual, sem resistência própria no cálculo. Sentido convencional da corrente: fora da bateria, do terminal + para o −. O brilho da lâmpada e a velocidade dos pontos de carga são qualitativos e esquemáticos (crescem com i, mas saturam) — os valores reais de i e P = U·i estão nos rótulos.",
  steps: [
    { id: "circuito-ddp", title: "O circuito e a DDP" },
    { id: "resistencia", title: "A resistência se opõe" },
    { id: "lei-de-ohm", title: "i = U/R" },
    { id: "dobrar", title: "Dobrar U dobra i; dobrar R divide i" },
  ],
  legend: [
    { color: BLUE, label: "bateria (DDP U, + em cima)" },
    { color: CORAL, label: "resistor R (zigue-zague)" },
    { color: GOLD, label: "lâmpada e pontos de carga" },
    { color: TEAL, label: "amperímetro (mede i)" },
    { color: NAVY, label: "fios e sentido convencional de i" },
  ],
  stepContent(params, i) {
    const { U, R } = params;
    const c = computeOhm(U, R);
    return [
      {
        title: "O circuito e a DDP",
        text: `A bateria mantém uma diferença de potencial U = ${num(U, 0)} V entre seus terminais (+ em cima, − embaixo). Ligando os fios num laço fechado, essa DDP empurra as cargas pelo circuito — sem laço fechado, não há corrente.`,
        formula: `U = <strong>${num(U, 0)} V</strong> entre os terminais da bateria`,
      },
      {
        title: "A resistência se opõe",
        text: `O resistor de R = ${num(R, 0)} Ω se opõe à passagem da corrente: quanto maior R, mais difícil é para as cargas circularem sob a mesma DDP. É nele (e na lâmpada) que a energia elétrica vira calor e luz.`,
        formula: `R = <strong>${num(R, 0)} Ω</strong> (resistor ôhmico, R constante)`,
      },
      {
        title: "i = U/R",
        text: `A lei de Ohm junta os dois efeitos: a corrente é proporcional à DDP e inversamente proporcional à resistência. No sentido convencional, i sai do terminal +, atravessa resistor e lâmpada e volta ao −. O amperímetro, em série, lê i = ${num(c.i)} A.`,
        formula: `i = U/R = ${num(U, 0)}/${num(R, 0)} = <strong>${num(c.i)} A</strong> · P = U·i = <strong>${num(c.powerW)} W</strong>`,
      },
      {
        title: "Dobrar U dobra i; dobrar R divide i",
        text: `Com R fixo, dobrar a tensão para ${num(2 * U, 0)} V dobraria a corrente para ${num(2 * c.i)} A; com U fixo, dobrar a resistência para ${num(2 * R, 0)} Ω cortaria a corrente pela metade, ${num(c.i / 2)} A. Experimente nos controles e veja o brilho da lâmpada acompanhar (de forma qualitativa).`,
        formula: `2U → i = <strong>${num(2 * c.i)} A</strong> · 2R → i = <strong>${num(c.i / 2)} A</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { U, R } = params;
    const c = computeOhm(U, R);
    return `Painel frontal sobre o tabuleiro isométrico com um circuito retangular: bateria à esquerda, com o terminal positivo em cima, mantendo uma diferença de potencial de ${num(U, 0)} volts; resistor em zigue-zague de ${num(R, 0)} ohms no fio superior; lâmpada à direita, com brilho qualitativo proporcional à corrente; e amperímetro esquemático no fio inferior. Pontos dourados de carga circulam no sentido convencional, do positivo para o negativo fora da bateria, com velocidade apenas esquemática. Pela lei de Ohm, a corrente é i igual a U sobre R, ${num(U, 0)} dividido por ${num(R, 0)}, ou seja ${num(c.i)} ampères, e a potência dissipada é P igual a U vezes i, ${num(c.powerW)} watts.`;
  },
  draw(r, params, progress) {
    const { U, R } = params;
    const c = computeOhm(U, R);
    const mobile = r.width < 560;
    r.title("LEI DE OHM", "i = U/R · P = U·i");
    r.fit(-3.7, 4.3, 6.25);
    r.board(9, 4.8);

    // Painel frontal: abaixo da faixa do título, acima da equação final.
    const left = mobile ? 18 : 46;
    const right = r.width - left;
    const top = r.titleSafe() + (mobile ? 12 : 20);
    const bottom = r.height - (mobile ? 62 : 76);
    const ctx = r.ctx;
    const size = mobile ? 11.5 : 15;

    // Laço do circuito, com margem para rótulos dentro do painel.
    const x1 = left + (mobile ? 52 : 104);   // fio da bateria
    const x2 = right - (mobile ? 52 : 104);  // fio da lâmpada
    const y1 = top + (mobile ? 40 : 54);     // fio superior (resistor)
    const y2 = bottom - (mobile ? 40 : 54);  // fio inferior (amperímetro)
    const cy = (y1 + y2) / 2;
    const cx = (x1 + x2) / 2;
    const wireW = mobile ? 3.5 : 5;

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

    // Brilho qualitativo da lâmpada: cresce com i e satura (declarado).
    const glow = clamp(c.i / 4, 0, 1) * easeOutCubic(clamp((progress - 0.45) / 0.25, 0, 1));
    const lampR = mobile ? 24 : 34;
    if (glow > 0.02) {
      const grad = ctx.createRadialGradient(x2, cy, lampR * 0.3, x2, cy, lampR * (1.6 + 1.5 * glow));
      grad.addColorStop(0, `rgba(233,169,12,${0.5 * glow})`);
      grad.addColorStop(1, "rgba(233,169,12,0)");
      ctx.save();
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x2, cy, lampR * (1.6 + 1.5 * glow), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Raios curtos ao redor do bulbo.
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + 0.4;
        const r0 = lampR + 5, r1 = lampR + 5 + (mobile ? 9 : 14) * glow;
        r.line([x2 + Math.cos(a) * r0, cy + Math.sin(a) * r0],
          [x2 + Math.cos(a) * r1, cy + Math.sin(a) * r1],
          `rgba(181,127,4,${0.75 * glow})`, 3);
      }
    }

    // Fios do laço (os componentes são desenhados por cima).
    r.line([x1, y1], [x2, y1], NAVY, wireW);
    r.line([x2, y1], [x2, y2], NAVY, wireW);
    r.line([x2, y2], [x1, y2], NAVY, wireW);
    r.line([x1, y2], [x1, y1], NAVY, wireW);

    // Pontos de carga circulando no sentido convencional (horário):
    // velocidade esquemática, proporcional a i com saturação.
    const flowIn = easeOutCubic(clamp((progress - 0.45) / 0.2, 0, 1));
    if (c.i > 0 && flowIn > 0) {
      const w = x2 - x1, h = y2 - y1, per = 2 * (w + h);
      const speed = 0.25 + 0.55 * clamp(c.i / 4, 0, 1); // voltas por cena
      const offset = (progress * speed) % 1;
      const pointAt = t => {
        let d = ((t % 1) + 1) % 1 * per;
        if (d < w) return [x1 + d, y1];
        d -= w;
        if (d < h) return [x2, y1 + d];
        d -= h;
        if (d < w) return [x2 - d, y2];
        return [x1, y2 - (d - w)];
      };
      ctx.save(); ctx.globalAlpha = flowIn;
      const nDots = mobile ? 12 : 16;
      for (let k = 0; k < nDots; k++) {
        const p = pointAt(offset + k / nDots);
        r.circle(p[0], p[1], mobile ? 4.5 : 6, GOLD, NAVY, 1.8);
      }
      ctx.restore();
    }

    // Bateria no fio esquerdo: placa longa (+) em cima, curta e grossa
    // (−) embaixo, com o fio interrompido entre elas.
    const batGap = mobile ? 13 : 18;
    r.poly([[x1 - 9, cy - batGap - 3], [x1 + 9, cy - batGap - 3],
      [x1 + 9, cy + batGap + 3], [x1 - 9, cy + batGap + 3]],
      "rgba(255,250,240,1)", null);
    r.line([x1, y1], [x1, cy - batGap], NAVY, wireW);
    r.line([x1, cy + batGap], [x1, y2], NAVY, wireW);
    const plateL = mobile ? 30 : 44, plateS = mobile ? 16 : 24;
    r.line([x1 - plateL / 2, cy - batGap], [x1 + plateL / 2, cy - batGap], BLUE, mobile ? 4 : 5.5);
    r.line([x1 - plateS / 2, cy + batGap], [x1 + plateS / 2, cy + batGap], BLUE, mobile ? 8 : 11);
    r.text("+", x1 + plateL / 2 + (mobile ? 9 : 13), cy - batGap,
      mobile ? 16 : 21, "center", 900, "#c7432f");
    r.text("−", x1 + plateS / 2 + (mobile ? 9 : 13), cy + batGap,
      mobile ? 16 : 21, "center", 900, "#1d5a8f");

    // Resistor em zigue-zague no fio superior (destaque no passo 2).
    const resHalf = mobile ? 42 : 68;
    const resAmp = mobile ? 11 : 16;
    const resHi = easeOutCubic(clamp((progress - 0.25) / 0.15, 0, 1))
      * (1 - easeOutCubic(clamp((progress - 0.5) / 0.12, 0, 1)) * 0.55);
    r.poly([[cx - resHalf - 6, y1 - resAmp - 6], [cx + resHalf + 6, y1 - resAmp - 6],
      [cx + resHalf + 6, y1 + resAmp + 6], [cx - resHalf - 6, y1 + resAmp + 6]],
      "rgba(255,250,240,1)", null);
    const zig = [[cx - resHalf, y1]];
    const teeth = 6;
    for (let k = 0; k < teeth; k++)
      zig.push([cx - resHalf + ((k + 0.5) / teeth) * 2 * resHalf,
        y1 + (k % 2 === 0 ? -resAmp : resAmp)]);
    zig.push([cx + resHalf, y1]);
    for (let k = 0; k < zig.length - 1; k++)
      r.line(zig[k], zig[k + 1], resHi > 0.4 ? CORAL : NAVY, mobile ? 3.5 : 4.5);
    r.line([x1, y1], [cx - resHalf, y1], NAVY, wireW);
    r.line([cx + resHalf, y1], [x2, y1], NAVY, wireW);

    // Lâmpada no fio direito: bulbo com filamento em X.
    r.poly([[x2 - lampR - 4, cy - lampR - 4], [x2 + lampR + 4, cy - lampR - 4],
      [x2 + lampR + 4, cy + lampR + 4], [x2 - lampR - 4, cy + lampR + 4]],
      "rgba(255,250,240,1)", null);
    r.line([x2, y1], [x2, cy - lampR], NAVY, wireW);
    r.line([x2, cy + lampR], [x2, y2], NAVY, wireW);
    const lampFill = glow > 0.02
      ? `rgba(255,${Math.round(214 - 60 * glow)},90,${0.35 + 0.55 * glow})`
      : "rgba(255,250,240,.9)";
    r.circle(x2, cy, lampR, lampFill, NAVY, 3);
    const fx = lampR * 0.45;
    r.line([x2 - fx, cy - fx], [x2 + fx, cy + fx], "#8a5f02", 3);
    r.line([x2 - fx, cy + fx], [x2 + fx, cy - fx], "#8a5f02", 3);

    // Amperímetro esquemático no fio inferior.
    const ampR = mobile ? 17 : 23;
    r.poly([[cx - ampR - 4, y2 - ampR - 4], [cx + ampR + 4, y2 - ampR - 4],
      [cx + ampR + 4, y2 + ampR + 4], [cx - ampR - 4, y2 + ampR + 4]],
      "rgba(255,250,240,1)", null);
    r.line([x1, y2], [cx - ampR, y2], NAVY, wireW);
    r.line([cx + ampR, y2], [x2, y2], NAVY, wireW);
    r.circle(cx, y2, ampR, "#e6f4f1", TEAL, 3);
    r.text("A", cx, y2, mobile ? 16 : 21, "center", 900, "#0d6e64");

    // Setas do sentido convencional (passo 3 em diante).
    if (flowIn > 0) {
      ctx.save(); ctx.globalAlpha = flowIn;
      arrow(r, x1 + (cx - resHalf - x1) / 2, y1, 1, 0, CORAL, mobile ? 9 : 12);
      arrow(r, cx + (x2 - cx) / 2, y2, -1, 0, CORAL, mobile ? 9 : 12);
      ctx.restore();
    }
    ctx.restore(); // fim do recorte ao painel

    // Rótulos (fora do recorte, dentro da tela).
    r.text(`U = ${num(U, 0)} V`,
      x1 - (mobile ? 10 : 16), cy, size, "right", 900, "#1d5a8f");
    r.text(`R = ${num(R, 0)} Ω`, cx, y1 - resAmp - (mobile ? 13 : 17),
      size, "center", 900, "#c7432f");
    r.text("lâmpada", x2, cy + lampR + (mobile ? 13 : 17),
      size, "center", 800, "#8a5f02");
    if (flowIn > 0.4)
      r.text(`i = ${num(c.i)} A`, cx, y2 + ampR + (mobile ? 12 : 16),
        size, "center", 900, "#0d6e64");
    else
      r.text("amperímetro", cx, y2 + ampR + (mobile ? 12 : 16),
        size - 1, "center", 800, "#0d6e64");

    // Chip do passo em foco, canto superior direito.
    const chipY = top + (mobile ? 12 : 17);
    if (progress > 0.5 && progress < 0.75)
      r.text(`i = U/R = ${num(c.i)} A`, right - 10, chipY,
        mobile ? 12.5 : 17, "right", 900, NAVY);
    else if (progress >= 0.75 && progress <= 0.88)
      r.text(mobile ? "2U → 2i · 2R → i/2" : `2U → ${num(2 * c.i)} A · 2R → ${num(c.i / 2)} A`,
        right - 10, chipY, mobile ? 12.5 : 17, "right", 900, NAVY);

    if (progress > 0.88) {
      const eq = mobile
        ? `i = ${num(U, 0)}/${num(R, 0)} = ${num(c.i)} A · P = ${num(c.powerW)} W`
        : `i = U/R = ${num(U, 0)} V/${num(R, 0)} Ω = ${num(c.i)} A · P = U·i = ${num(c.powerW)} W`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 16.5 : 25, "center", 900);
    }
  },
};
