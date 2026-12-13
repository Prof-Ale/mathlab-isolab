// Cena de Física — Alavanca e torque (gangorra).
// Contrato: mathlab.iso/1. Hipóteses declaradas: prancha rígida e leve
// (massa desprezível), fulcro fixo no centro, massas pontuais sobre a
// prancha. O torque de cada lado é τ = m·g·d; como g é o mesmo dos dois
// lados, ele cancela na comparação — por isso os torques aqui são dados
// em kg·m (proporcionais ao torque em N·m, basta multiplicar por g).
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Torque de cada lado da gangorra, em kg·m (τ = m·g·d com g cancelado).
 *  heavierSide: 1 se o lado 1 (esquerda) vence, 2 se o lado 2 (direita)
 *  vence, 0 em equilíbrio (m1·d1 === m2·d2). */
export function computeLever(m1, d1, m2, d2) {
  const torque1 = m1 * d1;
  const torque2 = m2 * d2;
  return {
    torque1,
    torque2,
    balanced: torque1 === torque2,
    heavierSide: torque1 > torque2 ? 1 : torque2 > torque1 ? 2 : 0,
  };
}

const PLANK = "#e9a90c";
const FULCRUM = "#10315c";
const MASS1 = "#159a8c";
const MASS2 = "#ef6f5c";
const INK = "#0a2342";

/** Número em pt-BR sem casa decimal desnecessária (12, não 12,0). */
const num = n => fmt(n, Number.isInteger(n) ? 0 : 1);

export const leverScene = {
  contract: "mathlab.iso/1",
  id: "fisica-alavanca",
  area: "Física",
  group: "Mecânica",
  subject: "Mecânica",
  title: "Alavanca",
  subtitle: "torque dos dois lados da gangorra",
  parameters: [
    { id: "m1", label: "Massa 1 (esquerda)", min: 2, max: 12, step: 1, default: 6, unit: "kg" },
    { id: "d1", label: "Distância 1 ao fulcro", min: 1, max: 4, step: 0.5, default: 2, unit: "m" },
    { id: "m2", label: "Massa 2 (direita)", min: 2, max: 12, step: 1, default: 4, unit: "kg" },
    { id: "d2", label: "Distância 2 ao fulcro", min: 1, max: 4, step: 0.5, default: 3, unit: "m" },
  ],
  note: "Hipóteses: prancha rígida e de massa desprezível, fulcro fixo no centro. O torque é τ = m·g·d; como g é igual dos dois lados, ele cancela — comparamos m·d, em kg·m.",
  steps: [
    { id: "gangorra", title: "A gangorra e o fulcro" },
    { id: "torque1", title: "Torque do lado 1" },
    { id: "torque2", title: "Torque do lado 2" },
    { id: "equilibrio", title: "Equilíbrio: m₁d₁ = m₂d₂" },
  ],
  legend: [
    { color: MASS1, label: "massa 1 (m₁)" },
    { color: MASS2, label: "massa 2 (m₂)" },
    { color: PLANK, label: "prancha da alavanca" },
    { color: FULCRUM, label: "fulcro" },
  ],
  stepContent(params, i) {
    const { m1, d1, m2, d2 } = params;
    const l = computeLever(m1, d1, m2, d2);
    const last = l.balanced
      ? {
          title: "Equilíbrio: m₁d₁ = m₂d₂",
          text: "Os torques se igualam: a gangorra fica nivelada. Massa menor compensa com distância maior — é o princípio da alavanca.",
          formula: `${num(m1)} × ${fmt(d1)} = ${num(m2)} × ${fmt(d2)} → <strong>equilíbrio</strong>`,
        }
      : {
          title: "Sem equilíbrio: gira!",
          text: `O torque do lado ${l.heavierSide} é maior, então esse lado desce e a gangorra gira para a ${l.heavierSide === 1 ? "esquerda" : "direita"}. Para equilibrar, ajuste massa ou distância até m₁d₁ = m₂d₂.`,
          formula: `${num(l.torque1)} ${l.torque1 > l.torque2 ? ">" : "<"} ${num(l.torque2)} kg·m → <strong>lado ${l.heavierSide} desce</strong>`,
        };
    return [
      {
        title: "A gangorra e o fulcro",
        text: `Uma prancha apoiada no fulcro, com ${num(m1)} kg à esquerda e ${num(m2)} kg à direita. Quem vence não é só a massa: a distância ao fulcro também conta.`,
        formula: `torque τ = m · g · d → comparar <strong>m · d</strong> (g cancela)`,
      },
      {
        title: "Torque do lado 1",
        text: `À esquerda, ${num(m1)} kg a ${fmt(d1)} m do fulcro. O torque é o produto da massa pela distância.`,
        formula: `τ₁ = m₁ · d₁ = ${num(m1)} × ${fmt(d1)} = <strong>${num(l.torque1)} kg·m</strong>`,
      },
      {
        title: "Torque do lado 2",
        text: `À direita, ${num(m2)} kg a ${fmt(d2)} m do fulcro. Mais longe do centro, a mesma massa faz mais torque.`,
        formula: `τ₂ = m₂ · d₂ = ${num(m2)} × ${fmt(d2)} = <strong>${num(l.torque2)} kg·m</strong>`,
      },
      last,
    ][i];
  },
  describe(params) {
    const { m1, d1, m2, d2 } = params;
    const l = computeLever(m1, d1, m2, d2);
    const fim = l.balanced
      ? "Os torques são iguais e a gangorra fica em equilíbrio, nivelada sobre o fulcro."
      : `O torque do lado ${l.heavierSide} é maior, a prancha inclina e esse lado desce.`;
    return `Gangorra isométrica sobre um fulcro triangular. À esquerda, um bloco de ${num(m1)} quilogramas a ${fmt(d1)} metros do fulcro, com torque de ${num(l.torque1)} quilogramas vezes metro. À direita, um bloco de ${num(m2)} quilogramas a ${fmt(d2)} metros, com torque de ${num(l.torque2)} quilogramas vezes metro. ${fim}`;
  },
  draw(r, params, progress) {
    const { m1, d1, m2, d2 } = params;
    const l = computeLever(m1, d1, m2, d2);
    r.title("ALAVANCA E TORQUE", "quem vence: massa × distância");
    r.fit(-5.6, 4.2, 6.2);
    r.board(10.2, 3.8, "#e8d9b8");

    const half = 4.75;          // meia-prancha (1 unidade = 1 m)
    const wHalf = 0.55;         // meia-largura da prancha
    const thick = 0.22;
    const zPivot = 1.77;        // topo da prancha sobre o fulcro
    // Inclinação só no passo final: até lá medimos os torques com a
    // prancha nivelada; depois ela gira para o lado de maior torque.
    const tiltIn = easeOutCubic(clamp((progress - 0.76) / 0.18, 0, 1));
    const slope = clamp((l.torque1 - l.torque2) * 0.025, -0.22, 0.22) * tiltIn;
    const zTop = x => zPivot + slope * x;

    // Fulcro: prisma triangular (base no tabuleiro, ápice sob a prancha).
    const fHalf = 0.85, fY = 0.55, fZ = zPivot - thick;
    r.poly([r.P(-fHalf, -fY, 0), r.P(fHalf, -fY, 0), r.P(0, -fY, fZ)], FULCRUM);
    r.poly([r.P(-fHalf, -fY, 0), r.P(-fHalf, fY, 0), r.P(0, fY, fZ), r.P(0, -fY, fZ)], "#1b4479");
    r.poly([r.P(fHalf, -fY, 0), r.P(0, -fY, fZ), r.P(0, fY, fZ), r.P(fHalf, fY, 0)], "#0a2342");
    r.poly([r.P(-fHalf, fY, 0), r.P(fHalf, fY, 0), r.P(0, fY, fZ)], "#2f5b8f");

    // Prancha inclinada: face frontal, pontas e topo.
    r.poly([r.P(-half, wHalf, zTop(-half) - thick), r.P(half, wHalf, zTop(half) - thick),
            r.P(half, wHalf, zTop(half)), r.P(-half, wHalf, zTop(-half))], "#c98a06");
    r.poly([r.P(half, -wHalf, zTop(half) - thick), r.P(half, wHalf, zTop(half) - thick),
            r.P(half, wHalf, zTop(half)), r.P(half, -wHalf, zTop(half))], "#a87404");
    r.poly([r.P(-half, -wHalf, zTop(-half)), r.P(half, -wHalf, zTop(half)),
            r.P(half, wHalf, zTop(half)), r.P(-half, wHalf, zTop(-half))], PLANK);
    // Marcas de metro na prancha.
    for (let i = -4; i <= 4; i++) {
      if (i === 0) continue;
      r.line(r.P(i, -wHalf, zTop(i) + 0.02), r.P(i, wHalf, zTop(i) + 0.02),
        "rgba(255,250,240,.65)", 2);
    }
    r.line(r.P(0, -wHalf, zTop(0) + 0.02), r.P(0, wHalf, zTop(0) + 0.02), INK, 2.5);

    // Blocos de massa (tamanho cresce com a massa), assentados na prancha.
    const block = (x, m, color) => {
      const s = 0.55 + m * 0.045;
      const z = zTop(x) - 0.06;
      r.box(x - s / 2, -s / 2, z, s, s, s, color);
      const c = r.P(x, s / 2, z + s / 2);
      r.textPlain(`${num(m)} kg`, c[0], c[1], r.width < 560 ? 12 : 14, "center", 900);
      return z + s;
    };
    const top1 = block(-d1, m1, MASS1);
    const top2 = block(d2, m2, MASS2);

    // Cotas de distância (frente da prancha), crescendo a partir do fulcro.
    const dim = (xEnd, label, color, reveal) => {
      if (reveal <= 0.02) return;
      const y = 1.05, x = xEnd * reveal;
      const a = r.P(0, y, zTop(0) + 0.05), b = r.P(x, y, zTop(x) + 0.05);
      r.line(a, b, color, 2.5);
      [a, b].forEach(p => r.line([p[0], p[1] - 8], [p[0], p[1] + 8], color, 2.5));
      if (reveal > 0.85) {
        const mid = r.P(xEnd / 2, y, zTop(xEnd / 2) + 0.05);
        r.text(label, mid[0], mid[1] + 24, r.width < 560 ? 13 : 15, "center", 900, color);
      }
    };
    dim(-d1, `d₁ = ${fmt(d1)} m`, "#0f7a6e", easeOutCubic(clamp((progress - 0.16) / 0.18, 0, 1)));
    dim(d2, `d₂ = ${fmt(d2)} m`, "#d14a38", easeOutCubic(clamp((progress - 0.46) / 0.18, 0, 1)));

    // Etiquetas de torque sobre cada bloco.
    if (progress > 0.24) {
      const p = r.P(-d1, 0, top1 + 0.55);
      r.text(`τ₁ = ${num(l.torque1)} kg·m`, p[0], p[1], r.width < 560 ? 13 : 16, "center", 900, "#0f7a6e");
    }
    if (progress > 0.54) {
      const p = r.P(d2, 0, top2 + 0.55);
      r.text(`τ₂ = ${num(l.torque2)} kg·m`, p[0], p[1], r.width < 560 ? 13 : 16, "center", 900, "#d14a38");
    }

    if (progress < 0.3) r.pin(0, fY, 0.75, "fulcro", -64, 52, "right");

    // Passo final: selo de equilíbrio ou seta de rotação.
    if (progress > 0.8 && l.balanced) {
      const p = r.P(0, 0, zPivot + 1.25);
      r.circle(p[0], p[1], r.width < 560 ? 17 : 21, "#159a8c", "#fffaf0", 3);
      r.textPlain("✓", p[0], p[1] + 1, r.width < 560 ? 16 : 20, "center", 900);
    }
    if (tiltIn > 0.05 && !l.balanced) {
      const c = r.P(0, 0, zPivot);
      const rad = r.scale * 2.3;
      const right = l.heavierSide === 2;
      const a0 = right ? -0.35 : Math.PI + 0.35;
      const a1 = right ? 0.28 : Math.PI - 0.28;
      const aEnd = a0 + (a1 - a0) * tiltIn;
      r.ctx.save();
      r.ctx.beginPath();
      r.ctx.arc(c[0], c[1], rad, a0, aEnd, !right);
      r.ctx.strokeStyle = "#d14a38"; r.ctx.lineWidth = 3.5; r.ctx.lineCap = "round";
      r.ctx.stroke();
      r.ctx.restore();
      const tip = [c[0] + rad * Math.cos(aEnd), c[1] + rad * Math.sin(aEnd)];
      const tang = aEnd + (right ? Math.PI / 2 : -Math.PI / 2);
      [-0.45, 0.45].forEach(off => {
        r.line(tip, [tip[0] - 15 * Math.cos(tang + off), tip[1] - 15 * Math.sin(tang + off)],
          "#d14a38", 3.5);
      });
    }

    if (progress > 0.88) {
      const eq = l.balanced
        ? `${num(m1)} × ${fmt(d1)} = ${num(m2)} × ${fmt(d2)} → equilíbrio`
        : `${num(l.torque1)} ${l.torque1 > l.torque2 ? ">" : "<"} ${num(l.torque2)} kg·m → lado ${l.heavierSide} desce`;
      r.text(eq, r.width / 2, r.height - 34, r.width < 560 ? 15 : 28, "center", 900);
    }
  },
};
