// Cena de Física — Vetores e decomposição em componentes.
// Contrato: mathlab.iso/1.
//
// Escolha de projeção (honestidade do ângulo): como na cena de
// trigonometria, o vetor é desenhado num plano vertical FRONTAL
// (coordenadas de tela, abaixo da faixa segura do título e acima da
// equação final), onde o ângulo θ com a horizontal é o ângulo
// verdadeiro; deitado no tabuleiro isométrico, θ sairia distorcido.
// O tabuleiro entra só como palco. A escala em pixels é normalizada
// para caber (cresce um pouco com F), mas os rótulos mostram os
// valores reais em newtons.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Decompõe o vetor de módulo F que faz ângulo θ com a horizontal:
 *  Fx = F·cos θ (horizontal) e Fy = F·sen θ (vertical). */
export function computeVector(F, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  const fx = F * Math.cos(rad);
  const fy = F * Math.sin(rad);
  return { fx, fy, magnitude: Math.hypot(fx, fy) };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";

/** Seta em coordenadas de tela, de a até b (crescendo com f), com
 *  traço opcionalmente tracejado — as componentes são tracejadas. */
function arrow(r, a, b, color, width, f = 1, dash = []) {
  if (f <= 0.01) return;
  const tip = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  const dx = tip[0] - a[0], dy = tip[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (len < 3) return;
  const ux = dx / len, uy = dy / len;
  const head = Math.min(17, len * 0.4);
  r.line(a, [tip[0] - ux * head * 0.7, tip[1] - uy * head * 0.7], color, width, dash);
  if (f > 0.85) {
    r.poly([
      [tip[0] - ux * head - uy * head * 0.45, tip[1] - uy * head + ux * head * 0.45],
      [tip[0] - ux * head + uy * head * 0.45, tip[1] - uy * head - ux * head * 0.45],
      tip,
    ], color, null);
  }
}

export const vectorScene = {
  contract: "mathlab.iso/1",
  id: "fisica-vetores",
  area: "Física",
  group: "Mecânica",
  subject: "Grandezas vetoriais",
  title: "Vetores",
  subtitle: "decomposição em Fx e Fy",
  parameters: [
    { id: "forca", label: "Módulo de F", min: 2, max: 20, step: 1, default: 10, unit: "N" },
    { id: "angulo", label: "Ângulo θ", min: 0, max: 90, step: 15, default: 60, unit: "°" },
  ],
  note: "Hipóteses: θ é medido a partir da horizontal e o painel é frontal, para o ângulo desenhado ser o verdadeiro. A escala do desenho é normalizada para caber na tela; os rótulos mostram os valores reais.",
  steps: [
    { id: "vetor", title: "O vetor F e o ângulo θ" },
    { id: "fx", title: "Componente horizontal Fx" },
    { id: "fy", title: "Componente vertical Fy" },
    { id: "modulo", title: "Recompor: o módulo volta a ser F" },
  ],
  legend: [
    { color: CORAL, label: "vetor F" },
    { color: BLUE, label: "componente Fx (horizontal)" },
    { color: TEAL, label: "componente Fy (vertical)" },
    { color: GOLD, label: "ângulo θ com a horizontal" },
  ],
  stepContent(params, i) {
    const { forca: F, angulo } = params;
    const v = computeVector(F, angulo);
    return [
      {
        title: "O vetor F e o ângulo θ",
        text: `Um vetor tem módulo, direção e sentido. Aqui F vale ${fmt(F, 0)} N e aponta ${angulo}° acima da horizontal. Decompor é trocar esse vetor inclinado por dois vetores perpendiculares: um horizontal e um vertical.`,
        formula: `F = <strong>${fmt(F, 0)} N</strong> · θ = <strong>${angulo}°</strong>`,
      },
      {
        title: "Componente horizontal Fx",
        text: angulo === 90
          ? "Com θ = 90°, o vetor é totalmente vertical: não sobra nada na horizontal e Fx vale zero."
          : "Fx é o “quanto de F” aponta na horizontal. No triângulo retângulo, Fx é o cateto adjacente a θ — por isso entra o cosseno.",
        formula: `Fx = F·cos ${angulo}° = ${fmt(F, 0)} × ${fmt(Math.cos((angulo * Math.PI) / 180), 2)} = <strong>${fmt(v.fx)} N</strong>`,
      },
      {
        title: "Componente vertical Fy",
        text: angulo === 0
          ? "Com θ = 0°, o vetor é totalmente horizontal: não sobra nada na vertical e Fy vale zero."
          : "Fy é o “quanto de F” aponta na vertical. No triângulo retângulo, Fy é o cateto oposto a θ — por isso entra o seno. Juntas, Fx e Fy formam um retângulo cuja diagonal é o próprio F.",
        formula: `Fy = F·sen ${angulo}° = ${fmt(F, 0)} × ${fmt(Math.sin((angulo * Math.PI) / 180), 2)} = <strong>${fmt(v.fy)} N</strong>`,
      },
      {
        title: "Recompor: o módulo volta a ser F",
        text: "Como as componentes são perpendiculares, Pitágoras devolve o módulo original: a soma vetorial de Fx com Fy é exatamente F — decompor não perde nem cria força.",
        formula: `√(Fx² + Fy²) = √(${fmt(v.fx)}² + ${fmt(v.fy)}²) = <strong>${fmt(v.magnitude)} N</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { forca: F, angulo } = params;
    const v = computeVector(F, angulo);
    return `Painel frontal sobre o tabuleiro isométrico, desenhado de frente para o ângulo ser o verdadeiro. Um vetor de ${fmt(F, 0)} newtons sai da origem fazendo ${angulo} graus com a horizontal. Sua componente horizontal, Fx igual a F vezes cosseno de ${angulo} graus, vale ${fmt(v.fx)} newtons; a componente vertical, Fy igual a F vezes seno de ${angulo} graus, vale ${fmt(v.fy)} newtons. As duas componentes tracejadas formam um retângulo cuja diagonal é o vetor original, e a raiz quadrada de Fx ao quadrado mais Fy ao quadrado devolve o módulo de ${fmt(v.magnitude)} newtons.`;
  },
  draw(r, params, progress) {
    const { forca: F, angulo } = params;
    const v = computeVector(F, angulo);
    const rad = (angulo * Math.PI) / 180;
    const cos = Math.cos(rad), sin = Math.sin(rad);
    r.title("VETORES", "decomposição: Fx = F·cos θ · Fy = F·sen θ");

    // Palco isométrico (mesmo enquadramento da trigonometria).
    r.fit(-3.7, 4.3, 6.25);
    r.board(9, 4.8);

    // Painel frontal: O = origem, T = ponta de F, X/Y = pés das
    // componentes (retângulo O–X–T–Y). Comprimento normalizado para
    // caber entre o título e a equação, crescendo um pouco com F;
    // θ = 0° e θ = 90° não dividem por zero (o limite some do min).
    const mobile = r.width < 560;
    const topLimit = r.titleSafe() + (mobile ? 30 : 38);
    const yBase = r.height - (mobile ? 96 : 104);
    const availW = r.width - (mobile ? 120 : 230);
    const availH = yBase - topLimit;
    const fitLen = Math.min(
      cos > 0.01 ? availW / cos : Infinity,
      sin > 0.01 ? availH / sin : Infinity,
    );
    const len = Math.min(fitLen, (mobile ? 235 : 375) * (0.55 + 0.025 * F));
    const rectW = len * cos, rectH = len * sin;
    // Reserva à esquerda para o rótulo de Fy não vazar da tela
    // quando o retângulo é largo (θ pequeno e F grande no mobile).
    const xO = clamp((r.width - rectW) / 2, mobile ? 100 : 130, r.width - rectW - 16);
    const O = [xO, yBase];
    const X = [xO + rectW, yBase];
    const Y = [xO, yBase - rectH];
    const T = [xO + rectW, yBase - rectH];
    const ctx = r.ctx;
    const size = mobile ? 12.5 : 16;

    // Sombra do painel sobre o tabuleiro.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(xO + rectW / 2, yBase + 12, Math.max(46, rectW * 0.52),
      mobile ? 9 : 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10,35,66,.13)";
    ctx.fill();
    ctx.restore();

    // Fundo do retângulo das componentes (aparece com a 1ª componente).
    const rectIn = easeOutCubic(clamp((progress - 0.3) / 0.2, 0, 1));
    if (rectIn > 0 && rectW > 4 && rectH > 4)
      r.poly([O, X, T, Y], `rgba(255,243,214,${0.55 * rectIn})`, null);

    // Arco do ângulo θ em O (ângulo de tela = ângulo verdadeiro).
    const arcF = easeOutCubic(clamp((progress - 0.12) / 0.18, 0, 1));
    if (arcF > 0 && angulo > 0) {
      const arcR = clamp(len * 0.3, 26, mobile ? 44 : 58);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(O[0], O[1]);
      ctx.arc(O[0], O[1], arcR, 0, -rad * arcF, true);
      ctx.closePath();
      ctx.fillStyle = "rgba(233,169,12,.4)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(O[0], O[1], arcR, 0, -rad * arcF, true);
      ctx.strokeStyle = "#b57f04";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
      if (arcF > 0.6) {
        const mid = rad / 2;
        const dist = Math.max(arcR + 30, 19 / Math.sin(mid));
        r.text(`θ = ${angulo}°`,
          O[0] + Math.cos(mid) * dist,
          O[1] - Math.sin(mid) * dist,
          mobile ? 13 : 16, "center", 900, "#9a6d02");
      }
    } else if (progress > 0.2 && angulo === 0) {
      // Sem arco em θ = 0°: o rótulo vai acima do eixo, longe de Fx.
      r.text("θ = 0°", O[0] + (mobile ? 52 : 68), yBase - 26,
        mobile ? 13 : 16, "center", 900, "#9a6d02");
    }

    // Componentes tracejadas (Fx no passo 2, Fy no passo 3) e os
    // lados de fechamento do retângulo, bem mais fracos.
    const fxIn = easeOutCubic(clamp((progress - 0.3) / 0.16, 0, 1));
    const fyIn = easeOutCubic(clamp((progress - 0.55) / 0.16, 0, 1));
    if (fyIn > 0 && rectW > 4)
      r.line(Y, T, "rgba(10,35,66,.35)", 2, [5, 6]);
    if (fxIn > 0 && rectH > 4)
      r.line(X, T, "rgba(10,35,66,.35)", 2, [5, 6]);
    arrow(r, O, X, BLUE, mobile ? 4 : 5.5, fxIn, [8, 6]);
    arrow(r, O, Y, TEAL, mobile ? 4 : 5.5, fyIn, [8, 6]);

    // Vetor F sólido por cima (passo 1), com brilho ao recompor.
    const glow = easeOutCubic(clamp((progress - 0.8) / 0.08, 0, 1));
    if (glow > 0) r.line(O, T, `rgba(233,169,12,${0.45 * glow})`, mobile ? 13 : 17);
    const fIn = easeOutCubic(clamp((progress - 0.02) / 0.18, 0, 1));
    arrow(r, O, T, CORAL, mobile ? 5 : 7, fIn);
    r.circle(O[0], O[1], 5, "#fffaf0", NAVY, 2.2);

    // Rótulos com os valores reais. Nos extremos a componente nula
    // ganha rótulo próprio, sem seta de comprimento zero.
    if (fIn > 0.85) {
      const mid = [(O[0] + T[0]) / 2, (O[1] + T[1]) / 2];
      if (angulo >= 75) {
        r.text(`F = ${fmt(F, 0)} N`, mid[0] + 16, mid[1], size, "left", 900, "#c7432f");
      } else {
        // Desloca perpendicularmente a F, para fora do retângulo.
        const off = mobile ? 20 : 27;
        r.text(`F = ${fmt(F, 0)} N`, mid[0] - sin * off, mid[1] - cos * off,
          size, "center", 900, "#c7432f");
      }
    }
    if (fxIn > 0.6) {
      r.text(`Fx = ${fmt(v.fx)} N`,
        rectW > 4 ? (O[0] + X[0]) / 2 : O[0],
        yBase + 26, size, "center", 900, "#1f5f98");
    }
    if (fyIn > 0.6) {
      if (rectH > 4) {
        r.text(`Fy = ${fmt(v.fy)} N`, O[0] - 12, (O[1] + Y[1]) / 2,
          size, "right", 900, "#0d6e64");
      } else {
        r.text(`Fy = ${fmt(v.fy)} N`, O[0] - 12, yBase - 26,
          size, "right", 900, "#0d6e64");
      }
    }

    // Fórmula do passo em foco, no canto superior direito (abaixo do título).
    const chipY = r.titleSafe() + (mobile ? 20 : 26);
    const chipSize = mobile ? 13.5 : 19;
    if (progress > 0.3 && progress < 0.55) {
      r.text(`Fx = F·cos ${angulo}°`, r.width - 24, chipY, chipSize, "right", 900, "#1f5f98");
    } else if (progress >= 0.55 && progress < 0.8) {
      r.text(`Fy = F·sen ${angulo}°`, r.width - 24, chipY, chipSize, "right", 900, "#0d6e64");
    } else if (progress >= 0.8 && progress <= 0.88) {
      r.text("|F| = √(Fx² + Fy²)", r.width - 24, chipY, chipSize, "right", 900, "#9a6d02");
    }

    if (progress > 0.88) {
      const narrow = r.width < 780; // forma curta também no desktop estreito
      const eq = narrow
        ? `Fx = ${fmt(v.fx)} N · Fy = ${fmt(v.fy)} N`
        : `Fx = F·cos ${angulo}° = ${fmt(v.fx)} N · Fy = F·sen ${angulo}° = ${fmt(v.fy)} N`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 18 : narrow ? 21 : 28, "center", 900);
    }
  },
};
