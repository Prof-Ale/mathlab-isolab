// Cena de Matemática — Análise combinatória: combinação × arranjo.
// Contrato: mathlab.iso/1. Escolher p de n elementos: se a ordem não
// importa é combinação C(n,p) = n!/(p!(n−p)!); se importa é arranjo
// A(n,p) = n!/(n−p)!. Cada grupo de p pode ser ordenado de p! jeitos,
// por isso A(n,p) = C(n,p) × p!.
import { clamp, easeOutCubic, fmt, lerp } from "../../iso-engine.js";

/** Fatorial exato para n pequeno (aqui n ≤ 8, 8! = 40320). */
function factorial(n) {
  let f = 1;
  for (let i = 2; i <= n; i++) f *= i;
  return f;
}

/**
 * Combinação e arranjo de p escolhidos entre n, e n! para a fórmula.
 * Ex.: (5, 2) → C = 10, A = 20, 5! = 120. Vale A = C × p!.
 */
export function computeCombinatorics(n, p) {
  const factorialN = factorial(n);
  return {
    combination: factorialN / (factorial(p) * factorial(n - p)),
    arrangement: factorialN / factorial(n - p),
    factorialN,
  };
}

/** Inteiros nas faixas dos sliders, com p nunca acima de n; tipo 0 ou 1. */
export function normalizeCombinatoricsParams(params) {
  const n = clamp(Math.round(params.n), 2, 8);
  return {
    n,
    p: clamp(Math.round(params.p), 1, n),
    tipo: clamp(Math.round(params.tipo), 0, 1),
  };
}

const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const CORAL = "#ef6f5c";
const PLATE = "#10315c";
const NAVY = "#0a2342";
const CREAM = "#fffaf0";
const LETTERS = "ABCDEFGH";

export const combinatoricsScene = {
  contract: "mathlab.iso/1",
  id: "matematica-combinatoria",
  area: "Matemática",
  group: "Estatística e probabilidade",
  subject: "Probabilidade e contagem",
  title: "Análise combinatória",
  subtitle: "combinação ou arranjo: a ordem importa?",
  parameters: [
    { id: "n", label: "Elementos disponíveis n", min: 2, max: 8, step: 1, default: 5, unit: "elementos" },
    { id: "p", label: "Escolhidos p", min: 1, max: 8, step: 1, default: 2, unit: "escolhidos" },
    { id: "tipo", label: "Tipo (0 = combinação, 1 = arranjo)", min: 0, max: 1, step: 1, default: 0, unit: "—" },
  ],
  normalizeParams: normalizeCombinatoricsParams,
  note: "O parâmetro tipo escolhe a contagem: 0 = combinação (a ordem não importa, ex.: formar uma comissão) e 1 = arranjo (a ordem importa, ex.: pódio ou senha). As pessoas são blocos esquemáticos identificados por letras.",
  steps: [
    { id: "escolher", title: "Escolher p de n" },
    { id: "ordem", title: "A ordem importa?" },
    { id: "formula", title: "A fórmula com fatoriais" },
    { id: "resultado", title: "Resultado e contraste" },
  ],
  legend: [
    { color: GOLD, label: "elementos escolhidos" },
    { color: TEAL, label: "elementos não escolhidos" },
    { color: CORAL, label: "vagas numeradas (arranjo)" },
    { color: PLATE, label: "vagas do grupo (combinação)" },
  ],
  stepContent(params, i) {
    const { n, p, tipo } = normalizeCombinatoricsParams(params);
    const c = computeCombinatorics(n, p);
    const isComb = tipo === 0;
    const result = isComb ? c.combination : c.arrangement;
    const formula = isComb
      ? `C(${n},${p}) = ${n}!/(${p}!·${n - p}!)`
      : `A(${n},${p}) = ${n}!/${n - p}!`;
    return [
      {
        title: "Escolher p de n",
        text: `Temos ${n} elementos (A, B, C…) e vamos escolher ${p} deles, sem repetir ninguém. De quantas maneiras dá para fazer essa escolha?`,
        formula: `escolher <strong>${p}</strong> de <strong>${n}</strong>`,
      },
      {
        title: "A ordem importa?",
        text: isComb
          ? `Na combinação, não: o grupo {A, B} é o mesmo que {B, A} — como numa comissão, só importa quem foi escolhido. As vagas formam um grupo sem ordem.`
          : `No arranjo, sim: A em 1º e B em 2º é diferente de B em 1º e A em 2º — como num pódio, cada vaga tem posição. As vagas são numeradas.`,
        formula: isComb
          ? `{A, B} = {B, A} → <strong>combinação</strong>`
          : `(A, B) ≠ (B, A) → <strong>arranjo</strong>`,
      },
      {
        title: "A fórmula com fatoriais",
        text: isComb
          ? `Contamos com fatoriais: C(n,p) = n!/(p!(n−p)!). O p! no denominador desfaz as ${fmt(factorial(p), 0)} ordens de cada grupo, que na combinação contam como uma só.`
          : `Contamos com fatoriais: A(n,p) = n!/(n−p)!. É o produto de p fatores decrescentes a partir de n: a 1ª vaga tem ${n} opções, a 2ª tem ${n - 1}, e assim por diante.`,
        formula: `${formula} = <strong>${fmt(result, 0)}</strong>`,
      },
      {
        title: "Resultado e contraste",
        text: p === 1
          ? `Escolhendo só 1 elemento, ordem não faz diferença: combinação e arranjo coincidem em ${fmt(c.combination, 0)}.`
          : `São ${fmt(result, 0)} maneiras. Repare no contraste: cada um dos ${fmt(c.combination, 0)} grupos pode ser ordenado de ${p}! = ${fmt(factorial(p), 0)} jeitos, por isso o arranjo é a combinação multiplicada por ${p}!.`,
        formula: isComb
          ? `C(${n},${p}) = <strong>${fmt(c.combination, 0)}</strong> · A(${n},${p}) = ${fmt(c.combination, 0)} × ${p}! = ${fmt(c.arrangement, 0)}`
          : `A(${n},${p}) = <strong>${fmt(c.arrangement, 0)}</strong> · C(${n},${p}) = ${fmt(c.arrangement, 0)}/${p}! = ${fmt(c.combination, 0)}`,
      },
    ][i];
  },
  describe(params) {
    const { n, p, tipo } = normalizeCombinatoricsParams(params);
    const c = computeCombinatorics(n, p);
    const isComb = tipo === 0;
    return `Fila isométrica com ${n} pessoas identificadas por letras, das quais ${p} douradas são escolhidas e descem para ${p} vagas à frente. ${isComb
      ? "É uma combinação: as vagas formam um grupo sem ordem, porque trocar os escolhidos de lugar não cria um grupo novo."
      : "É um arranjo: as vagas são numeradas, porque trocar os escolhidos de posição cria uma contagem nova."} ${isComb ? `C(${n},${p})` : `A(${n},${p})`} é igual a ${fmt(isComb ? c.combination : c.arrangement, 0)} maneiras. Como contraste, ${isComb ? `o arranjo A(${n},${p})` : `a combinação C(${n},${p})`} vale ${fmt(isComb ? c.arrangement : c.combination, 0)}, e vale sempre arranjo igual a combinação vezes ${p} fatorial.`;
  },
  draw(r, params, progress) {
    const { n, p, tipo } = normalizeCombinatoricsParams(params);
    const c = computeCombinatorics(n, p);
    const isComb = tipo === 0;
    const mobile = r.width < 560;
    r.title("COMBINATÓRIA", isComb ? "combinação: a ordem não importa" : "arranjo: a ordem importa");
    // Tabuleiro 8,8×5,8 como palco: fila atrás, vagas à frente.
    r.fit(-3.7, 4.7, 6.4);
    r.board(8.8, 5.8);

    const chooseIn = easeOutCubic(clamp((progress - 0.25) / 0.25, 0, 1));
    const orderIn = easeOutCubic(clamp((progress - 0.5) / 0.22, 0, 1));

    const backY = -1.35, frontY = 1.45;
    const backX = (i) => (i - (n - 1) / 2) * 1.08;
    const slotX = (j) => (j - (p - 1) / 2) * 1.18;

    // Vagas à frente: placa (grupo) na combinação, coral numerada no arranjo.
    for (let j = 0; j < p; j++) {
      const appear = easeOutCubic(clamp(progress / 0.2 - j * 0.04, 0, 1));
      if (appear <= 0) continue;
      r.box(slotX(j) - 0.42, frontY - 0.42, 0, 0.84, 0.84, 0.16 * appear,
        isComb ? PLATE : CORAL);
    }
    // Na combinação, uma faixa liga as vagas: é um grupo só, sem ordem.
    if (isComb && p > 1 && orderIn > 0.05) {
      const a = r.P(slotX(0), frontY + 0.62, 0.1);
      const b = r.P(slotX(p - 1), frontY + 0.62, 0.1);
      r.line(a, [lerp(a[0], b[0], orderIn), lerp(a[1], b[1], orderIn)], GOLD, 4);
      if (orderIn > 0.6)
        r.text(mobile ? "sem ordem" : "grupo sem ordem",
          (a[0] + b[0]) / 2, a[1] + (mobile ? 18 : 24), mobile ? 12 : 15, "center", 900);
    }
    // No arranjo, cada vaga ganha seu número de posição.
    if (!isComb && orderIn > 0.3) {
      for (let j = 0; j < p; j++) {
        const [sx, sy] = r.P(slotX(j), frontY + 0.75, 0.1);
        r.circle(sx, sy, mobile ? 11 : 14, CORAL, CREAM, 2.5);
        r.textPlain(`${j + 1}º`, sx, sy, mobile ? 11 : 13, "center", 900, CREAM);
      }
    }

    // Pessoas: blocos com cabeça e letra. As p primeiras são escolhidas
    // (douradas) e descem para as vagas no passo 2; as demais ficam atrás.
    const people = [];
    for (let i = 0; i < n; i++) {
      const chosen = i < p;
      const t = chosen ? chooseIn : 0;
      people.push({
        i, chosen,
        x: lerp(backX(i), chosen ? slotX(i) : backX(i), t),
        y: lerp(backY, frontY, t),
        hop: chosen ? Math.sin(t * Math.PI) * 0.35 : 0,
      });
    }
    people.sort((a, b) => a.x + a.y - (b.x + b.y));
    for (const person of people) {
      const appear = easeOutCubic(clamp(progress / 0.2 - person.i * 0.03, 0, 1));
      if (appear <= 0) continue;
      const z = 0.16 + person.hop;
      const color = person.chosen && chooseIn > 0.05 ? GOLD : TEAL;
      r.box(person.x - 0.31, person.y - 0.31, z, 0.62, 0.62, 0.95 * appear, color);
      const [hx, hy] = r.P(person.x, person.y, z + 0.95 * appear + 0.3);
      r.circle(hx, hy, r.scale * 0.27 * appear, CREAM, NAVY, 2);
      const [lx, ly] = r.P(person.x, person.y + 0.34, z + 0.48 * appear);
      r.textPlain(LETTERS[person.i], lx, ly, mobile ? 12 : 15, "center", 900, NAVY);
    }

    // Etiquetas curtas, abaixo da faixa do título.
    if (progress < 0.25) {
      r.pin(backX(0), backY, 1.5, mobile ? `n = ${n}` : `n = ${n} elementos`, -56, 14, "right");
    } else if (progress < 0.75) {
      r.pin(slotX(p - 1), frontY, 1.5, mobile ? `p = ${p}` : `p = ${p} escolhidos`, 56, 6);
    }

    // Passo 3: a fórmula substituída; passo final: resultado e contraste.
    if (progress > 0.5 && progress < 0.8) {
      const eq = isComb
        ? `C(${n},${p}) = ${n}!/(${p}!·${n - p}!) = ${fmt(c.combination, 0)}`
        : `A(${n},${p}) = ${n}!/${n - p}! = ${fmt(c.arrangement, 0)}`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? (eq.length > 24 ? 15 : 18) : 27, "center", 900);
    }
    if (progress > 0.88) {
      const eq = isComb
        ? `C(${n},${p}) = ${fmt(c.combination, 0)} · A(${n},${p}) = ${fmt(c.arrangement, 0)}`
        : `A(${n},${p}) = ${fmt(c.arrangement, 0)} · C(${n},${p}) = ${fmt(c.combination, 0)}`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? (eq.length > 26 ? 15 : 18) : 28, "center", 900);
    }
  },
};
