// Cena de Física — Plano inclinado sem atrito.
// Contrato: mathlab.iso/1. Hipóteses declaradas: sem atrito, g = 9,8 m/s².
//
// Escolha de projeção (honestidade do ângulo): uma cunha isométrica teria
// a inclinação distorcida pela projeção — o ângulo desenhado não seria θ
// e a decomposição do peso sairia errada. Por isso a cunha é desenhada
// num plano vertical FRONTAL (coordenadas de tela, abaixo da faixa segura
// do título e acima da equação final), onde θ é o ângulo verdadeiro e as
// setas têm comprimentos proporcionais às forças; o tabuleiro isométrico
// entra só como palco. A escala da cunha é normalizada para caber, mas os
// rótulos mostram os valores reais.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

export const G = 9.8; // m/s²

/** Sem atrito: P = mg; ao longo da rampa age P·sen θ, perpendicular à
 *  rampa age P·cos θ (cancelada pela normal). Resultante = P·sen θ, logo
 *  a = g·sen θ — a massa cancela. */
export function computeIncline(massKg, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  const weightN = massKg * G;
  const parallelN = weightN * Math.sin(rad);
  const perpendicularN = weightN * Math.cos(rad);
  return {
    weightN,
    parallelN,
    perpendicularN,
    normalN: perpendicularN,
    accelMs2: G * Math.sin(rad),
  };
}

const INK = "#0a2342";
const WEIGHT = "#0a2342";
const PARALLEL = "#c7432f";
const PERPENDICULAR = "#0d6e64";
const NORMAL = "#1f5f98";
const BLOCK = "#e9a90c";
const RAMP_FILL = "#d7e3e6";
const RAMP_EDGE = "#5b7a84";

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

export const inclineScene = {
  contract: "mathlab.iso/1",
  id: "fisica-plano-inclinado",
  area: "Física",
  group: "Mecânica",
  subject: "Dinâmica",
  title: "Plano inclinado",
  subtitle: "decompondo o peso na rampa sem atrito",
  parameters: [
    { id: "m", label: "Massa do bloco", min: 1, max: 10, step: 1, default: 4, unit: "kg" },
    { id: "angulo", label: "Ângulo θ da rampa", min: 10, max: 60, step: 5, default: 30, unit: "°" },
  ],
  note: "Hipóteses: sem atrito entre bloco e rampa, g = 9,8 m/s². O desenho é frontal para o ângulo θ ser o verdadeiro, e os comprimentos das setas são proporcionais às forças.",
  steps: [
    { id: "peso", title: "O peso P = mg" },
    { id: "decomposicao", title: "Decompor o peso" },
    { id: "normal", title: "A normal cancela a perpendicular" },
    { id: "aceleracao", title: "a = g·sen θ, sem a massa" },
  ],
  legend: [
    { color: WEIGHT, label: "peso P (vertical)" },
    { color: PARALLEL, label: "componente P·sen θ (ao longo da rampa)" },
    { color: PERPENDICULAR, label: "componente P·cos θ (perpendicular)" },
    { color: NORMAL, label: "força normal N" },
    { color: BLOCK, label: "bloco" },
  ],
  stepContent(params, i) {
    const { m, angulo } = params;
    const c = computeIncline(m, angulo);
    return [
      {
        title: "O peso P = mg",
        text: `A gravidade puxa o bloco de ${fmt(m, 0)} kg para baixo, na vertical — repare que a seta do peso não é perpendicular à rampa inclinada de ${fmt(angulo, 0)}°.`,
        formula: `P = mg = ${fmt(m, 0)} × 9,8 = <strong>${fmt(c.weightN)} N</strong>`,
      },
      {
        title: "Decompor o peso",
        text: "Trocamos o peso por duas componentes: uma ao longo da rampa, que faz o bloco descer, e outra perpendicular à rampa, que aperta o bloco contra ela. O paralelogramo tracejado mostra que as duas somam o peso.",
        formula: `P·sen ${fmt(angulo, 0)}° = <strong>${fmt(c.parallelN)} N</strong> · P·cos ${fmt(angulo, 0)}° = <strong>${fmt(c.perpendicularN)} N</strong>`,
      },
      {
        title: "A normal cancela a perpendicular",
        text: "A superfície empurra o bloco de volta, perpendicular à rampa: é a força normal. Ela cancela exatamente a componente perpendicular do peso — por isso o bloco não afunda na rampa nem sai dela.",
        formula: `N = P·cos ${fmt(angulo, 0)}° = <strong>${fmt(c.normalN)} N</strong>`,
      },
      {
        title: "a = g·sen θ, sem a massa",
        text: "Sobrou só a componente ao longo da rampa como força resultante. Dividindo pela massa, ela cancela: sem atrito, um bloco leve e um pesado aceleram igual na mesma rampa.",
        formula: `a = P·sen θ/m = g·sen ${fmt(angulo, 0)}° = <strong>${fmt(c.accelMs2)} m/s²</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { m, angulo } = params;
    const c = computeIncline(m, angulo);
    return `Rampa desenhada de frente, inclinada de ${fmt(angulo, 0)} graus verdadeiros sobre o tabuleiro isométrico, com um bloco de ${fmt(m, 0)} quilogramas sobre ela. O peso do bloco é ${fmt(c.weightN)} newtons, vertical. Decomposto, são ${fmt(c.parallelN)} newtons ao longo da rampa e ${fmt(c.perpendicularN)} newtons perpendiculares a ela. A força normal, de ${fmt(c.normalN)} newtons, cancela a componente perpendicular. Sem atrito, o bloco acelera rampa abaixo com ${fmt(c.accelMs2)} metros por segundo ao quadrado, valor que não depende da massa.`;
  },
  draw(r, params, progress) {
    const { m, angulo } = params;
    const c = computeIncline(m, angulo);
    const rad = (angulo * Math.PI) / 180;
    const mobile = r.width < 560;
    r.title("PLANO INCLINADO", "só P·sen θ acelera o bloco");

    // Palco isométrico (mesmo enquadramento da cena de trigonometria).
    r.fit(-3.7, 4.3, 6.25);
    r.board(9, 4.8, "#dfe7dd");

    // Cunha no plano frontal: A = pé da rampa (ângulo θ), B = ângulo
    // reto, C = topo. Escala normalizada; θ de tela = θ verdadeiro.
    const topLimit = r.titleSafe() + (mobile ? 58 : 78);
    const yBase = r.height - (mobile ? 96 : 104);
    const availW = r.width - (mobile ? 64 : 220);
    const availH = yBase - topLimit;
    const L = Math.min(availW / Math.cos(rad), availH / Math.sin(rad), mobile ? 330 : 640);
    const triW = L * Math.cos(rad);
    const triH = L * Math.sin(rad);
    const xA = (r.width - triW) / 2 - (mobile ? 6 : 18);
    const A = [xA, yBase];
    const B = [xA + triW, yBase];
    const C = [xA + triW, yBase - triH];
    const ctx = r.ctx;

    // Sombra da cunha sobre o tabuleiro.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(xA + triW / 2, yBase + 12, triW * 0.52, mobile ? 9 : 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10,35,66,.13)";
    ctx.fill();
    ctx.restore();

    // Corpo da cunha, solo e superfície da rampa.
    r.poly([A, B, C], RAMP_FILL, "rgba(10,35,66,.28)", 1.5);
    r.line([Math.max(12, xA - 34), yBase], [Math.min(r.width - 12, B[0] + 34), yBase], INK, 3);
    r.line(A, C, RAMP_EDGE, mobile ? 5 : 7);

    // Marca do ângulo reto em B.
    if (triW > 70 && triH > 40) {
      const s = mobile ? 14 : 18;
      r.line([B[0] - s, B[1]], [B[0] - s, B[1] - s], INK, 2.4);
      r.line([B[0] - s, B[1] - s], [B[0], B[1] - s], INK, 2.4);
    }

    // Arco do ângulo θ em A.
    const arcF = easeOutCubic(clamp(progress / 0.12, 0, 1));
    if (arcF > 0) {
      const arcR = clamp(triW * 0.3, 28, mobile ? 46 : 62);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(A[0], A[1]);
      ctx.arc(A[0], A[1], arcR, 0, -rad * arcF, true);
      ctx.closePath();
      ctx.fillStyle = "rgba(233,169,12,.4)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(A[0], A[1], arcR, 0, -rad * arcF, true);
      ctx.strokeStyle = "#b57f04";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
      if (arcF > 0.6) {
        const mid = rad / 2;
        const dist = arcR + (mobile ? 20 : 26);
        r.text(`θ = ${fmt(angulo, 0)}°`,
          A[0] + Math.cos(mid) * dist,
          A[1] - Math.sin(mid) * dist,
          mobile ? 13 : 16, "center", 900, "#9a6d02");
      }
    }

    // Bloco: parado na parte alta até o passo final, quando desce com
    // deslocamento quadrático no tempo (acelerando, como manda o MUV).
    const u = [Math.cos(rad), -Math.sin(rad)];   // rampa acima
    const n = [-Math.sin(rad), -Math.cos(rad)];  // normal para fora
    const slideU = clamp((progress - 0.68) / 0.2, 0, 1);
    const s = 0.66 - 0.36 * slideU * slideU;     // fração da rampa desde A
    const half = (mobile ? 17 : 23) * (0.82 + 0.045 * m);
    const contact = [A[0] + u[0] * L * s, A[1] + u[1] * L * s];
    const center = [contact[0] + n[0] * (half + 1), contact[1] + n[1] * (half + 1)];
    const corner = (su, sn) => [
      center[0] + su * half * u[0] + sn * half * n[0],
      center[1] + su * half * u[1] + sn * half * n[1],
    ];
    r.poly([corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)], BLOCK, INK, 2.5);
    r.textPlain(`${fmt(m, 0)} kg`, center[0], center[1], mobile ? 12 : 15, "center", 900, INK);

    // Setas de força a partir do centro do bloco, com comprimentos
    // proporcionais aos módulos: peso wLen, paralela wLen·sen θ,
    // perpendicular e normal wLen·cos θ.
    const wLen = Math.min((mobile ? 58 : 84) * (0.85 + 0.0375 * m), mobile ? 64 : 96);
    const down = [-u[0], -u[1]];                 // rampa abaixo
    const into = [-n[0], -n[1]];                 // perpendicular, para dentro
    const weightTip = [center[0], center[1] + wLen];
    const parTip = [center[0] + down[0] * wLen * Math.sin(rad),
      center[1] + down[1] * wLen * Math.sin(rad)];
    const perpTip = [center[0] + into[0] * wLen * Math.cos(rad),
      center[1] + into[1] * wLen * Math.cos(rad)];
    const normalTip = [center[0] + n[0] * wLen * Math.cos(rad),
      center[1] + n[1] * wLen * Math.cos(rad)];

    // Entrada por passo; a decomposição esmaece enquanto o bloco desce.
    const fade = 1 - 0.62 * easeOutCubic(clamp((progress - 0.7) / 0.12, 0, 1));
    const aWeight = easeOutCubic(clamp(progress / 0.1, 0, 1)) * fade;
    const aComp = easeOutCubic(clamp((progress - 0.25) / 0.1, 0, 1)) * fade;
    const aNormal = easeOutCubic(clamp((progress - 0.5) / 0.1, 0, 1)) * fade;
    const labelSize = mobile ? 12 : 15;
    const arrowW = mobile ? 3.5 : 4.5;

    if (aComp > 0.02) {
      ctx.save(); ctx.globalAlpha = aComp;
      // Paralelogramo da decomposição (tracejado).
      r.line(weightTip, parTip, "rgba(10,35,66,.5)", 2, [5, 5]);
      r.line(weightTip, perpTip, "rgba(10,35,66,.5)", 2, [5, 5]);
      arrow(r, center, perpTip, PERPENDICULAR, arrowW);
      arrow(r, center, parTip, PARALLEL, arrowW);
      r.text(mobile ? `P·senθ ${fmt(c.parallelN)} N` : `P·sen θ = ${fmt(c.parallelN)} N`,
        parTip[0] + n[0] * (mobile ? 16 : 20) + down[0] * 6,
        parTip[1] + n[1] * (mobile ? 16 : 20) + down[1] * 6,
        labelSize, "center", 900, PARALLEL);
      r.text(mobile ? `P·cosθ ${fmt(c.perpendicularN)} N` : `P·cos θ = ${fmt(c.perpendicularN)} N`,
        perpTip[0] + 12, perpTip[1] + 2, labelSize, "left", 900, PERPENDICULAR);
      ctx.restore();
    }
    if (aWeight > 0.02) {
      ctx.save(); ctx.globalAlpha = aWeight;
      arrow(r, center, weightTip, WEIGHT, arrowW);
      r.text(`P = ${fmt(c.weightN)} N`, center[0] - 14, center[1] + wLen * 0.55,
        labelSize, "right", 900, WEIGHT);
      ctx.restore();
    }
    if (aNormal > 0.02) {
      ctx.save(); ctx.globalAlpha = aNormal;
      arrow(r, center, normalTip, NORMAL, arrowW);
      r.text(`N = ${fmt(c.normalN)} N`,
        normalTip[0] + n[0] * 16 - 6, normalTip[1] + n[1] * 16,
        labelSize, "center", 900, NORMAL);
      ctx.restore();
    }

    // Seta da aceleração no passo final, à frente do bloco descendo.
    const aAccel = easeOutCubic(clamp((progress - 0.74) / 0.1, 0, 1));
    if (aAccel > 0.02) {
      const aLen = mobile ? 44 : 62;
      const from = [center[0] + down[0] * (half + 14), center[1] + down[1] * (half + 14)];
      const to = [from[0] + down[0] * aLen, from[1] + down[1] * aLen];
      ctx.save(); ctx.globalAlpha = aAccel;
      arrow(r, from, to, PARALLEL, mobile ? 4 : 5);
      r.text(`a = ${fmt(c.accelMs2)} m/s²`,
        (from[0] + to[0]) / 2 + n[0] * (mobile ? 16 : 20),
        (from[1] + to[1]) / 2 + n[1] * (mobile ? 16 : 20),
        mobile ? 13 : 16, "center", 900, PARALLEL);
      ctx.restore();
    }

    if (progress > 0.88) {
      r.text(`a = g·sen ${fmt(angulo, 0)}° = ${fmt(c.accelMs2)} m/s²`,
        r.width / 2, r.height - 34, mobile ? 18 : 28, "center", 900);
    }
  },
};
