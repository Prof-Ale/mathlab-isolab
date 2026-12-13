// Cena de Física — Energia potencial e cinética numa rampa.
// Contrato: mathlab.iso/1. Hipóteses declaradas: sem atrito, carrinho
// parte do repouso, g = 9,8 m/s². A energia mecânica se conserva.
import { clamp, easeOutCubic, fmt, shadeColor } from "../../iso-engine.js";

export const G = 9.8; // m/s²

/** No topo: Ep = mgh. Na base: Ec = Ep e v = √(2gh) (independe da massa). */
export function computeEnergy(m, h) {
  const potentialJ = m * G * h;
  const speedMs = Math.sqrt(2 * G * h);
  return { potentialJ, kineticJ: potentialJ, speedMs };
}

/** Durante a descida: fração f do caminho percorrido (0 = topo, 1 = base).
 *  A altura cai na mesma proporção, e Ep + Ec permanece constante. */
export function energyAt(m, h, f) {
  const t = clamp(f, 0, 1);
  const total = m * G * h;
  return {
    heightM: h * (1 - t),
    potentialJ: total * (1 - t),
    kineticJ: total * t,
    speedMs: Math.sqrt(2 * G * h * t),
  };
}

const RAMP = "#8fa6ad";
const CART = "#ef6f5c";
const EP_COLOR = "#10315c";
const EC_COLOR = "#e9a90c";

function energyBars(r, potentialJ, kineticJ) {
  const total = Math.max(potentialJ + kineticJ, 1e-9);
  const w = r.width < 560 ? 128 : 168;
  const x = r.width - w - 26, y = r.titleSafe() + 10, barH = 20, gap = 34;
  const rows = [
    ["Ep", potentialJ, EP_COLOR],
    ["Ec", kineticJ, EC_COLOR],
  ];
  rows.forEach(([label, value, color], i) => {
    const by = y + i * gap;
    r.ctx.save();
    r.ctx.fillStyle = "rgba(10,35,66,.12)";
    r.ctx.fillRect(x, by, w, barH);
    r.ctx.fillStyle = color;
    r.ctx.fillRect(x, by, (w * value) / total, barH);
    r.ctx.strokeStyle = "rgba(10,35,66,.45)";
    r.ctx.strokeRect(x, by, w, barH);
    r.ctx.restore();
    r.text(label, x - 8, by + barH / 2, 14, "right", 900);
    r.textPlain(`${fmt(value, 0)} J`, x + w / 2, by + barH / 2, 13, "center", 850,
      value / total > 0.42 ? "#ffffff" : "#0a2342");
  });
}

export const energyScene = {
  contract: "mathlab.iso/1",
  id: "fisica-energia",
  area: "Física",
  group: "Fluidos e energia",
  subject: "Energia mecânica",
  title: "Energia",
  subtitle: "potencial virando cinética na rampa",
  parameters: [
    { id: "m", label: "Massa do carrinho", min: 0.5, max: 5, step: 0.5, default: 2, unit: "kg" },
    { id: "h", label: "Altura da rampa", min: 1, max: 8, step: 0.5, default: 5, unit: "m" },
  ],
  note: "Hipóteses: sem atrito, carrinho parte do repouso, g = 9,8 m/s². Sem atrito, a energia mecânica se conserva.",
  steps: [
    { id: "topo", title: "No topo: só potencial" },
    { id: "descida", title: "Descendo: a conversão" },
    { id: "base", title: "Na base: só cinética" },
    { id: "conservacao", title: "Conservação da energia" },
  ],
  legend: [
    { color: EP_COLOR, label: "energia potencial Ep" },
    { color: EC_COLOR, label: "energia cinética Ec" },
    { color: CART, label: "carrinho" },
    { color: RAMP, label: "rampa (sem atrito)" },
  ],
  stepContent(params, i) {
    const { m, h } = params;
    const e = computeEnergy(m, h);
    return [
      {
        title: "No topo: só potencial",
        text: `O carrinho de ${fmt(m)} kg está parado a ${fmt(h)} m de altura. Toda a energia é potencial gravitacional.`,
        formula: `Ep = mgh = ${fmt(m)} × 9,8 × ${fmt(h)} = <strong>${fmt(e.potentialJ, 0)} J</strong>`,
      },
      {
        title: "Descendo: a conversão",
        text: "Ao descer, a altura diminui e a velocidade aumenta: Ep vira Ec, sem perder nem ganhar energia total.",
        formula: `Ep + Ec = <strong>${fmt(e.potentialJ, 0)} J</strong> (constante)`,
      },
      {
        title: "Na base: só cinética",
        text: `Embaixo, a altura é zero e toda a energia virou movimento. A velocidade final não depende da massa.`,
        formula: `Ec = ½mv² = <strong>${fmt(e.kineticJ, 0)} J</strong> · v = <strong>${fmt(e.speedMs)} m/s</strong>`,
      },
      {
        title: "Conservação da energia",
        text: "Sem atrito, a energia mecânica se conserva: o que era potencial no topo é cinética na base.",
        formula: `mgh = ½mv² → v = √(2gh) = <strong>${fmt(e.speedMs)} m/s</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { m, h } = params;
    const e = computeEnergy(m, h);
    return `Rampa isométrica de ${fmt(h)} metros de altura com um carrinho de ${fmt(m)} quilogramas. No topo, a energia potencial é ${fmt(e.potentialJ, 0)} joules. Descendo sem atrito, ela se converte em energia cinética; na base, a energia cinética é ${fmt(e.kineticJ, 0)} joules e a velocidade é ${fmt(e.speedMs)} metros por segundo. Dois medidores mostram a troca entre energia potencial e cinética.`;
  },
  draw(r, params, progress) {
    const { m, h } = params;
    const e = computeEnergy(m, h);
    r.title("ENERGIA NA RAMPA", "potencial virando cinética, sem atrito");
    r.fit(-6.4, 5.1, 7.7);
    r.board(11.4, 6.2, "#d8e2df");

    const xTop = -3.9, xBase = 2.1, y0 = -1.25, y1 = 1.25;
    const visualH = 1.15 + h * 0.3; // altura desenhada (escala visual)
    const slopeZ = x => visualH * (xBase - x) / (xBase - xTop);

    // Cunha da rampa: parede do fundo, plano inclinado e face frontal.
    r.poly([r.P(xTop, y0, 0), r.P(xTop, y1, 0), r.P(xTop, y1, visualH), r.P(xTop, y0, visualH)],
      shadeColor(RAMP, -30));
    r.poly([r.P(xTop, y0, visualH), r.P(xBase, y0, 0), r.P(xBase, y1, 0), r.P(xTop, y1, visualH)],
      shadeColor(RAMP, 26));
    r.poly([r.P(xTop, y1, 0), r.P(xBase, y1, 0), r.P(xTop, y1, visualH)],
      shadeColor(RAMP, -8));
    // Trecho plano depois da base.
    r.box(xBase, y0, 0, 2.1, y1 - y0, 0.12, "#b9c8cc");

    // Cota da altura.
    const topP = r.P(xTop, y1, visualH), baseP = r.P(xTop, y1, 0);
    const bx = baseP[0] - 34;
    r.line([bx, topP[1]], [bx, baseP[1]], "#0a2342", 2);
    r.line([bx - 7, topP[1]], [bx + 7, topP[1]], "#0a2342", 2);
    r.line([bx - 7, baseP[1]], [bx + 7, baseP[1]], "#0a2342", 2);
    r.text(`h = ${fmt(h)} m`, Math.max(bx - 10, 88), (topP[1] + baseP[1]) / 2, 15, "right", 900);

    // Carrinho descendo (fração do caminho) e rolando no plano no fim.
    const f = easeOutCubic(clamp((progress - 0.1) / 0.68, 0, 1));
    const now = energyAt(m, h, f);
    const cartX = f < 1 ? xTop + 0.55 + f * (xBase - xTop - 0.55)
      : xBase + clamp((progress - 0.78) / 0.22, 0, 1) * 1.15;
    const cartZ = (cartX <= xBase ? slopeZ(cartX) : 0.12) + 0.16;
    r.box(cartX - 0.42, -0.42, cartZ, 0.84, 0.84, 0.5, CART);
    r.box(cartX - 0.24, -0.3, cartZ + 0.5, 0.48, 0.6, 0.34, "#10315c");
    const wheelY = 0.46;
    [cartX - 0.28, cartX + 0.28].forEach(wx => {
      const wp = r.P(wx, wheelY, cartZ - 0.05);
      r.circle(wp[0], wp[1], Math.max(6, r.scale * 0.16), "#0a2342", "#fffaf0", 2);
    });
    if (f > 0.03 && f < 1) {
      const vp = r.P(cartX, 0, cartZ + 1.15);
      r.text(`v = ${fmt(now.speedMs)} m/s`, vp[0], vp[1], 14, "center", 900, "#b57f04");
    }

    energyBars(r, now.potentialJ, now.kineticJ);

    if (progress < 0.3) r.pin(xTop + 0.55, 0, visualH + 0.7, "repouso · Ep máxima", -36, -64, "right");
    if (progress > 0.62 && progress < 0.9)
      r.pin(xBase + 0.6, 0.4, 0.8, "Ec máxima", 58, -46);
    if (progress > 0.88)
      r.text(`Ep = Ec = ${fmt(e.potentialJ, 0)} J · v = ${fmt(e.speedMs)} m/s`,
        r.width / 2, r.height - 34, r.width < 560 ? 18 : 28, "center", 900);
  },
};
