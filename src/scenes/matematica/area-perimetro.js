// Cena de Matemática — Área e perímetro de um retângulo em placa isométrica.
// Contrato: mathlab.iso/1. Área conta quadradinhos (u²); perímetro mede
// o contorno (u). São grandezas diferentes, com unidades diferentes.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Área e perímetro do retângulo de lados a (comprimento) e b (largura). */
export function computeAreaPerimeter(a, b) {
  return { area: a * b, perimeter: 2 * (a + b) };
}

const CELL = "#159a8c";
const CELL_ALT = "#2f7fc4";
const OUTLINE = "#ef6f5c";
const PLATE = "#10315c";
const CREAM = "#f3e2ba";

export const areaPerimeterScene = {
  contract: "mathlab.iso/1",
  id: "matematica-area-perimetro",
  area: "Matemática",
  group: "Geometria",
  subject: "Geometria plana",
  title: "Área e perímetro",
  subtitle: "contar quadradinhos × medir o contorno",
  parameters: [
    { id: "a", label: "Comprimento a", min: 2, max: 8, step: 1, default: 5, unit: "u" },
    { id: "b", label: "Largura b", min: 2, max: 6, step: 1, default: 3, unit: "u" },
  ],
  note: "A área sai em unidades quadradas (u²) e o perímetro em unidades (u): um mede a superfície, o outro mede o contorno.",
  steps: [
    { id: "retangulo", title: "O retângulo" },
    { id: "area", title: "Contar os quadradinhos" },
    { id: "perimetro", title: "Contornar o retângulo" },
    { id: "diferenca", title: "Área ≠ perímetro" },
  ],
  legend: [
    { color: CELL, label: "quadradinho de 1 u²" },
    { color: OUTLINE, label: "contorno (perímetro)" },
    { color: PLATE, label: "placa" },
  ],
  stepContent(params, i) {
    const a = Math.round(params.a);
    const b = Math.round(params.b);
    const { area, perimeter } = computeAreaPerimeter(a, b);
    return [
      {
        title: "O retângulo",
        text: `Temos um retângulo de comprimento a = ${a} u e largura b = ${b} u. Vamos medir duas coisas bem diferentes nele: a superfície e o contorno.`,
        formula: `a = <strong>${a} u</strong> · b = <strong>${b} u</strong>`,
      },
      {
        title: "Contar os quadradinhos",
        text: `Dividimos a superfície em quadradinhos de 1 u × 1 u. São ${b} fileiras com ${a} quadradinhos em cada uma: ${a} × ${b} = ${area} quadradinhos. Essa contagem é a área.`,
        formula: `A = a · b = ${a} · ${b} = <strong>${fmt(area, 0)} u²</strong>`,
      },
      {
        title: "Contornar o retângulo",
        text: `Agora andamos pela borda: ${a} u + ${b} u + ${a} u + ${b} u. O comprimento total do contorno é o perímetro — uma medida de comprimento, em u (sem o quadrado).`,
        formula: `P = 2(a + b) = 2 · ${a + b} = <strong>${fmt(perimeter, 0)} u</strong>`,
      },
      {
        title: "Área ≠ perímetro",
        text: "Área mede superfície (u²) e perímetro mede contorno (u). Mudar a forma pode mudar um sem mudar o outro: um retângulo 8 × 2 e um quadrado 5 × 5 têm o mesmo perímetro, 20 u, mas áreas bem diferentes, 16 u² e 25 u².",
        formula: `A = <strong>${fmt(area, 0)} u²</strong> · P = <strong>${fmt(perimeter, 0)} u</strong>`,
      },
    ][i];
  },
  describe(params) {
    const a = Math.round(params.a);
    const b = Math.round(params.b);
    const { area, perimeter } = computeAreaPerimeter(a, b);
    return `Placa retangular isométrica de ${a} unidades de comprimento por ${b} de largura, dividida em ${area} quadradinhos unitários coloridos, mostrando a área de ${area} unidades quadradas. Um contorno coral espesso percorre as quatro bordas, mostrando o perímetro de ${perimeter} unidades.`;
  },
  draw(r, params, progress) {
    const a = Math.round(params.a);
    const b = Math.round(params.b);
    const { area, perimeter } = computeAreaPerimeter(a, b);
    r.title("ÁREA E PERÍMETRO", "contar quadradinhos × medir o contorno");

    // Tabuleiro com folga em volta da placa; fit a partir dos extremos
    // projetados do tabuleiro (topo = canto de trás, base = canto da
    // frente com a espessura), para nada invadir a faixa do título.
    const bw = a + 2.4, bd = b + 2.4;
    r.fit(-(bw + bd) / 4 - 0.25, (bw + bd) / 4 + 0.83, ((bw + bd) / 2) * 0.866 + 0.3);
    r.board(bw, bd);

    const grid = easeOutCubic(clamp((progress - 0.14) / 0.24, 0, 1));
    const perim = easeOutCubic(clamp((progress - 0.46) / 0.26, 0, 1));

    const x0 = -a / 2, y0 = -b / 2;
    // Base da placa e superfície lisa (o "rejunte" entre quadradinhos).
    r.box(x0 - 0.22, y0 - 0.22, 0, a + 0.44, b + 0.44, 0.24, PLATE);
    r.box(x0, y0, 0.24, a, b, 0.12, CREAM);

    // Quadradinhos unitários revelados fileira a fileira (contagem),
    // desenhados de trás para a frente para o isométrico fechar certo.
    const cells = [];
    for (let iy = 0; iy < b; iy++)
      for (let ix = 0; ix < a; ix++) cells.push([ix, iy]);
    cells.sort((p, q) => p[0] + p[1] - (q[0] + q[1]));
    for (const [ix, iy] of cells) {
      const order = iy * a + ix;
      const t = clamp(grid * area - order, 0, 1);
      if (t <= 0) continue;
      const gap = 0.04;
      const lift = easeOutCubic(t) * 0.08;
      r.box(x0 + ix + gap, y0 + iy + gap, 0.36, 1 - gap * 2, 1 - gap * 2,
        0.06 + lift, (ix + iy) % 2 ? CELL_ALT : CELL, 0.35 + 0.65 * t);
    }

    // Contorno do perímetro: linha coral grossa percorrendo as 4 bordas,
    // com um ponto a cada unidade para contar os u do caminho.
    if (perim > 0) {
      const z = 0.56;
      const corners = [
        [x0, y0], [x0 + a, y0], [x0 + a, y0 + b], [x0, y0 + b],
      ];
      let remaining = perim * perimeter;
      const width = r.width < 560 ? 5 : 7;
      for (let s = 0; s < 4 && remaining > 0; s++) {
        const [sx, sy] = corners[s];
        const [ex, ey] = corners[(s + 1) % 4];
        const len = Math.hypot(ex - sx, ey - sy);
        const frac = clamp(remaining / len, 0, 1);
        r.line(r.P(sx, sy, z), r.P(sx + (ex - sx) * frac, sy + (ey - sy) * frac, z),
          OUTLINE, width);
        remaining -= len;
      }
      if (perim > 0.97) {
        for (let ix = 0; ix <= a; ix++) {
          for (const yy of [y0, y0 + b]) {
            const p = r.P(x0 + ix, yy, z);
            r.circle(p[0], p[1], 3.4, "#fffaf0", OUTLINE, 2);
          }
        }
        for (let iy = 1; iy < b; iy++) {
          for (const xx of [x0, x0 + a]) {
            const p = r.P(xx, y0 + iy, z);
            r.circle(p[0], p[1], 3.4, "#fffaf0", OUTLINE, 2);
          }
        }
      }
    }

    // Etiquetas dos lados: a na borda da frente, b na borda da direita.
    r.pin(0, y0 + b, 0.5, `a = ${a} u`, 54, 46);
    r.pin(x0 + a, 0, 0.5, `b = ${b} u`, 54, 30);
    if (progress > 0.3 && progress < 0.62)
      r.pin(x0 + 0.5, y0 + 0.5, 0.52, "1 u²", -66, 38, "right");
    if (progress > 0.58 && progress < 0.88)
      r.pin(x0, y0 + b, 0.56, `P = ${fmt(perimeter, 0)} u`, -60, 48, "right");

    if (progress > 0.88)
      r.text(`A = ${fmt(area, 0)} u² · P = ${fmt(perimeter, 0)} u`,
        r.width / 2, r.height - 34, r.width < 560 ? 19 : 29, "center", 900);
  },
};
