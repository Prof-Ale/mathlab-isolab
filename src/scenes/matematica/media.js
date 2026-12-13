// Cena de Matemática — Média aritmética como nivelamento de torres.
// Contrato: mathlab.iso/1. A média de n valores é a soma dividida por n:
// é o valor que cada um teria se o total fosse repartido igualmente.
// Por isso as torres podem ser niveladas na altura da média sem que o
// total mude: n × média = soma.
import { clamp, easeOutCubic, fmt, lerp } from "../../iso-engine.js";

/**
 * Soma, quantidade e média aritmética de uma lista de valores.
 * Lista vazia devolve média 0 apenas como proteção: na cena há sempre
 * 4 valores, então a divisão é sempre por n = 4.
 */
export function computeMean(values) {
  const sum = values.reduce((acc, v) => acc + v, 0);
  const n = values.length;
  return { sum, n, mean: n > 0 ? sum / n : 0 };
}

/** Garante os quatro valores inteiros na faixa dos sliders (0–12). */
export function normalizeMeanParams(params) {
  return {
    v1: clamp(Math.round(params.v1), 0, 12),
    v2: clamp(Math.round(params.v2), 0, 12),
    v3: clamp(Math.round(params.v3), 0, 12),
    v4: clamp(Math.round(params.v4), 0, 12),
  };
}

/** Número em pt-BR sem casas desnecessárias: 7 → "7", 7,25 → "7,25". */
function num(n) {
  if (Number.isInteger(n)) return fmt(n, 0);
  const rounded = Math.round(n * 100) / 100;
  return fmt(rounded, Number.isInteger(rounded * 10) ? 1 : 2);
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const CORAL = "#ef6f5c";
const PLATE = "#10315c";
const SLOT = "#f3e2ba";

// Geometria das torres: cada bloco empilhado vale 1 unidade de valor.
// A altura desenhada de cada unidade é comprimida (0,3 no mundo) para
// torres de até 12 caberem no palco; os valores escritos são exatos.
const UNIT_H = 0.3;
const TOWER_W = 1.05;
const BASE_Z = 0.08; // topo da plaquinha onde cada torre se apoia
const CENTERS = [-3.3, -1.1, 1.1, 3.3];
const COLORS = [TEAL, CORAL, PLATE, GOLD];

/**
 * Desenha uma torre de blocos unitários com altura `height` (em unidades
 * de valor). A parte fracionária vira um bloco parcial no topo — é o que
 * permite nivelar na média mesmo quando ela não é inteira (ex.: 7,25).
 */
function drawTower(r, cx, height, color) {
  if (height <= 0.01) return;
  const full = Math.floor(height + 1e-9);
  const rest = height - full;
  for (let i = 0; i < full; i++)
    r.box(cx - TOWER_W / 2, -TOWER_W / 2, BASE_Z + i * UNIT_H,
      TOWER_W, TOWER_W, UNIT_H - 0.035, color);
  if (rest > 0.01)
    r.box(cx - TOWER_W / 2, -TOWER_W / 2, BASE_Z + full * UNIT_H,
      TOWER_W, TOWER_W, Math.max(rest * UNIT_H - 0.02, 0.03), color);
}

export const meanScene = {
  contract: "mathlab.iso/1",
  id: "matematica-media",
  area: "Matemática",
  group: "Estatística e probabilidade",
  subject: "Estatística",
  title: "Média aritmética",
  subtitle: "somar e repartir igualmente",
  parameters: [
    { id: "v1", label: "Valor v1", min: 0, max: 12, step: 1, default: 4, unit: "unidades" },
    { id: "v2", label: "Valor v2", min: 0, max: 12, step: 1, default: 6, unit: "unidades" },
    { id: "v3", label: "Valor v3", min: 0, max: 12, step: 1, default: 8, unit: "unidades" },
    { id: "v4", label: "Valor v4", min: 0, max: 12, step: 1, default: 10, unit: "unidades" },
  ],
  normalizeParams: normalizeMeanParams,
  note: "Desenho esquemático: cada bloco empilhado representa 1 unidade, com a escala vertical comprimida para as torres caberem no palco. A média pode não ser um número inteiro nem coincidir com algum dos valores; nesse caso o topo da torre nivelada é um bloco parcial. Os valores escritos são sempre exatos.",
  steps: [
    { id: "valores", title: "Os valores" },
    { id: "somar", title: "Somar tudo" },
    { id: "dividir", title: "Dividir pela quantidade" },
    { id: "nivelar", title: "Nivelar as torres na média" },
  ],
  legend: [
    { color: TEAL, label: "valor v1" },
    { color: CORAL, label: "valor v2" },
    { color: PLATE, label: "valor v3" },
    { color: GOLD, label: "valor v4" },
    { color: NAVY, label: "plano da média" },
  ],
  stepContent(params, i) {
    const { v1, v2, v3, v4 } = normalizeMeanParams(params);
    const values = [v1, v2, v3, v4];
    const { sum, n, mean } = computeMean(values);
    const list = values.join(", ");
    const expr = values.join(" + ");
    return [
      {
        title: "Os valores",
        text: `Temos ${n} valores: ${list}. Cada torre tem tantos blocos quanto o seu valor, então a altura mostra o tamanho de cada um.`,
        formula: `valores: ${list} · n = <strong>${n}</strong>`,
      },
      {
        title: "Somar tudo",
        text: "O primeiro passo da média é juntar tudo: somamos os quatro valores para saber quanto há no total.",
        formula: `${expr} = <strong>${sum}</strong>`,
      },
      {
        title: "Dividir pela quantidade",
        text: `Agora repartimos o total igualmente entre os ${n} valores: dividimos a soma pela quantidade. O resultado é a média, marcada pelo plano que corta as torres.`,
        formula: `média = ${sum} ÷ ${n} = <strong>${num(mean)}</strong>`,
      },
      {
        title: "Nivelar as torres na média",
        text: `Quem está acima da média cede blocos e quem está abaixo recebe, até todas as torres ficarem na altura ${num(mean)}. Nada se perde: ${n} torres de ${num(mean)} somam o mesmo total de antes.`,
        formula: `${n} × ${num(mean)} = <strong>${sum}</strong> · média = <strong>${num(mean)}</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { v1, v2, v3, v4 } = normalizeMeanParams(params);
    const values = [v1, v2, v3, v4];
    const { sum, n, mean } = computeMean(values);
    return `Quatro torres isométricas de blocos unitários com alturas ${values.join(", ")} unidades, uma para cada valor. Somando os ${n} valores, ${values.join(" mais ")}, o total é ${sum}. Dividindo ${sum} por ${n}, a média aritmética é ${num(mean)}, marcada por um plano horizontal que corta as torres nessa altura. Ao nivelar, as torres acima da média cedem blocos e as abaixo recebem, até todas ficarem com altura ${num(mean)}, sem mudar o total.`;
  },
  draw(r, params, progress) {
    const { v1, v2, v3, v4 } = normalizeMeanParams(params);
    const values = [v1, v2, v3, v4];
    const { sum, n, mean } = computeMean(values);
    const mobile = r.width < 560;
    r.title("MÉDIA ARITMÉTICA", "somar e repartir igualmente");

    // Enquadramento: topo é o canto mais alto da torre da esquerda
    // (menor x+y projetado), base é o canto frontal do tabuleiro.
    const maxVal = Math.max(...values, mean, 2);
    const top = -2.18 - (BASE_Z + maxVal * UNIT_H) - 0.28;
    r.fit(top, 4.05, 5.95);
    r.board(9.6, 3.9);

    // Fases alinhadas aos 4 passos (quartos do progresso).
    const sumLocal = clamp((progress - 0.25) / 0.25, 0, 1);
    const planeIn = easeOutCubic(clamp((progress - 0.52) / 0.18, 0, 1));
    const levelT = easeOutCubic(clamp((progress - 0.75) / 0.22, 0, 1));

    // Plaquinhas de apoio: marcam a posição de cada torre mesmo se o
    // valor for 0 e a torre não tiver bloco nenhum.
    for (const cx of CENTERS)
      r.box(cx - 0.68, -0.68, 0, 1.36, 1.36, BASE_Z, SLOT);

    // Torres de trás para a frente (x crescente). No passo 4 a altura
    // de cada uma desliza do seu valor até a média: nivelamento.
    values.forEach((v, i) => {
      const appear = easeOutCubic(clamp((progress - i * 0.03) / 0.16, 0, 1));
      const height = lerp(v, mean, levelT) * appear;
      drawTower(r, CENTERS[i], height, COLORS[i]);
    });

    // Passo 2: uma tampinha navy marca a torre que está sendo somada.
    if (progress > 0.27 && progress < 0.5) {
      const idx = Math.min(n - 1, Math.floor(sumLocal * n));
      const cx = CENTERS[idx];
      r.box(cx - 0.6, -0.6, BASE_Z + values[idx] * UNIT_H, 1.2, 1.2, 0.09, NAVY);
    }

    // Plano da média (passos 3 e 4): translúcido sobre as torres, com a
    // borda frontal tracejada, para ver onde cada torre fica em relação
    // à média antes e depois do nivelamento.
    if (planeIn > 0.02) {
      const z = BASE_Z + mean * UNIT_H;
      r.poly([r.P(-4.25, -0.95, z), r.P(4.25, -0.95, z),
              r.P(4.25, 0.95, z), r.P(-4.25, 0.95, z)],
        `rgba(10,35,66,${0.16 * planeIn})`, `rgba(10,35,66,${0.55 * planeIn})`, 1.6);
      r.line(r.P(-4.25, 0.95, z), r.P(4.25, 0.95, z),
        `rgba(10,35,66,${0.9 * planeIn})`, 2.5, [7, 5]);
      if (planeIn > 0.6)
        r.pin(4.25, 0.95, z, `média = ${num(mean)}`, 46, -20);
    }

    // Etiquetas dos valores sob a frente de cada torre (curtas no mobile).
    values.forEach((v, i) => {
      const p = r.P(CENTERS[i], 0.82, 0);
      r.text(mobile ? `${v}` : `v${i + 1} = ${v}`, p[0], p[1] + 20,
        mobile ? 12.5 : 15, "center", 900);
    });

    // Contas do passo atual e, no fim, a equação-resumo.
    if (progress > 0.3 && progress <= 0.52) {
      const eq = `${values.join(" + ")} = ${sum}`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 17 : 26, "center", 900);
    } else if (progress > 0.52 && progress <= 0.88) {
      r.text(`${sum} ÷ ${n} = ${num(mean)}`, r.width / 2, r.height - 34,
        mobile ? 19 : 28, "center", 900);
    }
    if (progress > 0.88) {
      const eq = `média = (${values.join(" + ")}) ÷ ${n} = ${num(mean)}`;
      const size = mobile ? (eq.length > 34 ? 13.5 : 15) : (eq.length > 34 ? 22 : 26);
      r.text(eq, r.width / 2, r.height - 34, size, "center", 900);
    }
  },
};
