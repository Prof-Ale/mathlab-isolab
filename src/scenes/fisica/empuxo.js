// Cena de Física — Empuxo e peso aparente num tanque com dinamômetro.
// Contrato: mathlab.iso/1. Valores declarados: água ρ = 1000 kg/m³,
// g = 9,8 m/s². O bloco tem 20 L no total e é mantido na posição pelo
// dinamômetro; o volume deslocado é o volume da parte submersa.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

export const G = 9.8;            // m/s²
export const RHO_WATER = 1000;   // kg/m³

/** Empuxo E = ρ·V·g, peso P = m·g e peso aparente P − E, em newtons.
 *  Recebe o volume submerso (deslocado) em m³ — 1 L = 0,001 m³.
 *  Peso aparente negativo significa que o empuxo vence: o bloco
 *  tenderia a subir e seria preciso segurá-lo para baixo. */
export function computeBuoyancy(volumeSubM3, massKg) {
  const buoyancyN = RHO_WATER * volumeSubM3 * G;
  const weightN = massKg * G;
  return { buoyancyN, weightN, apparentWeightN: weightN - buoyancyN };
}

const BLOCK = "#e9a90c";
const WATER = "#2f7fc4";
const NAVY = "#0a2342";
const WEIGHT = "#ef6f5c";   // coral: peso P, para baixo
const BUOYANCY = "#159a8c"; // teal: empuxo E, para cima

/** Newton sem casa decimal quando é inteiro: 98 N, mas 117,6 N. */
function fmtN(n) {
  return fmt(n, Math.abs(n - Math.round(n)) < 0.05 ? 0 : 1);
}

/** Seta vertical em coordenadas de tela, da origem à ponta (yTo). */
function arrow(r, x, yFrom, yTo, color) {
  const dir = Math.sign(yTo - yFrom) || 1;
  r.line([x, yFrom], [x, yTo - dir * 10], color, 4);
  r.poly([[x - 8, yTo - dir * 14], [x + 8, yTo - dir * 14], [x, yTo]], color, null);
}

export const buoyancyScene = {
  contract: "mathlab.iso/1",
  id: "fisica-empuxo",
  area: "Física",
  group: "Fluidos e energia",
  subject: "Mecânica dos fluidos",
  title: "Empuxo",
  subtitle: "a água empurra o bloco para cima",
  parameters: [
    { id: "v", label: "Volume deslocado", min: 0, max: 20, step: 1, default: 10, unit: "L" },
    { id: "m", label: "Massa do bloco", min: 2, max: 20, step: 1, default: 12, unit: "kg" },
  ],
  note: "Água: ρ = 1000 kg/m³ · g = 9,8 m/s². Bloco de 20 L mantido pelo dinamômetro; cada litro deslocado gera 9,8 N de empuxo.",
  steps: [
    { id: "no-ar", title: "Bloco no ar: só o peso" },
    { id: "mergulho", title: "Mergulhando, desloca água" },
    { id: "empuxo", title: "Empuxo E = ρ·V·g" },
    { id: "aparente", title: "Peso aparente = P − E" },
  ],
  legend: [
    { color: WEIGHT, label: "peso P (para baixo)" },
    { color: BUOYANCY, label: "empuxo E (para cima)" },
    { color: WATER, label: "água" },
    { color: BLOCK, label: "bloco (20 L)" },
  ],
  stepContent(params, i) {
    const { v, m } = params;
    const volumeSubM3 = v / 1000; // litros → m³
    const { buoyancyN: e, weightN: p, apparentWeightN: ap } =
      computeBuoyancy(volumeSubM3, m);
    return [
      {
        title: "Bloco no ar: só o peso",
        text: `Pendurado no dinamômetro, fora da água, o bloco de ${fmt(m, 0)} kg só tem o peso puxando para baixo.`,
        formula: `P = mg = ${fmt(m, 0)} × 9,8 = <strong>${fmtN(p)} N</strong>`,
      },
      {
        title: "Mergulhando, desloca água",
        text: `Ao mergulhar, o bloco ocupa o lugar da água: o volume deslocado é o volume da parte submersa, ${fmt(v, 0)} litros.`,
        formula: `V = ${fmt(v, 0)} L = <strong>${fmt(volumeSubM3, 3)} m³</strong>`,
      },
      {
        title: "Empuxo E = ρ·V·g",
        text: "A água empurra o bloco para cima com uma força igual ao peso da água deslocada.",
        formula: `E = 1000 × ${fmt(volumeSubM3, 3)} × 9,8 = <strong>${fmtN(e)} N</strong>`,
      },
      {
        title: "Peso aparente = P − E",
        text: ap > 0
          ? "O dinamômetro marca menos que o peso real: o empuxo “ajuda” a segurar o bloco."
          : ap === 0
            ? "Empuxo e peso se equilibram: o dinamômetro marca zero e o bloco fica em equilíbrio."
            : "O empuxo vence o peso: o peso aparente fica negativo e o bloco tenderia a subir — seria preciso segurá-lo para baixo.",
        formula: `P aparente = ${fmtN(p)} − ${fmtN(e)} = <strong>${fmtN(ap)} N</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { v, m } = params;
    const { buoyancyN: e, weightN: p, apparentWeightN: ap } =
      computeBuoyancy(v / 1000, m);
    return `Tanque isométrico com água e um bloco de ${fmt(m, 0)} quilogramas pendurado num dinamômetro, submerso deslocando ${fmt(v, 0)} litros de água. A seta coral do peso vale ${fmtN(p)} newtons para baixo e a seta verde do empuxo vale ${fmtN(e)} newtons para cima; o dinamômetro marca o peso aparente de ${fmtN(ap)} newtons.`;
  },
  draw(r, params, progress) {
    const { v, m } = params;
    const { buoyancyN: e, weightN: p, apparentWeightN: ap } =
      computeBuoyancy(v / 1000, m);
    r.title("EMPUXO", "a água empurra o bloco para cima");
    r.fit(-7.35, 5.0, 7.8); // topo do poste do suporte: (−2,3−1,9)/2 − 5,0 = −7,1
    r.board(10.4, 6.2, "#d8e2df");

    const cx = 0.2, cy = 0, s = 1.7; // bloco de 20 L
    const submerged = v / 20;        // fração submersa do bloco
    const descentT = easeOutCubic(clamp((progress - 0.14) / 0.52, 0, 1));
    const waterTop = 2.2 + 0.25 * submerged * descentT; // nível sobe ao mergulhar
    const targetZ = 2.2 + 0.25 * submerged - submerged * s;
    const cz = 3.35 + (targetZ - 3.35) * descentT;

    // Suporte: poste atrás do tanque e braço sobre o bloco.
    r.box(-2.55, -2.15, 0, 0.5, 0.5, 0.22, NAVY);
    r.line(r.P(-2.3, -1.9, 0.2), r.P(-2.3, -1.9, 5.0), NAVY, 5);
    r.line(r.P(-2.3, -1.9, 5.0), r.P(cx, cy, 5.0), NAVY, 5);

    // Tanque: base, água translúcida.
    r.box(-2.0, -1.7, 0, 4.4, 3.4, 0.16, "#8fa6ad");
    r.box(-1.8, -1.5, 0.16, 4.0, 3.0, waterTop - 0.16, WATER, 0.5);

    // Cabo do dinamômetro até o topo do bloco.
    r.line(r.P(cx, cy, 4.55), r.P(cx, cy, cz + s), NAVY, 2.2);
    r.box(cx - s / 2, cy - s / 2, cz, s, s, s, BLOCK);

    // Véu de água na frente do bloco submerso + superfície.
    r.poly([r.P(-1.8, 1.5, 0.16), r.P(2.2, 1.5, 0.16),
      r.P(2.2, 1.5, waterTop), r.P(-1.8, 1.5, waterTop)], "rgba(47,127,196,.28)", null);
    r.poly([r.P(2.2, -1.5, 0.16), r.P(2.2, 1.5, 0.16),
      r.P(2.2, 1.5, waterTop), r.P(2.2, -1.5, waterTop)], "rgba(47,127,196,.18)", null);
    r.poly([r.P(-1.8, -1.5, waterTop), r.P(2.2, -1.5, waterTop),
      r.P(2.2, 1.5, waterTop), r.P(-1.8, 1.5, waterTop)], "rgba(127,190,230,.30)", null);

    // Bordas do tanque (vidro).
    const rim = 3.05;
    [[-1.9, -1.6], [2.3, -1.6], [2.3, 1.6], [-1.9, 1.6]].forEach(([x, y]) =>
      r.line(r.P(x, y, 0.16), r.P(x, y, rim), "rgba(10,35,66,.55)", 2));
    r.line(r.P(-1.9, 1.6, rim), r.P(2.3, 1.6, rim), "rgba(10,35,66,.55)", 2);
    r.line(r.P(2.3, -1.6, rim), r.P(2.3, 1.6, rim), "rgba(10,35,66,.55)", 2);
    r.line(r.P(-1.9, -1.6, rim), r.P(2.3, -1.6, rim), "rgba(10,35,66,.30)", 1.6);
    r.line(r.P(-1.9, -1.6, rim), r.P(-1.9, 1.6, rim), "rgba(10,35,66,.30)", 1.6);

    // Dinamômetro com o peso aparente do instante.
    const apparentNow = p - e * descentT;
    r.box(cx - 0.55, cy - 0.28, 4.55, 1.1, 0.56, 0.62, NAVY);
    const dial = r.P(cx, cy + 0.28, 4.86);
    r.textPlain(`${fmtN(apparentNow)} N`, dial[0] + 16, dial[1], 13, "center", 850, "#ffffff");
    const dialLabel = r.P(cx, cy, 5.42);
    r.text("dinamômetro", dialLabel[0], dialLabel[1], 12, "center", 800, "#315d7c");

    // Setas de força ao lado do bloco, em coordenadas de tela.
    const center = r.P(cx, cy, cz + s / 2);
    const offset = 1.8 * r.scale;
    const lenScale = (r.width < 560 ? 0.62 : 1) * 0.55;
    const labelSize = r.width < 560 ? 12 : 13.5;
    const lenP = clamp(p * lenScale, 26, 118);
    arrow(r, center[0] + offset, center[1] - lenP / 2, center[1] + lenP / 2, WEIGHT);
    r.text(`P = ${fmtN(p)} N`, center[0] + offset + 10, center[1] + lenP / 2,
      labelSize, "left", 900, "#c94f3d");

    const eNow = e * descentT;
    if (descentT > 0.12 && v > 0) {
      const lenE = clamp(eNow * lenScale, 22, 118);
      arrow(r, center[0] - offset, center[1] + lenE / 2, center[1] - lenE / 2, BUOYANCY);
      r.text(`E = ${fmtN(eNow)} N`, center[0] - offset - 10, center[1] - lenE / 2,
        labelSize, "right", 900, "#0e7a6e");
    }

    if (progress > 0.3)
      r.pin(2.2, 1.0, waterTop, `V = ${fmt(v, 0)} L`, 46, 32);

    if (progress > 0.88)
      r.text(`E = ${fmtN(e)} N · P aparente = ${fmtN(ap)} N`,
        r.width / 2, r.height - 34, r.width < 560 ? 14.5 : 28, "center", 900);
  },
};
