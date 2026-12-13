// Cena de Física — Trabalho e potência empurrando um bloco.
// Contrato: mathlab.iso/1. Hipóteses declaradas: força constante, na
// mesma direção e sentido do deslocamento (τ = F·d vale nesse caso);
// τ é o trabalho da força aplicada, sem descontar atrito. A maquete
// reescala o deslocamento para caber no tabuleiro; os valores escritos
// são os reais.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Trabalho τ = F·d (força na direção do deslocamento) e potência
 *  média P = τ/t: o mesmo trabalho em menos tempo é mais potência. */
export function computeWorkPower(forceN, distanceM, timeS) {
  const workJ = forceN * distanceM;
  return { workJ, powerW: workJ / timeS };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const CORAL = "#ef6f5c";
const FLOOR = "#33506e";
const WORK_COLOR = "#10315c";
const POWER_COLOR = "#e9a90c";

/** Número em pt-BR sem casa decimal desnecessária (200, não 200,0). */
const num = n => fmt(n, Number.isInteger(n) ? 0 : 1);

/** Medidores de τ e P no canto superior direito, abaixo do título.
 *  τ enche conforme o bloco avança; P é revelado no passo da potência. */
function workPowerBars(r, workNowJ, workTotalJ, powerNowW, powerTotalW) {
  const mobile = r.width < 560;
  const w = mobile ? 112 : 158;
  const x = r.width - w - (mobile ? 16 : 26);
  const y = r.titleSafe() + 10, barH = mobile ? 18 : 20, gap = mobile ? 30 : 34;
  const rows = [
    ["τ", workNowJ, workTotalJ, "J", WORK_COLOR],
    ["P", powerNowW, powerTotalW, "W", POWER_COLOR],
  ];
  rows.forEach(([label, value, total, unit, color], i) => {
    const by = y + i * gap;
    const frac = total > 0 ? clamp(value / total, 0, 1) : 0;
    r.ctx.save();
    r.ctx.fillStyle = "rgba(10,35,66,.12)";
    r.ctx.fillRect(x, by, w, barH);
    r.ctx.fillStyle = color;
    r.ctx.fillRect(x, by, w * frac, barH);
    r.ctx.strokeStyle = "rgba(10,35,66,.45)";
    r.ctx.strokeRect(x, by, w, barH);
    r.ctx.restore();
    r.text(label, x - 8, by + barH / 2, mobile ? 13 : 14, "right", 900);
    r.textPlain(`${num(Math.round(value * 10) / 10)} ${unit}`, x + w / 2, by + barH / 2,
      mobile ? 12 : 13, "center", 850, frac > 0.42 ? "#ffffff" : NAVY);
  });
}

export const workPowerScene = {
  contract: "mathlab.iso/1",
  id: "fisica-trabalho-potencia",
  area: "Física",
  group: "Mecânica",
  subject: "Trabalho e energia",
  title: "Trabalho e potência",
  subtitle: "empurrar o bloco: τ = F·d e P = τ/t",
  parameters: [
    { id: "F", label: "Força aplicada F", min: 10, max: 100, step: 5, default: 50, unit: "N" },
    { id: "d", label: "Deslocamento d", min: 1, max: 10, step: 1, default: 4, unit: "m" },
    { id: "t", label: "Tempo t", min: 1, max: 20, step: 1, default: 5, unit: "s" },
  ],
  note: "Hipóteses: força constante, na mesma direção e sentido do deslocamento — é nesse caso que τ = F·d. τ é o trabalho da força aplicada, sem descontar atrito. A maquete reescala o deslocamento para caber no tabuleiro; os valores escritos são os reais.",
  steps: [
    { id: "forca", title: "A força aplicada" },
    { id: "deslocamento", title: "O deslocamento d" },
    { id: "trabalho", title: "Trabalho: τ = F·d" },
    { id: "potencia", title: "Potência: P = τ/t" },
  ],
  legend: [
    { color: TEAL, label: "força aplicada F" },
    { color: CORAL, label: "bloco empurrado" },
    { color: WORK_COLOR, label: "trabalho τ (joules)" },
    { color: POWER_COLOR, label: "potência P (watts)" },
  ],
  stepContent(params, i) {
    const { F, d, t } = params;
    const w = computeWorkPower(F, d, t);
    return [
      {
        title: "A força aplicada",
        text: `Uma força constante de ${num(F)} N empurra o bloco na direção e no sentido em que ele vai se deslocar. É essa combinação — força a favor do movimento — que realiza trabalho.`,
        formula: `F = <strong>${num(F)} N</strong> (na direção do deslocamento)`,
      },
      {
        title: "O deslocamento d",
        text: `Empurrado, o bloco desliza ${num(d)} m sobre o piso, do marco inicial ao marco final. Força sem deslocamento não realiza trabalho: é o caminho percorrido sob a força que conta.`,
        formula: `d = <strong>${num(d)} m</strong>`,
      },
      {
        title: "Trabalho: τ = F·d",
        text: `O trabalho da força é a força multiplicada pelo deslocamento. A unidade é o joule: 1 J é o trabalho de 1 N ao longo de 1 m.`,
        formula: `τ = F·d = ${num(F)} × ${num(d)} = <strong>${num(w.workJ)} J</strong>`,
      },
      {
        title: "Potência: P = τ/t",
        text: `Realizar os mesmos ${num(w.workJ)} J em ${num(t)} s exige uma potência média de ${num(w.powerW)} W. O mesmo trabalho em menos tempo significa mais potência — é a rapidez com que a energia é transferida.`,
        formula: `P = τ/t = ${num(w.workJ)}/${num(t)} = <strong>${num(w.powerW)} W</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { F, d, t } = params;
    const w = computeWorkPower(F, d, t);
    return `Maquete isométrica de um bloco coral sobre um piso, empurrado por uma seta verde de força de ${num(F)} newtons, na direção do deslocamento. O bloco desliza ${num(d)} metros entre os marcos inicial e final, com a cota do deslocamento marcada na frente do piso e um cronômetro marcando ${num(t)} segundos. O trabalho da força é força vezes deslocamento: ${num(F)} vezes ${num(d)}, igual a ${num(w.workJ)} joules. A potência média é o trabalho dividido pelo tempo: ${num(w.workJ)} dividido por ${num(t)}, igual a ${num(w.powerW)} watts. Dois medidores mostram o trabalho e a potência crescendo.`;
  },
  draw(r, params, progress) {
    const { F, d, t } = params;
    const w = computeWorkPower(F, d, t);
    r.title("TRABALHO E POTÊNCIA", "τ = F·d · P = τ/t");
    const mobile = r.width < 560;
    r.fit(-5.9, 5.3, 7.4);
    r.board(11.6, 5.8, "#dfe7dd");

    const x0 = -3.1, x1 = 3.3;      // início e fim do deslocamento (maquete)
    const floorHalf = 1.05, floorZ = 0.16;

    // Piso: faixa onde o bloco desliza, com bordas claras.
    r.box(x0 - 1.9, -floorHalf, 0, (x1 - x0) + 2.6, floorHalf * 2, floorZ, FLOOR);
    [-floorHalf + 0.12, floorHalf - 0.12].forEach(y => {
      r.line(r.P(x0 - 1.8, y, floorZ + 0.02), r.P(x1 + 0.6, y, floorZ + 0.02),
        "rgba(255,250,240,.85)", 2.5);
    });
    // Marcas de metro: o deslocamento dividido em d trechos de 1 m.
    for (let i = 0; i <= d; i++) {
      const x = x0 + ((x1 - x0) * i) / d;
      r.line(r.P(x, -floorHalf + 0.12, floorZ + 0.02), r.P(x, floorHalf - 0.12, floorZ + 0.02),
        "rgba(255,250,240,.4)", 1.8);
    }
    // Marcos inicial e final.
    [[x0, "início"], [x1, "fim"]].forEach(([x, label]) => {
      r.line(r.P(x, -1.5, 0), r.P(x, -1.5, 1.15), NAVY, 3);
      r.box(x - 0.3, -1.6, 1.15, 0.6, 0.16, 0.4, GOLD);
      const p = r.P(x, floorHalf + 0.62, 0.05);
      r.text(label, p[0], p[1] + 12, mobile ? 12 : 14, "center", 800, "#5b6b7a");
    });

    // Avanço do bloco: parte no passo 1 e chega ao fim no passo 4.
    const f = clamp((progress - 0.08) / 0.75, 0, 1);
    const blockX = x0 + f * (x1 - x0);

    // Trilha já percorrida sobre o piso.
    if (f > 0.01) {
      r.line(r.P(x0, 0, floorZ + 0.03), r.P(blockX, 0, floorZ + 0.03),
        "rgba(233,169,12,.9)", mobile ? 4 : 5);
    }

    // Cota do deslocamento d, na frente do piso.
    const cotaIn = easeOutCubic(clamp((progress - 0.16) / 0.2, 0, 1));
    if (cotaIn > 0.02) {
      const y = 1.95;
      const a = r.P(x0, y, 0.05), b = r.P(x0 + (x1 - x0) * cotaIn, y, 0.05);
      r.line(a, b, TEAL, 3);
      r.line([a[0], a[1] - 8], [a[0], a[1] + 8], TEAL, 2.6);
      if (cotaIn > 0.85) {
        const end = r.P(x1, y, 0.05);
        r.line([end[0], end[1] - 8], [end[0], end[1] + 8], TEAL, 2.6);
        const mid = r.P((x0 + x1) / 2, y, 0.05);
        r.text(`d = ${num(d)} m`, mid[0], mid[1] + (mobile ? 16 : 19),
          mobile ? 14 : 17, "center", 900, "#0f7a6e");
      }
    }

    // Bloco (caixa coral) deslizando sobre o piso.
    r.box(blockX - 0.55, -0.55, floorZ, 1.1, 1.1, 1.0, CORAL);
    r.box(blockX - 0.55, -0.55, floorZ + 1.0, 1.1, 1.1, 0.14, "#10315c");

    // Seta da força atrás do bloco, comprimento conforme F.
    const forceIn = easeOutCubic(clamp(progress / 0.16, 0, 1));
    if (forceIn > 0.02) {
      const len = (0.85 + (F / 100) * 1.15) * forceIn;
      const z = floorZ + 0.55;
      const a = r.P(blockX - 0.58 - len, 0, z);
      const b = r.P(blockX - 0.6, 0, z);
      r.line(a, b, TEAL, mobile ? 5 : 6);
      const dir = [Math.cos(Math.PI / 6), 0.5]; // direção +x na tela
      [-0.55, 0.55].forEach(off => {
        const ang = Math.atan2(dir[1], dir[0]) + Math.PI + off;
        r.line(b, [b[0] + 18 * Math.cos(ang), b[1] + 18 * Math.sin(ang)], TEAL, mobile ? 4 : 5);
      });
      if (forceIn > 0.6) {
        const midX = clamp((a[0] + b[0]) / 2, mobile ? 58 : 74, r.width - 58);
        r.text(`F = ${num(F)} N`, midX, Math.min(a[1], b[1]) - (mobile ? 18 : 22),
          mobile ? 13.5 : 16, "center", 900, "#0f7a6e");
      }
    }

    // Cronômetro no canto superior esquerdo: tempo decorrido do empurrão.
    const cx = mobile ? 46 : 68;
    const cy = r.titleSafe() + (mobile ? 42 : 54);
    const rad = mobile ? 25 : 32;
    r.ctx.save();
    r.ctx.fillStyle = NAVY;
    r.ctx.fillRect(cx - 4, cy - rad - 9, 8, 10);
    r.ctx.restore();
    r.circle(cx, cy, rad, "#fffaf0", NAVY, 3.5);
    const hand = -Math.PI / 2 + f * Math.PI * 2;
    r.line([cx, cy], [cx + (rad - 8) * Math.cos(hand), cy + (rad - 8) * Math.sin(hand)],
      "#d14a38", 3.5);
    r.circle(cx, cy, 4, NAVY, null);
    r.text(`t = ${fmt(f * t)} s`, cx, cy + rad + 17, mobile ? 12 : 14, "center", 900);

    // Medidores: τ cresce com o avanço; P é revelado no passo 4.
    const powerIn = easeOutCubic(clamp((progress - 0.58) / 0.25, 0, 1));
    workPowerBars(r, w.workJ * f, w.workJ, w.powerW * powerIn, w.powerW);

    if (progress > 0.88) {
      const eq = mobile
        ? `τ = ${num(w.workJ)} J · P = ${num(w.powerW)} W`
        : `τ = F·d = ${num(w.workJ)} J · P = τ/t = ${num(w.powerW)} W`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 18 : 28, "center", 900);
    }
  },
};
