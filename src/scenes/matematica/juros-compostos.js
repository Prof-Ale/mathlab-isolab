// Cena de Matemática — Juros compostos × juros simples, período a período.
// Contrato: mathlab.iso/1. No regime composto a taxa i incide sobre o
// montante do período anterior ("juro sobre juro"): M = C(1+i)^t.
// No simples, incide sempre sobre C: M = C(1 + i·t). As duas séries de
// barras partem iguais e empatam no 1º período; a diferença nasce do
// 2º período em diante, quando a base do composto já cresceu.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Arredonda um valor monetário ao centavo (a unidade do dinheiro). */
function cents(v) {
  return Math.round(v * 100) / 100;
}

/**
 * Juros compostos: iPercent é a taxa percentual por período (10
 * significa 10%/período, ou seja, i = 0,10). amount é o montante
 * composto C(1+i)^t, interest o juro composto, simpleAmount o
 * montante no regime simples C(1 + i·t) e difference a vantagem do
 * composto sobre o simples (zero com t = 1).
 */
export function computeCompoundInterest(C, iPercent, t) {
  const i = iPercent / 100;
  const amount = cents(C * Math.pow(1 + i, t));
  const simpleAmount = cents(C * (1 + i * t));
  return {
    amount,
    interest: cents(amount - C),
    simpleAmount,
    difference: cents(amount - simpleAmount),
  };
}

/** Garante os parâmetros dentro das faixas dos sliders. */
function normalizeCompoundInterestParams(params) {
  return {
    capital: clamp(Math.round(params.capital / 100) * 100, 500, 5000),
    taxa: clamp(Math.round(params.taxa), 1, 10),
    tempo: clamp(Math.round(params.tempo), 1, 6),
  };
}

/** Dinheiro em pt-BR: inteiro sem casas ("R$ 1.210"), com centavos
 *  quando o valor exato os tem ("R$ 530,76"). */
function money(v) {
  return `R$ ${Number.isInteger(v) ? fmt(v, 0) : fmt(v, 2)}`;
}

/** Número pt-BR sem zeros à direita: 1,10 → "1,1"; 0,10 → "0,1". */
function num(v, digits = 3) {
  let s = fmt(v, digits);
  if (s.includes(",")) s = s.replace(/0+$/, "").replace(/,$/, "");
  return s;
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const CORAL = "#ef6f5c";
const PLATE = "#10315c";

export const compoundInterestScene = {
  contract: "mathlab.iso/1",
  id: "matematica-juros-compostos",
  area: "Matemática",
  group: "Financeira e funções",
  subject: "Matemática financeira",
  title: "Juros compostos",
  subtitle: "juro sobre juro, período a período",
  parameters: [
    { id: "capital", label: "Capital C", min: 500, max: 5000, step: 100, default: 1000, unit: "R$" },
    { id: "taxa", label: "Taxa i", min: 1, max: 10, step: 1, default: 10, unit: "%/período" },
    { id: "tempo", label: "Tempo t", min: 1, max: 6, step: 1, default: 2, unit: "períodos" },
  ],
  normalizeParams: normalizeCompoundInterestParams,
  note: "Exemplo didático com valores inventados para a aula: não é taxa real de mercado nem promessa de rendimento. Hipóteses: taxa fixa por período, reaplicada sobre o montante anterior no regime composto e sempre sobre o capital inicial no simples, sem impostos, taxas, inflação, aportes ou retiradas. As barras são esquemáticas: a base do capital tem altura fixa e o trecho de juros usa escala própria, ajustada ao maior juro composto da cena, para a diferença entre os regimes ficar visível — a altura total não é proporcional ao montante. Os valores escritos são os exatos das fórmulas, arredondados ao centavo.",
  steps: [
    { id: "capital", title: "Capital inicial" },
    { id: "sobre-juro", title: "Juro sobre juro" },
    { id: "montante", title: "M = C(1+i)ᵗ" },
    { id: "comparacao", title: "Composto × simples" },
  ],
  legend: [
    { color: TEAL, label: "capital inicial C (base fixa)" },
    { color: GOLD, label: "juros no regime composto" },
    { color: CORAL, label: "juros no regime simples" },
  ],
  stepContent(params, i) {
    const { capital, taxa, tempo } = normalizeCompoundInterestParams(params);
    const c = computeCompoundInterest(capital, taxa, tempo);
    const iDec = taxa / 100;
    const firstInterest = cents(capital * iDec);
    const baseAfterFirst = cents(capital + firstInterest);
    const secondCompound = cents(baseAfterFirst * iDec);
    const periodos = tempo === 1 ? "1 período" : `${tempo} períodos`;
    return [
      {
        title: "Capital inicial",
        text: `As duas fileiras partem do mesmo capital C = ${money(capital)}: a de trás é o regime composto e a da frente, o simples. No período 0 ainda não há juro em nenhuma delas.`,
        formula: `C = <strong>${money(capital)}</strong> nos dois regimes`,
      },
      {
        title: "Juro sobre juro",
        text: tempo === 1
          ? `No 1º período os dois regimes rendem o mesmo: ${num(taxa, 0)}% de ${money(capital)}. A diferença só apareceria num 2º período, quando o composto passaria a render também sobre esse juro.`
          : `No 1º período os dois regimes empatam: ${num(taxa, 0)}% de ${money(capital)} = ${money(firstInterest)}. Mas no 2º período a base do composto já é ${money(baseAfterFirst)}, então ele rende ${num(taxa, 0)}% de ${money(baseAfterFirst)} = ${money(secondCompound)} — é o juro rendendo juro. No simples, o 2º período rende de novo só ${money(firstInterest)}.`,
        formula: tempo === 1
          ? `1º período: ${fmt(capital, 0)} × ${num(iDec)} = <strong>${money(firstInterest)}</strong> nos dois`
          : `2º período composto: ${fmt(baseAfterFirst, Number.isInteger(baseAfterFirst) ? 0 : 2)} × ${num(iDec)} = <strong>${money(secondCompound)}</strong>`,
      },
      {
        title: "M = C(1+i)ᵗ",
        text: `Repetir "multiplicar por (1+i)" a cada período é uma potência: depois de ${periodos}, o montante composto é o capital vezes (1+i) elevado a t.`,
        formula: `M = C(1+i)ᵗ = ${fmt(capital, 0)} × (${num(1 + iDec)})^${tempo} = <strong>${money(c.amount)}</strong>`,
      },
      {
        title: "Composto × simples",
        text: tempo === 1
          ? `Com um único período não há "juro sobre juro" ainda: os dois montantes são iguais e a diferença é zero. Aumente o tempo para ver o composto descolar do simples.`
          : `No regime simples, o montante seria ${money(c.simpleAmount)}; no composto, ${money(c.amount)}. A diferença de ${money(c.difference)} é exatamente o juro que os juros geraram — e ela cresce a cada período, porque a base do composto continua aumentando.`,
        formula: `${money(c.amount)} − ${money(c.simpleAmount)} = <strong>${money(c.difference)}</strong> de diferença`,
      },
    ][i];
  },
  describe(params) {
    const { capital, taxa, tempo } = normalizeCompoundInterestParams(params);
    const c = computeCompoundInterest(capital, taxa, tempo);
    const periodos = tempo === 1 ? "1 período" : `${tempo} períodos`;
    return `Duas fileiras de barras isométricas, uma por período, do período 0 ao período ${tempo}: a fileira de trás é o regime de juros compostos, com o trecho de juros em dourado, e a da frente é o regime simples, com o trecho de juros em coral; a base verde-azulada das duas é o capital inicial de ${money(capital)}. A taxa é de ${num(taxa, 0)}% por período. No composto, a taxa incide sobre o montante anterior, gerando juro sobre juro, e após ${periodos} o montante é C vezes (1+i) elevado a t, igual a ${money(c.amount)}. No simples, o montante seria ${money(c.simpleAmount)}, uma diferença de ${money(c.difference)}. As alturas são esquemáticas, com a base do capital fixa e o trecho de juros em escala própria para a diferença ficar visível; os valores escritos são exatos. Exemplo didático, sem promessa de rendimento.`;
  },
  draw(r, params, progress) {
    const { capital, taxa, tempo } = normalizeCompoundInterestParams(params);
    const c = computeCompoundInterest(capital, taxa, tempo);
    const mobile = r.width < 560;
    const iDec = taxa / 100;
    r.title("JUROS COMPOSTOS", "juro sobre juro, período a período");
    // Tabuleiro 9,6×5,2 para as duas fileiras; topo reservado às etiquetas.
    r.fit(-6.05, 4.35, 6.6);
    r.board(9.6, 5.2);

    // Geometria: uma coluna por período, duas fileiras (composto atrás,
    // simples na frente).
    const spacing = clamp(7.2 / tempo, 1.05, 2.2);
    const span = spacing * tempo;
    const x0 = -span / 2;
    const dx = spacing * 0.58;
    const dyBar = 1.0;
    const rows = [
      { kind: "composto", y: -1.45, color: GOLD },
      { kind: "simples", y: 0.45, color: CORAL },
    ];
    // Escala esquemática declarada na nota: base do capital fixa e
    // trecho de juros normalizado pelo maior juro composto da cena.
    const hCapital = 1.3;
    const hInterestMax = 1.5;
    const interestAt = (kind, m) => kind === "composto"
      ? capital * (Math.pow(1 + iDec, m) - 1)
      : capital * iDec * m;
    const hInterest = (kind, m) => c.interest > 0
      ? (hInterestMax * interestAt(kind, m)) / c.interest
      : 0;

    // Placa sob as duas fileiras.
    r.box(x0 - 0.35, -1.75, 0, span + dx + 0.7, 3.5, 0.1, PLATE);

    // Fases: capital (passo 1); 1º período empatado (passo 2); série
    // composta completa (passo 3); série simples e diferença (passo 4).
    const interestFactor = (kind, m) => {
      if (m === 0) return 0;
      if (m === 1) return easeOutCubic(clamp((progress - 0.25) / 0.18, 0, 1));
      const frac = tempo <= 2 ? 0 : (m - 2) / (tempo - 2);
      const start = kind === "composto" ? 0.5 + 0.15 * frac : 0.75 + 0.13 * frac;
      return easeOutCubic(clamp((progress - start) / 0.09, 0, 1));
    };

    // Desenha de trás para a frente (x + y crescente) para as fileiras
    // se sobreporem corretamente.
    const bars = [];
    for (const row of rows)
      for (let m = 0; m <= tempo; m++) bars.push({ ...row, m, x: x0 + m * spacing });
    bars.sort((a, b) => a.x + a.y - (b.x + b.y));

    const tops = { composto: [], simples: [] };
    for (const bar of bars) {
      const grow = easeOutCubic(clamp(progress / 0.2 - bar.m * 0.015, 0, 1));
      if (grow <= 0) continue;
      r.box(bar.x, bar.y, 0.1, dx, dyBar, hCapital * grow, TEAL);
      const hInt = hInterest(bar.kind, bar.m) * interestFactor(bar.kind, bar.m);
      if (hInt > 0.004)
        r.box(bar.x, bar.y, 0.1 + hCapital, dx, dyBar, hInt, bar.color);
      tops[bar.kind][bar.m] = r.P(bar.x + dx / 2, bar.y + dyBar / 2,
        0.1 + hCapital + hInterest(bar.kind, bar.m) * interestFactor(bar.kind, bar.m));
    }

    // Rótulos dos períodos sob a fileira da frente.
    if (progress > 0.08) {
      for (let m = 0; m <= tempo; m++) {
        const base = r.P(x0 + m * spacing + dx / 2, 0.45 + dyBar + 0.34, 0);
        r.text(mobile ? `${m}` : m === 0 ? "período 0" : `${m}`,
          base[0], base[1] + 12, mobile ? 11 : 12.5, "center", 800, "#5b6b7a");
      }
    }

    const size = mobile ? 12 : 15;
    const labelY = (p, dy) => Math.max(r.titleSafe() + 14, p[1] + dy);

    // Identificação das fileiras no canto livre, abaixo do título.
    if (progress > 0.1) {
      const chipY = r.titleSafe() + (mobile ? 16 : 22);
      const chips = [
        { color: GOLD, label: "composto (atrás)" },
        { color: CORAL, label: "simples (frente)" },
      ];
      chips.forEach((chip, idx) => {
        const y = chipY + idx * (mobile ? 20 : 26);
        r.ctx.save();
        r.ctx.fillStyle = chip.color;
        r.ctx.fillRect(24, y - 6, 14, 12);
        r.ctx.strokeStyle = "rgba(10,35,66,.5)";
        r.ctx.strokeRect(24, y - 6, 14, 12);
        r.ctx.restore();
        r.text(mobile ? chip.label.split(" ")[0] : chip.label,
          46, y, size, "left", 850, NAVY);
      });
    }

    // Capital sobre a primeira coluna.
    if (progress > 0.12 && progress < 0.55 && tops.composto[0]) {
      r.text(`C = ${money(capital)}`,
        clamp(tops.composto[0][0] + (mobile ? 30 : 56), 76, r.width - 80),
        labelY(tops.composto[0], mobile ? -18 : -24), size, "center", 900, "#0d6e64");
    }

    // Passo 2: a nova base do composto depois do 1º período.
    if (progress > 0.32 && progress < 0.62 && tops.composto[1]) {
      const baseAfterFirst = cents(capital * (1 + iDec));
      const label = tempo === 1
        ? (mobile ? "empate no 1º período" : "1º período: empate dos dois regimes")
        : mobile
          ? `nova base: ${money(baseAfterFirst)}`
          : `base do 2º período: ${money(baseAfterFirst)}`;
      r.text(label,
        clamp(tops.composto[1][0] + (mobile ? 36 : 84), 104, r.width - 110),
        labelY(tops.composto[1], mobile ? -20 : -28), size, "center", 900, "#9a6b00");
    }

    // Valores finais das duas fileiras e a diferença (passo 4).
    const finalIn = easeOutCubic(clamp((progress - 0.8) / 0.1, 0, 1));
    if (finalIn > 0 && tops.composto[tempo] && tops.simples[tempo]) {
      r.ctx.save();
      r.ctx.globalAlpha = finalIn;
      r.text(`composto: ${money(c.amount)}`,
        clamp(tops.composto[tempo][0], 96, r.width - (mobile ? 84 : 104)),
        labelY(tops.composto[tempo], mobile ? -20 : -28),
        mobile ? 13 : 17, "center", 900, "#9a6b00");
      r.text(`simples: ${money(c.simpleAmount)}`,
        clamp(tops.simples[tempo][0] + (mobile ? 42 : 88), 96, r.width - (mobile ? 84 : 104)),
        tops.simples[tempo][1] + (mobile ? 52 : 72),
        mobile ? 13 : 17, "center", 900, "#c94f3d");
      r.ctx.restore();
    }
    if (progress > 0.84) {
      r.text(mobile ? `diferença: ${money(c.difference)}` : `diferença final: ${money(c.difference)}`,
        r.width - 24, r.titleSafe() + (mobile ? 16 : 22),
        mobile ? 13 : 17, "right", 900, NAVY);
    }

    if (progress > 0.88) {
      const eq = mobile
        ? `M = ${money(c.amount)} · simples ${money(c.simpleAmount)}`
        : `M = C(1+i)ᵗ = ${fmt(capital, 0)} × (${num(1 + iDec)})^${tempo} = ${money(c.amount)}`;
      r.text(eq, r.width / 2, r.height - 34,
        mobile ? 15.5 : eq.length > 46 ? 22 : 26, "center", 900);
    }
  },
};
