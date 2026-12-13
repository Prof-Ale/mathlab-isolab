// Cena de Matemática — Função afim f(x) = m·x + b.
// Contrato: mathlab.iso/1. O plano cartesiano é um painel vertical frontal
// sobre o tabuleiro isométrico: deitado no tabuleiro, a projeção a 30°
// tornaria a reta de m = 1 horizontal na tela e a inclinação mentiria.
// No painel frontal, m é a inclinação visual verdadeira. A janela visível
// é x, y ∈ [−5, 5]; reta e ponto são recortados a ela no desenho, mas os
// valores escritos são sempre os exatos.
import { clamp, easeOutCubic, fmt, lerp } from "../../iso-engine.js";

/** f(x) = m·x + b, a raiz −b/m (null se m = 0) e o sentido da reta. */
export function computeAffine(m, b, x) {
  return {
    y: m * x + b,
    root: m !== 0 ? -b / m : null,
    trend: m > 0 ? "crescente" : m < 0 ? "decrescente" : "constante",
  };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const CORAL = "#ef6f5c";
const PLATE = "#10315c";
const CREAM = "#fffaf0";
const WIN = 5; // janela visível do painel: [−WIN, WIN] nos dois eixos

/** Número em pt-BR sem casas desnecessárias (2, não 2,0; 0,5 fica). */
function num(n) {
  if (Number.isInteger(n)) return fmt(n, 0);
  const rounded = Math.round(n * 100) / 100;
  return fmt(rounded, Number.isInteger(rounded * 10) ? 1 : 2);
}

/** "m·x" legível: x, −x, 0,5x, −2,5x… */
function termX(m) {
  if (m === 1) return "x";
  if (m === -1) return "−x";
  return `${num(m).replace("-", "−")}x`;
}

/** f(x) = m·x + b por extenso, com sinais tratados. */
function expr(m, b) {
  if (m === 0) return `f(x) = ${num(b).replace("-", "−")}`;
  const tail = b === 0 ? "" : b > 0 ? ` + ${num(b)}` : ` − ${num(-b)}`;
  return `f(x) = ${termX(m)}${tail}`;
}

/** Recorta o segmento (x1,y1)–(x2,y2) à janela [−WIN,WIN]² (Liang–Barsky). */
function clipToWindow(x1, y1, x2, y2) {
  let t0 = 0, t1 = 1;
  const dx = x2 - x1, dy = y2 - y1;
  const edges = [[-dx, x1 + WIN], [dx, WIN - x1], [-dy, y1 + WIN], [dy, WIN - y1]];
  for (const [p, q] of edges) {
    if (p === 0) { if (q < 0) return null; continue; }
    const t = q / p;
    if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
    if (t0 > t1) return null;
  }
  return [[x1 + dx * t0, y1 + dy * t0], [x1 + dx * t1, y1 + dy * t1]];
}

export const affineScene = {
  contract: "mathlab.iso/1",
  id: "matematica-funcao-afim",
  area: "Matemática",
  group: "Álgebra",
  subject: "Funções",
  title: "Função afim",
  subtitle: "a reta f(x) = m·x + b no plano",
  parameters: [
    { id: "m", label: "Coeficiente angular m", min: -3, max: 3, step: 0.5, default: 1, unit: "—" },
    { id: "b", label: "Coeficiente linear b", min: -4, max: 4, step: 1, default: 1, unit: "u" },
    { id: "x", label: "Valor de x do ponto", min: -4, max: 4, step: 1, default: 2, unit: "u" },
  ],
  note: "O painel mostra a janela x, y ∈ [−5, 5]. Se f(x) sair dela, o ponto é desenhado na borda do painel, mas o valor escrito continua sendo o exato.",
  steps: [
    { id: "plano", title: "O plano e os eixos" },
    { id: "reta-b", title: "A reta e o coeficiente b" },
    { id: "inclinacao-m", title: "O coeficiente m: a inclinação" },
    { id: "ponto-raiz", title: "O ponto (x, f(x)) e a raiz" },
  ],
  legend: [
    { color: GOLD, label: "reta f(x) = m·x + b" },
    { color: TEAL, label: "intercepto b no eixo y" },
    { color: CORAL, label: "ponto (x, f(x)) e raiz" },
    { color: PLATE, label: "painel: plano cartesiano" },
  ],
  stepContent(params, i) {
    const { m, b, x } = params;
    const { y, root, trend } = computeAffine(m, b, x);
    const rootTxt = root === null
      ? (b === 0
        ? "Como m = 0 e b = 0, a reta é o próprio eixo x: todo x é raiz."
        : `Como m = 0, a reta é horizontal em y = ${num(b)} e nunca cruza o eixo x: não há raiz.`)
      : `A raiz é onde a reta cruza o eixo x (f(x) = 0): x = −b/m = ${num(root).replace("-", "−")}${Math.abs(root) > WIN ? ", fora da janela do painel" : ""}.`;
    return [
      {
        title: "O plano e os eixos",
        text: "O painel é o plano cartesiano. Cada ponto dele tem duas coordenadas: x no eixo horizontal e y no eixo vertical. A grade marca as unidades inteiras.",
        formula: `ponto = <strong>(x, y)</strong> · janela do painel: −5 a 5`,
      },
      {
        title: "A reta e o coeficiente b",
        text: `A função ${expr(m, b)} desenha uma reta. O coeficiente b = ${num(b)} é onde ela cruza o eixo y, pois f(0) = m·0 + b = b.`,
        formula: `f(0) = <strong>${num(b)}</strong> → intercepto (0, ${num(b)})`,
      },
      {
        title: "O coeficiente m: a inclinação",
        text: m === 0
          ? "Com m = 0, f(x) não muda quando x muda: a reta é horizontal, uma função constante. Andar 1 em x faz y variar Δy = m = 0."
          : `O coeficiente m = ${num(m)} diz quanto y varia quando x anda 1: Δy = m. Como m ${m > 0 ? "> 0, a reta sobe" : "< 0, a reta desce"} da esquerda para a direita — função ${trend}.`,
        formula: `m = Δy/Δx = <strong>${num(m)}</strong> → ${trend}`,
      },
      {
        title: "O ponto (x, f(x)) e a raiz",
        text: `Para x = ${num(x)}, f(${num(x)}) = ${num(m)} × ${num(x)} ${b >= 0 ? "+" : "−"} ${num(Math.abs(b))} = ${num(y)}: é o ponto (${num(x)}, ${num(y)}) sobre a reta. ${rootTxt}`,
        formula: `f(${num(x)}) = <strong>${num(y)}</strong>${root === null ? "" : ` · raiz x = <strong>${num(root).replace("-", "−")}</strong>`}`,
      },
    ][i];
  },
  describe(params) {
    const { m, b, x } = params;
    const { y, root, trend } = computeAffine(m, b, x);
    const rootTxt = root === null
      ? "A reta é horizontal e não tem raiz" + (b === 0 ? " única, pois coincide com o eixo x" : "")
      : `A raiz, onde a reta cruza o eixo x, é x igual a ${num(root)}`;
    return `Painel azul-marinho com grade e eixos cartesianos x e y de menos cinco a cinco. Sobre ela, a reta dourada da função ${expr(m, b)}, ${trend}, cruzando o eixo y em b igual a ${num(b)}. Um ponto coral marca (${num(x)}, ${num(y)}), com linhas tracejadas até os eixos. ${rootTxt}.`;
  },
  draw(r, params, progress) {
    const { m, b, x } = params;
    const { y, root } = computeAffine(m, b, x);
    r.title("FUNÇÃO AFIM", expr(m, b));
    const mobile = r.width < 560;
    // Tabuleiro isométrico como palco; o plano é o painel frontal.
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

    // Matemática (X, Y) → tela, escala igual nos dois eixos.
    const scale = Math.min(pw, ph) / (2 * WIN + 1.1);
    const ox = px + pw / 2, oy = py + ph / 2;
    const Q = (X, Y) => [ox + X * scale, oy - Y * scale];

    const gridIn = easeOutCubic(clamp(progress / 0.2, 0, 1));
    const lineIn = easeOutCubic(clamp((progress - 0.24) / 0.26, 0, 1));
    const slopeIn = easeOutCubic(clamp((progress - 0.55) / 0.22, 0, 1));
    const pointIn = easeOutCubic(clamp((progress - 0.78) / 0.18, 0, 1));

    if (gridIn > 0.02) {
      for (let i = -WIN; i <= WIN; i++) {
        if (i === 0) continue;
        const a = `rgba(255,250,240,${0.15 * gridIn})`;
        r.line(Q(i, -WIN), Q(i, WIN), a, 1);
        r.line(Q(-WIN, i), Q(WIN, i), a, 1);
      }
    }
    const arrow = (tip, from) => {
      const d = [tip[0] - from[0], tip[1] - from[1]];
      const len = Math.hypot(d[0], d[1]) || 1;
      const u = [d[0] / len, d[1] / len], v = [-u[1], u[0]];
      for (const sign of [-1, 1])
        r.line(tip, [tip[0] - 12 * u[0] + sign * 5.5 * v[0],
                     tip[1] - 12 * u[1] + sign * 5.5 * v[1]], CREAM, 2.6);
    };
    r.line(Q(-WIN, 0), Q(WIN, 0), CREAM, 2.6);
    r.line(Q(0, -WIN), Q(0, WIN), CREAM, 2.6);
    arrow(Q(WIN, 0), Q(WIN - 1, 0));
    arrow(Q(0, WIN), Q(0, WIN - 1));
    const tickSize = mobile ? 10.5 : 12.5;
    for (let i = -4; i <= 4; i += 2) {
      if (i === 0) continue;
      const tx = Q(i, 0);
      r.textPlain(`${i}`, tx[0], tx[1] + (mobile ? 12 : 15), tickSize, "center", 750, "rgba(255,250,240,.85)");
      const ty = Q(0, i);
      r.textPlain(`${i}`, ty[0] - (mobile ? 12 : 15), ty[1], tickSize, "center", 750, "rgba(255,250,240,.85)");
    }
    r.textPlain("x", Q(WIN, 0)[0] - 2, Q(WIN, 0)[1] - (mobile ? 14 : 17), mobile ? 14 : 17, "center", 900, CREAM);
    r.textPlain("y", Q(0, WIN)[0] + (mobile ? 14 : 17), Q(0, WIN)[1] + 2, mobile ? 14 : 17, "center", 900, CREAM);
    r.textPlain("0", ox - 12, oy + 12, tickSize, "center", 750, "rgba(255,250,240,.85)");

    const seg = clipToWindow(-WIN, m * -WIN + b, WIN, m * WIN + b);
    if (seg && lineIn > 0.01) {
      const [p1, p2] = seg;
      const end = [lerp(p1[0], p2[0], lineIn), lerp(p1[1], p2[1], lineIn)];
      r.line(Q(p1[0], p1[1]), Q(end[0], end[1]), GOLD, mobile ? 4 : 5);
    }
    if (lineIn > 0.45) {
      const p = Q(0, b);
      r.circle(p[0], p[1], mobile ? 6 : 7.5, TEAL, CREAM, 2.5);
      r.textPlain(`b = ${num(b)}`, p[0] - (mobile ? 36 : 46), p[1] - 2,
        mobile ? 13 : 16, "center", 900, "#7fe0d2");
    }
    if (slopeIn > 0.02 && m !== 0) {
      const dx = Math.abs(b + m) <= WIN ? 1 : -1;
      const dash = "rgba(255,250,240,.9)";
      r.line(Q(0, b), Q(dx * slopeIn, b), dash, 2.2, [6, 5]);
      r.line(Q(dx, b), Q(dx, b + m * slopeIn), TEAL, 3, [6, 5]);
      if (slopeIn > 0.6) {
        const run = Q(dx / 2, b);
        if (!mobile) r.textPlain("Δx = 1", run[0], run[1] + (m > 0 ? 20 : -20), mobile ? 12 : 14, "center", 850, CREAM);
        const rise = Q(dx, b + m / 2);
        r.textPlain(`Δy = m = ${num(m)}`, rise[0] + (dx > 0 ? (mobile ? 44 : 56) : -(mobile ? 44 : 56)),
          rise[1], mobile ? 12 : 14, "center", 850, "#7fe0d2");
      }
    }
    if (pointIn > 0.3 && root !== null && Math.abs(root) <= WIN) {
      const p = Q(root, 0);
      const rad = mobile ? 7 : 9;
      r.poly([[p[0], p[1] - rad], [p[0] + rad, p[1]], [p[0], p[1] + rad], [p[0] - rad, p[1]]],
        CORAL, CREAM, 2.5);
      r.textPlain(`raiz x = ${num(root)}`, p[0] - (mobile ? 30 : 40), p[1] + (mobile ? 22 : 27),
        mobile ? 12.5 : 15, "center", 900, "#ffb3a3");
    }
    if (pointIn > 0.02) {
      const yDisp = clamp(y, -WIN, WIN);
      const out = yDisp !== y;
      const p = Q(x, yDisp), fx = Q(x, 0), fy = Q(0, yDisp);
      r.line(fx, p, CORAL, 2.2, [6, 5]);
      r.line(fy, p, CORAL, 2.2, [6, 5]);
      r.circle(fx[0], fx[1], 4, CORAL, CREAM, 2);
      r.circle(fy[0], fy[1], 4, CORAL, CREAM, 2);
      r.circle(p[0], p[1], (mobile ? 7 : 9) * (0.5 + 0.5 * pointIn), CORAL, CREAM, 3);
      if (pointIn > 0.55) {
        const label = `(${num(x)}, ${num(y)})${out ? " fora do painel" : ""}`;
        const lx = clamp(p[0] + (mobile ? 34 : 44), mobile ? 76 : 100, r.width - (mobile ? 76 : 100));
        const ly = Math.max(p[1] - (mobile ? 20 : 26), r.titleSafe() + 16);
        r.textPlain(label, lx, ly, mobile ? 13 : 16, "center", 900, "#ffb3a3");
      }
    }
    if (progress > 0.88) {
      const eq = `${expr(m, b)} · f(${num(x)}) = ${num(y)}`;
      const size = mobile ? (eq.length > 24 ? 15 : 19) : (eq.length > 26 ? 24 : 29);
      r.text(eq, r.width / 2, r.height - 34, size, "center", 900);
    }
  },
};
