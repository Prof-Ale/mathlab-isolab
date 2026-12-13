// Cena de Matemática — Potenciação com cubinhos isométricos.
// Contrato: mathlab.iso/1. Expoente 2 forma um quadrado (base×base),
// expoente 3 um cubo (base×base×base). Expoente 4 não é desenhado
// cubinho a cubinho: mostramos o cubo da base³ multiplicado pela base.
import { clamp, easeOutCubic } from "../../iso-engine.js";

/**
 * Potência como multiplicação repetida.
 * factors traz o expoente em cópias da base (expoente 0 → lista vazia
 * e valor 1; expoente 1 → só a própria base).
 */
export function computePower(base, exp) {
  const e = Math.max(0, Math.round(exp));
  return {
    value: base ** e,
    factors: Array.from({ length: e }, () => base),
  };
}

/** Garante base inteira 2–5 e expoente inteiro 0–4. */
export function normalizePowerParams(params) {
  return {
    base: clamp(Math.round(params.base), 2, 5),
    expoente: clamp(Math.round(params.expoente), 0, 4),
  };
}

const SUP = ["⁰", "¹", "²", "³", "⁴"];
const TEAL = "#159a8c";
const GOLD = "#e9a90c";
const NAVY = "#0a2342";
// Tons de azul por camada (de baixo para cima); o topo vai de dourado.
const LAYER_COLORS = ["#2f7fc4", "#3a8acb", "#478fd2", "#559ad9", "#63a5e0"];
const COS30 = Math.cos(Math.PI / 6);

export const powerScene = {
  contract: "mathlab.iso/1",
  id: "matematica-potenciacao",
  area: "Matemática",
  group: "Números",
  subject: "Números e operações",
  title: "Potenciação",
  subtitle: "a base se repete na multiplicação",
  parameters: [
    { id: "base", label: "Base", min: 2, max: 5, step: 1, default: 2, unit: "por lado" },
    { id: "expoente", label: "Expoente", min: 0, max: 4, step: 1, default: 3, unit: "vezes" },
  ],
  normalizeParams: normalizePowerParams,
  note: "O expoente conta quantas vezes a base entra na multiplicação — não é uma multiplicação da base pelo expoente.",
  steps: [
    { id: "base", title: "A base se repete" },
    { id: "quadrado", title: "Expoente 2: o quadrado" },
    { id: "cubo", title: "Expoente 3: o cubo" },
    { id: "leitura", title: "Leitura completa" },
  ],
  legend: [
    { color: TEAL, label: "primeira fileira (a base)" },
    { color: LAYER_COLORS[0], label: "cubinhos e camadas" },
    { color: GOLD, label: "topo ou fator × base" },
  ],
  stepContent(params, i) {
    const { base, expoente } = normalizePowerParams(params);
    const { value, factors } = computePower(base, expoente);
    const square = base * base;
    const cube = square * base;
    return [
      {
        title: "A base se repete",
        text: expoente === 0
          ? `Na potência ${base}⁰ a base é ${base}, mas o expoente 0 diz que ela não entra nenhuma vez na multiplicação.`
          : `Na potência ${base}${SUP[expoente]} a base é ${base} e o expoente ${expoente} diz quantas vezes ela se repete multiplicando.`,
        formula: `base = <strong>${base}</strong> · expoente = ${expoente}`,
      },
      {
        title: "Expoente 2: o quadrado",
        text: expoente >= 2
          ? `Duas repetições formam um quadrado de ${base} por ${base} cubinhos: ${base} × ${base} = ${square}. É por isso que ${base}² se lê "${base} ao quadrado".`
          : expoente === 1
            ? `Com expoente 1 não chegamos ao quadrado: fica só a fileira da base, valendo ${base}.`
            : `Com expoente 0 não há fileira nem quadrado: o valor é 1.`,
        formula: expoente >= 2
          ? `${base}² = ${base} × ${base} = <strong>${square}</strong>`
          : expoente === 1
            ? `${base}¹ = <strong>${base}</strong>`
            : `${base}⁰ = <strong>1</strong>`,
      },
      {
        title: "Expoente 3: o cubo",
        text: expoente >= 3
          ? `Empilhando ${base} camadas do quadrado formamos um cubo: ${base} × ${base} × ${base} = ${cube}. É por isso que ${base}³ se lê "${base} ao cubo".${expoente === 4 ? ` Ainda falta multiplicar pela base mais uma vez.` : ""}`
          : expoente === 2
            ? `Paramos no quadrado. Com expoente 3, empilharíamos ${base} camadas dele e formaríamos um cubo de ${cube} cubinhos.`
            : `O cubo só aparece no expoente 3, empilhando camadas do quadrado. Aqui o expoente é ${expoente}, então o valor continua ${value}.`,
        formula: expoente >= 3
          ? `${base}³ = ${base} × ${base} × ${base} = <strong>${cube}</strong>`
          : `${base}${SUP[expoente]} = <strong>${value}</strong>`,
      },
      {
        title: "Leitura completa",
        text: expoente === 0
          ? `Qualquer base diferente de zero elevada a 0 vale 1: é o valor que mantém o padrão de dividir pela base a cada expoente que diminui.`
          : expoente === 1
            ? `Expoente 1 significa a base uma única vez, sem multiplicar: ${base}¹ = ${base}.`
            : expoente === 4
              ? `Não desenhamos os ${value} cubinhos de ${base}⁴: mostramos o cubo de ${base}³ ao lado do fator × ${base}. O crescimento é muito rápido — cada expoente a mais multiplica o total pela base.`
              : `Juntando tudo: a base ${base} repetida ${expoente} vezes na multiplicação dá ${value} cubinhos.`,
        formula: expoente === 0
          ? `${base}⁰ = <strong>1</strong>`
          : expoente === 1
            ? `${base}¹ = <strong>${base}</strong>`
            : `${base}${SUP[expoente]} = ${factors.join(" × ")} = <strong>${value}</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { base, expoente } = normalizePowerParams(params);
    const { value, factors } = computePower(base, expoente);
    const structure = expoente === 0
      ? "um único cubo dourado, representando o valor 1"
      : expoente === 1
        ? `uma fileira de ${base} cubinhos, representando a própria base`
        : expoente === 2
          ? `um quadrado de ${base} por ${base} cubinhos`
          : expoente === 3
            ? `um cubo de ${base} por ${base} por ${base} cubinhos, montado camada por camada`
            : `o cubo de ${base} por ${base} por ${base} cubinhos ao lado de uma pilha dourada com o fator vezes ${base}, sem desenhar todos os ${value} cubinhos`;
    return `Cena isométrica de potenciação com ${structure}. A potência ${base} elevado a ${expoente} é a multiplicação repetida ${expoente === 0 ? "sem nenhum fator" : factors.join(" vezes ")}, resultando em ${value}.`;
  },
  draw(r, params, progress) {
    const { base, expoente } = normalizePowerParams(params);
    const { value, factors } = computePower(base, expoente);
    r.title("POTENCIAÇÃO", "a base se repete na multiplicação");

    // Geometria por expoente. s = lado do cubinho, e = lado da estrutura.
    let s, e, boardW, boardD, cx = 0, cy = 0;
    const colS = 0.68, colCx = 2.3, colCy = -2.3;
    if (expoente === 0) { s = 1.25; e = s; boardW = boardD = 6.6; }
    else if (expoente === 1) { s = 0.95; e = base * s; boardW = e + 2.6; boardD = 5.0; }
    else if (expoente === 2) { s = clamp(4.8 / base, 0.9, 1.2); e = base * s; boardW = boardD = e + 2.6; }
    else if (expoente === 3) { s = clamp(4.6 / base, 0.85, 1.15); e = base * s; boardW = boardD = e + 2.6; }
    else { s = clamp(3.9 / base, 0.72, 1.0); e = base * s; boardW = boardD = 9.4; cx = -1.15; cy = 1.15; }

    // Enquadramento a partir dos extremos projetados reais (tabuleiro +
    // estrutura final), para nada entrar na faixa do título em nenhum
    // tamanho — inclusive base 5, expoente 3 (cubo 5×5×5).
    const boardTop = -(boardW + boardD) / 4;
    const boardBottom = (boardW + boardD) / 4 + 0.58;
    const boardHalfW = (boardW / 2 + boardD / 2) * COS30;
    let structTop, structHalfW;
    if (expoente === 0) { structTop = -1.5 * s; structHalfW = e * COS30; }
    else if (expoente === 1) { structTop = -(e + s) / 4 - s; structHalfW = (e / 2 + s / 2) * COS30; }
    else if (expoente === 2) { structTop = -e / 2 - s; structHalfW = e * COS30; }
    else if (expoente === 3) { structTop = -1.5 * e; structHalfW = e * COS30; }
    else {
      structTop = Math.min(-1.5 * e, -colS / 2 - base * colS);
      structHalfW = Math.max(
        Math.abs((cx - cy) * COS30) + e * COS30,
        Math.abs((colCx - colCy) * COS30) + colS * COS30);
    }
    r.fit(Math.min(boardTop, structTop) - 0.28, boardBottom + 0.28,
      Math.max(boardHalfW, structHalfW) + 0.3);
    r.board(boardW, boardD);

    const r1 = easeOutCubic(clamp(progress / 0.14, 0, 1));
    const r2 = easeOutCubic(clamp((progress - 0.14) / 0.24, 0, 1));
    const r3 = easeOutCubic(clamp((progress - 0.38) / 0.34, 0, 1));
    const r4 = easeOutCubic(clamp((progress - 0.72) / 0.28, 0, 1));
    const gap = s * 0.06;

    if (expoente === 0) {
      if (r1 > 0) r.box(-s / 2, -s / 2, 0, s, s, s * r1, GOLD);
      if (progress > 0.2) r.pin(0, 0, s, "vale 1", 62, -36);
    } else if (expoente === 1) {
      for (let i = 0; i < base; i++) {
        const local = clamp(progress / 0.08 * 1.2 - i * 0.12, 0, 1);
        if (local <= 0) continue;
        r.box(-e / 2 + i * s + gap / 2, -s / 2 + gap / 2, 0,
          s - gap, s - gap, (s - gap) * easeOutCubic(local), TEAL);
      }
      if (progress > 0.2) r.pin(0, 0, s, `${base}¹ = ${base}`, 0, -52, "right");
    } else {
      // Quadrado (expoente 2) ou cubo (3 e 4): primeira fileira no passo 1,
      // resto da camada de baixo no passo 2, camadas de cima no passo 3.
      const layers = expoente === 2 ? 1 : base;
      const cubes = [];
      for (let layer = 0; layer < layers; layer++)
        for (let j = 0; j < base; j++)
          for (let i = 0; i < base; i++) cubes.push([i, j, layer]);
      cubes.sort((a, b) => a[2] - b[2] || (a[0] + a[1]) - (b[0] + b[1]));
      for (const [i, j, layer] of cubes) {
        let local;
        if (layer === 0 && j === 0) local = clamp(r1 * base - i, 0, 1);
        else if (layer === 0) local = clamp(r2 * 1.5 - (j / base) * 0.45 - i * 0.02, 0, 1);
        else local = clamp(r3 * 1.6 - (layer / base) * 0.5 - (i + j) * 0.02, 0, 1);
        if (local <= 0) continue;
        const color = layer === 0 && j === 0 ? TEAL
          : expoente >= 3 && layer === base - 1 ? GOLD
          : LAYER_COLORS[layer];
        r.box(cx - e / 2 + i * s + gap / 2, cy - e / 2 + j * s + gap / 2, layer * s,
          s - gap, s - gap, (s - gap) * easeOutCubic(local), color);
      }

      if (progress < 0.5)
        r.pin(cx, cy - e / 2 + s / 2, s, `base = ${base}`, -70, -40, "right");
      if (expoente === 2 && progress >= 0.5)
        r.pin(cx + e / 2, cy + e / 2, s, `${base} × ${base}`, 64, 36);
      if (expoente === 3 && progress >= 0.62)
        r.pin(cx, cy, e, `${base} camadas`, 72, 34);
      if (expoente === 4 && progress >= 0.62 && r4 <= 0.6)
        r.pin(cx, cy, e, `${base}³`, -66, 36, "right");

      // Expoente 4: pilha dourada do fator ×base ao lado do cubo.
      if (expoente === 4 && r4 > 0) {
        const cg = colS * 0.08;
        for (let t = 0; t < base; t++) {
          const local = clamp(r4 * 1.5 - t * 0.18, 0, 1);
          if (local <= 0) continue;
          r.box(colCx - colS / 2 + cg / 2, colCy - colS / 2 + cg / 2, t * colS,
            colS - cg, colS - cg, (colS - cg) * easeOutCubic(local), GOLD);
        }
        if (r4 > 0.25) {
          const [mx, my] = r.P(0.55, -0.55, e * 0.42);
          r.text("×", mx, my, r.width < 560 ? 26 : 38, "center", 900, NAVY);
        }
        if (r4 > 0.6) r.pin(colCx, colCy, base * colS, `× ${base}`, 56, -34);
      }
    }

    if (progress > 0.88) {
      const equation = expoente === 0 ? `${base}⁰ = 1`
        : expoente === 1 ? `${base}¹ = ${base}`
        : `${base}${SUP[expoente]} = ${factors.join(" × ")} = ${value}`;
      r.text(equation, r.width / 2, r.height - 34,
        r.width < 560 ? 19 : 29, "center", 900);
    }
  },
};
