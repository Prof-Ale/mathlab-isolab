// Cena de Física — Movimento uniformemente variado (MUV) e queda livre.
// Contrato: mathlab.iso/1. Hipóteses declaradas: aceleração constante
// para baixo, sem resistência do ar, g = 9,8 m/s². Queda livre é o caso
// particular a = g; com a ≠ g o texto não afirma queda livre.
//
// Visual: torre isométrica com o objeto caindo ao lado dela. Os
// "fantasmas" marcam as posições em instantes igualmente espaçados
// (0, t/3, 2t/3, t): o espaçamento crescente entre eles é a assinatura
// do MUV. A altura desenhada é normalizada (Δs pode passar de 100 m),
// mas os rótulos de tempo e deslocamento são os valores reais.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

export const G = 9.8; // m/s²

/** MUV com aceleração constante: v = v0 + a·t e Δs = v0·t + a·t²/2. */
export function computeMuv(v0, accel, time) {
  return {
    speedMs: v0 + accel * time,
    displacementM: v0 * time + 0.5 * accel * time * time,
  };
}

const INK = "#0a2342";
const TOWER = "#8fa6ad";
const ROOF = "#10315c";
const BALL = "#ef6f5c";
const VELOCITY = "#0f7a6e";
const WINDOW = "rgba(233,169,12,.85)";
const WINDOW_SIDE = "rgba(16,49,92,.55)";
const NOT_FREE = "#c7432f";

/** Seta de tela: linha com ponta triangular simples (duas farpas). */
function arrow(r, from, to, color, width = 4) {
  r.line(from, to, color, width);
  const ang = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const head = 13;
  [-0.45, 0.45].forEach(off => {
    r.line(to, [to[0] + head * Math.cos(ang + Math.PI + off),
      to[1] + head * Math.sin(ang + Math.PI + off)], color, width);
  });
}

/** Queda livre de verdade só quando a aceleração é a da gravidade. */
const isFreeFall = accel => Math.abs(accel - G) < 0.05;

export const muvScene = {
  contract: "mathlab.iso/1",
  id: "fisica-muv-queda-livre",
  area: "Física",
  group: "Mecânica",
  subject: "Cinemática",
  title: "MUV e queda livre",
  subtitle: "velocidade e deslocamento com aceleração constante",
  parameters: [
    { id: "v0", label: "Velocidade inicial v₀", min: 0, max: 10, step: 1, default: 0, unit: "m/s" },
    { id: "a", label: "Aceleração a", min: 2, max: 12, step: 0.2, default: 9.8, unit: "m/s²" },
    { id: "t", label: "Tempo t", min: 1, max: 5, step: 0.5, default: 3, unit: "s" },
  ],
  note: "Hipóteses: aceleração constante para baixo e sem resistência do ar; g = 9,8 m/s². É queda livre só quando a = g — ajuste a aceleração para 9,8 m/s². A altura da torre no desenho é esquemática; os rótulos mostram os valores reais.",
  steps: [
    { id: "partida", title: "A partida: v₀" },
    { id: "velocidade", title: "A velocidade cresce: v = v₀ + at" },
    { id: "deslocamento", title: "O deslocamento: Δs com t²" },
    { id: "queda-livre", title: "Queda livre é MUV com a = g" },
  ],
  legend: [
    { color: BALL, label: "objeto caindo" },
    { color: "#f2a49a", label: "fantasmas em instantes iguais" },
    { color: VELOCITY, label: "velocidade v (seta cresce)" },
    { color: TOWER, label: "torre (altura esquemática)" },
  ],
  stepContent(params, i) {
    const { v0, a, t } = params;
    const c = computeMuv(v0, a, t);
    const free = isFreeFall(a);
    return [
      {
        title: "A partida: v₀",
        text: v0 === 0
          ? "O objeto é solto do alto da torre, partindo do repouso. A aceleração constante vai fazê-lo ganhar velocidade a cada instante."
          : `O objeto já parte para baixo com v₀ = ${fmt(v0, 0)} m/s, como se tivesse sido lançado do alto da torre. A aceleração constante continua aumentando essa velocidade.`,
        formula: `v₀ = <strong>${fmt(v0, 0)} m/s</strong> · a = <strong>${fmt(a)} m/s²</strong>`,
      },
      {
        title: "A velocidade cresce: v = v₀ + at",
        text: `A cada segundo, a velocidade aumenta de ${fmt(a)} m/s — sempre o mesmo tanto, porque a aceleração é constante. Em ${fmt(t)} s, o ganho total é a·t.`,
        formula: `v = v₀ + at = ${fmt(v0, 0)} + ${fmt(a)} × ${fmt(t)} = <strong>${fmt(c.speedMs)} m/s</strong>`,
      },
      {
        title: "O deslocamento: Δs com t²",
        text: "Como a velocidade cresce, o objeto percorre trechos cada vez maiores em tempos iguais — veja o espaçamento entre os fantasmas aumentar. É o t² na fórmula do deslocamento.",
        formula: `Δs = v₀t + at²/2 = ${fmt(v0, 0)} × ${fmt(t)} + ${fmt(a)} × ${fmt(t)}²/2 = <strong>${fmt(c.displacementM)} m</strong>`,
      },
      free
        ? {
          title: "Queda livre é MUV com a = g",
          text: "Com a = g = 9,8 m/s² e sem resistência do ar, isto é queda livre: o mesmo MUV de sempre, só que quem acelera é a gravidade. Sem ar, objetos leves e pesados caem juntos.",
          formula: `a = g = 9,8 m/s² → v = <strong>${fmt(c.speedMs)} m/s</strong> · Δs = <strong>${fmt(c.displacementM)} m</strong>`,
        }
        : {
          title: "Queda livre é MUV com a = g",
          text: `Aqui a = ${fmt(a)} m/s², diferente de g: não é queda livre — algo está segurando ou empurrando o objeto além da gravidade. Ajuste a aceleração para 9,8 m/s² para ver a queda livre de verdade.`,
          formula: `a = ${fmt(a)} m/s² ≠ g → <strong>não é queda livre</strong>`,
        },
    ][i];
  },
  describe(params) {
    const { v0, a, t } = params;
    const c = computeMuv(v0, a, t);
    const partida = v0 === 0
      ? "solto do repouso do alto de uma torre isométrica"
      : `lançado para baixo com velocidade inicial de ${fmt(v0, 0)} metros por segundo do alto de uma torre isométrica`;
    const fecho = isFreeFall(a)
      ? "Como a aceleração é a da gravidade, 9,8 metros por segundo ao quadrado, e não há resistência do ar, é uma queda livre."
      : `Como a aceleração de ${fmt(a)} metros por segundo ao quadrado é diferente da gravidade, não é queda livre.`;
    return `Objeto ${partida}, caindo ao lado da torre com aceleração constante de ${fmt(a)} metros por segundo ao quadrado. Fantasmas marcam as posições em instantes igualmente espaçados, cada vez mais afastados entre si. Após ${fmt(t)} segundos, a velocidade é ${fmt(c.speedMs)} metros por segundo e o deslocamento é ${fmt(c.displacementM)} metros. ${fecho}`;
  },
  draw(r, params, progress) {
    const { v0, a, t } = params;
    const c = computeMuv(v0, a, t);
    const mobile = r.width < 560;
    const ctx = r.ctx;
    r.title("MUV E QUEDA LIVRE", "v cresce com t · Δs cresce com t²");

    // Enquadra torre (topo do telhado/antena) e tabuleiro abaixo do
    // título e acima da equação final.
    r.fit(-9.15, 3.85, 5.6);
    r.board(8, 4.4, "#dfe7dd");

    // Torre isométrica: corpo, telhado, antena com bandeira, janelas.
    r.box(-3.2, -0.2, 0, 1.8, 1.8, 6.8, TOWER);
    r.box(-3.38, -0.38, 6.8, 2.16, 2.16, 0.32, ROOF);
    const antennaBase = r.P(-2.3, 0.7, 7.12);
    const antennaTop = r.P(-2.3, 0.7, 7.85);
    r.line(antennaBase, antennaTop, INK, 3);
    r.poly([antennaTop, [antennaTop[0] + 22, antennaTop[1] + 6],
      [antennaTop[0], antennaTop[1] + 12]], BALL, null);
    [1.3, 2.9, 4.5].forEach(z => {
      // Janelas da face frontal (+y) e da face lateral (+x).
      [[-2.95, -2.6], [-2.2, -1.85]].forEach(([x0, x1]) => {
        r.poly([r.P(x0, 1.61, z), r.P(x1, 1.61, z),
          r.P(x1, 1.61, z + 0.8), r.P(x0, 1.61, z + 0.8)], WINDOW, null);
      });
      [[0.05, 0.5], [0.85, 1.3]].forEach(([y0, y1]) => {
        r.poly([r.P(-1.39, y0, z), r.P(-1.39, y1, z),
          r.P(-1.39, y1, z + 0.8), r.P(-1.39, y0, z + 0.8)], WINDOW_SIDE, null);
      });
    });
    // Porta na base da face frontal.
    r.poly([r.P(-2.55, 1.61, 0), r.P(-2.05, 1.61, 0),
      r.P(-2.05, 1.61, 1.05), r.P(-2.55, 1.61, 1.05)], ROOF, null);

    // Plataforma de lançamento saindo da lateral da torre.
    r.box(-1.4, 0.85, 6.28, 2.15, 0.7, 0.18, ROOF);
    r.line(r.P(-1.4, 1.2, 5.3), r.P(0.55, 1.2, 6.28), INK, 3);

    // Coluna de queda: x de tela constante ao lado da torre. A altura
    // desenhada é normalizada; os rótulos carregam os valores reais.
    const colX = r.P(1.1, 1.2, 0)[0];
    const yTop = r.P(1.1, 1.2, 6.62)[1];
    const yGround = r.P(1.1, 1.2, 0.38)[1];
    const groundY = r.P(1.1, 1.2, 0)[1];
    const radius = clamp(r.scale * 0.42, 11, 16);
    const fracAt = tau => (c.displacementM > 0
      ? (v0 * tau + 0.5 * a * tau * tau) / c.displacementM : 0);
    const yAt = tau => yTop + (yGround - yTop) * fracAt(tau);

    // Guia tracejada da trajetória e alvo no solo.
    r.line([colX, yTop], [colX, yGround], "rgba(10,35,66,.35)", 2, [5, 6]);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(colX, groundY, r.scale * 0.55, r.scale * 0.17, 0, 0, Math.PI * 2);
    ctx.strokeStyle = BALL;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 5]);
    ctx.stroke();
    ctx.restore();

    // Progresso da queda: τ vai de 0 a t; a posição segue a física
    // (fração quadrática), então o objeto acelera de verdade na tela.
    const u = clamp((progress - 0.05) / 0.8, 0, 1);
    const tauNow = t * u;
    const objY = yAt(tauNow);
    const vNow = v0 + a * tauNow;

    // Sombra no solo, crescendo conforme o objeto se aproxima.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(colX, groundY, r.scale * (0.3 + 0.35 * fracAt(tauNow)),
      r.scale * 0.13, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(10,35,66,${0.1 + 0.12 * fracAt(tauNow)})`;
    ctx.fill();
    ctx.restore();

    // Fantasmas em instantes iguais, com rótulos tempo/deslocamento.
    // Rótulos com espaçamento mínimo para não colidirem quando os
    // primeiros fantasmas estão pertinho (v₀ = 0).
    const labelX = colX + (mobile ? 62 : 118);
    const labelGap = mobile ? 17 : 22;
    let prevLabelY = -Infinity;
    for (let i = 0; i <= 3; i++) {
      const tau = (t * i) / 3;
      const gy = yAt(tau);
      const labelY = Math.max(gy, prevLabelY + labelGap, r.titleSafe() + 16);
      prevLabelY = labelY;
      const appear = i === 0
        ? easeOutCubic(clamp((u - 0.03) / 0.08, 0, 1))
        : easeOutCubic(clamp((u - i / 3 + 0.02) / 0.08, 0, 1));
      if (appear <= 0.02) continue;
      ctx.save();
      ctx.globalAlpha = appear;
      ctx.setLineDash([4, 4]);
      r.circle(colX, gy, radius, "rgba(239,111,92,.32)", "rgba(199,67,47,.75)", 2);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = appear;
      r.line([colX + radius + 4, gy], [labelX - 8, labelY],
        "rgba(10,35,66,.4)", 1.6, [3, 4]);
      const sTau = v0 * tau + 0.5 * a * tau * tau;
      r.text(mobile
        ? `${fmt(tau)} s · ${fmt(sTau)} m`
        : `t = ${fmt(tau)} s · Δs = ${fmt(sTau)} m`,
        labelX, labelY, mobile ? 11.5 : 14, "left", 800, "#5b6b7a");
      ctx.restore();
    }

    // Seta da velocidade ao lado do objeto: cresce com v (comprimento
    // proporcional a v/v final), ponta na altura do objeto.
    if (vNow > 0.3 && c.speedMs > 0) {
      const vLen = Math.max((mobile ? 44 : 64) * (vNow / c.speedMs), 14);
      const vx = colX + radius + (mobile ? 14 : 20);
      arrow(r, [vx, objY - vLen], [vx, objY - 2], VELOCITY, mobile ? 3.5 : 4.5);
    }

    // Objeto caindo.
    r.circle(colX, objY, radius, BALL, INK, 2.5);
    r.circle(colX - radius * 0.35, objY - radius * 0.35, radius * 0.28,
      "rgba(255,250,240,.85)", null);

    // Rótulo da partida no passo 1.
    if (progress < 0.3) {
      r.text(`v₀ = ${fmt(v0, 0)} m/s`, colX, yTop - radius - 16,
        mobile ? 12.5 : 15, "center", 900, INK);
    }

    // Chip no canto superior direito (abaixo do título): velocidade
    // atual nos passos 1–3; veredito queda livre ou não no passo 4.
    const chipY = r.titleSafe() + (mobile ? 20 : 26);
    const chipSize = mobile ? 14 : 19;
    if (progress <= 0.88 && progress < 0.72) {
      r.text(`v = ${fmt(vNow)} m/s`, r.width - 24, chipY, chipSize, "right", 900, VELOCITY);
    } else if (progress <= 0.88) {
      r.text(isFreeFall(a)
        ? (mobile ? "a = g · queda livre" : "a = g = 9,8 m/s² · queda livre")
        : `a = ${fmt(a)} m/s² ≠ g`,
        r.width - 24, chipY, chipSize, "right", 900,
        isFreeFall(a) ? "#9a6d02" : NOT_FREE);
    }

    if (progress > 0.88) {
      r.text(`v = ${fmt(c.speedMs)} m/s · Δs = ${fmt(c.displacementM)} m`,
        r.width / 2, r.height - 34, mobile ? 18 : 28, "center", 900);
    }
  },
};
