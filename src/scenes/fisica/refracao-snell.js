// Cena de Física — Refração e lei de Snell (ar → meio mais refringente).
// Contrato: mathlab.iso/1. Hipóteses declaradas: n do ar = 1,0, interface
// plana, ângulos medidos a partir da normal.
//
// Escolha de projeção (honestidade do ângulo): o tanque é um painel
// FRONTAL sobre o tabuleiro-palco, para θ₁ e θ₂ desenhados serem os
// ângulos verdadeiros; deitados no tabuleiro isométrico, sairiam
// distorcidos. O comprimento dos raios é normalizado para caber, mas os
// ângulos e os rótulos mostram os valores reais.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

export const N_AR = 1.0;

/** Lei de Snell com n₁ = 1,0 (ar): sen θ₂ = sen θ₁/n₂. Devolve também a
 *  razão v₂/c = 1/n₂ (sem usar o valor de c) e o ângulo limite L do
 *  sentido inverso (meio 2 → ar), sen L = 1/n₂. */
export function computeSnell(theta1Deg, n2) {
  const sinTheta2 = clamp(Math.sin((theta1Deg * Math.PI) / 180) / n2, -1, 1);
  return {
    n1: N_AR,
    theta1Deg,
    n2,
    sinTheta2,
    theta2Deg: (Math.asin(sinTheta2) * 180) / Math.PI,
    speedRatio: 1 / n2, // v₂/c
    criticalAngleDeg: n2 >= 1 ? (Math.asin(1 / n2) * 180) / Math.PI : null,
  };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";

/** Raio em coordenadas de tela, de a até b crescendo com f, com ponta. */
function ray(r, a, b, color, width, f = 1) {
  if (f <= 0.01) return;
  const tip = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  const dx = tip[0] - a[0], dy = tip[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (len < 3) return;
  const ux = dx / len, uy = dy / len;
  const head = Math.min(15, len * 0.35);
  r.line(a, [tip[0] - ux * head * 0.7, tip[1] - uy * head * 0.7], color, width);
  if (f > 0.85) {
    r.poly([
      [tip[0] - ux * head - uy * head * 0.45, tip[1] - uy * head + ux * head * 0.45],
      [tip[0] - ux * head + uy * head * 0.45, tip[1] - uy * head - ux * head * 0.45],
      tip,
    ], color, null);
  }
}

export const snellScene = {
  contract: "mathlab.iso/1",
  id: "fisica-refracao-snell",
  area: "Física",
  group: "Óptica",
  subject: "Refração da luz",
  title: "Refração e lei de Snell",
  subtitle: "do ar para um meio mais refringente",
  parameters: [
    { id: "theta1", label: "Ângulo de incidência θ₁", min: 0, max: 80, step: 1, default: 30, unit: "°" },
    { id: "n2", label: "Índice do meio 2 (n₂)", min: 1.1, max: 1.6, step: 0.01, default: 1.33, unit: "adimensional" },
  ],
  note: "Hipóteses: n do ar = 1,0 (declarado), interface plana entre os meios e ângulos medidos a partir da normal — nunca a partir da superfície. O painel é frontal para os ângulos desenhados serem os verdadeiros; o comprimento dos raios é normalizado para caber. No valor inicial, o meio 2 é a água (n₂ = 1,33).",
  steps: [
    { id: "chega", title: "O raio chega à superfície" },
    { id: "desvia", title: "Muda de meio e desvia" },
    { id: "snell", title: "A lei de Snell quantifica" },
    { id: "velocidade", title: "Mais lento — e o ângulo limite" },
  ],
  legend: [
    { color: CORAL, label: "raio incidente (no ar)" },
    { color: TEAL, label: "raio refratado (no meio 2)" },
    { color: NAVY, label: "normal à superfície (tracejada)" },
    { color: BLUE, label: "meio 2 (água no valor inicial)" },
    { color: GOLD, label: "ângulos θ₁ e θ₂ com a normal" },
  ],
  stepContent(params, i) {
    const { theta1, n2 } = params;
    const c = computeSnell(theta1, n2);
    return [
      {
        title: "O raio chega à superfície",
        text: `O raio viaja pelo ar (n₁ = 1,0) e atinge a superfície fazendo θ₁ = ${fmt(theta1, 0)}° com a normal — a reta tracejada perpendicular à superfície. É sempre da normal que medimos os ângulos da refração.`,
        formula: `θ₁ = <strong>${fmt(theta1, 0)}°</strong> · n₁ = <strong>1,0</strong> (ar)`,
      },
      {
        title: "Muda de meio e desvia",
        text: theta1 === 0
          ? "Com θ₁ = 0°, o raio chega perpendicular à superfície: ele muda de velocidade, mas não desvia — segue reto, sobre a própria normal."
          : `Ao entrar no meio 2, mais refringente (n₂ = ${fmt(n2, 2)}), o raio desvia aproximando-se da normal: θ₂ fica menor que θ₁. Compare com o prolongamento tracejado, que mostra para onde ele iria se não desviasse.`,
        formula: `θ₂ &lt; θ₁ porque n₂ = ${fmt(n2, 2)} &gt; n₁ = 1,0`,
      },
      {
        title: "A lei de Snell quantifica",
        text: "A lei de Snell liga os dois ângulos aos dois índices: o produto n·sen θ se conserva na travessia. Isolando sen θ₂, obtemos o ângulo de refração.",
        formula: `1,0·sen ${fmt(theta1, 0)}° = ${fmt(n2, 2)}·sen θ₂ → sen θ₂ = ${fmt(c.sinTheta2, 3)} → θ₂ = <strong>${fmt(c.theta2Deg)}°</strong>`,
      },
      {
        title: "Mais lento — e o ângulo limite",
        text: `O índice mede o quanto a luz desacelera: v = c/n, ou seja, no meio 2 ela anda a ${fmt(c.speedRatio, 2)} da velocidade no vácuo (razão, sem precisar do valor de c). No sentido inverso, do meio 2 para o ar, existe um ângulo limite L = ${fmt(c.criticalAngleDeg)}°: acima dele não há refração, só reflexão total.`,
        formula: `v₂ = c/${fmt(n2, 2)} = <strong>${fmt(c.speedRatio, 2)}·c</strong> · sen L = 1/${fmt(n2, 2)} → L = <strong>${fmt(c.criticalAngleDeg)}°</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { theta1, n2 } = params;
    const c = computeSnell(theta1, n2);
    return `Tanque desenhado de frente sobre o tabuleiro isométrico, para os ângulos serem os verdadeiros: ar em cima, com índice 1,0, e o meio 2 embaixo, com índice ${fmt(n2, 2)}. Um raio incidente chega à superfície fazendo ${fmt(theta1, 0)} graus com a normal tracejada e, ao entrar no meio mais refringente, desvia aproximando-se da normal. Pela lei de Snell, 1,0 vezes seno de ${fmt(theta1, 0)} graus igual a ${fmt(n2, 2)} vezes seno de teta 2, o ângulo de refração vale ${fmt(c.theta2Deg)} graus. No meio 2 a luz anda a ${fmt(c.speedRatio, 2)} da velocidade no vácuo. No sentido inverso, o ângulo limite vale ${fmt(c.criticalAngleDeg)} graus; acima dele ocorre reflexão total.`;
  },
  draw(r, params, progress) {
    const { theta1, n2 } = params;
    const c = computeSnell(theta1, n2);
    const mobile = r.width < 560;
    r.title("REFRAÇÃO", "lei de Snell: n₁·sen θ₁ = n₂·sen θ₂");
    r.fit(-3.7, 4.3, 6.25);
    r.board(9, 4.8);

    // Painel frontal (tanque): abaixo da faixa do título, acima da equação.
    const left = mobile ? 24 : 64;
    const right = r.width - left;
    const top = r.titleSafe() + (mobile ? 12 : 20);
    const bottom = r.height - (mobile ? 62 : 76);
    const yI = top + (bottom - top) * 0.46; // superfície (interface)
    const O = [r.width * 0.52, yI];         // ponto de incidência
    const ctx = r.ctx;
    const size = mobile ? 11.5 : 15;

    // Sombra do tanque sobre o tabuleiro.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(r.width / 2, bottom + 12, (right - left) * 0.46,
      mobile ? 8 : 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10,35,66,.13)";
    ctx.fill();
    ctx.restore();

    // Meios: ar claro em cima, meio 2 azulado embaixo.
    r.poly([[left, top], [right, top], [right, yI], [left, yI]],
      "rgba(255,250,240,.6)", null);
    r.poly([[left, yI], [right, yI], [right, bottom], [left, bottom]],
      "rgba(47,127,196,.30)", null);
    // Bolhas decorativas no meio 2 (posições fixas, longe do raio).
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,.45)";
    [[0.12, 0.35], [0.2, 0.72], [0.86, 0.3], [0.93, 0.66], [0.08, 0.85]]
      .forEach(([fx, fy]) => {
        ctx.beginPath();
        ctx.arc(left + (right - left) * fx,
          yI + (bottom - yI) * fy, mobile ? 2.4 : 3.6, 0, Math.PI * 2);
        ctx.fill();
      });
    ctx.restore();
    r.line([left, yI], [right, yI], GOLD, mobile ? 3 : 4);
    r.poly([[left, top], [right, top], [right, bottom], [left, bottom]],
      "rgba(0,0,0,0)", "rgba(10,35,66,.45)", 2);

    // Normal tracejada e seu rótulo girado, à esquerda dela no meio 2.
    r.line([O[0], top + 5], [O[0], bottom - 5], NAVY, mobile ? 2 : 2.6, [7, 6]);
    ctx.save();
    ctx.translate(O[0] - (mobile ? 9 : 12), yI + (bottom - yI) * (mobile ? 0.8 : 0.52));
    ctx.rotate(-Math.PI / 2);
    r.textPlain("normal", 0, 0, mobile ? 10.5 : 13, "center", 800, NAVY);
    ctx.restore();

    // Raios: direções verdadeiras a partir da normal. Comprimentos
    // normalizados para caber no tanque (θ₁ = 0 não divide por zero).
    const t1 = (theta1 * Math.PI) / 180;
    const t2 = (c.theta2Deg * Math.PI) / 180;
    const cap = mobile ? 120 : 230;
    const L1 = Math.min(cap,
      Math.cos(t1) > 0.01 ? (yI - top - 8) / Math.cos(t1) : Infinity,
      Math.sin(t1) > 0.01 ? (O[0] - left - 14) / Math.sin(t1) : Infinity);
    const L2 = Math.min(cap,
      Math.cos(t2) > 0.01 ? (bottom - yI - 8) / Math.cos(t2) : Infinity,
      Math.sin(t2) > 0.01 ? (right - O[0] - 14) / Math.sin(t2) : Infinity);
    const start = [O[0] - L1 * Math.sin(t1), yI - L1 * Math.cos(t1)];
    const end = [O[0] + L2 * Math.sin(t2), yI + L2 * Math.cos(t2)];

    // Prolongamento sem desvio (passo 2): para onde o raio iria reto.
    const ghostIn = easeOutCubic(clamp((progress - 0.28) / 0.16, 0, 1));
    if (ghostIn > 0 && theta1 > 0) {
      const g = L2 * 0.78 * ghostIn;
      r.line(O, [O[0] + g * Math.sin(t1), yI + g * Math.cos(t1)],
        "rgba(10,35,66,.4)", 2.2, [5, 6]);
    }

    // Arcos dos ângulos (cunha dourada entre raio e normal).
    const arcR = clamp(Math.min(L1, L2) * 0.55, 18, mobile ? 25 : 38);
    const arc1 = easeOutCubic(clamp((progress - 0.1) / 0.16, 0, 1));
    const arc2 = easeOutCubic(clamp((progress - 0.34) / 0.16, 0, 1));
    const wedge = (a0, a1, f) => {
      if (f <= 0) return;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(O[0], O[1]);
      ctx.arc(O[0], O[1], arcR, a0, a0 + (a1 - a0) * f, a1 < a0);
      ctx.closePath();
      ctx.fillStyle = "rgba(233,169,12,.38)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(O[0], O[1], arcR, a0, a0 + (a1 - a0) * f, a1 < a0);
      ctx.strokeStyle = "#b57f04";
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.restore();
    };
    if (theta1 > 0) {
      wedge(-Math.PI / 2 - t1, -Math.PI / 2, arc1);
      wedge(Math.PI / 2 - t2, Math.PI / 2, arc2);
    }

    // Raio incidente (passo 1) e refratado (passo 2).
    const inF = easeOutCubic(clamp((progress - 0.02) / 0.18, 0, 1));
    const outF = easeOutCubic(clamp((progress - 0.28) / 0.18, 0, 1));
    ray(r, start, O, CORAL, mobile ? 3.6 : 5, inF);
    ray(r, O, end, TEAL, mobile ? 3.6 : 5, outF);
    r.circle(O[0], O[1], 4.5, "#fffaf0", NAVY, 2.2);

    // Rótulos dos meios.
    r.text(`ar · n₁ = 1,0`, left + 12, top + (mobile ? 13 : 17),
      size, "left", 900, NAVY);
    r.text(`meio 2 · n₂ = ${fmt(n2, 2)}`, left + 12, bottom - (mobile ? 13 : 17),
      size, "left", 900, "#1f5f98");

    // Rótulos dos raios e dos ângulos.
    if (inF > 0.85) {
      const mid = [(start[0] + O[0]) / 2, (start[1] + O[1]) / 2];
      r.text("incidente", mid[0] - (mobile ? 26 : 14), mid[1] - (mobile ? 16 : 10),
        size, "right", 900, "#c7432f");
    }
    if (outF > 0.85) {
      const mid = [(O[0] + end[0]) / 2, (O[1] + end[1]) / 2];
      r.text("refratado",
        Math.min(mid[0] + (mobile ? 20 : 14), right - (mobile ? 66 : 92)),
        mid[1] + (mobile ? 20 : 9), size, "left", 900, "#0d6e64");
    }
    if (arc1 > 0.6 && theta1 > 0) {
      const d = arcR + (mobile ? 17 : 24);
      r.text(`θ₁ = ${fmt(theta1, 0)}°`,
        O[0] - Math.sin(t1 / 2) * d - (mobile ? 8 : 12),
        O[1] - Math.cos(t1 / 2) * d,
        mobile ? 12 : 15.5, "center", 900, "#9a6d02");
    }
    if (arc2 > 0.6 && theta1 > 0) {
      const d = arcR + (mobile ? 17 : 24);
      const label = progress > 0.5 ? `θ₂ = ${fmt(c.theta2Deg)}°` : "θ₂";
      r.text(label,
        O[0] + Math.sin(t2 / 2) * d + (mobile ? 10 : 16),
        O[1] + Math.cos(t2 / 2) * d,
        mobile ? 12 : 15.5, "center", 900, "#9a6d02");
    }
    if (theta1 === 0 && progress > 0.2) {
      r.text("θ₁ = θ₂ = 0°", O[0] + (mobile ? 12 : 16), yI - (mobile ? 20 : 28),
        mobile ? 12 : 15.5, "left", 900, "#9a6d02");
    }

    // Fórmula do passo em foco, no canto superior direito do tanque.
    const chipY = top + (mobile ? 13 : 18);
    const chipSize = mobile ? 12 : 17;
    if (progress > 0.5 && progress < 0.75) {
      r.text(mobile ? "n₁senθ₁ = n₂senθ₂" : "n₁·sen θ₁ = n₂·sen θ₂",
        right - 12, chipY, chipSize, "right", 900, NAVY);
    } else if (progress >= 0.75 && progress <= 0.88) {
      r.text(`v₂ = c/n₂ · L = ${fmt(c.criticalAngleDeg)}°`,
        right - 12, chipY, chipSize, "right", 900, "#0d6e64");
    }

    if (progress > 0.88) {
      const eq = mobile
        ? `θ₂ = ${fmt(c.theta2Deg)}° · L = ${fmt(c.criticalAngleDeg)}°`
        : `1,0·sen ${fmt(theta1, 0)}° = ${fmt(n2, 2)}·sen θ₂ → θ₂ = ${fmt(c.theta2Deg)}°`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 17 : 26, "center", 900);
    }
  },
};
