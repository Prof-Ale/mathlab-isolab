// Cena de Física — Dilatação linear de uma barra.
// Contrato: mathlab.iso/1.
//
// Barra sobre apoios (esquerdo fixo, direito sobre rolete) aquecida de
// ΔT: o comprimento cresce de
//   ΔL = L0·α·ΔT
// α é dado em ×10⁻⁶ /°C (padrão 12, valor típico de livro para o aço).
// O ΔL real é de milímetros numa barra de metros: o trecho desenhado
// na extremidade é um aumento exagerado para enxergar, declarado na
// cena — o valor escrito é sempre o calculado.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Dilatação linear ΔL = L0·α·ΔT. `alpha` é o coeficiente em
 *  ×10⁻⁶ /°C (ex.: 12 para o aço). Retorna deltaL em metros e
 *  deltaLMm em milímetros. */
export function computeLinearExpansion({ l0, alpha, deltaT }) {
  const deltaL = l0 * (alpha * 1e-6) * deltaT;
  return { l0, alpha, deltaT, deltaL, deltaLMm: deltaL * 1000 };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const CORAL = "#ef6f5c";
const STEEL = [0x5b, 0x7d, 0x9e]; // aço frio
const HOT = [0xef, 0x6f, 0x5c]; // coral quente

const X0 = -3.4; // extremidade fixa da barra
const BAR_Y = -0.35, BAR_Z = 0.85, BAR_H = 0.55;
const lenOf = (l0) => 2.8 + 0.22 * l0; // comprimento desenhado (esquemático)

/** Cor da barra conforme o aquecimento: aço azulado → coral. */
function barColor(t) {
  const c = STEEL.map((v, i) => Math.round(v + (HOT[i] - v) * clamp(t, 0, 1)));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/** Número pt-BR sem zeros à direita, com sinal de menos tipográfico. */
function num(v, digits = 1) {
  let s = fmt(v, digits);
  if (s.includes(",")) s = s.replace(/0+$/, "").replace(/,$/, "");
  return s.replace("-", "−");
}

export const linearExpansionScene = {
  contract: "mathlab.iso/1",
  id: "fisica-dilatacao-linear",
  area: "Física",
  group: "Termologia",
  subject: "Dilatação linear",
  title: "Dilatação linear",
  subtitle: "ΔL = L0·α·ΔT: a barra cresce ao aquecer",
  parameters: [
    { id: "l0", label: "Comprimento inicial L0", min: 2, max: 20, step: 1, default: 10, unit: "m" },
    { id: "deltaT", label: "Aquecimento ΔT", min: 10, max: 100, step: 5, default: 50, unit: "°C" },
    { id: "alpha", label: "Coeficiente α", min: 5, max: 30, step: 1, default: 12, unit: "×10⁻⁶ /°C" },
  ],
  note: "Hipóteses: barra homogênea aquecida por igual em todo o comprimento, com a extremidade esquerda fixa e a direita livre sobre rolete, e α constante na faixa de temperatura. O valor padrão α = 12×10⁻⁶ /°C é o valor típico de livro para o aço. O ΔL real é de milímetros numa barra de metros, então o trecho coral desenhado na extremidade é um aumento exagerado para enxergar, sem escala — o valor escrito é sempre o calculado por ΔL = L0·α·ΔT. O comprimento desenhado da barra também é esquemático.",
  steps: [
    { id: "barra", title: "A barra de comprimento L0" },
    { id: "aquecimento", title: "Aquecer de ΔT" },
    { id: "delta-l", title: "ΔL = L0·α·ΔT" },
    { id: "aplicacao", title: "Trilhos e juntas de dilatação" },
  ],
  legend: [
    { color: "#5b7d9e", label: "barra fria (aço)" },
    { color: CORAL, label: "trecho dilatado ΔL (exagerado)" },
    { color: GOLD, label: "aquecimento" },
    { color: TEAL, label: "apoios (fixo e rolete)" },
    { color: NAVY, label: "marca da posição original" },
  ],
  stepContent(params, i) {
    const k = computeLinearExpansion(params);
    return [
      {
        title: "A barra de comprimento L0",
        text: `Uma barra de L0 = ${num(k.l0, 0)} m sobre dois apoios: o da esquerda é fixo e o da direita é um rolete, livre para deslizar. A marca tracejada guarda a posição original da extremidade direita, para compararmos depois do aquecimento.`,
        formula: `L0 = <strong>${num(k.l0, 0)} m</strong> · α = ${num(k.alpha, 0)}×10⁻⁶ /°C (aço, valor típico de livro)`,
      },
      {
        title: "Aquecer de ΔT",
        text: `Aquecendo a barra de ΔT = ${num(k.deltaT, 0)} °C, os átomos vibram mais e o material se expande em todas as direções. Como a esquerda está fixa, o crescimento aparece na extremidade direita, que avança sobre o rolete.`,
        formula: `ΔT = <strong>${num(k.deltaT, 0)} °C</strong> · a extremidade livre avança`,
      },
      {
        title: "ΔL = L0·α·ΔT",
        text: `O crescimento é proporcional ao comprimento, ao aquecimento e ao coeficiente α do material: ΔL = L0·α·ΔT = ${num(k.l0, 0)} × ${num(k.alpha, 0)}×10⁻⁶ × ${num(k.deltaT, 0)} = ${num(k.deltaLMm)} mm. É pouco — milímetros numa barra de metros — por isso o trecho coral está desenhado com aumento exagerado para enxergar.`,
        formula: `ΔL = ${num(k.l0, 0)} × ${num(k.alpha, 0)}×10⁻⁶ × ${num(k.deltaT, 0)} = <strong>${num(k.deltaLMm)} mm</strong>`,
      },
      {
        title: "Trilhos e juntas de dilatação",
        text: `É por isso que trilhos de trem, pontes e calçadas têm juntas de dilatação: aqueles vãos entre os trechos são o espaço reservado para o material crescer nos dias quentes sem entortar nem rachar. Sem a junta, uma barra de ${num(k.l0, 0)} m aquecida de ${num(k.deltaT, 0)} °C empurraria os apoios com os seus ${num(k.deltaLMm)} mm a mais.`,
        formula: `juntas de dilatação = espaço para o ΔL de <strong>${num(k.deltaLMm)} mm</strong>`,
      },
    ][i];
  },
  describe(params) {
    const k = computeLinearExpansion(params);
    return `Barra isométrica de aço sobre dois apoios no tabuleiro, o da esquerda fixo e o da direita sobre rolete, com comprimento inicial L0 igual a ${num(k.l0, 0)} metros e uma régua esquemática à frente. Chamas douradas aquecem a barra de ${num(k.deltaT, 0)} graus Celsius e a cor dela muda de azul-aço para coral. Uma marca tracejada indica a posição original da extremidade direita e o trecho que cresceu além dela aparece destacado em coral, com aumento exagerado para enxergar, pois a dilatação real é pequena. Com coeficiente alfa igual a ${num(k.alpha, 0)} vezes dez elevado a menos seis por grau Celsius, valor típico de livro para o aço, a dilatação é delta L igual a L0 vezes alfa vezes delta T, ou seja, ${num(k.deltaLMm)} milímetros. É o efeito que as juntas de dilatação em trilhos e pontes acomodam.`;
  },
  draw(r, params, progress) {
    const k = computeLinearExpansion(params);
    const mobile = r.width < 560;
    r.title("DILATAÇÃO LINEAR", "ΔL = L0·α·ΔT: a barra cresce ao aquecer");
    r.fit(-4.1, 4.85, 5.5);
    r.board(10.5, 4.8);

    const size = mobile ? 11.5 : 14.5;
    const heatIn = easeOutCubic(clamp((progress - 0.28) / 0.2, 0, 1));
    const growIn = easeOutCubic(clamp((progress - 0.53) / 0.2, 0, 1));
    const appIn = easeOutCubic(clamp((progress - 0.78) / 0.16, 0, 1));

    const len = lenOf(k.l0);
    const xEnd = X0 + len; // extremidade original
    // ΔL desenhado: aumento exagerado para enxergar (declarado na cena).
    const extra = clamp(k.deltaLMm * 0.055, 0.12, 1.15) * growIn;

    // Régua esquemática à frente da barra, com a marca da posição original.
    r.box(X0, 1.15, 0, len + 1.3, 0.5, 0.12, "#fffaf0");
    for (let x = X0; x <= X0 + len + 1.25; x += 0.5) {
      const a = r.P(x, 1.15, 0.13), b = r.P(x, 1.42, 0.13);
      r.line(a, b, NAVY, 1.4);
    }
    const rulerLabel = r.P(X0 + (len + 1.3) / 2, 2.05, 0);
    r.text(mobile ? "régua" : "régua (esquemática)",
      clamp(rulerLabel[0], 70, r.width - 70), rulerLabel[1] + 6,
      size, "center", 850, "#5b6b7a");

    // Apoios: fixo à esquerda, rolete à direita (sob a posição original).
    r.box(X0 + 0.25, BAR_Y - 0.1, 0, 0.55, 0.9, BAR_Z, TEAL);
    r.box(xEnd - 0.8, BAR_Y - 0.1, 0, 0.55, 0.9, BAR_Z - 0.22, TEAL);
    const roller = r.P(xEnd - 0.52, BAR_Y + 0.35, 0.2);
    r.circle(roller[0], roller[1], mobile ? 7 : 9, NAVY, "#fffaf0", 2.5);
    const fixedLabel = r.P(X0 + 0.52, BAR_Y + 1.0, 0);
    r.text("apoio fixo", clamp(fixedLabel[0], 48, r.width - 48),
      fixedLabel[1] + (mobile ? 2 : 6), size, "center", 850, "#0d6e64");

    // Chamas do aquecimento sob a barra (passo 2 em diante).
    if (heatIn > 0.02) {
      const flames = mobile ? 4 : 6;
      for (let j = 0; j < flames; j++) {
        const fx = X0 + 0.5 + ((len - 0.6) * j) / (flames - 1);
        const base = r.P(fx, BAR_Y + 0.35, 0.08);
        const hgt = (mobile ? 16 : 24) * heatIn;
        const wdt = mobile ? 7 : 10;
        r.poly([[base[0] - wdt, base[1]], [base[0] + wdt, base[1]],
          [base[0], base[1] - hgt]], GOLD, null);
        r.poly([[base[0] - wdt / 2, base[1]], [base[0] + wdt / 2, base[1]],
          [base[0], base[1] - hgt * 0.6]], CORAL, null);
      }
      if (heatIn > 0.5 && growIn <= 0.5) {
        const heatLabel = r.P(X0 + len / 2, BAR_Y + 0.35, BAR_Z + BAR_H + 0.75);
        r.text(`aquecimento ΔT = ${num(k.deltaT, 0)} °C`,
          clamp(heatLabel[0], mobile ? 86 : 120, r.width - (mobile ? 86 : 120)),
          Math.max(heatLabel[1], r.titleSafe() + 14),
          mobile ? 12.5 : 16, "center", 900, "#9a6d02");
      }
    }

    // Barra (cor esquenta com o passo 2) e trecho ΔL coral (passo 3).
    r.box(X0, BAR_Y, BAR_Z, len, 0.7, BAR_H, barColor(heatIn));
    if (extra > 0.02)
      r.box(xEnd, BAR_Y, BAR_Z, extra, 0.7, BAR_H, CORAL);

    // Marca tracejada da posição original da extremidade.
    const markTop = r.P(xEnd, BAR_Y + 0.7, BAR_Z + BAR_H + 0.55);
    const markBot = r.P(xEnd, BAR_Y + 0.7, 0.12);
    r.line(markBot, markTop, NAVY, 2.2, [7, 6]);
    if (growIn <= 0.5)
      r.text(mobile ? "posição original" : "marca da posição original",
        clamp(markTop[0], mobile ? 62 : 104, r.width - (mobile ? 62 : 104)),
        Math.max(markTop[1] - (mobile ? 12 : 16), r.titleSafe() + 14),
        size, "center", 900, NAVY);

    // Rótulo L0 sobre a barra.
    const l0Label = r.P(X0 + len / 2, BAR_Y, BAR_Z + BAR_H + 0.42);
    if (!(heatIn > 0.5 && growIn <= 0.5))
      r.text(`L0 = ${num(k.l0, 0)} m`,
        clamp(l0Label[0], 52, r.width - 52),
        Math.max(l0Label[1], r.titleSafe() + 14),
        mobile ? 13 : 16, "center", 900, NAVY);

    // Colchete do ΔL acima do trecho coral (passo 3 em diante).
    if (growIn > 0.4) {
      const a = r.P(xEnd, BAR_Y, BAR_Z + BAR_H + 0.35);
      const b = r.P(xEnd + extra, BAR_Y, BAR_Z + BAR_H + 0.35);
      r.line(a, b, "#c94f3d", 3);
      r.line([a[0], a[1] - 6], [a[0], a[1] + 6], "#c94f3d", 3);
      r.line([b[0], b[1] - 6], [b[0], b[1] + 6], "#c94f3d", 3);
      r.text(`ΔL = ${num(k.deltaLMm)} mm`,
        clamp((a[0] + b[0]) / 2, mobile ? 58 : 76, r.width - (mobile ? 58 : 76)),
        Math.max(a[1] - (mobile ? 18 : 24), r.titleSafe() + 14),
        mobile ? 13 : 17, "center", 900, "#c94f3d");
      if (!mobile)
        r.text("aumento exagerado para enxergar",
          clamp((a[0] + b[0]) / 2, 130, r.width - 130),
          a[1] + 26, 12.5, "center", 750, "#5b6b7a");
    }

    // Passo 4: aplicação conceitual, canto superior direito.
    if (appIn > 0.4)
      r.text(mobile ? "juntas de dilatação" : "trilhos e pontes: juntas de dilatação",
        r.width - 16, r.titleSafe() + (mobile ? 14 : 18),
        mobile ? 12 : 16, "right", 900, "#0d6e64");

    if (progress > 0.88) {
      const eq = mobile
        ? `ΔL = L0·α·ΔT = ${num(k.deltaLMm)} mm`
        : `ΔL = L0·α·ΔT = ${num(k.l0, 0)} × ${num(k.alpha, 0)}×10⁻⁶ × ${num(k.deltaT, 0)} = ${num(k.deltaLMm)} mm`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 15.5 : 24, "center", 900);
    }
  },
};
