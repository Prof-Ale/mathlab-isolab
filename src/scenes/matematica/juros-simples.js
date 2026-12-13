// Cena de Matemática — Juros simples mês a mês.
// Contrato: mathlab.iso/1. No regime simples a taxa i incide sempre
// sobre o capital inicial C: cada mês rende o mesmo valor C·i, o juro
// total é J = C·i·t e o montante é M = C + J. Por isso as barras dos
// montantes mensais sobem em degraus iguais (crescimento linear).
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Arredonda um valor monetário ao centavo (a unidade do dinheiro). */
function cents(v) {
  return Math.round(v * 100) / 100;
}

/**
 * Juros simples: iPercent é a taxa percentual por mês (2 significa
 * 2%/mês, ou seja, i = 0,02). monthly é o juro de um mês (C·i),
 * interest o juro total em t meses (C·i·t) e amount o montante.
 */
export function computeSimpleInterest(C, iPercent, t) {
  const monthly = cents(C * (iPercent / 100));
  const interest = cents(monthly * t);
  return { interest, amount: cents(C + interest), monthly };
}

/** Garante os parâmetros dentro das faixas dos sliders. */
function normalizeSimpleInterestParams(params) {
  return {
    capital: clamp(Math.round(params.capital / 100) * 100, 500, 5000),
    taxa: clamp(Math.round(params.taxa * 2) / 2, 0, 5),
    tempo: clamp(Math.round(params.tempo), 1, 12),
  };
}

/** Dinheiro em pt-BR: inteiro sem casas ("R$ 1.120"), com centavos
 *  quando o valor exato os tem ("R$ 2,50"). */
function money(v) {
  return `R$ ${Number.isInteger(v) ? fmt(v, 0) : fmt(v, 2)}`;
}

/** Número pt-BR sem zeros à direita: 2,0 → "2"; 0,025 → "0,025". */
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

export const simpleInterestScene = {
  contract: "mathlab.iso/1",
  id: "matematica-juros-simples",
  area: "Matemática",
  group: "Financeira e funções",
  subject: "Matemática financeira",
  title: "Juros simples",
  subtitle: "o mesmo acréscimo a cada mês",
  parameters: [
    { id: "capital", label: "Capital C", min: 500, max: 5000, step: 100, default: 1000, unit: "R$" },
    { id: "taxa", label: "Taxa i", min: 0, max: 5, step: 0.5, default: 2, unit: "%/mês" },
    { id: "tempo", label: "Tempo t", min: 1, max: 12, step: 1, default: 6, unit: "meses" },
  ],
  normalizeParams: normalizeSimpleInterestParams,
  note: "Exemplo didático com valores inventados para a aula: não é taxa real de mercado nem promessa de rendimento. Hipóteses: taxa fixa ao mês incidindo sempre sobre o capital inicial, sem impostos, taxas, inflação, aportes ou retiradas. Como a base nunca muda, o acréscimo de cada mês é sempre o mesmo valor. A altura de cada barra é proporcional ao montante daquele mês, com a maior barra definindo a escala da cena.",
  steps: [
    { id: "capital", title: "Capital inicial" },
    { id: "mes", title: "Juro de um mês" },
    { id: "juros", title: "J = C·i·t" },
    { id: "montante", title: "Montante M = C + J" },
  ],
  legend: [
    { color: TEAL, label: "capital inicial C" },
    { color: GOLD, label: "juros já acumulados" },
    { color: CORAL, label: "acréscimo do mês (sempre igual)" },
  ],
  stepContent(params, i) {
    const { capital, taxa, tempo } = normalizeSimpleInterestParams(params);
    const c = computeSimpleInterest(capital, taxa, tempo);
    const meses = tempo === 1 ? "1 mês" : `${tempo} meses`;
    return [
      {
        title: "Capital inicial",
        text: `Começamos com o capital C = ${money(capital)} no mês 0, antes de qualquer juro. É sobre esse valor — e só sobre ele — que a taxa vai incidir em todos os meses.`,
        formula: `C = <strong>${money(capital)}</strong>`,
      },
      {
        title: "Juro de um mês",
        text: taxa === 0
          ? "Com taxa de 0%/mês, nenhum juro é gerado: o montante fica igual ao capital em todos os meses."
          : `A taxa é i = ${num(taxa, 1)}%/mês = ${num(taxa / 100)} em decimal. Em um mês, o juro é a taxa vezes o capital. Repare no trecho coral da barra do mês 1: nos próximos meses ele terá sempre essa mesma altura.`,
        formula: `juro de 1 mês = C·i = ${fmt(capital, 0)} × ${num(taxa / 100)} = <strong>${money(c.monthly)}</strong>`,
      },
      {
        title: "J = C·i·t",
        text: `Como cada mês rende os mesmos ${money(c.monthly)}, em ${meses} basta multiplicar o juro mensal pelo tempo. É por isso que as barras sobem em degraus iguais: o crescimento é linear.`,
        formula: `J = C·i·t = ${fmt(capital, 0)} × ${num(taxa / 100)} × ${tempo} = <strong>${money(c.interest)}</strong>`,
      },
      {
        title: "Montante M = C + J",
        text: `O montante é o capital mais todos os juros acumulados. Ao fim de ${meses}, a última barra mostra ${money(capital)} de capital com ${money(c.interest)} de juros por cima.`,
        formula: `M = C + J = ${fmt(capital, 0)} + ${fmt(c.interest, Number.isInteger(c.interest) ? 0 : 2)} = <strong>${money(c.amount)}</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { capital, taxa, tempo } = normalizeSimpleInterestParams(params);
    const c = computeSimpleInterest(capital, taxa, tempo);
    const meses = tempo === 1 ? "1 mês" : `${tempo} meses`;
    return `Barras isométricas mês a mês, do mês 0 ao mês ${tempo}, com altura proporcional ao montante de cada mês. A parte verde-azulada de cada barra é o capital inicial de ${money(capital)}; por cima dela, o trecho dourado mostra os juros já acumulados e o trecho coral, de altura sempre igual, é o acréscimo daquele mês. A taxa é de ${num(taxa, 1)}% ao mês sobre o capital inicial, gerando ${money(c.monthly)} de juro por mês. Em ${meses}, o juro total é J igual a C vezes i vezes t, ou seja, ${money(c.interest)}, e o montante final é ${money(c.amount)}. Os valores são um exemplo didático, sem promessa de rendimento.`;
  },
  draw(r, params, progress) {
    const { capital, taxa, tempo } = normalizeSimpleInterestParams(params);
    const c = computeSimpleInterest(capital, taxa, tempo);
    const mobile = r.width < 560;
    r.title("JUROS SIMPLES", "o mesmo acréscimo a cada mês");
    // Tabuleiro 9,6×4,4; topo reservado para as etiquetas das barras.
    r.fit(-5.85, 4.15, 6.45);
    r.board(9.6, 4.4);

    // Geometria das barras: uma por mês, do mês 0 ao mês t.
    const spacing = clamp(7.2 / tempo, 0.62, 1.55);
    const span = spacing * tempo;
    const x0 = -span / 2;
    const dx = spacing * 0.6;
    const yBar = -0.55, dyBar = 1.1;
    // Altura proporcional ao montante: a maior barra (mês t) tem 3,05.
    const hMax = 3.05;
    const hCapital = (hMax * capital) / c.amount;
    const hMonthly = (hMax * c.monthly) / c.amount;

    // Placa sob as barras, marcando a linha do tempo.
    r.box(x0 - 0.35, yBar - 0.3, 0, span + dx + 0.7, dyBar + 0.6, 0.1, PLATE);

    // Fases: capital (passo 1), juro do 1º mês (passo 2), os demais
    // meses em sequência (passo 3) e destaque do montante (passo 4).
    const interestFactor = (m) => {
      if (m === 0) return 0;
      if (m === 1) return easeOutCubic(clamp((progress - 0.25) / 0.18, 0, 1));
      const start = tempo <= 2 ? 0.5 : 0.5 + (0.22 * (m - 2)) / (tempo - 2);
      return easeOutCubic(clamp((progress - start) / 0.1, 0, 1));
    };

    const tops = [];
    for (let m = 0; m <= tempo; m++) {
      const x = x0 + m * spacing;
      const grow = easeOutCubic(clamp(progress / 0.2 - m * 0.012, 0, 1));
      if (grow <= 0) continue;
      const f = interestFactor(m);
      // Capital (base igual em todas as barras).
      r.box(x, yBar, 0.1, dx, dyBar, hCapital * grow, TEAL);
      // Juros acumulados até o mês anterior (dourado) + acréscimo
      // deste mês (coral, mesma altura em todas as barras).
      const hGold = (m - 1) * hMonthly * f;
      const hCoral = hMonthly * f;
      if (hGold > 0.004) r.box(x, yBar, 0.1 + hCapital, dx, dyBar, hGold, GOLD);
      if (hCoral > 0.004)
        r.box(x, yBar, 0.1 + hCapital + hGold, dx, dyBar, hCoral, CORAL);
      tops.push(r.P(x + dx / 2, yBar + dyBar / 2, 0.1 + hCapital + m * hMonthly * f));

      // Rótulo do mês sob a barra (espaçado no mobile com muitos meses).
      const showLabel = !mobile || tempo <= 6 || m % 3 === 0 || m === tempo;
      if (showLabel && progress > 0.08) {
        const base = r.P(x + dx / 2, yBar + dyBar + 0.32, 0);
        r.text(mobile || tempo > 6 ? `${m}` : `mês ${m}`,
          base[0], base[1] + 12, mobile ? 11 : 12.5, "center", 800, "#5b6b7a");
      }
    }

    // Linha tracejada ligando os topos: degraus iguais = reta.
    if (progress > 0.55 && tops.length > 1 && taxa > 0) {
      const alpha = easeOutCubic(clamp((progress - 0.55) / 0.2, 0, 1));
      r.ctx.save();
      r.ctx.globalAlpha = alpha * 0.85;
      for (let m = 1; m < tops.length; m++)
        r.line(tops[m - 1], tops[m], NAVY, 2.2, [6, 5]);
      r.ctx.restore();
    }

    const labelY = (p, dy) => Math.max(r.titleSafe() + 14, p[1] + dy);
    const size = mobile ? 12 : 15;

    // Etiqueta do capital sobre a barra do mês 0.
    if (progress > 0.12 && tops[0]) {
      r.text(`C = ${money(capital)}`,
        clamp(tops[0][0], mobile ? 64 : 86, r.width - 70),
        labelY(tops[0], mobile ? -20 : -26), size, "center", 900, "#0d6e64");
    }

    // Etiqueta do acréscimo mensal junto ao trecho coral do mês 1.
    if (progress > 0.3 && tops[1]) {
      const label = taxa === 0
        ? (mobile ? "sem juros" : "taxa 0: sem juros")
        : `+${money(c.monthly)}/mês`;
      const lx = clamp(tops[1][0] + (mobile ? 62 : 72), 70, r.width - 76);
      const ly = labelY(tops[1], mobile ? -42 : -36);
      r.line([tops[1][0] + 6, tops[1][1] - 4], [lx - 34, ly], "rgba(10,35,66,.6)", 1.6);
      r.text(label, lx, ly, size, "center", 900, "#c94f3d");
    }

    // Destaque do montante final (passo 4): contorno do topo + valor.
    const finalIn = easeOutCubic(clamp((progress - 0.78) / 0.12, 0, 1));
    if (finalIn > 0 && tops[tempo]) {
      const x = x0 + tempo * spacing;
      const zTop = 0.1 + hCapital + tempo * hMonthly;
      r.ctx.save();
      r.ctx.globalAlpha = finalIn;
      r.poly([r.P(x, yBar, zTop), r.P(x + dx, yBar, zTop),
        r.P(x + dx, yBar + dyBar, zTop), r.P(x, yBar + dyBar, zTop)],
        "rgba(239,111,92,.25)", CORAL, 3);
      r.ctx.restore();
      r.text(`M = ${money(c.amount)}`,
        clamp(tops[tempo][0], 76, r.width - (mobile ? 70 : 88)),
        labelY(tops[tempo], mobile ? -34 : -46),
        mobile ? 14 : 18, "center", 900, NAVY);
    }

    if (progress > 0.88) {
      const eq = mobile
        ? `J = ${money(c.interest)} · M = ${money(c.amount)}`
        : `J = C·i·t = ${money(c.interest)}   ·   M = C + J = ${money(c.amount)}`;
      r.text(eq, r.width / 2, r.height - 34,
        mobile ? 16 : eq.length > 44 ? 22 : 26, "center", 900);
    }
  },
};
