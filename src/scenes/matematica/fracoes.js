// Cena de Matemática — Frações equivalentes em placas isométricas.
// Contrato: mathlab.iso/1. A mesma área pintada, contada com partes
// menores: a/b = (a·k)/(b·k).
import { clamp, easeOutCubic } from "../../iso-engine.js";

/** Equivalência: subdividir cada parte em k não muda o valor nem a área. */
export function computeFraction(a, b, k) {
  return {
    value: a / b,
    equivalentNumerator: a * k,
    equivalentDenominator: b * k,
    paintedArea: a / b,
    equivalentPaintedArea: (a * k) / (b * k),
  };
}

/** Garante 1 ≤ a < b e 2 ≤ k ≤ 4, qualquer que seja o slider mexido. */
export function normalizeFractionParams(params) {
  const b = clamp(Math.round(params.b), 2, 8);
  const a = clamp(Math.round(params.a), 1, b - 1);
  const k = clamp(Math.round(params.k), 2, 4);
  return { a, b, k };
}

const PAINTED = "#e9a90c";
const UNPAINTED = "#f3e2ba";
const PLATE = "#10315c";

function drawPlate(r, x0, parts, painted, paintedProgress, groupSize) {
  const width = 4.4, depth = 2.2, y0 = -depth / 2;
  r.box(x0, y0, 0, width, depth, 0.26, PLATE);
  const cell = width / parts;
  for (let i = 0; i < parts; i++) {
    const isPainted = i < painted;
    const t = isPainted ? clamp(paintedProgress * painted - i, 0, 1) : 1;
    const color = isPainted && t > 0 ? PAINTED : UNPAINTED;
    const lift = isPainted ? easeOutCubic(t) * 0.16 : 0;
    const gap = 0.025;
    r.box(x0 + i * cell + gap, y0 + gap, 0.26, cell - gap * 2, depth - gap * 2,
      0.1 + lift, color);
    if (groupSize > 1 && i > 0 && i % groupSize === 0) {
      // Divisa forte entre os grupos: marca onde terminava cada parte original.
      r.line(r.P(x0 + i * cell, y0, 0.42), r.P(x0 + i * cell, y0 + depth, 0.42),
        "#0a2342", 2.6);
    }
  }
}

export const fractionsScene = {
  contract: "mathlab.iso/1",
  id: "matematica-fracoes",
  area: "Matemática",
  group: "Números",
  subject: "Frações equivalentes",
  title: "Frações",
  subtitle: "a mesma área, contada em partes menores",
  parameters: [
    { id: "a", label: "Numerador a (partes pintadas)", min: 1, max: 7, step: 1, default: 2, unit: "partes" },
    { id: "b", label: "Denominador b (partes no inteiro)", min: 2, max: 8, step: 1, default: 3, unit: "partes" },
    { id: "k", label: "Subdividir cada parte em k", min: 2, max: 4, step: 1, default: 2, unit: "vezes" },
  ],
  normalizeParams: normalizeFractionParams,
  note: "O numerador fica sempre menor que o denominador: pintamos uma parte do inteiro, sem passar dele.",
  steps: [
    { id: "inteiro", title: "O inteiro" },
    { id: "dividir", title: "Dividir em partes iguais" },
    { id: "pintar", title: "Pintar algumas partes" },
    { id: "equivalente", title: "Subdividir sem mudar a área" },
  ],
  legend: [
    { color: PAINTED, label: "área pintada" },
    { color: UNPAINTED, label: "área não pintada" },
    { color: PLATE, label: "placa (o inteiro)" },
  ],
  stepContent(params, i) {
    const { a, b, k } = normalizeFractionParams(params);
    const f = computeFraction(a, b, k);
    return [
      {
        title: "O inteiro",
        text: "Começamos com uma placa inteira. Ela vale 1 — é a nossa unidade.",
        formula: `Inteiro = <strong>1</strong>`,
      },
      {
        title: "Dividir em partes iguais",
        text: `Cortamos a placa em ${b} partes do mesmo tamanho. Cada parte vale 1/${b} do inteiro.`,
        formula: `1 parte = <strong>1/${b}</strong>`,
      },
      {
        title: "Pintar algumas partes",
        text: `Pintamos ${a} das ${b} partes. A área pintada é a fração ${a}/${b} do inteiro.`,
        formula: `Área pintada = <strong>${a}/${b}</strong>`,
      },
      {
        title: "Subdividir sem mudar a área",
        text: `Cada parte é subdividida em ${k}. Agora são ${f.equivalentDenominator} partes menores e ${f.equivalentNumerator} pintadas — mas a área pintada é exatamente a mesma.`,
        formula: `${a}/${b} = (${a} × ${k})/(${b} × ${k}) = <strong>${f.equivalentNumerator}/${f.equivalentDenominator}</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { a, b, k } = normalizeFractionParams(params);
    const f = computeFraction(a, b, k);
    return `Duas placas isométricas lado a lado. A primeira está dividida em ${b} partes iguais com ${a} pintadas, representando ${a}/${b}. A segunda subdivide cada parte em ${k}, com ${f.equivalentDenominator} partes menores e ${f.equivalentNumerator} pintadas, representando ${f.equivalentNumerator}/${f.equivalentDenominator}. A área pintada é a mesma nas duas placas.`;
  },
  draw(r, params, progress) {
    const { a, b, k } = normalizeFractionParams(params);
    const f = computeFraction(a, b, k);
    r.title("FRAÇÕES EQUIVALENTES", "a mesma área, contada em partes menores");
    r.fit(-4.4, 5.0, 7.5);
    r.board(11.4, 5.6);

    const divide = easeOutCubic(clamp((progress - 0.14) / 0.24, 0, 1));
    const paint = easeOutCubic(clamp((progress - 0.38) / 0.34, 0, 1));
    const equiv = easeOutCubic(clamp((progress - 0.72) / 0.28, 0, 1));

    // Placa original: centrada no início, desliza p/ esquerda na comparação.
    const xOrig = -2.2 - equiv * 2.7;
    if (divide < 1) {
      r.box(xOrig, -1.1, 0, 4.4, 2.2, 0.26, PLATE);
      r.box(xOrig, -1.1, 0.26, 4.4, 2.2, 0.1, UNPAINTED, 1 - divide);
    }
    if (divide > 0) drawPlate(r, xOrig, b, a, paint, 1);

    // Placa equivalente (direita): desliza para o lugar no último passo.
    if (equiv > 0) {
      const slide = (1 - equiv) * 1.1;
      drawPlate(r, 0.5 + slide, f.equivalentDenominator, f.equivalentNumerator, 1, k);
    }

    if (progress < 0.3) r.pin(0, 0, 0.4, "inteiro = 1", -70, -88, "right");
    if (progress > 0.3 && progress < 0.62)
      r.pin(xOrig + 4.4 / b / 2, -1.1, 0.4, `1/${b}`, -76, -52, "right");
    if (progress > 0.58)
      r.pin(xOrig + (a / b) * 2.2, 1.1, 0.45, `${a}/${b}`, -64, 46, "right");
    if (progress > 0.8)
      r.pin(0.5 + (f.equivalentNumerator / f.equivalentDenominator) * 2.2, 1.1, 0.45,
        `${f.equivalentNumerator}/${f.equivalentDenominator}`, 64, 46);
    if (progress > 0.88)
      r.text(`${a}/${b} = ${f.equivalentNumerator}/${f.equivalentDenominator}`,
        r.width / 2, r.height - 34, r.width < 560 ? 20 : 30, "center", 900);
  },
};
