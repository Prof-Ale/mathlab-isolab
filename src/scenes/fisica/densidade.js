// Cena de Física — Densidade: massa por volume, flutua ou afunda.
// Contrato: mathlab.iso/1. Referência declarada: água pura tem
// d = 1,0 g/cm³. Bloco maciço e homogêneo; ao flutuar, a fração
// submersa do bloco é d_bloco ÷ d_água.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

export const WATER_DENSITY_GCM3 = 1.0; // g/cm³

/** Densidade d = m/V (g/cm³). Flutua na água se d < 1,0 g/cm³;
 *  com d = 1,0 fica em equilíbrio totalmente submerso. */
export function computeDensity(massG, volumeCm3) {
  const densityGcm3 = massG / volumeCm3;
  return { densityGcm3, floatsInWater: densityGcm3 < WATER_DENSITY_GCM3 };
}

const BLOCK = "#ef6f5c";
const WATER = "#2f7fc4";
const NAVY = "#0a2342";
const GHOST = "#8fa6ad";

/** Densidade com casas úteis: 0,29 abaixo de 1; 1,2 acima. */
function fmtDensity(d) {
  return fmt(d, d < 1 ? 2 : 1);
}

function verdictOf(d) {
  if (d < WATER_DENSITY_GCM3) return "flutua";
  if (d > WATER_DENSITY_GCM3) return "afunda";
  return "equilíbrio";
}

/** Arestas tracejadas de um cubo fantasma (mesmo volume, outra massa). */
function ghostCube(r, cx, cy, z, s) {
  const a = cx - s / 2, b = cy - s / 2;
  const corners = [
    [a, b, z], [a + s, b, z], [a + s, b + s, z], [a, b + s, z],
    [a, b, z + s], [a + s, b, z + s], [a + s, b + s, z + s], [a, b + s, z + s],
  ];
  const edges = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7]];
  edges.forEach(([i, j]) => {
    const p = corners[i], q = corners[j];
    r.line(r.P(p[0], p[1], p[2]), r.P(q[0], q[1], q[2]), "rgba(80,105,120,.75)", 1.6, [5, 4]);
  });
}

export const densityScene = {
  contract: "mathlab.iso/1",
  id: "fisica-densidade",
  area: "Física",
  group: "Fluidos e energia",
  subject: "Propriedades da matéria",
  title: "Densidade",
  subtitle: "massa por volume: flutua ou afunda?",
  parameters: [
    { id: "m", label: "Massa do bloco", min: 20, max: 400, step: 20, default: 120, unit: "g" },
    { id: "v", label: "Volume do bloco", min: 50, max: 200, step: 10, default: 100, unit: "cm³" },
  ],
  note: "Referência: água pura tem d = 1,0 g/cm³. Bloco maciço e homogêneo; ao flutuar, a fração submersa é d do bloco ÷ d da água.",
  steps: [
    { id: "conceito", title: "Mesmo volume, massas diferentes" },
    { id: "medir", title: "Medir massa e volume" },
    { id: "calcular", title: "Calcular d = m/V" },
    { id: "comparar", title: "Flutua ou afunda?" },
  ],
  legend: [
    { color: BLOCK, label: "bloco" },
    { color: WATER, label: "água (1,0 g/cm³)" },
    { color: NAVY, label: "balança" },
    { color: GHOST, label: "mesmo volume" },
  ],
  stepContent(params, i) {
    const { m, v } = params;
    const { densityGcm3: d, floatsInWater } = computeDensity(m, v);
    const verdict = verdictOf(d);
    return [
      {
        title: "Mesmo volume, massas diferentes",
        text: "Dois blocos do mesmo tamanho podem ter massas bem diferentes: um é “leve para o tamanho”, o outro é “pesado para o tamanho”. É isso que a densidade mede.",
        formula: `densidade = <strong>massa ÷ volume</strong>`,
      },
      {
        title: "Medir massa e volume",
        text: `A balança mede a massa do bloco e o volume é o espaço que ele ocupa. Aqui, m = ${fmt(m, 0)} g e V = ${fmt(v, 0)} cm³.`,
        formula: `m = <strong>${fmt(m, 0)} g</strong> · V = <strong>${fmt(v, 0)} cm³</strong>`,
      },
      {
        title: "Calcular d = m/V",
        text: "Dividimos a massa pelo volume: quantos gramas há em cada centímetro cúbico do bloco.",
        formula: `d = ${fmt(m, 0)}/${fmt(v, 0)} = <strong>${fmtDensity(d)} g/cm³</strong>`,
      },
      {
        title: "Flutua ou afunda?",
        text: floatsInWater
          ? `Como ${fmtDensity(d)} é menor que 1,0 g/cm³ da água, o bloco flutua, com cerca de ${fmt(d * 100, 0)}% do volume submerso.`
          : verdict === "equilíbrio"
            ? "Como a densidade do bloco é igual à da água (1,0 g/cm³), ele fica em equilíbrio totalmente submerso, sem subir nem descer."
            : `Como ${fmtDensity(d)} é maior que 1,0 g/cm³ da água, o bloco é mais denso que a água e afunda até o fundo do tanque.`,
        formula: `d = <strong>${fmtDensity(d)} g/cm³</strong> → <strong>${verdict}</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { m, v } = params;
    const { densityGcm3: d, floatsInWater } = computeDensity(m, v);
    const fim = floatsInWater
      ? `flutua no tanque com cerca de ${fmt(d * 100, 0)} por cento do volume submerso`
      : verdictOf(d) === "equilíbrio"
        ? "fica em equilíbrio totalmente submerso no tanque"
        : "afunda até o fundo do tanque";
    return `Bloco isométrico de ${fmt(m, 0)} gramas e ${fmt(v, 0)} centímetros cúbicos sobre uma balança, ao lado de um tanque de água. A densidade do bloco é ${fmtDensity(d)} gramas por centímetro cúbico; comparada com 1,0 da água, ele ${fim}.`;
  },
  draw(r, params, progress) {
    const { m, v } = params;
    const { densityGcm3: d } = computeDensity(m, v);
    r.title("DENSIDADE", "massa por volume: flutua ou afunda?");
    r.fit(-6.0, 5.1, 7.9);
    r.board(11, 6.4, "#d8e2df");

    // Lado visual do bloco cresce com a raiz cúbica do volume.
    const s = 1.35 * Math.cbrt(v / 100);
    const waterTop = 2.06;
    const tankX = 2.7, tankY = 0;

    // Cubo fantasma do passo 1: mesmo volume, outra massa.
    if (progress < 0.3) {
      ghostCube(r, -2.8, -1.75, 0, s);
      r.pin(-2.8, -1.75, s, "mesmo V", -64, -36, "right");
    }

    // Balança sob o bloco (posição inicial, à esquerda).
    r.box(-3.75, -0.15, 0, 1.9, 1.5, 0.18, NAVY);
    r.box(-3.3, 1.35, 0, 1.0, 0.18, 0.34, NAVY);
    const display = r.P(-2.8, 1.54, 0.17);
    r.textPlain(`${fmt(m, 0)} g`, display[0], display[1], 9.5, "center", 850, "#ffffff");

    // Tanque: base, água translúcida e bordas.
    r.box(0.85, -1.65, 0, 3.7, 3.3, 0.16, GHOST);
    r.box(1.05, -1.45, 0.16, 3.3, 2.9, waterTop - 0.16, WATER, 0.5);

    // Trajetória do bloco: balança → sobre o tanque → dentro da água.
    const start = [-2.8, 0.6, 0.18], hoverZ = 2.75;
    const finalZ = d < 1 ? waterTop - d * s
      : d > 1 ? 0.16 : waterTop - s;
    const liftT = easeOutCubic(clamp((progress - 0.45) / 0.15, 0, 1));
    const moveT = easeOutCubic(clamp((progress - 0.52) / 0.28, 0, 1));
    const dropT = easeOutCubic(clamp((progress - 0.8) / 0.17, 0, 1));
    const cx = start[0] + (tankX - start[0]) * moveT;
    const cy = start[1] + (tankY - start[1]) * moveT;
    const liftedZ = start[2] + (hoverZ - start[2]) * liftT
      + Math.sin(moveT * Math.PI) * 0.35;
    const cz = liftedZ * (1 - dropT) + finalZ * dropT;
    r.box(cx - s / 2, cy - s / 2, cz, s, s, s, BLOCK);

    // Véu de água na frente do bloco submerso + superfície.
    r.poly([r.P(1.05, 1.45, 0.16), r.P(4.35, 1.45, 0.16),
      r.P(4.35, 1.45, waterTop), r.P(1.05, 1.45, waterTop)], "rgba(47,127,196,.28)", null);
    r.poly([r.P(4.35, -1.45, 0.16), r.P(4.35, 1.45, 0.16),
      r.P(4.35, 1.45, waterTop), r.P(4.35, -1.45, waterTop)], "rgba(47,127,196,.18)", null);
    r.poly([r.P(1.05, -1.45, waterTop), r.P(4.35, -1.45, waterTop),
      r.P(4.35, 1.45, waterTop), r.P(1.05, 1.45, waterTop)], "rgba(127,190,230,.30)", null);

    // Bordas do tanque (vidro).
    const rim = 2.55;
    [[0.95, -1.55], [4.45, -1.55], [4.45, 1.55], [0.95, 1.55]].forEach(([x, y]) =>
      r.line(r.P(x, y, 0.16), r.P(x, y, rim), "rgba(10,35,66,.55)", 2));
    r.line(r.P(0.95, 1.55, rim), r.P(4.45, 1.55, rim), "rgba(10,35,66,.55)", 2);
    r.line(r.P(4.45, -1.55, rim), r.P(4.45, 1.55, rim), "rgba(10,35,66,.55)", 2);
    r.line(r.P(0.95, -1.55, rim), r.P(4.45, -1.55, rim), "rgba(10,35,66,.30)", 1.6);
    r.line(r.P(0.95, -1.55, rim), r.P(0.95, 1.55, rim), "rgba(10,35,66,.30)", 1.6);

    const caption = r.P(tankX, 1.85, 0);
    r.text("água: 1,0 g/cm³", caption[0], caption[1] + 6, 12.5, "center", 800, "#315d7c");

    if (progress > 0.2 && progress < 0.55) {
      r.pin(cx, cy, cz + s, `m = ${fmt(m, 0)} g`, -64, -40, "right");
      r.pin(cx + s / 2, cy + s / 2, cz + s * 0.4, `V = ${fmt(v, 0)} cm³`, 54, 36);
    }
    if (progress > 0.6)
      r.pin(cx, cy, cz + s, `d = ${fmtDensity(d)} g/cm³`, 64, -42);

    if (progress > 0.88)
      r.text(`d = ${fmt(m, 0)}/${fmt(v, 0)} = ${fmtDensity(d)} g/cm³ → ${verdictOf(d)}`,
        r.width / 2, r.height - 34, r.width < 560 ? 14.5 : 28, "center", 900);
  },
};
