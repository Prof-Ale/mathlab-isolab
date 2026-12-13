// Cena de Física — Espelho plano: reflexão e imagem virtual simétrica.
// Contrato: mathlab.iso/1.
//
// Escolha de projeção (honestidade do ângulo): o espelho, o objeto, a
// imagem e os raios são desenhados num plano vertical FRONTAL
// (coordenadas de tela, abaixo da faixa segura do título e acima da
// equação final), onde o ângulo de incidência i e o de reflexão r,
// medidos a partir da normal, são os ângulos verdadeiros; deitados no
// tabuleiro isométrico, sairiam distorcidos. O tabuleiro entra só como
// palco. A escala em pixels é normalizada para caber, mas objeto e
// imagem ficam sempre à mesma distância do espelho, como manda a
// simetria, e os rótulos mostram os valores reais em centímetros.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Espelho plano: a imagem é virtual, direita, do mesmo tamanho do
 *  objeto (ampliação A = +1) e fica atrás do espelho, à mesma
 *  distância que o objeto está à frente. Na reflexão, o ângulo de
 *  incidência é igual ao de reflexão: i = r (medidos da normal). */
export function computePlaneMirror(distanciaCm, anguloDeg) {
  return {
    objectDistanceCm: distanciaCm,
    imageDistanceCm: distanciaCm,
    incidenceDeg: anguloDeg,
    reflectionDeg: anguloDeg,
    magnification: 1,
    isVirtual: true,
  };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";

/** Seta em coordenadas de tela, de a até b (crescendo com f), com
 *  traço opcionalmente tracejado — a imagem virtual é tracejada. */
function arrow(r, a, b, color, width, f = 1, dash = []) {
  if (f <= 0.01) return;
  const tip = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  const dx = tip[0] - a[0], dy = tip[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (len < 3) return;
  const ux = dx / len, uy = dy / len;
  const head = Math.min(16, len * 0.38);
  r.line(a, [tip[0] - ux * head * 0.7, tip[1] - uy * head * 0.7], color, width, dash);
  if (f > 0.85) {
    r.poly([
      [tip[0] - ux * head - uy * head * 0.45, tip[1] - uy * head + ux * head * 0.45],
      [tip[0] - ux * head + uy * head * 0.45, tip[1] - uy * head - ux * head * 0.45],
      tip,
    ], color, null);
  }
}

export const planeMirrorScene = {
  contract: "mathlab.iso/1",
  id: "fisica-espelho-plano",
  area: "Física",
  group: "Óptica",
  subject: "Óptica geométrica",
  title: "Espelho plano",
  subtitle: "imagem virtual, simétrica e do mesmo tamanho",
  parameters: [
    { id: "distancia", label: "Distância do objeto", min: 5, max: 20, step: 1, default: 10, unit: "cm" },
    { id: "angulo", label: "Ângulo de incidência i", min: 0, max: 75, step: 5, default: 30, unit: "°" },
  ],
  note: "Hipóteses: espelho plano ideal e raios desenhados de frente, para i e r serem os ângulos verdadeiros, medidos a partir da normal. Aqui p e p′ são as distâncias (em módulo) do objeto e da imagem ao espelho; a imagem é virtual, atrás do espelho, e a escala do desenho é normalizada para caber na tela.",
  steps: [
    { id: "objeto", title: "O objeto diante do espelho" },
    { id: "reflexao", title: "O raio reflete: i = r" },
    { id: "imagem", title: "A imagem simétrica atrás do espelho" },
    { id: "tamanho", title: "Mesmo tamanho: A = +1" },
  ],
  legend: [
    { color: CORAL, label: "objeto" },
    { color: TEAL, label: "imagem virtual (tracejada, atrás)" },
    { color: GOLD, label: "raio incidente" },
    { color: BLUE, label: "raio refletido" },
    { color: NAVY, label: "normal ao espelho" },
  ],
  stepContent(params, i) {
    const { distancia: p, angulo } = params;
    const c = computePlaneMirror(p, angulo);
    return [
      {
        title: "O objeto diante do espelho",
        text: `A seta coral é o objeto, a ${fmt(p, 0)} cm à frente da face refletora do espelho (o lado hachurado é o fundo, que não reflete). É dessa distância que vai nascer a imagem.`,
        formula: `p = <strong>${fmt(p, 0)} cm</strong>`,
      },
      {
        title: "O raio reflete: i = r",
        text: angulo === 0
          ? "Com i = 0°, o raio chega perpendicular ao espelho, ao longo da normal, e volta sobre si mesmo: r também vale zero."
          : `O raio incidente faz i = ${fmt(angulo, 0)}° com a normal (a reta tracejada perpendicular ao espelho). Ao refletir, ele sai do outro lado da normal com o mesmo ângulo: r = i. É a lei da reflexão.`,
        formula: `i = r = <strong>${fmt(c.reflectionDeg, 0)}°</strong>`,
      },
      {
        title: "A imagem simétrica atrás do espelho",
        text: `Prolongando os raios refletidos para trás do espelho, eles se encontram num ponto simétrico ao objeto: a imagem fica a ${fmt(c.imageDistanceCm, 0)} cm atrás do espelho. Como nenhum raio passa de fato por lá, a imagem é virtual — desenhada tracejada.`,
        formula: `p′ = p = <strong>${fmt(c.imageDistanceCm, 0)} cm</strong> (atrás do espelho)`,
      },
      {
        title: "Mesmo tamanho: A = +1",
        text: "A imagem tem exatamente a altura do objeto e a mesma orientação (direita, sem inverter de cabeça para baixo): a ampliação vale +1. O espelho plano só troca frente e trás — é por isso que no espelho a mão direita parece a esquerda.",
        formula: `A = <strong>+1</strong> · p′ = p = ${fmt(p, 0)} cm · imagem virtual e direita`,
      },
    ][i];
  },
  describe(params) {
    const { distancia: p, angulo } = params;
    const c = computePlaneMirror(p, angulo);
    return `Painel frontal sobre o tabuleiro isométrico, desenhado de frente para os ângulos serem os verdadeiros. Um espelho plano vertical, com o fundo hachurado à direita, tem diante dele um objeto em forma de seta a ${fmt(p, 0)} centímetros da face refletora. Um raio de luz incide no espelho fazendo ${fmt(angulo, 0)} graus com a normal, a reta perpendicular ao espelho, e reflete com o mesmo ângulo, pois o ângulo de reflexão é igual ao de incidência. Atrás do espelho, tracejada, está a imagem virtual, simétrica ao objeto, a ${fmt(c.imageDistanceCm, 0)} centímetros do espelho, com o mesmo tamanho e a mesma orientação: a ampliação é mais um.`;
  },
  draw(r, params, progress) {
    const { distancia: p, angulo } = params;
    const c = computePlaneMirror(p, angulo);
    const rad = (angulo * Math.PI) / 180;
    const mobile = r.width < 560;
    r.title("ESPELHO PLANO", "imagem virtual, simétrica e do mesmo tamanho");

    // Palco isométrico (mesmo enquadramento das outras cenas frontais).
    r.fit(-3.7, 4.3, 6.25);
    r.board(9, 4.8);

    // Geometria frontal: espelho vertical no centro, objeto à esquerda
    // e imagem à direita, ambos a dPx do espelho (simetria exata na
    // tela). A escala é proporcional a p, limitada para os rótulos
    // caberem nos dois tamanhos de tela.
    const top = r.titleSafe() + (mobile ? 16 : 22);
    const yBase = r.height - (mobile ? 84 : 91);
    const xM = r.width / 2;
    const scale = (Math.min(xM, r.width - xM) - (mobile ? 58 : 82)) / 22;
    const dPx = p * scale;
    const xObj = xM - dPx;
    const xImg = xM + dPx;
    const arrowH = mobile ? 42 : 92;
    const tipY = yBase - arrowH;
    const mirrorTop = top + 2;
    const mirrorBot = yBase + (mobile ? 6 : 10);
    const ctx = r.ctx;
    const size = mobile ? 12.5 : 16;

    // Sombra do painel sobre o tabuleiro.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(xM, yBase + (mobile ? 16 : 22), Math.min(r.width * 0.42, dPx + 90),
      mobile ? 8 : 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10,35,66,.13)";
    ctx.fill();
    ctx.restore();

    // Linha do solo do painel.
    r.line([mobile ? 18 : 42, yBase], [r.width - (mobile ? 18 : 42), yBase],
      "rgba(10,35,66,.45)", 2.5);

    // Espelho: face refletora à esquerda (faixa azulada), fundo
    // hachurado à direita — atrás dele só existe imagem virtual.
    r.poly([[xM - 3, mirrorTop], [xM + 7, mirrorTop], [xM + 7, mirrorBot], [xM - 3, mirrorBot]],
      "rgba(47,127,196,.28)", null);
    r.line([xM, mirrorTop], [xM, mirrorBot], NAVY, mobile ? 4 : 5.5);
    for (let y = mirrorTop + 12; y < mirrorBot; y += mobile ? 15 : 19)
      r.line([xM + 7, y], [xM + (mobile ? 16 : 21), y - (mobile ? 8 : 11)],
        "rgba(10,35,66,.55)", 2);
    r.text("espelho", xM + (mobile ? 20 : 27), mirrorTop + 4, size, "left", 900, NAVY);

    // Objeto (passo 1): seta sólida coral.
    const objIn = easeOutCubic(clamp(progress / 0.16, 0, 1));
    arrow(r, [xObj, yBase], [xObj, tipY], CORAL, mobile ? 4.5 : 6.5, objIn);
    r.circle(xObj, yBase, 4, "#fffaf0", NAVY, 2);
    if (objIn > 0.6)
      r.text("objeto", xObj - 11, yBase - arrowH / 2, size, "right", 900, "#c7432f");

    // Raios e normal (passo 2): ponto de incidência Q na parte alta do
    // espelho; incidente chega de cima à esquerda fazendo i com a
    // normal horizontal, refletido sai simétrico, r = i. O comprimento
    // é limitado para nada entrar na faixa do título nem cruzar o objeto.
    const rayIn = easeOutCubic(clamp((progress - 0.25) / 0.2, 0, 1));
    const qY = top + (mobile ? 30 : 91);
    const Q = [xM, qY];
    if (rayIn > 0) {
      const sin = Math.sin(rad), cos = Math.cos(rad);
      const maxLen = mobile ? 58 : 132;
      const len = Math.min(
        maxLen,
        sin > 0.01 ? (qY - top - 6) / sin : Infinity,
        sin > 0.01 ? (yBase - 8 - qY) / sin : Infinity,
        cos > 0.01 ? (xM - (mobile ? 26 : 52)) / cos : Infinity,
      );
      const start = [xM - len * cos, qY - len * sin];
      const end = [xM - len * cos, qY + len * sin];
      // Normal tracejada (para os dois lados do espelho).
      const nLen = Math.max(len * cos + 26, mobile ? 64 : 92);
      ctx.save(); ctx.globalAlpha = rayIn;
      r.line([xM - nLen, qY], [xM + (mobile ? 30 : 42), qY], NAVY, 2, [6, 6]);
      if (angulo === 0) {
        // i = r = 0: o raio volta sobre si mesmo; desenha ida e volta
        // levemente deslocadas para as duas setas aparecerem.
        arrow(r, [start[0], qY - 5], [xM - 4, qY - 5], "#b57f04", mobile ? 3.5 : 4.5, rayIn);
        arrow(r, [xM - 4, qY + 5], [end[0], qY + 5], BLUE, mobile ? 3.5 : 4.5, rayIn);
        r.text("i = r = 0°", start[0] + 6, qY - (mobile ? 18 : 24), size, "left", 900, "#9a6d02");
      } else {
        arrow(r, start, Q, "#b57f04", mobile ? 3.5 : 4.5, rayIn);
        arrow(r, Q, end, BLUE, mobile ? 3.5 : 4.5, rayIn);
        r.circle(start[0], start[1], 4, GOLD, NAVY, 1.6);
        // Arcos de i (acima da normal) e de r (abaixo), iguais.
        const arcR = mobile ? 26 : 38;
        ctx.save();
        ctx.beginPath(); ctx.arc(xM, qY, arcR, Math.PI, Math.PI + rad); ctx.strokeStyle = "#b57f04"; ctx.lineWidth = 3; ctx.stroke();
        ctx.beginPath(); ctx.arc(xM, qY, arcR, Math.PI - rad, Math.PI); ctx.strokeStyle = "#1f5f98"; ctx.lineWidth = 3; ctx.stroke();
        ctx.restore();
        const labR = arcR + (mobile ? 15 : 20);
        r.text(`i = ${fmt(angulo, 0)}°`,
          xM - Math.cos(rad / 2) * labR, qY - Math.sin(rad / 2) * labR - 4,
          size, "center", 900, "#9a6d02");
        r.text(`r = ${fmt(c.reflectionDeg, 0)}°`,
          xM - Math.cos(rad / 2) * labR, qY + Math.sin(rad / 2) * labR + 4,
          size, "center", 900, "#1f5f98");
        if (!mobile) {
          r.text("raio incidente", (start[0] + xM) / 2 - 8, (start[1] + qY) / 2 - 16,
            14, "center", 900, "#9a6d02");
          r.text("raio refletido", (end[0] + xM) / 2 - 8, (end[1] + qY) / 2 + 16,
            14, "center", 900, "#1f5f98");
        }
      }
      r.circle(Q[0], Q[1], 4.5, "#fffaf0", NAVY, 2);
      r.text("normal", xM - nLen - 4, qY, mobile ? 11.5 : 13.5, "right", 800, NAVY);
      ctx.restore();
    }

    // Imagem virtual (passo 3): mesma altura, tracejada, simétrica.
    const imgIn = easeOutCubic(clamp((progress - 0.5) / 0.2, 0, 1));
    if (imgIn > 0) {
      ctx.save(); ctx.globalAlpha = 0.25 + 0.75 * imgIn;
      arrow(r, [xImg, yBase], [xImg, tipY], TEAL, mobile ? 4.5 : 6.5, imgIn, [8, 6]);
      r.circle(xImg, yBase, 4, "#fffaf0", TEAL, 2);
      if (imgIn > 0.6) {
        const nearEdge = xImg > r.width - (mobile ? 74 : 128);
        r.text(mobile ? "imagem" : "imagem virtual",
          nearEdge ? xImg - 11 : xImg + 11, yBase - arrowH / 2, size,
          nearEdge ? "right" : "left", 900, "#0d6e64");
      }
      ctx.restore();
    }

    // Cotas de distância (passos 3–4): p à frente, p′ atrás, iguais.
    const dimIn = easeOutCubic(clamp((progress - 0.55) / 0.18, 0, 1));
    if (dimIn > 0) {
      const yDim = yBase + (mobile ? 17 : 26);
      const equal = easeOutCubic(clamp((progress - 0.75) / 0.13, 0, 1));
      ctx.save(); ctx.globalAlpha = dimIn;
      [[xObj, xM, "#c7432f", mobile ? `p=${fmt(p, 0)}` : `p = ${fmt(p, 0)} cm`],
       [xM, xImg, "#0d6e64", mobile ? `p′=${fmt(c.imageDistanceCm, 0)}` : `p′ = ${fmt(c.imageDistanceCm, 0)} cm`]].forEach(([a, b, color, label]) => {
        if (equal > 0) r.line([a, yDim], [b, yDim], `rgba(233,169,12,${0.55 * equal})`, mobile ? 8 : 11);
        r.line([a, yDim], [b, yDim], color, 2.4);
        r.line([a, yDim - 6], [a, yDim + 6], color, 2.4);
        r.line([b, yDim - 6], [b, yDim + 6], color, 2.4);
        r.text(label, (a + b) / 2, yDim + (mobile ? 13 : 17), mobile ? 11.5 : 14.5,
          "center", 900, color);
      });
      ctx.restore();
    }

    // Fórmula do passo em foco, no canto superior direito (abaixo do título).
    const chipY = r.titleSafe() + (mobile ? 18 : 24);
    const chipSize = mobile ? 13 : 19;
    if (progress > 0.25 && progress < 0.5) {
      r.text("i = r", r.width - 22, chipY, chipSize, "right", 900, "#9a6d02");
    } else if (progress >= 0.5 && progress < 0.75) {
      r.text("p′ = p", r.width - 22, chipY, chipSize, "right", 900, "#0d6e64");
    } else if (progress >= 0.75 && progress <= 0.88) {
      r.text("A = +1", r.width - 22, chipY, chipSize, "right", 900, "#9a6d02");
    }

    if (progress > 0.88) {
      const eq = mobile
        ? `p = p′ = ${fmt(p, 0)} cm · A = +1`
        : `p = p′ = ${fmt(p, 0)} cm · i = r = ${fmt(angulo, 0)}° · A = +1 (virtual)`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 17 : r.width < 780 ? 20 : 26, "center", 900);
    }
  },
};
