// Cena de Matemática — Produtos notáveis: (a + b)² como área.
// Contrato: mathlab.iso/1. Um quadrado de lado a + b deitado no
// tabuleiro, decomposto em a², dois retângulos ab e b².
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/**
 * Decomposição da área do quadrado de lado a + b:
 * { side: a + b, a2: a², ab2: 2ab, b2: b², total: (a + b)² }.
 */
export function computeSquareSum(a, b) {
  return {
    side: a + b,
    a2: a * a,
    ab2: 2 * a * b,
    b2: b * b,
    total: (a + b) ** 2,
  };
}

const NAVY = "#0a2342";
const TEAL = "#159a8c";
const CORAL = "#ef6f5c";
const GOLD = "#e9a90c";
const GOLD_DARK = "#a87404";
const PLATE = "#f3e2ba";

// Placa de tamanho fixo no mundo; a unidade do problema encolhe
// conforme a + b cresce, para caber em qualquer combinação.
const L = 6.4; // lado da placa em unidades do mundo
const X0 = -L / 2;
const Y0 = -L / 2;

export const notableProductScene = {
  contract: "mathlab.iso/1",
  id: "matematica-produtos-notaveis",
  area: "Matemática",
  group: "Álgebra",
  subject: "Expressões algébricas",
  title: "Produtos notáveis",
  subtitle: "(a + b)² como área de um quadrado",
  parameters: [
    { id: "a", label: "Parte a", min: 2, max: 5, step: 1, default: 3, unit: "u" },
    { id: "b", label: "Parte b", min: 1, max: 4, step: 1, default: 2, unit: "u" },
  ],
  note: "O erro clássico é escrever (a + b)² = a² + b². A figura mostra que faltam os dois retângulos ab: o termo do meio é 2ab.",
  steps: [
    { id: "quadrado", title: "O quadrado de lado a + b" },
    { id: "quadrados", title: "Separar a² e b²" },
    { id: "retangulos", title: "Os dois retângulos ab" },
    { id: "identidade", title: "(a + b)² = a² + 2ab + b²" },
  ],
  legend: [
    { color: TEAL, label: "quadrado a²" },
    { color: CORAL, label: "cada retângulo ab" },
    { color: GOLD, label: "quadrado b²" },
  ],
  stepContent(params, i) {
    const a = Math.round(params.a);
    const b = Math.round(params.b);
    const { side, a2, ab2, b2, total } = computeSquareSum(a, b);
    return [
      {
        title: "O quadrado de lado a + b",
        text: `Desenhamos um quadrado cujo lado é a soma a + b = ${a} + ${b} = ${side} u. A área dele é (a + b)² — e dá para contar os quadradinhos unitários: são ${side} fileiras de ${side}.`,
        formula: `lado = ${a} + ${b} = <strong>${side} u</strong> · área = ${side}² = <strong>${total} u²</strong>`,
      },
      {
        title: "Separar a² e b²",
        text: `Marcando a distância a em cada lado, aparecem dois quadrados nos cantos opostos: o de lado a, com área a² = ${a2} u², e o de lado b, com área b² = ${b2} u². Mas eles não preenchem o quadrado grande — sobram duas regiões.`,
        formula: `a² = ${a}² = <strong>${a2} u²</strong> · b² = ${b}² = <strong>${b2} u²</strong>`,
      },
      {
        title: "Os dois retângulos ab",
        text: `As regiões que sobram são dois retângulos iguais, um de cada lado, cada um com lados a e b: área ab = ${a} × ${b} = ${a * b} u². É por isso que o termo do meio é 2ab, e não só ab — quem escreve (a + b)² = a² + b² esquece os dois retângulos.`,
        formula: `2 retângulos × ab = 2 × ${a} × ${b} = <strong>${ab2} u²</strong>`,
      },
      {
        title: "(a + b)² = a² + 2ab + b²",
        text: `Somando as quatro regiões: a² + ab + ab + b². Com os valores da figura, ${a2} + ${a * b} + ${a * b} + ${b2} = ${total} u², exatamente a área do quadrado de lado ${side}. Vale para quaisquer a e b.`,
        formula: `(${a} + ${b})² = ${a2} + ${ab2} + ${b2} = <strong>${total} u²</strong>`,
      },
    ][i];
  },
  describe(params) {
    const a = Math.round(params.a);
    const b = Math.round(params.b);
    const { side, a2, ab2, b2, total } = computeSquareSum(a, b);
    return `Quadrado isométrico de lado a mais b, ou seja ${a} mais ${b} igual a ${side} unidades, deitado sobre o tabuleiro com grade de quadradinhos unitários e cotas a e b nas bordas. Ele está decomposto em quatro regiões coloridas: um quadrado de área a ao quadrado igual a ${a2}, dois retângulos iguais de área a vezes b igual a ${a * b} cada um, e um quadrado de área b ao quadrado igual a ${b2}. Somando as regiões, ${a2} mais ${ab2} mais ${b2} igual a ${total} unidades quadradas, que é o quadrado de ${side}.`;
  },
  draw(r, params, progress) {
    const a = Math.round(params.a);
    const b = Math.round(params.b);
    const { side, a2, ab2, b2, total } = computeSquareSum(a, b);
    r.title("PRODUTOS NOTÁVEIS", "(a + b)² como área de um quadrado");

    // Tabuleiro 8,6×8,6: topo projetado −4,3, base 4,88,
    // meia-largura 7,45. O fit mantém tudo abaixo da faixa do título
    // (92px desktop / 80px mobile) e acima da equação final.
    r.fit(-5.35, 5.2, 7.7);
    r.board(8.6, 8.6);

    const mobile = r.width < 560;
    const u = L / side; // unidades do mundo por unidade do problema
    const aw = a * u;
    const bw = b * u;
    const pt = (x, y, z = 0.32) => r.P(x, y, z);

    const appear = easeOutCubic(clamp(progress / 0.16, 0, 1));
    const squares = easeOutCubic(clamp((progress - 0.27) / 0.22, 0, 1));
    const rects = easeOutCubic(clamp((progress - 0.52) / 0.22, 0, 1));

    // Placa neutra: o quadrado inteiro, antes da decomposição.
    if (appear > 0) r.box(X0, Y0, 0, L, L, 0.16, PLATE, appear);

    // Quatro regiões, de trás para a frente: a², os dois ab, b².
    if (squares > 0) r.box(X0, Y0, 0.16, aw, aw, 0.14, TEAL, squares);
    if (rects > 0) {
      r.box(X0 + aw, Y0, 0.16, bw, aw, 0.14, CORAL, rects);
      r.box(X0, Y0 + aw, 0.16, aw, bw, 0.14, CORAL, rects);
    }
    if (squares > 0) r.box(X0 + aw, Y0 + aw, 0.16, bw, bw, 0.14, GOLD, squares);

    // Grade de quadradinhos unitários sobre a placa inteira.
    if (appear > 0) {
      const gridA = 0.22 * appear;
      for (let i = 1; i < side; i++) {
        r.line(pt(X0 + i * u, Y0), pt(X0 + i * u, Y0 + L),
          `rgba(10,35,66,${gridA})`, 1);
        r.line(pt(X0, Y0 + i * u), pt(X0 + L, Y0 + i * u),
          `rgba(10,35,66,${gridA})`, 1);
      }
      // Divisórias da decomposição, mais fortes que a grade.
      const divA = Math.max(squares, rects);
      if (divA > 0) {
        r.line(pt(X0 + aw, Y0), pt(X0 + aw, Y0 + L),
          `rgba(10,35,66,${0.85 * divA})`, 2.6);
        r.line(pt(X0, Y0 + aw), pt(X0 + L, Y0 + aw),
          `rgba(10,35,66,${0.85 * divA})`, 2.6);
      }
      // Contorno do quadrado grande.
      r.poly(
        [pt(X0, Y0), pt(X0 + L, Y0), pt(X0 + L, Y0 + L), pt(X0, Y0 + L)],
        "rgba(0,0,0,0)", NAVY, 2.6,
      );
    }

    // Cotas a e b nas duas bordas da frente (segmentos com traços).
    const cotaSize = mobile ? 12.5 : 15;
    const frontY = Y0 + L + 0.38;
    const rightX = X0 + L + 0.38;
    const cota = (p1, p2, color) => r.line(p1, p2, color, 3);
    cota(pt(X0, frontY, 0.1), pt(X0 + aw, frontY, 0.1), TEAL);
    cota(pt(X0 + aw, frontY, 0.1), pt(X0 + L, frontY, 0.1), GOLD);
    cota(pt(rightX, Y0, 0.1), pt(rightX, Y0 + aw, 0.1), TEAL);
    cota(pt(rightX, Y0 + aw, 0.1), pt(rightX, Y0 + L, 0.1), GOLD);
    for (const x of [X0, X0 + aw, X0 + L])
      r.line(pt(x, frontY - 0.14, 0.1), pt(x, frontY + 0.14, 0.1), NAVY, 2);
    for (const y of [Y0, Y0 + aw, Y0 + L])
      r.line(pt(rightX - 0.14, y, 0.1), pt(rightX + 0.14, y, 0.1), NAVY, 2);
    const fl1 = pt(X0 + aw / 2, frontY + 0.44, 0.1);
    const fl2 = pt(X0 + aw + bw / 2, frontY + 0.44, 0.1);
    const rl1 = pt(rightX + 0.44, Y0 + aw / 2, 0.1);
    const rl2 = pt(rightX + 0.44, Y0 + aw + bw / 2, 0.1);
    r.text(`a = ${a}`, fl1[0], fl1[1], cotaSize, "center", 850, "#0d6e64");
    r.text(`b = ${b}`, fl2[0], fl2[1], cotaSize, "center", 850, GOLD_DARK);
    r.text(`a = ${a}`, rl1[0], rl1[1], cotaSize, "center", 850, "#0d6e64");
    r.text(`b = ${b}`, rl2[0], rl2[1], cotaSize, "center", 850, GOLD_DARK);

    // Lado inteiro, acima do canto de trás (dentro do enquadramento).
    const back = pt(X0, Y0, 0.3);
    r.text(`lado = a + b = ${side} u`, back[0], back[1] - (mobile ? 16 : 20),
      mobile ? 13 : 16, "center", 900);

    // Áreas no centro de cada região, conforme ela é revelada.
    const labelSize = clamp(Math.min(a, b) * u * r.scale * 0.34, 11, mobile ? 14 : 17);
    if (squares > 0.55) {
      const pa = pt(X0 + aw / 2, Y0 + aw / 2);
      r.text(`a² = ${a2}`, pa[0], pa[1], labelSize, "center", 900);
      const pb = pt(X0 + aw + bw / 2, Y0 + aw + bw / 2);
      r.text(`b² = ${b2}`, pb[0], pb[1], labelSize, "center", 900);
    }
    if (rects > 0.55) {
      const p1 = pt(X0 + aw + bw / 2, Y0 + aw / 2);
      r.text(`ab = ${a * b}`, p1[0], p1[1], labelSize, "center", 900);
      const p2 = pt(X0 + aw / 2, Y0 + aw + bw / 2);
      r.text(`ab = ${a * b}`, p2[0], p2[1], labelSize, "center", 900);
    }

    if (progress > 0.88) {
      const eq = `(${a} + ${b})² = ${a2} + ${ab2} + ${b2} = ${total}`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 19 : 29, "center", 900);
    }
  },
};
