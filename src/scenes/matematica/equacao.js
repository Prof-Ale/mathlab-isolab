// Cena de Matemática — Equação do 1º grau na balança isométrica.
// Contrato: mathlab.iso/1. A igualdade a·x + b = c é uma balança
// equilibrada: tirar o mesmo peso dos dois pratos preserva o equilíbrio,
// e dividir os dois lados por a isola uma caixa x.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Resolve a·x + b = c: primeiro c − b, depois x = (c − b) / a. */
export function computeEquation(a, b, c) {
  const afterSubtract = c - b;
  return { afterSubtract, x: afterSubtract / a };
}

/** Garante a ∈ [1,4], b ∈ [0,9] e c ≥ a + b (logo x ≥ 1), com c na faixa. */
export function normalizeEquationParams(params) {
  const a = clamp(Math.round(params.a), 1, 4);
  const b = clamp(Math.round(params.b), 0, 9);
  const c = clamp(Math.max(Math.round(params.c), a + b), 5, 25);
  return { a, b, c };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";

/** Número em pt-BR sem casas desnecessárias (4, não 4,00; 1,25 fica). */
function num(n) {
  if (Number.isInteger(n)) return fmt(n, 0);
  const rounded = Math.round(n * 100) / 100;
  return fmt(rounded, Number.isInteger(rounded * 10) ? 1 : 2);
}

/** True se n é exato com até 2 casas decimais (senão num() aproxima). */
const exact2 = n => Math.abs(n * 100 - Math.round(n * 100)) < 1e-9;

/** Decompõe um peso em blocos de 10/5/2/1 kg (ex.: 11 → [10, 1]). */
function decompose(value) {
  const blocks = [];
  let rest = value;
  for (const d of [10, 5, 2, 1]) {
    while (rest >= d) { blocks.push(d); rest -= d; }
  }
  return blocks;
}

const blockSize = d => (d >= 10 ? 0.85 : d >= 5 ? 0.75 : d >= 2 ? 0.65 : 0.55);

export const equationScene = {
  contract: "mathlab.iso/1",
  id: "matematica-equacao",
  area: "Matemática",
  group: "Álgebra",
  subject: "Equações do 1º grau",
  title: "Equação do 1º grau",
  subtitle: "a balança que nunca perde o equilíbrio",
  parameters: [
    { id: "a", label: "Coeficiente a", min: 1, max: 4, step: 1, default: 2, unit: "caixas x" },
    { id: "b", label: "Peso b (nos dois pratos)", min: 0, max: 9, step: 1, default: 3, unit: "kg" },
    { id: "c", label: "Peso total c (prato direito)", min: 5, max: 25, step: 1, default: 11, unit: "kg" },
  ],
  normalizeParams: normalizeEquationParams,
  note: "Cada caixa x pesa o mesmo tanto, ainda desconhecido. O peso b aparece nos dois pratos: é ele que retiramos dos dois lados. c é ajustado para a solução ser sempre x ≥ 1 kg.",
  steps: [
    { id: "balanca", title: "Balança equilibrada: a·x + b = c" },
    { id: "retirar-b", title: "Retirar b dos dois lados" },
    { id: "dividir-a", title: "Dividir por a" },
    { id: "solucao", title: "x encontrado e conferido" },
  ],
  legend: [
    { color: TEAL, label: "caixas x (peso desconhecido)" },
    { color: CORAL, label: "peso b, igual nos dois pratos" },
    { color: BLUE, label: "pesos restantes (c − b)" },
    { color: GOLD, label: "travessão da balança" },
  ],
  stepContent(params, i) {
    const { a, b, c } = normalizeEquationParams(params);
    const { afterSubtract, x } = computeEquation(a, b, c);
    const eqSign = exact2(x) ? "=" : "≈";
    return [
      {
        title: "Balança equilibrada: a·x + b = c",
        text: `No prato esquerdo, ${a} ${a === 1 ? "caixa" : "caixas"} x mais ${b} kg de pesos. No direito, ${c} kg. A balança está nivelada: os dois lados pesam o mesmo, e é isso que o sinal de igual quer dizer.`,
        formula: `${a}·x + ${b} = <strong>${c}</strong>`,
      },
      {
        title: "Retirar b dos dois lados",
        text: b === 0
          ? `Aqui b = 0: não há peso extra para retirar. As caixas já estão sozinhas de um lado, equilibrando ${afterSubtract} kg do outro.`
          : `Retiramos os ${b} kg de pesos dos dois pratos ao mesmo tempo. Tirar o mesmo tanto dos dois lados não desequilibra nada: sobram as caixas de um lado e ${c} − ${b} = ${afterSubtract} kg do outro.`,
        formula: `${a}·x = ${c} − ${b} = <strong>${afterSubtract} kg</strong>`,
      },
      {
        title: "Dividir por a",
        text: a === 1
          ? `Há uma única caixa x equilibrando ${afterSubtract} kg: ela sozinha já é a resposta.`
          : `As ${a} caixas juntas pesam ${afterSubtract} kg e todas pesam o mesmo. Dividindo os dois lados por ${a}, cada caixa corresponde a ${afterSubtract} ÷ ${a} kg.`,
        formula: `x = ${afterSubtract} ÷ ${a} <strong>${eqSign} ${num(x)} kg</strong>`,
      },
      {
        title: "x encontrado e conferido",
        text: `Cada caixa x pesa ${num(x)} kg. Conferindo na equação original: ${a} × ${num(x)} + ${b} = ${num(a * x + b)}, exatamente os ${c} kg do prato direito. A balança continua equilibrada.`,
        formula: `${a} × ${num(x)} + ${b} = <strong>${c}</strong> ✓`,
      },
    ][i];
  },
  describe(params) {
    const { a, b, c } = normalizeEquationParams(params);
    const { afterSubtract, x } = computeEquation(a, b, c);
    return `Balança isométrica nivelada sobre um fulcro central. No prato esquerdo há ${a} ${a === 1 ? "caixa" : "caixas"} rotuladas x e pesos somando ${b} quilogramas; no prato direito, pesos somando ${c} quilogramas, dos quais ${b} quilogramas são iguais aos do outro prato. Retirando esse peso dos dois lados, as caixas equilibram ${afterSubtract} quilogramas, e dividindo por ${a} cada caixa x pesa ${num(x)} quilogramas.`;
  },
  draw(r, params, progress) {
    const { a, b, c } = normalizeEquationParams(params);
    const { afterSubtract, x } = computeEquation(a, b, c);
    r.title("EQUAÇÃO DO 1º GRAU", "a·x + b = c na balança");
    // Extremos projetados: rótulo do prato esquerdo em v ≈ −4,9 e canto
    // inferior do tabuleiro em v ≈ 4,4 — fit mantém tudo abaixo da
    // faixa segura do título e acima da equação final.
    r.fit(-5.5, 4.6, 6.85);
    r.board(11, 4.2);

    const mobile = r.width < 560;
    const labelSize = mobile ? 13 : 17;
    const smallSize = mobile ? 12 : 15;
    const beamZ = 2.62, panTopZ = 1.32, panX = 3.4;

    const remove = easeOutCubic(clamp((progress - 0.3) / 0.22, 0, 1));
    const highlight = easeOutCubic(clamp((progress - 0.58) / 0.2, 0, 1));
    const removed = remove > 0.5;

    // Fulcro central (prisma triangular) e base.
    r.box(-1.3, -0.8, 0, 2.6, 1.6, 0.25, NAVY);
    const fHalf = 0.95, fY = 0.6;
    r.poly([r.P(-fHalf, -fY, 0.25), r.P(fHalf, -fY, 0.25), r.P(0, -fY, beamZ)], "#10315c");
    r.poly([r.P(-fHalf, -fY, 0.25), r.P(-fHalf, fY, 0.25), r.P(0, fY, beamZ), r.P(0, -fY, beamZ)], "#1b4479");
    r.poly([r.P(fHalf, -fY, 0.25), r.P(0, -fY, beamZ), r.P(0, fY, beamZ), r.P(fHalf, fY, 0.25)], NAVY);
    r.poly([r.P(-fHalf, fY, 0.25), r.P(fHalf, fY, 0.25), r.P(0, fY, beamZ)], "#2f5b8f");

    // Travessão sempre nivelado: a igualdade é preservada em todo passo.
    r.box(-3.7, -0.16, beamZ, 7.4, 0.32, 0.22, GOLD);

    // Cordas e pratos.
    for (const side of [-1, 1]) {
      const cx = side * panX;
      for (const [du, dv] of [[-1.35, -1.05], [1.35, -1.05], [-1.35, 1.05], [1.35, 1.05]]) {
        r.line(r.P(cx, 0, beamZ), r.P(cx + du, dv, panTopZ), "rgba(10,35,66,.65)", 1.8);
      }
      r.box(cx - 1.5, -1.2, panTopZ - 0.14, 3.0, 2.4, 0.14, "#10315c");
    }

    // Conteúdo dos pratos, desenhado de trás para a frente (u+v crescente).
    const items = [];
    const boxPos = [[-0.95, -0.55], [-0.05, -0.55], [-0.95, 0.35], [-0.05, 0.35]];
    for (let i = 0; i < a; i++) {
      items.push({ kind: "x", cx: -panX + boxPos[i][0], cy: boxPos[i][1], first: i === 0 });
    }
    const bBlocks = decompose(b);
    const bPos = bBlocks.length === 1 ? [0] : bBlocks.length === 2 ? [-0.42, 0.42] : [-0.68, 0, 0.68];
    bBlocks.forEach((d, i) => {
      items.push({ kind: "b", cx: -panX + 0.95, cy: bPos[i], d });
      items.push({ kind: "b", cx: panX + 0.95, cy: bPos[i], d });
    });
    decompose(afterSubtract).forEach((d, i) => {
      items.push({ kind: "rest", cx: panX + boxPos[i][0], cy: boxPos[i][1], d });
    });
    items.sort((p, q) => (p.cx + p.cy) - (q.cx + q.cy));

    for (const it of items) {
      if (it.kind === "x") {
        const lift = it.first ? highlight * 0.28 : 0;
        const s = 0.8;
        if (it.first && highlight > 0.02) {
          const e = 0.52;
          r.poly([
            r.P(it.cx - e, it.cy - e, panTopZ + 0.02), r.P(it.cx + e, it.cy - e, panTopZ + 0.02),
            r.P(it.cx + e, it.cy + e, panTopZ + 0.02), r.P(it.cx - e, it.cy + e, panTopZ + 0.02),
          ], `rgba(233,169,12,${0.22 * highlight})`, `rgba(176,124,4,${highlight})`, 3);
        }
        r.box(it.cx - s / 2, it.cy - s / 2, panTopZ + lift, s, s, s,
          it.first && highlight > 0.5 ? GOLD : TEAL);
        const p = r.P(it.cx, it.cy + s / 2, panTopZ + lift + s / 2);
        r.textPlain("x", p[0], p[1], mobile ? 15 : 19, "center", 900,
          it.first && highlight > 0.5 ? NAVY : "#ffffff");
      } else {
        const isB = it.kind === "b";
        const alpha = isB ? 1 - remove : 1;
        if (alpha <= 0.02) continue;
        const s = blockSize(it.d);
        const z = panTopZ + (isB ? remove * 0.95 : 0);
        r.box(it.cx - s / 2, it.cy - s / 2, z, s, s, 0.46, isB ? CORAL : BLUE, alpha);
        if (alpha > 0.45) {
          const p = r.P(it.cx, it.cy + s / 2, z + 0.23);
          r.textPlain(`${it.d}`, p[0], p[1], mobile ? 11 : 13, "center", 900);
        }
      }
    }

    // Selo de igualdade sobre o fulcro.
    const badge = r.P(0, 0, beamZ + 0.72);
    r.circle(badge[0], badge[1], mobile ? 16 : 20, GOLD, NAVY, 2.5);
    r.textPlain("=", badge[0], badge[1] + 1, mobile ? 17 : 21, "center", 900, NAVY);

    // Rótulos dos pratos (acima deles, abaixo da faixa do título).
    const leftLabel = r.P(-panX, 0, 3.2);
    r.text(removed ? `${a}·x` : `${a}·x + ${b} kg`,
      leftLabel[0], leftLabel[1], labelSize, "center", 900, "#0f7a6e");
    const rightLabel = r.P(panX, 0, 3.2);
    r.text(removed ? `${afterSubtract} kg` : `${c} kg`,
      rightLabel[0], rightLabel[1], labelSize, "center", 900, "#1f5f98");

    // Passo 3: a parte de cada caixa, indicada na frente do prato direito.
    if (highlight > 0.5) {
      const p = r.P(panX, 1.75, 1.05);
      r.text(a === 1 ? `x = ${num(x)} kg` : `${afterSubtract} ÷ ${a} = ${num(x)} kg por caixa`,
        p[0] + (mobile ? 18 : 26), p[1] + 14, smallSize, "center", 900, "#a87404");
    }
    // Passo 4: solução junto às caixas.
    if (progress > 0.85) {
      const p = r.P(-panX, 1.75, 1.05);
      r.text(`x ${exact2(x) ? "=" : "≈"} ${num(x)} kg`, p[0], p[1], labelSize, "center", 900, "#0f7a6e");
    }

    if (progress > 0.88) {
      const eq = `${a}x + ${b} = ${c} → x ${exact2(x) ? "=" : "≈"} ${num(x)} kg`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 17 : 29, "center", 900);
    }
  },
};
