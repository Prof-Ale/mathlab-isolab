// Cena de Física — Pressão hidrostática num tanque em corte.
// Contrato: mathlab.iso/1. Valores: ρ = 1000 kg/m³ (água), g = 9,8 m/s²,
// p₀ = 101,3 kPa (pressão atmosférica ao nível do mar).
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

export const RHO = 1000;      // kg/m³
export const G = 9.8;         // m/s²
export const P0_KPA = 101.3;  // kPa

/** Pressão da coluna (manométrica) e total, em kPa, para profundidade h (m). */
export function computePressure(h) {
  const gaugeKpa = (RHO * G * h) / 1000;
  return { gaugeKpa, totalKpa: P0_KPA + gaugeKpa };
}

export const pressureScene = {
  contract: "mathlab.iso/1",
  id: "fisica-pressao",
  area: "Física",
  group: "Fluidos e energia",
  subject: "Hidrostática",
  title: "Pressão",
  subtitle: "quanto mais fundo, maior a coluna de água",
  parameters: [
    { id: "h", label: "Profundidade do sensor", min: 0.5, max: 3, step: 0.5, default: 2, unit: "m" },
  ],
  note: "Água: ρ = 1000 kg/m³ · g = 9,8 m/s² · pressão atmosférica p₀ = 101,3 kPa.",
  steps: [
    { id: "superficie", title: "Na superfície" },
    { id: "descida", title: "Descendo o sensor" },
    { id: "coluna", title: "O peso da coluna" },
    { id: "total", title: "Pressão total" },
  ],
  legend: [
    { color: "#2f7fc4", label: "água" },
    { color: "#e9b44c", label: "coluna sobre o sensor" },
    { color: "#ef6f5c", label: "sensor e pressão" },
  ],
  stepContent(params, i) {
    const { h } = params;
    const { gaugeKpa, totalKpa } = computePressure(h);
    return [
      {
        title: "Na superfície",
        text: "Sobre a água atua a pressão atmosférica p₀. O sensor começa aqui, com profundidade zero.",
        formula: `p₀ = <strong>${fmt(P0_KPA)} kPa</strong>`,
      },
      {
        title: "Descendo o sensor",
        text: `Ao descer até h = ${fmt(h)} m, passa a existir uma coluna de água acima do sensor.`,
        formula: `h = <strong>${fmt(h)} m</strong>`,
      },
      {
        title: "O peso da coluna",
        text: "A pressão adicional vem do peso da água: densidade × gravidade × profundidade.",
        formula: `ρgh = 1000 × 9,8 × ${fmt(h)} = <strong>${fmt(gaugeKpa)} kPa</strong>`,
      },
      {
        title: "Pressão total",
        text: "Somamos a pressão atmosférica com a pressão da coluna de água.",
        formula: `p = ${fmt(P0_KPA)} + ${fmt(gaugeKpa)} = <strong>${fmt(totalKpa)} kPa</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { h } = params;
    const { totalKpa } = computePressure(h);
    return `Tanque isométrico em corte, cheio de água, com sensor vermelho a ${fmt(h)} metros de profundidade, coluna de água destacada acima dele e pressão total de ${fmt(totalKpa)} quilopascais.`;
  },
  draw(r, params, progress) {
    const { h } = params;
    const { totalKpa } = computePressure(h);
    r.title("PRESSÃO NO TANQUE", "quanto mais fundo, maior a coluna de água");
    r.fit(-6.1, 4.4, 6.6);
    r.board(8.2, 6.4, "#d8e2df");
    r.box(-2.55, -1.75, 0, 5.1, 3.5, 0.16, "#8fa6ad");
    r.box(-2.35, -1.55, 0.16, 4.7, 3.1, 3.0, "#2f7fc4", 0.96);
    for (let d = 1; d <= 3; d++) {
      const z = 3.16 - d;
      r.line(r.P(-2.35, 1.56, z), r.P(2.35, 1.56, z), "rgba(255,255,255,.55)", 1.4, [5, 5]);
      r.line(r.P(2.36, -1.55, z), r.P(2.36, 1.55, z), "rgba(255,255,255,.42)", 1.4, [5, 5]);
      if (r.width >= 520)
        r.text(`${d} m`, r.P(2.36, 1.55, z)[0] + 12, r.P(2.36, 1.55, z)[1], 12, "left", 750, "#315d7c");
    }
    const corners = [[-2.55, -1.75], [2.55, -1.75], [2.55, 1.75], [-2.55, 1.75]];
    corners.forEach(([x, y]) => r.line(r.P(x, y, 0), r.P(x, y, 3.45), "rgba(10,35,66,.55)", 2));
    r.line(r.P(-2.55, 1.75, 3.45), r.P(2.55, 1.75, 3.45), "rgba(10,35,66,.55)", 2);
    r.line(r.P(2.55, -1.75, 3.45), r.P(2.55, 1.75, 3.45), "rgba(10,35,66,.55)", 2);

    const sensorDepth = h * easeOutCubic(clamp((progress - 0.12) / 0.58, 0, 1));
    const sx = 0.75, sy = 1.58, sz = 3.16 - sensorDepth;
    if (progress > 0.28)
      r.box(sx - 0.38, 1.5, sz, 0.76, 0.1, Math.max(0.02, sensorDepth), "#e9b44c", 0.72);

    r.ctx.fillStyle = "rgba(255,255,255,.72)";
    [[-1.5, 0.4], [-0.7, 1.4], [1.55, 2.1], [0.1, 0.8]].forEach(([x, ph], i) => {
      const z = 0.45 + ((progress * 1.4 + ph) % 2.35);
      const q = r.P(x, 1.58, z);
      r.ctx.beginPath(); r.ctx.arc(q[0], q[1], 3 + (i % 2) * 1.5, 0, Math.PI * 2); r.ctx.fill();
    });

    const sp = r.P(sx, sy, sz), surface = r.P(sx, sy, 3.16);
    r.line([surface[0], surface[1] - 54], sp, "#0a2342", 2.2);
    r.box(sx - 0.55, sy - 0.15, 3.55, 1.1, 0.3, 0.48, "#0a2342");
    r.textPlain("sensor", r.P(sx, sy, 4.03)[0], r.P(sx, sy, 4.03)[1] - 8, 12, "center", 850, "#ffffff");

    if (progress > 0.42) {
      const len = 18 + sensorDepth * 9;
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => {
        const start = [sp[0] + dx * (len + 18), sp[1] + dy * (len + 18)];
        const end = [sp[0] + dx * 19, sp[1] + dy * 19];
        r.line(start, end, "#ef6f5c", 3);
        r.circle(end[0], end[1], 3.4, "#ef6f5c");
      });
    }
    r.circle(sp[0], sp[1], 14, "#ef6f5c", "#fffaf0", 3);
    r.circle(sp[0], sp[1], 5, "#ffffff");

    r.pin(-2.35, -0.4, 3.16, "superfície · p₀", -104, -42, "right");
    if (progress > 0.35) {
      const bx = Math.min(sp[0] + 92, r.width - 108);
      r.line([bx, surface[1]], [bx, sp[1]], "#0a2342", 2);
      r.line([bx - 7, surface[1]], [bx + 7, surface[1]], "#0a2342", 2);
      r.line([bx - 7, sp[1]], [bx + 7, sp[1]], "#0a2342", 2);
      r.text(`h = ${fmt(h)} m`, bx + 12, (surface[1] + sp[1]) / 2, 15, "left", 900);
      r.pin(sx, sy, sz, "sensor", -104, 48, "right");
    }
    if (progress > 0.84)
      r.text(`p = ${fmt(totalKpa)} kPa`, r.width / 2, r.height - 34,
        r.width < 560 ? 20 : 30, "center", 900);
  },
};
