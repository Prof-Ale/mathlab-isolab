// Cena de Matemática — Teorema de Pitágoras no tabuleiro isométrico.
// Contrato: mathlab.iso/1. Triângulo retângulo deitado no plano do
// tabuleiro, com um quadrado construído sobre cada lado: a² = b² + c².
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/**
 * Catetos b e c, hipotenusa a (o lado oposto ao ângulo reto).
 * Retorna as áreas dos quadrados sobre cada lado e a hipotenusa:
 * { legB2: b², legC2: c², hyp2: a² = b² + c², hyp: a = √(b² + c²) }.
 */
export function computePythagoras(b, c) {
  const legB2 = b * b;
  const legC2 = c * c;
  const hyp2 = legB2 + legC2;
  return { legB2, legC2, hyp2, hyp: Math.sqrt(hyp2) };
}

const SQ_B = "21,154,140"; // teal
const SQ_C = "47,127,196"; // azul
const SQ_A = "233,169,12"; // dourado
const NAVY = "#0a2342";

/** Hipotenusa em pt-BR: inteira sem casas, senão com 1 casa. */
function fmtHyp(hyp) {
  return Number.isInteger(hyp) ? fmt(hyp, 0) : fmt(hyp, 1);
}

export const pythagorasScene = {
  contract: "mathlab.iso/1",
  id: "matematica-pitagoras",
  area: "Matemática",
  group: "Geometria",
  subject: "Geometria plana",
  title: "Pitágoras",
  subtitle: "o quadrado da hipotenusa é a soma dos outros dois",
  parameters: [
    { id: "b", label: "Cateto b", min: 3, max: 6, step: 1, default: 3, unit: "u" },
    { id: "c", label: "Cateto c", min: 4, max: 8, step: 1, default: 4, unit: "u" },
  ],
  note: "b e c são os catetos, que formam o ângulo reto; a é a hipotenusa, o lado oposto a ele.",
  steps: [
    { id: "triangulo", title: "O triângulo retângulo" },
    { id: "catetos", title: "Quadrados nos catetos" },
    { id: "hipotenusa", title: "Quadrado na hipotenusa" },
    { id: "teorema", title: "a² = b² + c²" },
  ],
  legend: [
    { color: "#159a8c", label: "quadrado de b (b²)" },
    { color: "#2f7fc4", label: "quadrado de c (c²)" },
    { color: "#e9a90c", label: "quadrado de a (a²)" },
  ],
  stepContent(params, i) {
    const b = Math.round(params.b);
    const c = Math.round(params.c);
    const { legB2, legC2, hyp2, hyp } = computePythagoras(b, c);
    const hypTxt = fmtHyp(hyp);
    const exact = Number.isInteger(hyp);
    return [
      {
        title: "O triângulo retângulo",
        text: `Um triângulo com um ângulo reto (90°). Os lados que formam esse ângulo são os catetos, b = ${b} u e c = ${c} u. O lado oposto ao ângulo reto é a hipotenusa, a — ainda não sabemos quanto ela mede.`,
        formula: `b = <strong>${b} u</strong> · c = <strong>${c} u</strong> · a = ?`,
      },
      {
        title: "Quadrados nos catetos",
        text: `Construímos um quadrado sobre cada cateto. O de b tem ${b} × ${b} = ${legB2} quadradinhos; o de c tem ${c} × ${c} = ${legC2}. As áreas são b² e c².`,
        formula: `b² = ${b}² = <strong>${legB2} u²</strong> · c² = ${c}² = <strong>${legC2} u²</strong>`,
      },
      {
        title: "Quadrado na hipotenusa",
        text: `Agora o quadrado sobre a hipotenusa, inclinado junto com ela. A área dele, a², é exatamente a soma das áreas dos dois quadrados dos catetos: ${legB2} + ${legC2} = ${hyp2} u².`,
        formula: `a² = b² + c² = ${legB2} + ${legC2} = <strong>${hyp2} u²</strong>`,
      },
      {
        title: "a² = b² + c²",
        text: exact
          ? `Se a² = ${hyp2} u², então a = √${hyp2} = ${hypTxt} u. É o famoso triângulo ${b}-${c}-${hypTxt}: ${b}² + ${c}² = ${hypTxt}².`
          : `Se a² = ${hyp2} u², então a = √${hyp2} ≈ ${hypTxt} u. Vale para qualquer triângulo retângulo, não só para os de lados inteiros.`,
        formula: `a = √(${b}² + ${c}²) = √${hyp2} ${exact ? "=" : "≈"} <strong>${hypTxt} u</strong>`,
      },
    ][i];
  },
  describe(params) {
    const b = Math.round(params.b);
    const c = Math.round(params.c);
    const { legB2, legC2, hyp2, hyp } = computePythagoras(b, c);
    return `Triângulo retângulo isométrico de catetos ${b} e ${c} unidades, com o ângulo reto marcado. Sobre cada cateto há um quadrado colorido de área ${legB2} e ${legC2} unidades quadradas. Sobre a hipotenusa, um quadrado dourado inclinado de área ${hyp2} unidades quadradas, a soma das outras duas, de modo que a hipotenusa mede ${fmtHyp(hyp)} unidades.`;
  },
  draw(r, params, progress) {
    const b = Math.round(params.b);
    const c = Math.round(params.c);
    const { legB2, legC2, hyp2, hyp } = computePythagoras(b, c);
    r.title("TEOREMA DE PITÁGORAS", "a² = b² + c²");

    // Geometria em unidades do problema, com o ângulo reto na origem O:
    // B = (b, 0) e C = (0, c). Quadrados para fora do triângulo:
    // sobre b em -y, sobre c em -x e sobre a hipotenusa deslocando o
    // segmento B→C pelo vetor perpendicular (c, b), que aponta para
    // longe de O e tem comprimento a. Tudo no plano z ≈ 0.
    // s = unidades do mundo por unidade do problema, para a figura
    // caber no quadro em qualquer combinação dos sliders.
    const s = 8.8 / (b + c);
    // Desloca a figura em (t, -t): centra na horizontal projetada sem
    // mudar a altura projetada de nenhum ponto.
    const hLeft = -b / 2 - 1.5 * c; // x−y do vértice (-c, c) já centrado
    const hRight = b / 2 + b + c / 2; // x−y do vértice (b, -b)
    const t = (-(hLeft + hRight) / 2) * s;
    const ox = (-b / 2) * s + t;
    const oy = (-c / 2) * s - t;
    const pt = (x, y, z = 0.04) => r.P(ox + x * s, oy + y * s, z);

    const bw = s * (b + 2.4), bd = s * (c + 2.4);
    // Enquadra pelos extremos projetados reais (vértices dos quadrados
    // e cantos do tabuleiro), generoso para caber abaixo do título.
    const verts = [
      [-c, c], [b, -b], [0, -b], [-c, 0], [c, b + c], [b + c, b], [0, 0],
    ].map(([x, y]) => [ox + x * s, oy + y * s, 0.04]);
    verts.push(
      [-bw / 2, -bd / 2, 0], [bw / 2, bd / 2, -0.58],
      [bw / 2, -bd / 2, 0], [-bw / 2, bd / 2, 0],
    );
    let top = Infinity, bottom = -Infinity, half = 0;
    for (const [x, y, z] of verts) {
      const v = (x + y) / 2 - z;
      top = Math.min(top, v);
      bottom = Math.max(bottom, v);
      half = Math.max(half, Math.abs((x - y) * 0.866));
    }
    r.fit(top - 0.3, bottom + 0.3, half + 0.3);
    r.board(bw, bd);

    const legSq = easeOutCubic(clamp((progress - 0.14) / 0.24, 0, 1));
    const hypSq = easeOutCubic(clamp((progress - 0.46) / 0.26, 0, 1));
    const labelSize = r.width < 560 ? 13 : 17;
    const sideSize = r.width < 560 ? 13 : 16;

    // Quadrado da hipotenusa (cresce a partir do segmento B→C).
    if (hypSq > 0) {
      const g = hypSq;
      r.poly(
        [pt(b, 0), pt(0, c), pt(c * g, c + b * g), pt(b + c * g, b * g)],
        `rgba(${SQ_A},${0.5 * g})`, `rgba(176,124,4,${g})`, 2.6,
      );
      // Grade de quadradinhos unitários, girada junto com o quadrado.
      const gridA = clamp((g - 0.75) / 0.25, 0, 1) * 0.28;
      if (gridA > 0) {
        const u = [-b / hyp, c / hyp]; // ao longo de B→C
        const v = [c / hyp, b / hyp]; // perpendicular, para fora
        for (let i = 1; i < hyp; i++) {
          r.line(pt(b + u[0] * i, u[1] * i, 0.06),
            pt(b + u[0] * i + v[0] * hyp, u[1] * i + v[1] * hyp, 0.06),
            `rgba(10,35,66,${gridA})`, 1);
          r.line(pt(b + v[0] * i, v[1] * i, 0.06),
            pt(b + v[0] * i + u[0] * hyp, v[1] * i + u[1] * hyp, 0.06),
            `rgba(10,35,66,${gridA})`, 1);
        }
      }
    }

    // Quadrados dos catetos (crescem a partir de cada cateto).
    if (legSq > 0) {
      const g = legSq;
      r.poly([pt(0, 0), pt(b, 0), pt(b, -b * g), pt(0, -b * g)],
        `rgba(${SQ_B},${0.52 * g})`, `rgba(13,110,100,${g})`, 2.6);
      r.poly([pt(0, 0), pt(0, c), pt(-c * g, c), pt(-c * g, 0)],
        `rgba(${SQ_C},${0.52 * g})`, `rgba(31,95,152,${g})`, 2.6);
      const gridA = clamp((g - 0.75) / 0.25, 0, 1) * 0.3;
      if (gridA > 0) {
        for (let i = 1; i < b; i++) {
          r.line(pt(i, 0, 0.06), pt(i, -b, 0.06), `rgba(10,35,66,${gridA})`, 1);
          r.line(pt(0, -i, 0.06), pt(b, -i, 0.06), `rgba(10,35,66,${gridA})`, 1);
        }
        for (let i = 1; i < c; i++) {
          r.line(pt(0, i, 0.06), pt(-c, i, 0.06), `rgba(10,35,66,${gridA})`, 1);
          r.line(pt(-i, 0, 0.06), pt(-i, c, 0.06), `rgba(10,35,66,${gridA})`, 1);
        }
      }
    }

    // Triângulo por cima, com a marca do ângulo reto.
    r.poly([pt(0, 0, 0.1), pt(b, 0, 0.1), pt(0, c, 0.1)],
      "rgba(255,243,214,.95)", NAVY, 3);
    const m = 0.55;
    r.line(pt(m, 0, 0.12), pt(m, m, 0.12), "#ef6f5c", 2.6);
    r.line(pt(m, m, 0.12), pt(0, m, 0.12), "#ef6f5c", 2.6);

    // Rótulos dos lados, junto a cada lado.
    const pb = pt(b * 0.72, 0.45, 0.12);
    r.text(`b = ${b}`, pb[0], pb[1], sideSize, "center", 850);
    const pc = pt(0.45, c * 0.72, 0.12);
    r.text(`c = ${c}`, pc[0], pc[1], sideSize, "center", 850);
    const pa = pt(b / 2 + (c / hyp) * 0.6, c / 2 + (b / hyp) * 0.6, 0.12);
    r.text(progress > 0.72 ? `a ${Number.isInteger(hyp) ? "=" : "≈"} ${fmtHyp(hyp)}` : "a = ?",
      pa[0], pa[1], sideSize, "center", 850);

    // Áreas no centro de cada quadrado.
    if (legSq > 0.55) {
      const qb = pt(b / 2, -b / 2, 0.12);
      r.text(`b² = ${legB2}`, qb[0], qb[1], labelSize, "center", 900);
      const qc = pt(-c / 2, c / 2, 0.12);
      r.text(`c² = ${legC2}`, qc[0], qc[1], labelSize, "center", 900);
    }
    if (hypSq > 0.55) {
      const qa = pt((b + c) / 2, (c + b) / 2, 0.12);
      r.text(`a² = ${hyp2}`, qa[0], qa[1] + 6, labelSize, "center", 900);
    }

    if (progress > 0.88) {
      const eq = Number.isInteger(hyp)
        ? `${b}² + ${c}² = ${fmtHyp(hyp)}²`
        : `a = √${hyp2} ≈ ${fmtHyp(hyp)} u`;
      r.text(eq, r.width / 2, r.height - 34, r.width < 560 ? 19 : 29, "center", 900);
    }
  },
};
