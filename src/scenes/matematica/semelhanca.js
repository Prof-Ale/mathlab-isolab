// Cena de Matemática — Semelhança de triângulos.
// Contrato: mathlab.iso/1. Dois triângulos retângulos lado a lado no
// tabuleiro: o maior é ampliação do menor pela razão k. Lados e
// perímetro multiplicam por k; a área, por k².
//
// A projeção isométrica é afim: preserva razões entre segmentos
// paralelos e a semelhança entre as duas figuras (o ângulo reto
// aparece deformado, mas deformado igualmente nos dois triângulos).
// Por isso os triângulos podem deitar no plano do tabuleiro sem
// mentir sobre a proporção — lados correspondentes têm a mesma cor.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/**
 * Triângulo retângulo de base e altura, ampliado pela razão k.
 * Lados e perímetro escalam com k; a área escala com k².
 */
export function computeSimilarity(base, height, k) {
  const hyp = Math.hypot(base, height);
  const perimeter = base + height + hyp;
  const area = (base * height) / 2;
  return {
    hyp,
    perimeter,
    scaledBase: base * k,
    scaledHeight: height * k,
    scaledHyp: hyp * k,
    scaledPerimeter: perimeter * k,
    area,
    scaledArea: area * k * k,
  };
}

const NAVY = "#0a2342";
const TEAL = "#159a8c"; // base (e sua correspondente)
const BLUE = "#2f7fc4"; // altura
const GOLD = "#e9a90c"; // hipotenusa
const CORAL = "#ef6f5c"; // ângulo reto

/** pt-BR enxuto: inteiro sem casas, senão 1 ou 2 casas conforme o valor. */
function f(n) {
  if (Number.isInteger(n)) return fmt(n, 0);
  return fmt(n, Math.abs(n * 10 - Math.round(n * 10)) < 1e-9 ? 1 : 2);
}

export const similarityScene = {
  contract: "mathlab.iso/1",
  id: "matematica-semelhanca",
  area: "Matemática",
  group: "Geometria",
  subject: "Geometria plana",
  title: "Semelhança",
  subtitle: "ampliar por k: lados e perímetro ×k, área ×k²",
  parameters: [
    { id: "base", label: "Base", min: 3, max: 6, step: 1, default: 4, unit: "u" },
    { id: "altura", label: "Altura", min: 2, max: 5, step: 1, default: 3, unit: "u" },
    { id: "k", label: "Razão k", min: 1, max: 2.5, step: 0.5, default: 2, unit: "×" },
  ],
  note: "k é a razão de semelhança: cada lado do triângulo maior é k vezes o lado correspondente do menor. Os ângulos não mudam.",
  steps: [
    { id: "original", title: "O triângulo original" },
    { id: "ampliar", title: "Ampliar pela razão k" },
    { id: "perimetro", title: "Perímetro multiplica por k" },
    { id: "area", title: "Área multiplica por k²" },
  ],
  legend: [
    { color: "#159a8c", label: "bases correspondentes" },
    { color: "#2f7fc4", label: "alturas correspondentes" },
    { color: "#e9a90c", label: "hipotenusas correspondentes" },
  ],
  stepContent(params, i) {
    const base = Math.round(params.base);
    const height = Math.round(params.altura);
    const k = params.k;
    const s = computeSimilarity(base, height, k);
    const kTxt = f(k);
    return [
      {
        title: "O triângulo original",
        text: `Um triângulo retângulo de base ${base} u e altura ${height} u. Por Pitágoras, a hipotenusa mede √(${base}² + ${height}²) = ${f(s.hyp)} u. O perímetro é ${base} + ${height} + ${f(s.hyp)} = ${f(s.perimeter)} u e a área, ${base} × ${height} ÷ 2 = ${f(s.area)} u².`,
        formula: `lados <strong>${base} · ${height} · ${f(s.hyp)} u</strong> · P = ${f(s.perimeter)} u · A = ${f(s.area)} u²`,
      },
      {
        title: "Ampliar pela razão k",
        text: `Ampliamos o triângulo pela razão k = ${kTxt}: cada lado multiplica por ${kTxt}, sem mudar os ângulos — os triângulos são semelhantes. A base vira ${base} × ${kTxt} = ${f(s.scaledBase)} u, a altura ${height} × ${kTxt} = ${f(s.scaledHeight)} u e a hipotenusa ${f(s.hyp)} × ${kTxt} = ${f(s.scaledHyp)} u. Lados correspondentes têm a mesma cor.`,
        formula: `lados ×${kTxt}: <strong>${f(s.scaledBase)} · ${f(s.scaledHeight)} · ${f(s.scaledHyp)} u</strong>`,
      },
      {
        title: "Perímetro multiplica por k",
        text: `O perímetro é soma de lados, e cada lado multiplicou por k = ${kTxt} — então o perímetro também multiplica por ${kTxt}: de ${f(s.perimeter)} u para ${f(s.perimeter)} × ${kTxt} = ${f(s.scaledPerimeter)} u. Medidas de comprimento (1 dimensão) escalam com k.`,
        formula: `P' = k × P = ${kTxt} × ${f(s.perimeter)} = <strong>${f(s.scaledPerimeter)} u</strong>`,
      },
      {
        title: "Área multiplica por k²",
        text: `A área é base × altura ÷ 2 — e as duas multiplicaram por k = ${kTxt}. Por isso a área multiplica por k² = ${f(k * k)}: de ${f(s.area)} u² para ${f(s.area)} × ${f(k * k)} = ${f(s.scaledArea)} u². Este é o ponto que mais cai em prova: comprimento ×k, área ×k².`,
        formula: `A' = k² × A = ${f(k * k)} × ${f(s.area)} = <strong>${f(s.scaledArea)} u²</strong>`,
      },
    ][i];
  },
  describe(params) {
    const base = Math.round(params.base);
    const height = Math.round(params.altura);
    const k = params.k;
    const s = computeSimilarity(base, height, k);
    return `Dois triângulos retângulos semelhantes sobre o tabuleiro isométrico, com lados correspondentes da mesma cor. O menor tem base ${base}, altura ${height} e hipotenusa ${f(s.hyp)} unidades, perímetro ${f(s.perimeter)} e área ${f(s.area)}. Ampliado pela razão ${f(k)}, o maior tem lados ${f(s.scaledBase)}, ${f(s.scaledHeight)} e ${f(s.scaledHyp)}, perímetro ${f(s.scaledPerimeter)} — multiplicado pela razão — e área ${f(s.scaledArea)}, multiplicada pelo quadrado da razão.`;
  },
  draw(r, params, progress) {
    const base = Math.round(params.base);
    const height = Math.round(params.altura);
    const k = params.k;
    const s = computeSimilarity(base, height, k);
    r.title("SEMELHANÇA", `razão k = ${f(k)} · área ×k² = ×${f(k * k)}`);

    // Layout em unidades do problema: original à esquerda, ampliado
    // à direita, separados por um vão. Base ao longo de x, altura ao
    // longo de y, ângulo reto no vértice inicial de cada um.
    const gap = 1.4;
    const totalW = base + gap + base * k;
    const depth = height * k;
    // s = unidades do mundo por unidade do problema (cabe em qualquer
    // combinação dos sliders; a razão visual entre os dois é exata).
    const sc = 10 / (totalW + depth + 2);
    const ox = (-totalW / 2) * sc;
    const oy = (-depth / 2) * sc;
    const pt = (x, y, z = 0.05) => r.P(ox + x * sc, oy + y * sc, z);
    const x2 = base + gap; // origem (ângulo reto) do triângulo maior

    const bw = totalW * sc + 1.7;
    const bd = depth * sc + 1.7;
    const verts = [
      [0, 0], [base, 0], [0, height],
      [x2, 0], [x2 + base * k, 0], [x2, height * k],
    ].map(([x, y]) => [ox + x * sc, oy + y * sc, 0.05]);
    verts.push(
      [-bw / 2, -bd / 2, 0], [bw / 2, bd / 2, -0.58],
      [bw / 2, -bd / 2, 0], [-bw / 2, bd / 2, 0],
    );
    let top = Infinity, bottom = -Infinity, half = 0;
    for (const [x, y, z] of verts) {
      top = Math.min(top, (x + y) / 2 - z);
      bottom = Math.max(bottom, (x + y) / 2 - z);
      half = Math.max(half, Math.abs((x - y) * 0.866));
    }
    r.fit(top - 0.35, bottom + 0.35, half + 0.35);
    r.board(bw, bd);

    const mobile = r.width < 560;
    const sideW = mobile ? 4 : 5.5;
    const cotaSize = mobile ? 12.5 : 16;
    const grow = easeOutCubic(clamp((progress - 0.24) / 0.3, 0, 1));
    const kEff = 1 + (k - 1) * grow; // ampliação animada no passo 2
    const areaIn = easeOutCubic(clamp((progress - 0.88) / 0.1, 0, 1));
    const perIn = easeOutCubic(clamp((progress - 0.56) / 0.12, 0, 1));

    // Desenha um triângulo (origem no ângulo reto) com lados coloridos.
    function triangle(x0, b, h, fill) {
      const O = pt(x0, 0, 0.08);
      const B = pt(x0 + b, 0, 0.08);
      const H = pt(x0, h, 0.08);
      r.poly([O, B, H], fill, "rgba(10,35,66,.25)", 1.5);
      r.line(O, B, TEAL, sideW); // base
      r.line(O, H, BLUE, sideW); // altura
      r.line(B, H, GOLD, sideW); // hipotenusa
      // Marca do ângulo reto.
      const m = Math.min(0.5, b * 0.22, h * 0.22);
      r.line(pt(x0 + m, 0, 0.1), pt(x0 + m, m, 0.1), CORAL, 2.6);
      r.line(pt(x0 + m, m, 0.1), pt(x0, m, 0.1), CORAL, 2.6);
      return { O, B, H };
    }

    // Fantasma tracejado do tamanho final, enquanto ainda não ampliou.
    if (kEff < k - 0.01) {
      const O = pt(x2, 0, 0.06);
      const B = pt(x2 + base * k, 0, 0.06);
      const H = pt(x2, height * k, 0.06);
      r.line(O, B, "rgba(10,35,66,.45)", 2, [6, 5]);
      r.line(O, H, "rgba(10,35,66,.45)", 2, [6, 5]);
      r.line(B, H, "rgba(10,35,66,.45)", 2, [6, 5]);
    }

    const big = triangle(x2, base * kEff, height * kEff,
      `rgba(233,169,12,${0.16 + 0.34 * areaIn})`);
    const small = triangle(0, base, height,
      `rgba(21,154,140,${0.14 + 0.34 * areaIn})`);

    // Cotas dos lados, deslocadas para fora de cada lado (em pixels).
    function cotas(x0, b, h, labels, alpha) {
      if (alpha <= 0) return;
      const midBase = pt(x0 + b / 2, 0, 0.12);
      const midAlt = pt(x0, h / 2, 0.12);
      const midHyp = pt(x0 + b / 2, h / 2, 0.12);
      const a = clamp(alpha, 0, 1);
      r.text(labels[0], midBase[0] + 8, midBase[1] - 17, cotaSize, "center", 900,
        `rgba(15,122,110,${a})`);
      r.text(labels[1], midAlt[0] - 16, midAlt[1] - 12, cotaSize, "center", 900,
        `rgba(37,104,159,${a})`);
      r.text(labels[2], midHyp[0] + 14, midHyp[1] + 16, cotaSize, "center", 900,
        `rgba(168,116,8,${a})`);
    }
    cotas(0, base, height, [`${base} u`, `${height} u`, `${f(s.hyp)} u`], 1);
    cotas(x2, base * kEff, height * kEff,
      [`${f(s.scaledBase)} u`, `${f(s.scaledHeight)} u`, `${f(s.scaledHyp)} u`],
      easeOutCubic(clamp((progress - 0.34) / 0.16, 0, 1)));

    // Seta da ampliação entre os triângulos.
    if (progress > 0.2) {
      const a = pt(base + gap * 0.15, height * 0.35, 0.12);
      const b = pt(x2 - gap * 0.15, height * 0.35, 0.12);
      r.line(a, b, TEAL, 3);
      r.line(b, [b[0] - 9, b[1] - 5], TEAL, 3);
      r.line(b, [b[0] - 9, b[1] + 5], TEAL, 3);
      r.text(`×${f(k)}`, (a[0] + b[0]) / 2, a[1] - 18, mobile ? 15 : 19, "center", 900, TEAL);
    }

    // Perímetro no passo 3, área no passo 4 — no centro de cada um.
    const centroid = (t) => [
      (t.O[0] + t.B[0] + t.H[0]) / 3,
      (t.O[1] + t.B[1] + t.H[1]) / 3,
    ];
    const cSmall = centroid(small);
    const cBig = centroid(big);
    const chipSize = mobile ? 13 : 17;
    if (perIn > 0 && areaIn < 0.5) {
      r.text(`P = ${f(s.perimeter)} u`, cSmall[0], cSmall[1], chipSize, "center", 900, NAVY);
      r.text(`P' = ${f(s.scaledPerimeter)} u`, cBig[0], cBig[1], chipSize, "center", 900, NAVY);
    }
    if (areaIn > 0) {
      r.text(`A = ${f(s.area)} u²`, cSmall[0], cSmall[1], chipSize, "center", 900, NAVY);
      r.text(`A' = ${f(s.scaledArea)} u²`, cBig[0], cBig[1], chipSize, "center", 900, NAVY);
    }

    if (progress > 0.88) {
      r.text(`×${f(k)}: P ${f(s.perimeter)}→${f(s.scaledPerimeter)} · A ${f(s.area)}→${f(s.scaledArea)}`,
        r.width / 2, r.height - 34, mobile ? 19 : 29, "center", 900);
    }
  },
};
