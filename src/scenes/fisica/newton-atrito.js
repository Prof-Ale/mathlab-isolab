// Cena de Física — Leis de Newton e atrito num bloco empurrado.
// Contrato: mathlab.iso/1. Valores declarados: g = 9,8 m/s²,
// superfície horizontal (por isso a normal iguala o peso) e um único
// coeficiente μ — o atrito cinético é aproximado pelo estático máximo.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

export const G = 9.8; // m/s²

/** Bloco de massa m sobre superfície horizontal, empurrado por F com
 *  coeficiente de atrito μ. Peso e normal valem m·g; o atrito máximo
 *  é μ·N. Se F não vence o atrito máximo, o bloco fica parado e o
 *  atrito apenas equilibra F; vencendo, a resultante é F − μ·N e a
 *  aceleração segue a 2ª lei, a = Fres/m. */
export function computeNewton(massKg, appliedN, mu) {
  const weightN = massKg * G;
  const normalN = weightN;
  const frictionMaxN = mu * normalN;
  const moving = appliedN > frictionMaxN;
  const frictionN = moving ? frictionMaxN : appliedN;
  const netN = moving ? appliedN - frictionMaxN : 0;
  const accelMs2 = netN / massKg;
  return { weightN, normalN, frictionMaxN, frictionN, netN, accelMs2, moving };
}

const NAVY = "#0a2342";
const BLOCK = "#e9a90c";
const APPLIED = "#2f7fc4";  // azul: força aplicada F
const FRICTION = "#ef6f5c"; // coral: atrito, contra o movimento
const NORMAL = "#159a8c";   // teal: normal N, para cima
const WEIGHT = "#33506e";   // azul-marinho: peso P, para baixo
const NET = "#7a4fa3";      // roxo: força resultante

/** Newton sem casa decimal quando é inteiro: 49 N, mas 19,6 N. */
function fmtN(n) {
  return fmt(n, Math.abs(n - Math.round(n)) < 0.05 ? 0 : 1);
}

/** Seta em coordenadas de tela, de a até b (crescendo com f). */
function arrow(r, a, b, color, width, f = 1, dash = []) {
  if (f <= 0.01) return;
  const tip = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  const dx = tip[0] - a[0], dy = tip[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (len < 3) return;
  const ux = dx / len, uy = dy / len;
  const head = Math.min(16, len * 0.45);
  r.line(a, [tip[0] - ux * head * 0.7, tip[1] - uy * head * 0.7], color, width, dash);
  if (f > 0.85) {
    r.poly([
      [tip[0] - ux * head - uy * head * 0.45, tip[1] - uy * head + ux * head * 0.45],
      [tip[0] - ux * head + uy * head * 0.45, tip[1] - uy * head - ux * head * 0.45],
      tip,
    ], color, null);
  }
}

export const newtonFrictionScene = {
  contract: "mathlab.iso/1",
  id: "fisica-newton-atrito",
  area: "Física",
  group: "Mecânica",
  subject: "Dinâmica",
  title: "Newton e atrito",
  subtitle: "força resultante, atrito e aceleração",
  parameters: [
    { id: "massa", label: "Massa do bloco", min: 1, max: 10, step: 1, default: 5, unit: "kg" },
    { id: "forca", label: "Força aplicada F", min: 0, max: 80, step: 5, default: 40, unit: "N" },
    { id: "mu", label: "Coeficiente de atrito μ", min: 0, max: 0.8, step: 0.1, default: 0.4, unit: "—" },
  ],
  note: "Hipóteses: superfície horizontal (a normal iguala o peso), g = 9,8 m/s² e um único μ — o atrito cinético é aproximado pelo estático máximo. As setas são proporcionais às forças, com um teto visual para caber na tela; os rótulos mostram os valores reais.",
  steps: [
    { id: "verticais", title: "Peso e normal se cancelam" },
    { id: "atrito-maximo", title: "Atrito máximo: μ·N" },
    { id: "comparar", title: "F vence o atrito?" },
    { id: "resultante", title: "Resultante e a = Fres/m" },
  ],
  legend: [
    { color: APPLIED, label: "força aplicada F" },
    { color: FRICTION, label: "atrito (contra o movimento)" },
    { color: WEIGHT, label: "peso P (para baixo)" },
    { color: NORMAL, label: "normal N (para cima)" },
    { color: NET, label: "força resultante Fres" },
  ],
  stepContent(params, i) {
    const { massa: m, forca: F, mu } = params;
    const n = computeNewton(m, F, mu);
    return [
      {
        title: "Peso e normal se cancelam",
        text: `O peso puxa o bloco de ${fmt(m, 0)} kg para baixo e o piso responde com a normal, para cima. Na superfície horizontal as duas se cancelam — e é a normal que manda no atrito.`,
        formula: `P = N = mg = ${fmt(m, 0)} × 9,8 = <strong>${fmtN(n.weightN)} N</strong>`,
      },
      {
        title: "Atrito máximo: μ·N",
        text: `O atrito segura o bloco até um limite: o coeficiente μ = ${fmt(mu)} vezes a normal. Abaixo desse limite, o atrito só equilibra o empurrão — ele não empurra o bloco para trás.`,
        formula: `fat,máx = μ·N = ${fmt(mu)} × ${fmtN(n.normalN)} = <strong>${fmtN(n.frictionMaxN)} N</strong>`,
      },
      {
        title: "F vence o atrito?",
        text: n.moving
          ? `A força aplicada de ${fmtN(F)} N passa do atrito máximo de ${fmtN(n.frictionMaxN)} N: sobra força e o bloco desliza, acelerando (1ª lei: sem resultante, não haveria mudança de movimento).`
          : `A força aplicada de ${fmtN(F)} N não passa do atrito máximo de ${fmtN(n.frictionMaxN)} N: o atrito equilibra F exatamente e o bloco continua parado (1ª lei).`,
        formula: n.moving
          ? `F = ${fmtN(F)} N &gt; fat,máx = ${fmtN(n.frictionMaxN)} N → <strong>desliza</strong>`
          : `F = ${fmtN(F)} N ≤ fat,máx = ${fmtN(n.frictionMaxN)} N → <strong>parado</strong>`,
      },
      {
        title: "Resultante e a = Fres/m",
        text: n.moving
          ? "O que sobra de F depois do atrito é a força resultante. Pela 2ª lei de Newton, ela acelera o bloco: quanto maior a massa, menor a aceleração para a mesma resultante."
          : "Com o atrito equilibrando F, a resultante é zero e a aceleração também: parado, o bloco continua parado.",
        formula: n.moving
          ? `Fres = ${fmtN(F)} − ${fmtN(n.frictionN)} = ${fmtN(n.netN)} N · a = ${fmtN(n.netN)}/${fmt(m, 0)} = <strong>${fmt(n.accelMs2, 2)} m/s²</strong>`
          : `Fres = ${fmtN(F)} − ${fmtN(n.frictionN)} = <strong>0 N</strong> · a = <strong>0 m/s²</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { massa: m, forca: F, mu } = params;
    const n = computeNewton(m, F, mu);
    const outcome = n.moving
      ? `Como F vence o atrito máximo, a força resultante é ${fmtN(F)} menos ${fmtN(n.frictionN)}, igual a ${fmtN(n.netN)} newtons, e o bloco desliza acelerando a ${fmt(n.accelMs2, 2)} metros por segundo ao quadrado, pela segunda lei de Newton.`
      : `Como F não vence o atrito máximo, o atrito vale só ${fmtN(n.frictionN)} newtons, equilibrando a força aplicada: a resultante é zero e o bloco fica parado.`;
    return `Maquete isométrica de um bloco de ${fmt(m, 0)} quilogramas sobre um piso horizontal, empurrado por uma força aplicada de ${fmtN(F)} newtons, com coeficiente de atrito ${fmt(mu)}. O peso e a normal valem ${fmtN(n.weightN)} newtons e se cancelam na vertical. O atrito máximo é μ vezes a normal, ${fmt(mu)} vezes ${fmtN(n.normalN)}, igual a ${fmtN(n.frictionMaxN)} newtons, apontando contra o movimento. ${outcome}`;
  },
  draw(r, params, progress) {
    const { massa: m, forca: F, mu } = params;
    const n = computeNewton(m, F, mu);
    const mobile = r.width < 560;
    r.title("LEIS DE NEWTON E ATRITO", "Fres = m·a · atrito máximo = μ·N");
    // Tabuleiro 10×4,6 enquadrado pelos cantos projetados; as setas
    // verticais flanqueiam o bloco sem sair dessa moldura.
    r.fit(-3.85, 4.45, 6.6);
    r.board(10, 4.6, "#dfe7dd");

    // Pista sobre o tabuleiro, com marcas de posição.
    const trackZ = 0.14;
    r.box(-4.4, -1.0, 0, 8.8, 2.0, trackZ, "#cbb98f");
    for (let x = -4; x <= 4.01; x += 1)
      r.line(r.P(x, -1.0, trackZ + 0.01), r.P(x, 1.0, trackZ + 0.01),
        "rgba(10,35,66,.18)", 2);

    // Bloco: desliza acelerando (deslocamento ∝ t²) só se F vence o
    // atrito; parado, fica onde está.
    const slideF = clamp((progress - 0.66) / 0.32, 0, 1);
    const bx = -1.4 + (n.moving ? 3.2 * slideF * slideF : 0);
    const bw = 1.6, bd = 1.4, bh = 1.15;
    r.box(bx - bw / 2, -bd / 2, trackZ, bw, bd, bh, BLOCK);
    const face = r.P(bx, bd / 2, trackZ + bh / 2);
    r.textPlain(`${fmt(m, 0)} kg`, face[0] - 6, face[1] + 8,
      mobile ? 12 : 15, "center", 850, "#0a2342");

    const center = r.P(bx, 0, trackZ + bh / 2);
    const labelSize = mobile ? 12 : 14.5;
    // Comprimentos proporcionais às forças, com teto visual (rótulos
    // reais). Horizontais em unidades do mundo, verticais em pixels.
    const lenH = newtons => clamp(newtons * 0.035, 0, 2.2);
    const lenV = clamp(n.weightN * 1.1, 34, 110) * (mobile ? 0.7 : 1);

    // Passo 1: peso e normal verticais flanqueando o bloco.
    const vertIn = easeOutCubic(clamp((progress - 0.04) / 0.16, 0, 1));
    if (vertIn > 0) {
      const off = 1.55 * r.scale;
      const nx = center[0] - off, px = center[0] + off;
      arrow(r, [nx, center[1] + lenV / 2], [nx, center[1] - lenV / 2], NORMAL, 4.5, vertIn);
      arrow(r, [px, center[1] - lenV / 2], [px, center[1] + lenV / 2], WEIGHT, 4.5, vertIn);
      if (vertIn > 0.6) {
        r.text(mobile ? `N=${fmtN(n.normalN)} N` : `N = ${fmtN(n.normalN)} N`,
          nx - 9, center[1] - lenV / 2, labelSize, "right", 900, "#0d6e64");
        r.text(mobile ? `P=${fmtN(n.weightN)} N` : `P = ${fmtN(n.weightN)} N`,
          px + 9, center[1] + lenV / 2, labelSize, "left", 900, "#33506e");
      }
    }

    // Passo 2: atrito na base, contra o movimento (+x). A extensão
    // tracejada mostra quanto falta até o atrito máximo.
    const fricIn = easeOutCubic(clamp((progress - 0.3) / 0.16, 0, 1));
    if (fricIn > 0) {
      const y = 1.12, z = trackZ + 0.1;
      const tail = r.P(bx + 0.35, y, z);
      const head = r.P(bx + 0.35 - lenH(n.frictionN), y, z);
      const maxHead = r.P(bx + 0.35 - lenH(n.frictionMaxN), y, z);
      if (n.frictionMaxN - n.frictionN > 0.05 && fricIn > 0.85) {
        r.line(head, maxHead, "rgba(239,111,92,.55)", 3, [5, 5]);
        r.line([maxHead[0], maxHead[1] - 8], [maxHead[0], maxHead[1] + 8],
          "rgba(239,111,92,.8)", 3);
      }
      if (n.frictionN > 0.05) {
        arrow(r, tail, head, FRICTION, 5, fricIn);
      } else if (fricIn > 0.6) {
        r.circle(tail[0], tail[1], 4.5, "#fffaf0", FRICTION, 2.2);
      }
      if (fricIn > 0.6) {
        const anchor = n.frictionMaxN > n.frictionN + 0.05 ? maxHead : head;
        r.text(mobile ? `fat=${fmtN(n.frictionN)} N` : `atrito = ${fmtN(n.frictionN)} N`,
          Math.max(anchor[0] - 8, mobile ? 86 : 132),
          anchor[1] + (mobile ? 18 : 22),
          labelSize, "right", 900, "#c7432f");
      }
    }

    // Passo 3: força aplicada empurrando o bloco (+x), atrás dele.
    const appIn = easeOutCubic(clamp((progress - 0.55) / 0.16, 0, 1));
    if (appIn > 0) {
      const z = trackZ + bh / 2;
      const head = r.P(bx - bw / 2 - 0.08, -0.15, z);
      const tail = r.P(bx - bw / 2 - 0.08 - lenH(F), -0.15, z);
      if (F > 0.05) {
        arrow(r, tail, head, APPLIED, 5.5, appIn);
      } else if (appIn > 0.6) {
        r.circle(head[0], head[1], 4.5, "#fffaf0", APPLIED, 2.2);
      }
      if (appIn > 0.6) {
        r.text(mobile ? `F=${fmtN(F)} N` : `F = ${fmtN(F)} N`,
          tail[0] - 4,
          Math.max(r.titleSafe() + (mobile ? 12 : 14), tail[1] - (mobile ? 16 : 20)),
          labelSize, "center", 900, "#1f5f98");
      }
    }

    // Passo 4: resultante acima do bloco, no sentido do movimento.
    const netIn = easeOutCubic(clamp((progress - 0.8) / 0.14, 0, 1));
    if (netIn > 0 && n.moving) {
      const y = -1.25, z = trackZ + bh + 0.55;
      const tail = r.P(bx - 0.8, y, z);
      const head = r.P(bx - 0.8 + lenH(n.netN), y, z);
      arrow(r, tail, head, NET, 5.5, netIn);
      if (netIn > 0.6) {
        r.text(mobile ? `Fres=${fmtN(n.netN)} N` : `Fres = ${fmtN(n.netN)} N`,
          (tail[0] + head[0]) / 2,
          Math.max(r.titleSafe() + (mobile ? 12 : 14),
            (tail[1] + head[1]) / 2 - (mobile ? 16 : 20)),
          labelSize, "center", 900, "#5f3d82");
      }
    }

    // Leitura do passo em foco, no canto superior direito (abaixo do título).
    const chipY = r.titleSafe() + (mobile ? 20 : 26);
    const chipSize = mobile ? 13 : 18;
    if (progress > 0.3 && progress < 0.55) {
      r.text(mobile ? `fat,máx = ${fmtN(n.frictionMaxN)} N`
        : `fat,máx = μ·N = ${fmtN(n.frictionMaxN)} N`,
        r.width - 24, chipY, chipSize, "right", 900, "#c7432f");
    } else if (progress >= 0.55 && progress <= 0.88) {
      const status = n.moving
        ? (mobile ? `a = ${fmt(n.accelMs2, 2)} m/s²` : `desliza: a = ${fmt(n.accelMs2, 2)} m/s²`)
        : (mobile ? "parado" : "parado: atrito equilibra F");
      r.text(status, r.width - 24, chipY, chipSize, "right", 900,
        n.moving ? "#5f3d82" : "#c7432f");
    }

    if (progress > 0.88) {
      const narrow = r.width < 780; // forma curta também no desktop estreito
      const eq = n.moving
        ? (narrow
          ? `Fres = ${fmtN(n.netN)} N · a = ${fmt(n.accelMs2, 2)} m/s²`
          : `Fres = ${fmtN(n.netN)} N · a = Fres/m = ${fmt(n.accelMs2, 2)} m/s²`)
        : (narrow ? "Fres = 0 · a = 0 (parado)" : "Fres = 0 N · a = 0 m/s² (parado)");
      r.text(eq, r.width / 2, r.height - 34, mobile ? 18 : narrow ? 21 : 28, "center", 900);
    }
  },
};
