// Cena de Matemática — Regra de três, direta e inversa.
// Contrato: mathlab.iso/1. Quatro colunas proporcionais no tabuleiro:
// a → b (situação conhecida) e c → x (situação nova), com x em dourado.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/**
 * Regra de três: direta x = b·c/a; inversa x = a·b/c.
 * Retorna { x, inverse }.
 */
export function computeRuleOfThree(a, b, c, inverse = false) {
  return {
    x: inverse ? (a * b) / c : (b * c) / a,
    inverse: !!inverse,
  };
}

const NAVY = "#0a2342";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const GOLD = "#e9a90c";

const MAX_H = 3.6; // altura da maior coluna, em unidades do mundo
const BASE_V = 1.15; // (x + y)/2 comum às quatro colunas
const HALF = 0.55; // meia-largura da base de cada coluna

/** Número em pt-BR sem zeros desnecessários: 12 → "12", 7.5 → "7,5". */
function fmtNum(n, digits = 1) {
  const rounded = Math.round(n * 10 ** digits) / 10 ** digits;
  return Number.isInteger(rounded) ? fmt(rounded, 0) : fmt(rounded, digits);
}

/** Centro da coluna a partir da posição projetada u = x − y. */
function centerAt(u) {
  return [u / 2 + BASE_V, BASE_V - u / 2];
}

export const ruleOfThreeScene = {
  contract: "mathlab.iso/1",
  id: "matematica-regra-de-tres",
  area: "Matemática",
  group: "Álgebra",
  subject: "Proporcionalidade",
  title: "Regra de três",
  subtitle: "direta ou inversa: decidir antes de cruzar",
  parameters: [
    { id: "a", label: "Valor a", min: 2, max: 10, step: 1, default: 4, unit: "—" },
    { id: "b", label: "Valor b", min: 2, max: 20, step: 1, default: 6, unit: "—" },
    { id: "c", label: "Valor c", min: 2, max: 10, step: 1, default: 8, unit: "—" },
    { id: "tipo", label: "Tipo (0=direta, 1=inversa)", min: 0, max: 1, step: 1, default: 0, unit: "0 direta · 1 inversa" },
  ],
  note: "Antes de multiplicar cruzado, decida: as grandezas andam juntas (direta) ou em sentidos opostos (inversa)? É essa decisão que muda a conta.",
  steps: [
    { id: "tabela", title: "Montar a tabela a → b, c → x" },
    { id: "decisao", title: "Direta ou inversa?" },
    { id: "cruzada", title: "Multiplicação cruzada" },
    { id: "conferencia", title: "x e a conferência" },
  ],
  legend: [
    { color: TEAL, label: "1ª grandeza (a e c)" },
    { color: BLUE, label: "2ª grandeza conhecida (b)" },
    { color: GOLD, label: "incógnita x" },
  ],
  stepContent(params, i) {
    const a = Math.round(params.a);
    const b = Math.round(params.b);
    const c = Math.round(params.c);
    const inverse = Math.round(params.tipo) >= 1;
    const { x } = computeRuleOfThree(a, b, c, inverse);
    const xTxt = fmtNum(x);
    const eq = Math.abs(x * 10 - Math.round(x * 10)) < 1e-9 ? "=" : "≈";
    if (!inverse) {
      return [
        {
          title: "Montar a tabela a → b, c → x",
          text: `Contexto: ${a} L de suco custam R$ ${b}. Quanto custam ${c} L? Organizamos em duas situações: a conhecida, ${a} L → R$ ${b}, e a nova, ${c} L → x.`,
          formula: `${a} L → R$ ${b} · ${c} L → <strong>x</strong>`,
        },
        {
          title: "Direta ou inversa?",
          text: `Se compro mais suco, pago mais; se compro menos, pago menos. As duas grandezas andam no mesmo sentido: é regra de três direta, e a razão entre elas se mantém.`,
          formula: `${a}/${b} = ${c}/x · <strong>direta</strong>`,
        },
        {
          title: "Multiplicação cruzada",
          text: `Na direta, multiplicamos cruzado: a · x = b · c. Isolando o x, ele é o produto b · c dividido por a.`,
          formula: `${a} · x = ${b} · ${c} → x = <strong>${b} · ${c}/${a}</strong>`,
        },
        {
          title: "x e a conferência",
          text: `x ${eq} R$ ${xTxt}. Conferência: ${c} L é ${fmtNum(c / a, 2)} vez ${a} L, e R$ ${xTxt} é esse mesmo fator sobre R$ ${b} — a proporção se manteve.`,
          formula: `x = ${b * c}/${a} ${eq} <strong>R$ ${xTxt}</strong>`,
        },
      ][i];
    }
    return [
      {
        title: "Montar a tabela a → b, c → x",
        text: `Contexto: ${a} trabalhadores levam ${b} dias para fazer um trabalho. Com ${c} trabalhadores, quantos dias leva o mesmo trabalho? Situação conhecida: ${a} trabalhadores → ${b} dias; situação nova: ${c} trabalhadores → x dias.`,
        formula: `${a} trab. → ${b} dias · ${c} trab. → <strong>x dias</strong>`,
      },
      {
        title: "Direta ou inversa?",
        text: `Mais trabalhadores, menos dias; menos trabalhadores, mais dias. As grandezas andam em sentidos opostos: é regra de três inversa, e o que se mantém é o produto — o trabalho total, em trabalhador-dias.`,
        formula: `${a} · ${b} = ${c} · x · <strong>inversa</strong>`,
      },
      {
        title: "Multiplicação cruzada",
        text: `Na inversa, o produto das duas situações é o mesmo: c · x = a · b. Isolando o x, ele é o produto a · b dividido por c — repare que o c, que na direta multiplicava, aqui divide.`,
        formula: `${c} · x = ${a} · ${b} → x = <strong>${a} · ${b}/${c}</strong>`,
      },
      {
        title: "x e a conferência",
        text: `x ${eq} ${xTxt} dias. Conferência: o trabalho total é ${a} × ${b} = ${a * b} trabalhador-dias, e ${c} × ${xTxt} = ${fmtNum(c * x)} trabalhador-dias — o mesmo trabalho, só muda a equipe.`,
        formula: `x = ${a * b}/${c} ${eq} <strong>${xTxt} dias</strong>`,
      },
    ][i];
  },
  describe(params) {
    const a = Math.round(params.a);
    const b = Math.round(params.b);
    const c = Math.round(params.c);
    const inverse = Math.round(params.tipo) >= 1;
    const { x } = computeRuleOfThree(a, b, c, inverse);
    const xTxt = fmtNum(x);
    if (!inverse) {
      return `Quatro colunas isométricas proporcionais sobre o tabuleiro, em duas situações: ${a} litros de suco correspondem a ${b} reais, e ${c} litros correspondem à incógnita x, destacada em dourado. Como é regra de três direta, as duas grandezas variam no mesmo sentido, indicado pelas setas sobre as colunas. Multiplicando cruzado, ${a} vezes x igual a ${b} vezes ${c}, de modo que x é igual a ${xTxt} reais.`;
    }
    return `Quatro colunas isométricas proporcionais sobre o tabuleiro, em duas situações: ${a} trabalhadores levam ${b} dias, e ${c} trabalhadores levam a incógnita x dias, destacada em dourado. Como é regra de três inversa, quando o número de trabalhadores sobe o número de dias desce, indicado pelas setas em sentidos opostos sobre as colunas. O produto se mantém: ${c} vezes x igual a ${a} vezes ${b}, de modo que x é igual a ${xTxt} dias.`;
  },
  draw(r, params, progress) {
    const a = Math.round(params.a);
    const b = Math.round(params.b);
    const c = Math.round(params.c);
    const inverse = Math.round(params.tipo) >= 1;
    const { x } = computeRuleOfThree(a, b, c, inverse);
    const xTxt = fmtNum(x);
    r.title(
      "REGRA DE TRÊS",
      inverse
        ? "trabalhadores e dias: grandezas inversas"
        : "litros de suco e reais: grandezas diretas",
    );

    // Tabuleiro 8,2×8,2: topo projetado −4,1, base 4,68,
    // meia-largura 7,1. O fit mantém tudo abaixo da faixa do título
    // (92px desktop / 80px mobile) e acima da equação final.
    r.fit(-4.35, 4.95, 7.35);
    r.board(8.2, 8.2);

    const mobile = r.width < 560;
    const maxVal = Math.max(a, b, c, x);
    const heightOf = (v) => Math.max(0.16, (v / maxVal) * MAX_H);

    const dirC = Math.sign(c - a);
    const dirX = Math.sign(x - b);
    const arrowOf = (d) => (d > 0 ? " ↑" : d < 0 ? " ↓" : " =");
    const showDirs = progress > 0.32;

    const growAB = easeOutCubic(clamp(progress / 0.22, 0, 1));
    const growC = easeOutCubic(clamp((progress - 0.18) / 0.22, 0, 1));
    const growX = easeOutCubic(clamp((progress - 0.55) / 0.3, 0, 1));

    const towers = [
      {
        u: -3.3, value: a, color: TEAL, grow: growAB,
        label: inverse ? `a=${a} trab.` : `a=${a} L`,
      },
      {
        u: -1.1, value: b, color: BLUE, grow: growAB,
        label: inverse ? `b=${b} dias` : `b=R$ ${b}`,
      },
      {
        u: 1.1, value: c, color: TEAL, grow: growC,
        label: (inverse ? `c=${c} trab.` : `c=${c} L`) + (showDirs ? arrowOf(dirC) : ""),
      },
      {
        u: 3.3, value: x, color: GOLD, grow: growX,
        label: growX > 0.55
          ? (inverse ? `x=${xTxt} dias` : `x=R$ ${xTxt}`) + (showDirs ? arrowOf(dirX) : "")
          : "x = ?",
      },
    ];

    // Fantasma do x: mostra onde a coluna vai chegar, sem revelar
    // o valor antes da multiplicação cruzada.
    {
      const [cx, cy] = centerAt(3.3);
      r.box(cx - HALF, cy - HALF, 0, HALF * 2, HALF * 2, heightOf(x), GOLD, 0.14);
    }

    for (const t of towers) {
      const [cx, cy] = centerAt(t.u);
      const h = heightOf(t.value);
      if (t.grow > 0) {
        r.box(cx - HALF, cy - HALF, 0, HALF * 2, HALF * 2, h * t.grow, t.color);
        // Linhas de camada, uma por unidade, quando há espaço.
        const stepH = MAX_H / maxVal;
        if (stepH >= 0.24) {
          for (let k = 1; k < t.value; k++) {
            const z = k * stepH;
            if (z >= h * t.grow - 0.04) break;
            r.line(r.P(cx - HALF, cy + HALF, z), r.P(cx + HALF, cy + HALF, z),
              "rgba(10,35,66,.20)", 1);
            r.line(r.P(cx + HALF, cy - HALF, z), r.P(cx + HALF, cy + HALF, z),
              "rgba(10,35,66,.20)", 1);
          }
        }
      }
      // Rótulo acima da altura final da coluna.
      if (t.grow > 0.55 || t.u === 3.3) {
        const top = r.P(cx, cy, h);
        r.text(t.label, top[0], top[1] - (mobile ? 14 : 18),
          mobile ? 11.5 : 15, "center", 900);
      }
    }

    // Setas de proporção a → b e c → x, horizontais na tela porque
    // as colunas dividem o mesmo (x + y)/2.
    const arrows = easeOutCubic(clamp((progress - 0.3) / 0.2, 0, 1));
    if (arrows > 0) {
      const zArrow = 2.05;
      const vArrow = BASE_V - zArrow;
      for (const [u1, u2] of [[-3.3, -1.1], [1.1, 3.3]]) {
        const s = [u1 + 0.75, vArrow];
        const e = [u2 - 0.75, vArrow];
        const ps = r.P(s[0] / 2 + s[1], s[1] - s[0] / 2, 0);
        const pe = r.P(e[0] / 2 + e[1], e[1] - e[0] / 2, 0);
        const midX = ps[0] + (pe[0] - ps[0]) * arrows;
        r.line(ps, [midX, pe[1]], `rgba(10,35,66,${0.8 * arrows})`, 2.6, [6, 5]);
        if (arrows > 0.85) {
          r.poly(
            [[pe[0], pe[1]], [pe[0] - 11, pe[1] - 6.5], [pe[0] - 11, pe[1] + 6.5]],
            `rgba(10,35,66,${arrows})`, null,
          );
        }
      }
    }

    // Frase da decisão, sobre a área livre do tabuleiro, abaixo do título.
    if (showDirs) {
      let phrase;
      if (dirC === 0) {
        phrase = inverse ? "mesma equipe → mesmos dias" : "mesmo suco → mesmo preço";
      } else if (!inverse) {
        phrase = dirC > 0 ? "mais suco → mais reais" : "menos suco → menos reais";
      } else {
        phrase = dirC > 0
          ? "mais trabalhadores → menos dias"
          : "menos trabalhadores → mais dias";
      }
      r.text(phrase, mobile ? 14 : r.width / 2, (mobile ? 80 : 92) + 20,
        mobile ? 12.5 : 17, mobile ? "left" : "center", 900,
        inverse ? "#c24a38" : "#0d6e64");
    }

    // Colchetes das duas situações, sob as bases das colunas.
    const groups = [
      { us: [-3.3, -1.1], label: "1ª situação" },
      { us: [1.1, 3.3], label: "2ª situação" },
    ];
    for (const g of groups) {
      const pts = g.us.map((u) => {
        const [cx, cy] = centerAt(u);
        return r.P(cx, cy, 0);
      });
      const y = pts[0][1] + (mobile ? 24 : 34);
      r.line([pts[0][0], y], [pts[1][0], y], "rgba(10,35,66,.55)", 2);
      r.line([pts[0][0], y - 6], [pts[0][0], y], "rgba(10,35,66,.55)", 2);
      r.line([pts[1][0], y - 6], [pts[1][0], y], "rgba(10,35,66,.55)", 2);
      r.text(g.label, (pts[0][0] + pts[1][0]) / 2, y + (mobile ? 14 : 17),
        mobile ? 11.5 : 13.5, "center", 800, "#5b6b7a");
    }

    if (progress > 0.88) {
      const eq = inverse
        ? `${c} · x = ${a} · ${b} → x = ${xTxt} dias`
        : `${a} · x = ${b} · ${c} → x = R$ ${xTxt}`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 19 : 29, "center", 900);
    }
  },
};
