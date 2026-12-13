// Cena de Matemática — Função exponencial f(x) = a·b^x.
// Contrato: mathlab.iso/1. Como na função afim, o gráfico é um painel
// vertical frontal sobre o tabuleiro isométrico, para a forma da curva
// não ser deformada pela projeção a 30°. A janela visível é
// x ∈ [−2,7; 4,7] e y ∈ [−1,6; 13,4]: a curva é recortada a ela no
// desenho (exponencial cresce rápido demais para caber inteira), mas os
// valores escritos são sempre os exatos. A assíntota horizontal é y = 0:
// a curva se aproxima do eixo x sem nunca tocá-lo (a > 0, b > 0).
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** f(x) = a·b^x e o sentido da curva conforme a base b. */
export function computeExponential(a, b, x) {
  return {
    y: a * Math.pow(b, x),
    trend: b > 1 ? "crescente" : b < 1 ? "decrescente" : "constante",
  };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const CORAL = "#ef6f5c";
const PLATE = "#10315c";
const CREAM = "#fffaf0";
// Janela visível do painel (declarada na note da cena).
const XMIN = -2.7, XMAX = 4.7, YMIN = -1.6, YMAX = 13.4;

/** Número em pt-BR sem casas desnecessárias (8, não 8,0; 0,0625 fica). */
function num(n) {
  const rounded = Math.round(n * 10000) / 10000;
  if (Number.isInteger(rounded)) return fmt(rounded, 0).replace("-", "−");
  // Quatro casas no máximo (0,0625), sem zeros à direita (0,25, não 0,2500).
  return fmt(rounded, 4).replace(/0+$/, "").replace(/,$/, "").replace("-", "−");
}

/** f(x) = a·b^x por extenso: omite o a quando ele vale 1. */
function expr(a, b) {
  const coef = a === 1 ? "" : `${num(a)}·`;
  return `f(x) = ${coef}${num(b)}^x`;
}

/** Multiplicação repetida de a·b^x para x inteiro (o passo dos parâmetros).
 *  x > 0: b multiplicado x vezes; x = 0: b^0 = 1; x < 0: divisão por b^|x|. */
function repeated(a, b, x) {
  if (x === 0) return `${num(a)}·${num(b)}^0 = ${num(a)}·1`;
  const factors = Array.from({ length: Math.abs(x) }, () => num(b)).join(" × ");
  return x > 0 ? `${num(a)} × ${factors}` : `${num(a)} ÷ (${factors})`;
}

export const exponentialScene = {
  contract: "mathlab.iso/1",
  id: "matematica-funcao-exponencial",
  area: "Matemática",
  group: "Financeira e funções",
  subject: "Funções",
  title: "Função exponencial",
  subtitle: "a curva f(x) = a·b^x: multiplicar a cada passo",
  parameters: [
    { id: "a", label: "Valor inicial a", min: 1, max: 3, step: 1, default: 1, unit: "—" },
    { id: "b", label: "Base b (fator por passo)", min: 0.5, max: 3, step: 0.5, default: 2, unit: "—" },
    { id: "x", label: "Valor de x do ponto", min: -2, max: 4, step: 1, default: 3, unit: "—" },
  ],
  note: "O painel mostra a janela x de −2,7 a 4,7 e y de −1,6 a 13,4. A curva é recortada a essa janela e, se f(x) sair dela, o ponto é desenhado na borda do painel — mas o valor escrito continua sendo o exato. Aqui a > 0 e b > 0, por isso a curva fica acima do eixo x e tem assíntota y = 0.",
  steps: [
    { id: "base-b", title: "A base b: o fator de cada passo" },
    { id: "crescimento", title: "Crescimento, decaimento ou constante" },
    { id: "ponto", title: "O ponto (x, a·b^x)" },
    { id: "multiplicacao", title: "Multiplicação repetida e o valor" },
  ],
  legend: [
    { color: GOLD, label: "curva f(x) = a·b^x" },
    { color: TEAL, label: "valor inicial a e assíntota y = 0" },
    { color: CORAL, label: "ponto (x, f(x))" },
    { color: PLATE, label: "painel: plano cartesiano" },
  ],
  stepContent(params, i) {
    const { a, b, x } = params;
    const { y, trend } = computeExponential(a, b, x);
    const trendText = b > 1
      ? `Como b = ${num(b)} > 1, cada passo em x multiplica o valor por ${num(b)}: a curva sobe cada vez mais rápido — função crescente. À esquerda, ela se aproxima do eixo x sem tocá-lo: a assíntota é y = 0.`
      : b < 1
        ? `Como 0 < b = ${num(b)} < 1, cada passo em x multiplica o valor por ${num(b)}, ou seja, ele diminui: a curva desce e se aproxima do eixo x sem tocá-lo — função decrescente, com assíntota y = 0.`
        : "Como b = 1, multiplicar por 1 não muda nada: f(x) = a para todo x. É o caso fronteira — uma função constante, nem crescente nem decrescente.";
    return [
      {
        title: "A base b: o fator de cada passo",
        text: `Em ${expr(a, b)}, o expoente é a variável. O coeficiente a = ${num(a)} é o valor inicial, pois f(0) = a·b^0 = a. A base b = ${num(b)} é o fator: a cada aumento de 1 em x, o valor é multiplicado por ${num(b)} — de f(0) = ${num(a)} para f(1) = ${num(a * b)}.`,
        formula: `f(0) = ${num(a)}·${num(b)}^0 = <strong>${num(a)}</strong> · f(1) = <strong>${num(a * b)}</strong>`,
      },
      {
        title: "Crescimento, decaimento ou constante",
        text: trendText,
        formula: `b = <strong>${num(b)}</strong> → ${trend}`,
      },
      {
        title: "O ponto (x, a·b^x)",
        text: `Para x = ${num(x)}, substituímos na função: f(${num(x)}) = ${num(a)}·${num(b)}^${num(x).replace("-", "−")} = ${num(y)}. É o ponto (${num(x)}, ${num(y)}) sobre a curva${y > YMAX ? ", acima da janela do painel — desenhado na borda, com o valor exato escrito" : ""}.`,
        formula: `f(${num(x)}) = <strong>${num(y)}</strong> → ponto (${num(x)}, ${num(y)})`,
      },
      {
        title: "Multiplicação repetida e o valor",
        text: x > 0
          ? `Potência é multiplicação repetida: ${num(b)}^${num(x)} significa multiplicar ${num(b)} por si mesmo ${num(x)} ${x === 1 ? "vez" : "vezes"}. Então f(${num(x)}) = ${repeated(a, b, x)} = ${num(y)}. É por isso que a exponencial acelera: o crescimento também cresce.`
          : x === 0
            ? `Com expoente zero, ${num(b)}^0 = 1 por definição (nenhuma multiplicação por ${num(b)}): f(0) = ${repeated(a, b, x)} = ${num(y)}, o valor inicial a.`
            : `Expoente negativo é divisão: ${num(b)}^${num(x).replace("-", "−")} = 1/${num(b)}^${num(-x)}. Então f(${num(x)}) = ${repeated(a, b, x)} = ${num(y)} — o valor encolhe ao andar para a esquerda quando b > 1.`,
        formula: `f(${num(x)}) = ${repeated(a, b, x)} = <strong>${num(y)}</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { a, b, x } = params;
    const { y, trend } = computeExponential(a, b, x);
    const shape = b > 1
      ? "subindo cada vez mais rápido à direita e se aproximando do eixo x à esquerda"
      : b < 1
        ? "descendo à direita e se aproximando do eixo x, sem tocá-lo"
        : "horizontal, pois a base 1 torna a função constante";
    return `Painel azul-marinho com grade e eixos cartesianos, janela x de menos dois vírgula sete a quatro vírgula sete e y de menos um vírgula seis a treze vírgula quatro. Sobre ele, a curva dourada da função ${expr(a, b)}, ${trend}, ${shape}, com assíntota y igual a zero. Um marcador verde-azulado indica o valor inicial a igual a ${num(a)} em x igual a zero. Um ponto coral marca (${num(x)}, ${num(y)}), com linhas tracejadas até os eixos${y > YMAX ? ", desenhado na borda superior do painel porque o valor exato está acima da janela" : ""}.`;
  },
  draw(r, params, progress) {
    const { a, b, x } = params;
    const { y, trend } = computeExponential(a, b, x);
    r.title("EXPONENCIAL", `${expr(a, b)} · ${trend}`);
    const mobile = r.width < 560;
    // Tabuleiro isométrico como palco; o gráfico é o painel frontal.
    r.fit(-3.6, 4.4, 6.4);
    r.board(9.5, 5.6);

    const py = r.titleSafe() + 10;
    const ph = r.height - py - 76;
    const pw = Math.min(r.width * (mobile ? 0.92 : 0.78), ph * 1.6);
    const px = (r.width - pw) / 2;
    const ctx = r.ctx;
    // Pés do painel sobre o tabuleiro.
    r.line([px + pw * 0.22, py + ph - 2], [px + pw * 0.17, py + ph + 24], NAVY, 6);
    r.line([px + pw * 0.78, py + ph - 2], [px + pw * 0.83, py + ph + 24], NAVY, 6);
    ctx.save();
    ctx.shadowColor = "rgba(10,35,66,.25)";
    ctx.shadowBlur = 16; ctx.shadowOffsetY = 7;
    ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 16);
    ctx.fillStyle = PLATE; ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 16);
    ctx.strokeStyle = "rgba(255,250,240,.35)"; ctx.lineWidth = 2; ctx.stroke();

    // Matemática (X, Y) → tela. Escalas distintas por eixo: a janela é
    // mais alta em y do que larga em x, e o que importa é a forma da curva.
    const sx = pw / (XMAX - XMIN), sy = ph / (YMAX - YMIN);
    const Q = (X, Y) => [px + (X - XMIN) * sx, py + (YMAX - Y) * sy];

    const gridIn = easeOutCubic(clamp(progress / 0.2, 0, 1));
    const baseIn = easeOutCubic(clamp((progress - 0.1) / 0.15, 0, 1));
    const curveIn = easeOutCubic(clamp((progress - 0.26) / 0.24, 0, 1));
    const pointIn = easeOutCubic(clamp((progress - 0.53) / 0.2, 0, 1));
    const chainIn = easeOutCubic(clamp((progress - 0.78) / 0.16, 0, 1));

    if (gridIn > 0.02) {
      const grid = `rgba(255,250,240,${0.15 * gridIn})`;
      for (let i = -2; i <= 4; i++) if (i !== 0) r.line(Q(i, YMIN), Q(i, YMAX), grid, 1);
      for (let j = 2; j <= 12; j += 2) r.line(Q(XMIN, j), Q(XMAX, j), grid, 1);
    }
    const arrow = (tip, from) => {
      const d = [tip[0] - from[0], tip[1] - from[1]];
      const len = Math.hypot(d[0], d[1]) || 1;
      const u = [d[0] / len, d[1] / len], v = [-u[1], u[0]];
      for (const sign of [-1, 1])
        r.line(tip, [tip[0] - 12 * u[0] + sign * 5.5 * v[0],
                     tip[1] - 12 * u[1] + sign * 5.5 * v[1]], CREAM, 2.6);
    };
    r.line(Q(XMIN, 0), Q(XMAX, 0), CREAM, 2.6);
    r.line(Q(0, YMIN), Q(0, YMAX), CREAM, 2.6);
    arrow(Q(XMAX, 0), Q(XMAX - 1, 0));
    arrow(Q(0, YMAX), Q(0, YMAX - 1));
    const tickSize = mobile ? 10.5 : 12.5;
    for (let i = -2; i <= 4; i++) {
      if (i === 0) continue;
      const tx = Q(i, 0);
      r.textPlain(`${i}`.replace("-", "−"), tx[0], tx[1] + (mobile ? 12 : 15), tickSize, "center", 750, "rgba(255,250,240,.85)");
    }
    for (let j = 2; j <= 12; j += 2) {
      const ty = Q(XMIN, j);
      r.textPlain(`${j}`, ty[0] + (mobile ? 11 : 14), ty[1], tickSize, "center", 750, "rgba(255,250,240,.85)");
    }
    r.textPlain("x", Q(XMAX, 0)[0] - 4, Q(XMAX, 0)[1] - (mobile ? 14 : 17), mobile ? 14 : 17, "center", 900, CREAM);
    r.textPlain("y", Q(0, YMAX)[0] + (mobile ? 14 : 17), Q(0, YMAX)[1] + 4, mobile ? 14 : 17, "center", 900, CREAM);
    r.textPlain("0", Q(0, 0)[0] - 12, Q(0, 0)[1] + 12, tickSize, "center", 750, "rgba(255,250,240,.85)");
    // Assíntota y = 0: o eixo x, nomeado no canto livre do painel.
    if (gridIn > 0.4) {
      const asy = Q(2.45, 0);
      r.textPlain(mobile ? "assíntota y = 0" : "assíntota: y = 0", asy[0], asy[1] - (mobile ? 12 : 15),
        mobile ? 11.5 : 13.5, "left", 800, "#7fe0d2");
    }

    // Curva recortada à janela: segmentos fora de y ∈ [YMIN, YMAX] não são
    // desenhados (nada de trecho reto colado na borda fingindo ser curva).
    if (curveIn > 0.01) {
      const xReveal = XMIN + (XMAX - XMIN) * curveIn;
      const N = 160;
      let prev = null;
      for (let k = 0; k <= N; k++) {
        const X = XMIN + ((XMAX - XMIN) * k) / N;
        if (X > xReveal) break;
        const Y = a * Math.pow(b, X);
        const cur = Y <= YMAX ? Q(X, Y) : null;
        if (prev && cur) r.line(prev, cur, GOLD, mobile ? 4 : 5);
        prev = cur;
      }
      // Rótulo do sentido no canto oposto ao trecho alto da curva.
      if (curveIn > 0.55) {
        const left = b >= 1;
        const lx = left ? px + (mobile ? 46 : 68) : px + pw - (mobile ? 14 : 20);
        r.textPlain(trend, lx, py + (mobile ? 20 : 26), mobile ? 14 : 18,
          left ? "left" : "right", 900, "#ffd34d");
      }
    }

    // Passo 1: valor inicial a em (0, a) e o primeiro passo a·b em (1, a·b).
    if (baseIn > 0.02) {
      const p0 = Q(0, a);
      r.circle(p0[0], p0[1], (mobile ? 6 : 7.5) * (0.5 + 0.5 * baseIn), TEAL, CREAM, 2.5);
      if (baseIn > 0.5) {
        r.textPlain(`a = ${num(a)}`, p0[0] - (mobile ? 30 : 40), p0[1] - 2,
          mobile ? 13 : 16, "center", 900, "#7fe0d2");
        if (a * b <= YMAX && b !== 1) {
          const p1 = Q(1, a * b);
          r.line(p0, p1, "rgba(255,250,240,.55)", 2, [5, 5]);
          r.circle(p1[0], p1[1], mobile ? 5 : 6, GOLD, CREAM, 2.5);
          r.textPlain(`a·b = ${num(a * b)}`, p1[0] + (mobile ? 34 : 46), p1[1] - 2,
            mobile ? 12 : 15, "center", 900, "#ffd34d");
        }
      }
    }

    // Passo 3: o ponto (x, f(x)), na borda se o valor sair da janela.
    if (pointIn > 0.02) {
      const yDisp = clamp(y, YMIN, YMAX);
      const out = yDisp !== y;
      const p = Q(x, yDisp), fx = Q(x, 0), fy = Q(0, yDisp);
      r.line(fx, p, CORAL, 2.2, [6, 5]);
      r.line(fy, p, CORAL, 2.2, [6, 5]);
      r.circle(fx[0], fx[1], 4, CORAL, CREAM, 2);
      r.circle(fy[0], fy[1], 4, CORAL, CREAM, 2);
      r.circle(p[0], p[1], (mobile ? 7 : 9) * (0.5 + 0.5 * pointIn), CORAL, CREAM, 3);
      if (pointIn > 0.55) {
        const label = `(${num(x)}, ${num(y)})${out ? (mobile ? " fora" : " fora do painel") : ""}`;
        const lx = clamp(p[0] + (x >= 3 ? -(mobile ? 44 : 58) : mobile ? 40 : 52),
          mobile ? 70 : 96, r.width - (mobile ? 70 : 96));
        const ly = clamp(p[1] - (mobile ? 20 : 26), r.titleSafe() + 16, r.height - 90);
        r.textPlain(label, lx, ly, mobile ? 13 : 16, "center", 900, "#ffb3a3");
      }
    }

    // Passo 4: a cadeia de multiplicações, no canto livre do painel.
    if (chainIn > 0.4) {
      const chain = `${repeated(a, b, x)} = ${num(y)}`;
      const left = b >= 1;
      const size = mobile ? (chain.length > 26 ? 11.5 : 13) : (chain.length > 30 ? 15 : 17);
      r.textPlain(chain, left ? px + (mobile ? 46 : 68) : px + pw - (mobile ? 14 : 20),
        py + (mobile ? 42 : 54), size, left ? "left" : "right", 850, CREAM);
    }

    if (progress > 0.88) {
      const eq = `${expr(a, b)} · f(${num(x)}) = ${num(y)}`;
      const size = mobile ? (eq.length > 24 ? 15 : 19) : (eq.length > 26 ? 24 : 29);
      r.text(eq, r.width / 2, r.height - 34, size, "center", 900);
    }
  },
};
