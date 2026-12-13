// Cena de Matemática — Mediana, moda e amplitude de 6 valores.
// Contrato: mathlab.iso/1. Ordenando os valores: a mediana é o centro
// (com n par, a média dos dois valores centrais); a moda é o valor mais
// frequente (pode não existir ou ser mais de uma); a amplitude é a
// distância entre o maior e o menor valor.
import { clamp, easeOutCubic, fmt, lerp } from "../../iso-engine.js";

/**
 * Estatísticas de uma lista de valores.
 * - sorted: valores em ordem crescente;
 * - median: valor central (n ímpar) ou média dos dois centrais (n par);
 * - modes: valores com a maior frequência; lista vazia se nenhum valor
 *   se repete (sem moda) e vários itens em caso de empate (multimodal);
 * - amplitude: max − min.
 */
export function computeStats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  const mid = Math.floor(n / 2);
  const median = n === 0 ? 0 : n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;

  const freq = new Map();
  for (const v of values) freq.set(v, (freq.get(v) ?? 0) + 1);
  const maxFreq = n === 0 ? 0 : Math.max(...freq.values());
  const modes = maxFreq <= 1
    ? []
    : [...freq.entries()].filter(([, f]) => f === maxFreq).map(([v]) => v).sort((a, b) => a - b);

  const min = n === 0 ? 0 : sorted[0];
  const max = n === 0 ? 0 : sorted[n - 1];
  return { sorted, median, modes, amplitude: max - min, min, max };
}

/** Garante os seis valores inteiros na faixa dos sliders (0–12). */
export function normalizeMedianModeParams(params) {
  const out = {};
  for (let i = 1; i <= 6; i++)
    out[`v${i}`] = clamp(Math.round(params[`v${i}`]), 0, 12);
  return out;
}

/** Número em pt-BR sem casas desnecessárias: 5 → "5", 4,5 → "4,5". */
function num(n) {
  if (Number.isInteger(n)) return fmt(n, 0);
  const rounded = Math.round(n * 100) / 100;
  return fmt(rounded, Number.isInteger(rounded * 10) ? 1 : 2);
}

/** Quantas vezes um valor aparece na lista (frequência da moda). */
function frequencyOf(values, target) {
  return values.filter((v) => v === target).length;
}

/** "4", "4 e 8", "2, 4 e 6" — lista legível em pt-BR. */
function joinList(items) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} e ${items[items.length - 1]}`;
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const CORAL = "#ef6f5c";

// Geometria das torres: cada bloco empilhado vale 1 unidade de valor,
// com a escala vertical comprimida (0,3 no mundo) para valores até 12
// caberem no palco; os valores escritos são sempre exatos.
const UNIT_H = 0.3;
const TOWER_W = 0.95;
const BASE_Z = 0.08; // topo da plaquinha onde cada torre se apoia
const CENTERS = [-3.875, -2.325, -0.775, 0.775, 2.325, 3.875];

/** Torre de blocos unitários com altura `height`, apoiada em (cx, lift). */
function drawTower(r, cx, height, color, lift = 0) {
  if (height <= 0.01) return;
  const full = Math.floor(height + 1e-9);
  const rest = height - full;
  for (let i = 0; i < full; i++)
    r.box(cx - TOWER_W / 2, -TOWER_W / 2, BASE_Z + lift + i * UNIT_H,
      TOWER_W, TOWER_W, UNIT_H - 0.035, color);
  if (rest > 0.01)
    r.box(cx - TOWER_W / 2, -TOWER_W / 2, BASE_Z + lift + full * UNIT_H,
      TOWER_W, TOWER_W, Math.max(rest * UNIT_H - 0.02, 0.03), color);
}

export const medianModeScene = {
  contract: "mathlab.iso/1",
  id: "matematica-mediana-moda",
  area: "Matemática",
  group: "Estatística e probabilidade",
  subject: "Estatística",
  title: "Mediana, moda e amplitude",
  subtitle: "centro, frequência e distância entre extremos",
  parameters: [
    { id: "v1", label: "Valor v1", min: 0, max: 12, step: 1, default: 2, unit: "unidades" },
    { id: "v2", label: "Valor v2", min: 0, max: 12, step: 1, default: 4, unit: "unidades" },
    { id: "v3", label: "Valor v3", min: 0, max: 12, step: 1, default: 4, unit: "unidades" },
    { id: "v4", label: "Valor v4", min: 0, max: 12, step: 1, default: 6, unit: "unidades" },
    { id: "v5", label: "Valor v5", min: 0, max: 12, step: 1, default: 8, unit: "unidades" },
    { id: "v6", label: "Valor v6", min: 0, max: 12, step: 1, default: 10, unit: "unidades" },
  ],
  normalizeParams: normalizeMedianModeParams,
  note: "São sempre 6 valores (quantidade par): a mediana é a média dos dois valores centrais depois de ordenar, e pode não coincidir com nenhum valor da lista. A moda pode não existir, se nenhum valor se repetir, ou ser mais de uma, em caso de empate de frequência. Desenho esquemático: cada bloco representa 1 unidade, com a escala vertical comprimida; os valores escritos são exatos.",
  steps: [
    { id: "ordenar", title: "Ordenar os valores" },
    { id: "mediana", title: "Mediana: o centro" },
    { id: "moda", title: "Moda: o mais frequente" },
    { id: "amplitude", title: "Amplitude: máx − mín" },
  ],
  legend: [
    { color: TEAL, label: "valores (torres)" },
    { color: CORAL, label: "valores centrais e plano da mediana" },
    { color: GOLD, label: "moda (mais frequente)" },
    { color: NAVY, label: "mínimo, máximo e amplitude" },
  ],
  stepContent(params, i) {
    const p = normalizeMedianModeParams(params);
    const values = [p.v1, p.v2, p.v3, p.v4, p.v5, p.v6];
    const { sorted, median, modes, amplitude, min, max } = computeStats(values);
    // Com 6 valores ordenados, os centrais são o 3º e o 4º (índices 2 e 3).
    const c1 = sorted[2], c2 = sorted[3];
    const freq = modes.length ? frequencyOf(values, modes[0]) : 1;

    let moda;
    if (modes.length === 0) {
      moda = {
        title: "Moda: o mais frequente",
        text: "A moda é o valor que mais se repete. Aqui nenhum valor se repete — todos aparecem uma única vez —, então o conjunto não tem moda: é amodal.",
        formula: `<strong>sem moda</strong> · nenhum valor se repete`,
      };
    } else if (modes.length === 1 && freq === values.length) {
      moda = {
        title: "Moda: o mais frequente",
        text: `Todos os valores são iguais a ${modes[0]}. Esse valor aparece ${freq} vezes e é, ao mesmo tempo, mediana, moda, mínimo e máximo.`,
        formula: `moda = <strong>${modes[0]}</strong> · aparece ${freq} vezes`,
      };
    } else if (modes.length === 1) {
      moda = {
        title: "Moda: o mais frequente",
        text: `Contando as repetições, o valor ${modes[0]} aparece ${freq} vezes, mais do que qualquer outro. Ele é a moda do conjunto e fica dourado no desenho.`,
        formula: `moda = <strong>${modes[0]}</strong> · aparece ${freq} vezes`,
      };
    } else {
      moda = {
        title: "Moda: o mais frequente",
        text: `Há empate na maior frequência: os valores ${joinList(modes)} aparecem ${freq} vezes cada um. O conjunto tem mais de uma moda — é multimodal — e todas ficam douradas.`,
        formula: `modas = <strong>${joinList(modes)}</strong> · ${freq} vezes cada`,
      };
    }

    return [
      {
        title: "Ordenar os valores",
        text: `Mediana, moda e amplitude começam pela ordem. As torres trocam de lugar até os valores ficarem do menor para o maior: ${sorted.join(", ")}.`,
        formula: `<strong>${sorted.join(" ≤ ")}</strong>`,
      },
      {
        title: "Mediana: o centro",
        text: `Com 6 valores (quantidade par), não há um único valor do meio: os centrais são o 3º e o 4º, ${c1} e ${c2}. A mediana é a média dos dois, marcada pelo plano coral.`,
        formula: `mediana = (${c1} + ${c2}) ÷ 2 = <strong>${num(median)}</strong>`,
      },
      moda,
      {
        title: "Amplitude: máx − mín",
        text: `A amplitude mede o tamanho do intervalo dos dados: a distância entre o maior valor, ${max}, e o menor, ${min}. Ela mostra o espalhamento, mas não diz onde os valores se concentram.`,
        formula: `amplitude = ${max} − ${min} = <strong>${amplitude}</strong>`,
      },
    ][i];
  },
  describe(params) {
    const p = normalizeMedianModeParams(params);
    const values = [p.v1, p.v2, p.v3, p.v4, p.v5, p.v6];
    const { sorted, median, modes, amplitude, min, max } = computeStats(values);
    const freq = modes.length ? frequencyOf(values, modes[0]) : 1;
    const modaTxt = modes.length === 0
      ? "Nenhum valor se repete, então o conjunto não tem moda"
      : modes.length === 1
        ? `A moda, valor mais frequente, é ${modes[0]}, que aparece ${freq} vezes`
        : `Há empate de frequência: as modas são ${joinList(modes)}, cada uma aparecendo ${freq} vezes`;
    return `Seis torres isométricas de blocos unitários com os valores ${values.join(", ")} unidades, que se reordenam da menor para a maior: ${sorted.join(", ")}. Como são 6 valores, os dois centrais são ${sorted[2]} e ${sorted[3]}, e a mediana é a média deles, ${num(median)}, marcada por um plano coral. ${modaTxt}. O menor valor é ${min} e o maior é ${max}, logo a amplitude é ${max} menos ${min}, igual a ${amplitude}.`;
  },
  draw(r, params, progress) {
    const p = normalizeMedianModeParams(params);
    const values = [p.v1, p.v2, p.v3, p.v4, p.v5, p.v6];
    const { sorted, median, modes, amplitude, min, max } = computeStats(values);
    const mobile = r.width < 560;
    r.title("MEDIANA E MODA", "e amplitude: centro, frequência e distância");

    // Enquadramento: topo é o canto mais alto da torre da esquerda,
    // base é o canto frontal do tabuleiro.
    const maxVal = Math.max(max, median, 2);
    const top = -2.41 - (BASE_Z + maxVal * UNIT_H) - 0.28;
    r.fit(top, 4.25, 6.3);
    r.board(10.6, 3.7);

    // Posição ordenada (rank) de cada valor original; o desempate pela
    // posição original mantém torres de mesmo valor sem se cruzarem.
    const order = values.map((v, i) => i)
      .sort((a, b) => values[a] - values[b] || a - b);
    const rank = new Array(values.length);
    order.forEach((orig, pos) => { rank[orig] = pos; });

    // Fases alinhadas aos 4 passos: ordenar, mediana, moda, amplitude.
    const sortT = easeOutCubic(clamp((progress - 0.07) / 0.17, 0, 1));
    const planeIn = easeOutCubic(clamp((progress - 0.28) / 0.16, 0, 1));
    const ampIn = easeOutCubic(clamp((progress - 0.78) / 0.14, 0, 1));

    // Plaquinhas fixas marcam as 6 posições; as torres se movem entre elas.
    for (const cx of CENTERS)
      r.box(cx - 0.6, -0.6, 0, 1.2, 1.2, BASE_Z, "#f3e2ba");

    // Cada torre: nasce na posição original e desliza (com um pequeno
    // salto) até a posição ordenada. A cor marca o papel do valor na
    // fase atual: coral = central, dourado = moda, teal = demais.
    const towers = values.map((v, i) => {
      const appear = easeOutCubic(clamp((progress - i * 0.015) / 0.12, 0, 1));
      const cx = lerp(CENTERS[i], CENTERS[rank[i]], sortT);
      const lift = rank[i] !== i ? Math.sin(sortT * Math.PI) * 0.32 : 0;
      let color = TEAL;
      if (progress >= 0.25 && (rank[i] === 2 || rank[i] === 3)) color = CORAL;
      if (progress >= 0.5 && modes.includes(v)) color = GOLD;
      return { v, i, cx, lift, height: v * appear, color };
    });
    // Desenho de trás para a frente conforme a posição atual de cada torre.
    [...towers].sort((a, b) => a.cx - b.cx)
      .forEach((t) => drawTower(r, t.cx, t.height, t.color, t.lift));

    // Plano da mediana (a partir do passo 2): translúcido sobre as
    // torres, na altura da média dos dois valores centrais.
    if (planeIn > 0.02) {
      const z = BASE_Z + median * UNIT_H;
      r.poly([r.P(-4.7, -0.9, z), r.P(4.7, -0.9, z),
              r.P(4.7, 0.9, z), r.P(-4.7, 0.9, z)],
        `rgba(239,111,92,${0.3 * planeIn})`, `rgba(239,111,92,${0.75 * planeIn})`, 1.6);
      r.line(r.P(-4.7, 0.9, z), r.P(4.7, 0.9, z),
        `rgba(239,111,92,${0.95 * planeIn})`, 2.5, [7, 5]);
      if (planeIn > 0.6)
        r.pin(4.7, 0.9, z, `mediana = ${num(median)}`, 46, -88);
    }

    // Colchete sob as duas torres centrais, a partir do passo da mediana.
    if (progress >= 0.25) {
      const a = r.P(CENTERS[2], 0.82, 0), b = r.P(CENTERS[3], 0.82, 0);
      const ya = a[1] + 38, yb = b[1] + 38;
      r.line([a[0], ya - 8], [a[0], ya], CORAL, 2.5);
      r.line([a[0], ya], [b[0], yb], CORAL, 2.5);
      r.line([b[0], yb - 8], [b[0], yb], CORAL, 2.5);
      r.text("centrais", (a[0] + b[0]) / 2, (ya + yb) / 2 + 18,
        mobile ? 11 : 13, "center", 850, NAVY);
    }

    // Passo da amplitude: tampinhas navy no mínimo e no máximo e uma
    // régua vertical à direita medindo a distância entre as alturas.
    if (progress >= 0.75) {
      for (const pos of [0, 5]) {
        const cx = CENTERS[pos];
        r.box(cx - 0.55, -0.55, BASE_Z + sorted[pos] * UNIT_H, 1.1, 1.1, 0.09, NAVY);
      }
      if (ampIn > 0.02) {
        const zMin = BASE_Z + min * UNIT_H;
        const zTop = BASE_Z + lerp(min, max, ampIn) * UNIT_H;
        const a = r.P(4.85, 0, zMin), b = r.P(4.85, 0, zTop);
        r.line(a, b, NAVY, 3);
        r.line([a[0] - 8, a[1]], [a[0] + 8, a[1]], NAVY, 3);
        r.line([b[0] - 8, b[1]], [b[0] + 8, b[1]], NAVY, 3);
        if (ampIn > 0.6)
          r.text(`${amplitude}`, b[0] + 14, (a[1] + b[1]) / 2 + 30,
            mobile ? 13 : 16, "left", 900, NAVY);
      }
    }

    // Etiquetas dos valores acompanham as torres; no passo da amplitude,
    // mínimo e máximo ganham uma segunda etiqueta.
    for (const t of towers) {
      const pnt = r.P(t.cx, 0.82, 0);
      r.text(`${t.v}`, pnt[0], pnt[1] + 19, mobile ? 12.5 : 15, "center", 900);
    }
    if (progress >= 0.75) {
      const pMin = r.P(CENTERS[0], 0.82, 0);
      const pMax = r.P(CENTERS[5], 0.82, 0);
      r.text("mín", pMin[0], pMin[1] + 40, mobile ? 11 : 13, "center", 850, NAVY);
      r.text("máx", pMax[0], pMax[1] + 40, mobile ? 11 : 13, "center", 850, NAVY);
    }

    // Conta do passo atual e, no fim, o resumo das três medidas.
    const freq = modes.length ? frequencyOf(values, modes[0]) : 1;
    const modaTxt = modes.length === 0
      ? "sem moda: nenhum valor se repete"
      : modes.length === 1
        ? `moda = ${modes[0]} · aparece ${freq} vezes`
        : `modas = ${joinList(modes)} · ${freq} vezes cada`;
    let eq = null;
    if (progress > 0.15 && progress <= 0.3) eq = sorted.join(" ≤ ");
    else if (progress > 0.32 && progress <= 0.54)
      eq = `mediana = (${sorted[2]} + ${sorted[3]}) ÷ 2 = ${num(median)}`;
    else if (progress > 0.56 && progress <= 0.76) eq = modaTxt;
    else if (progress > 0.78 && progress <= 0.88)
      eq = `amplitude = ${max} − ${min} = ${amplitude}`;
    if (eq) {
      const size = mobile
        ? (eq.length > 30 ? 13.5 : eq.length > 22 ? 15 : 17)
        : (eq.length > 30 ? 21 : eq.length > 22 ? 24 : 27);
      r.text(eq, r.width / 2, r.height - 34, size, "center", 900);
    }
    if (progress > 0.88) {
      const modaResumo = modes.length === 0
        ? "sem moda"
        : modes.length === 1 ? `moda ${modes[0]}` : `modas ${joinList(modes)}`;
      const resumo = `mediana ${num(median)} · ${modaResumo} · amplitude ${amplitude}`;
      const size = mobile ? (resumo.length > 34 ? 13 : 14.5) : (resumo.length > 34 ? 21 : 24);
      r.text(resumo, r.width / 2, r.height - 34, size, "center", 900);
    }
  },
};
