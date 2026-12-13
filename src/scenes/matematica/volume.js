// Cena de Matemática — Volume com cubos unitários.
// Contrato: mathlab.iso/1. Para criar um assunto novo, copie a forma
// desta definição (veja docs/autoria-cenas.md); o motor não muda.
import { clamp, easeOutCubic } from "../../iso-engine.js";

export function computeVolume(a, b, c) {
  return { base: a * b, total: a * b * c };
}

const LAYER_COLORS = ["#159a8c", "#e9b44c", "#ef6f5c", "#2f7fc4"];

export const volumeScene = {
  contract: "mathlab.iso/1",
  id: "matematica-volume",
  area: "Matemática",
  group: "Geometria",
  subject: "Geometria",
  title: "Volume",
  subtitle: "contando cubos unitários",
  parameters: [
    { id: "a", label: "Comprimento", min: 2, max: 5, step: 1, default: 4, unit: "u" },
    { id: "b", label: "Largura", min: 2, max: 4, step: 1, default: 3, unit: "u" },
    { id: "c", label: "Altura", min: 1, max: 4, step: 1, default: 3, unit: "u" },
  ],
  steps: [
    { id: "base", title: "Uma base para contar" },
    { id: "camada", title: "A primeira camada" },
    { id: "camadas", title: "Empilhando camadas" },
    { id: "formula", title: "A fórmula nasce da contagem" },
  ],
  legend: LAYER_COLORS.map((color, i) => ({ color, label: `camada ${i + 1}` })),
  legendFor(params) {
    return LAYER_COLORS.slice(0, params.c)
      .map((color, i) => ({ color, label: `camada ${i + 1}` }));
  },
  stepContent(params, i) {
    const { a, b, c } = params;
    const { base, total } = computeVolume(a, b, c);
    return [
      {
        title: "Uma base para contar",
        text: `Começamos pelo retângulo da base: ${a} cubos num sentido e ${b} no outro.`,
        formula: `Base = ${a} × ${b} = <strong>${base} cubos</strong>`,
      },
      {
        title: "A primeira camada",
        text: `Cada cubo ocupa 1 unidade cúbica. A primeira camada completa tem ${base} cubos.`,
        formula: `1 camada = <strong>${base} u³</strong>`,
      },
      {
        title: "Empilhando camadas",
        text: `São ${c} camadas iguais. Em vez de contar um por um, multiplicamos a base pela altura.`,
        formula: `${base} × ${c} = <strong>${total} u³</strong>`,
      },
      {
        title: "A fórmula nasce da contagem",
        text: "Volume é comprimento × largura × altura porque contamos cubos em três direções.",
        formula: `V = ${a} × ${b} × ${c} = <strong>${total} u³</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { a, b, c } = params;
    const { total } = computeVolume(a, b, c);
    return `Bloco isométrico de dimensões ${a}, ${b} e ${c} unidades, formado por cubos unitários em ${c} camadas coloridas, totalizando ${total} unidades cúbicas.`;
  },
  draw(r, params, progress) {
    const { a, b, c } = params;
    const { total } = computeVolume(a, b, c);
    r.title("VOLUME EM CUBOS", "cada cubo vale 1 unidade cúbica");
    r.fit(-(a + b) / 4 - c - 0.4, (a + b + 5) / 4 + 0.7, (a + b + 5) * 0.45);
    r.board(a + 2.5, b + 2.5);
    r.box(-a / 2, -b / 2, 0, a, b, 0.09, "#f3e2ba");
    const visible = easeOutCubic(clamp((progress - 0.05) / 0.82, 0, 1)) * total;
    let idx = 0;
    for (let z = 0; z < c; z++)
      for (let y = 0; y < b; y++)
        for (let x = 0; x < a; x++, idx++) {
          const t = clamp(visible - idx, 0, 1);
          if (t <= 0) continue;
          const drop = (1 - easeOutCubic(t)) * 1.35, gap = 0.035;
          r.box(-a / 2 + x + gap, -b / 2 + y + gap, z + drop,
            1 - gap * 2, 1 - gap * 2, 1 - gap * 2, LAYER_COLORS[z % LAYER_COLORS.length]);
        }
    if (progress > 0.18) r.pin(-a / 2 + 0.5, -b / 2 + 0.5, 1, "1 u³", -92, -48, "right");
    if (progress > 0.58) {
      r.pin(a / 2, b / 2, 0, `${a} unidades`, 58, 34);
      r.pin(-a / 2, b / 2, 0, `${b} unidades`, -58, 34, "right");
      r.pin(a / 2, -b / 2, c, `${c} camadas`, 64, -28);
    }
    if (progress > 0.86)
      r.text(`${a} × ${b} × ${c} = ${total} u³`, r.width / 2, r.height - 34,
        r.width < 560 ? 20 : 30, "center", 900);
  },
};
