// Cena de Física — Velocidade média numa pista reta.
// Contrato: mathlab.iso/1. Hipóteses declaradas: percurso reto, marcos
// igualmente espaçados e velocidade média no trecho inteiro (não é a
// velocidade instantânea). Conversão exata: 1 m/s = 3,6 km/h.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Velocidade média v = Δs/Δt, em m/s e convertida para km/h (× 3,6). */
export function computeAverageSpeed(distanceM, timeS) {
  const speedMs = distanceM / timeS;
  return { speedMs, speedKmh: speedMs * 3.6 };
}

const TRACK = "#33506e";
const CAR = "#ef6f5c";
const SIGN = "#e9a90c";
const ARROW = "#159a8c";
const INK = "#0a2342";

/** Número em pt-BR sem casa decimal desnecessária (200, não 200,0). */
const num = n => fmt(n, Number.isInteger(n) ? 0 : 1);

export const velocityScene = {
  contract: "mathlab.iso/1",
  id: "fisica-velocidade",
  area: "Física",
  group: "Mecânica",
  subject: "Cinemática",
  title: "Velocidade",
  subtitle: "velocidade média: Δs dividido por Δt",
  parameters: [
    { id: "d", label: "Distância do percurso", min: 50, max: 500, step: 10, default: 200, unit: "m" },
    { id: "t", label: "Tempo do percurso", min: 10, max: 100, step: 5, default: 40, unit: "s" },
  ],
  note: "Hipóteses: percurso reto com marcos igualmente espaçados. É a velocidade média do trecho inteiro, não a instantânea. Para converter m/s em km/h, multiplique por 3,6.",
  steps: [
    { id: "largada", title: "Largada e marcos" },
    { id: "distancia", title: "Medir o deslocamento Δs" },
    { id: "tempo", title: "Medir Δt e dividir" },
    { id: "conversao", title: "Converter para km/h" },
  ],
  legend: [
    { color: CAR, label: "carro" },
    { color: SIGN, label: "marcos de distância" },
    { color: ARROW, label: "deslocamento Δs" },
    { color: TRACK, label: "pista reta" },
  ],
  stepContent(params, i) {
    const { d, t } = params;
    const v = computeAverageSpeed(d, t);
    return [
      {
        title: "Largada e marcos",
        text: `O carro parte da largada e os marcos dividem a pista em trechos iguais de ${num(d / 4)} m, até a chegada.`,
        formula: `percurso total Δs = <strong>${num(d)} m</strong>`,
      },
      {
        title: "Medir o deslocamento Δs",
        text: "O deslocamento é a distância entre a largada e a chegada — o quanto a posição mudou.",
        formula: `Δs = s final − s inicial = <strong>${num(d)} m</strong>`,
      },
      {
        title: "Medir Δt e dividir",
        text: `O cronômetro marca ${num(t)} s para o percurso todo. Velocidade média é deslocamento dividido pelo tempo.`,
        formula: `v = Δs/Δt = ${num(d)}/${num(t)} = <strong>${fmt(v.speedMs)} m/s</strong>`,
      },
      {
        title: "Converter para km/h",
        text: "Como 1 m/s equivale a 3,6 km/h, basta multiplicar por 3,6 — é a unidade dos velocímetros e das placas.",
        formula: `${fmt(v.speedMs)} × 3,6 = <strong>${fmt(v.speedKmh)} km/h</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { d, t } = params;
    const v = computeAverageSpeed(d, t);
    return `Pista isométrica reta de ${num(d)} metros, com cinco marcos igualmente espaçados da largada à chegada e um cronômetro ao lado. Um carro percorre a pista em ${num(t)} segundos. A velocidade média é o deslocamento dividido pelo tempo: ${num(d)} dividido por ${num(t)}, igual a ${fmt(v.speedMs)} metros por segundo, ou ${fmt(v.speedKmh)} quilômetros por hora.`;
  },
  draw(r, params, progress) {
    const { d, t } = params;
    const v = computeAverageSpeed(d, t);
    r.title("VELOCIDADE MÉDIA", "deslocamento dividido pelo tempo");
    r.fit(-6.35, 4.9, 7.3);
    r.board(11, 5.2, "#dfe7dd");

    const x0 = -4.6, x1 = 4.6;      // largada e chegada
    const trackHalf = 1.1, trackZ = 0.18;

    // Pista: faixa de asfalto, bordas e faixas centrais tracejadas.
    r.box(x0 - 0.35, -trackHalf, 0, (x1 - x0) + 0.7, trackHalf * 2, trackZ, TRACK);
    [-trackHalf + 0.12, trackHalf - 0.12].forEach(y => {
      r.line(r.P(x0 - 0.3, y, trackZ + 0.02), r.P(x1 + 0.3, y, trackZ + 0.02),
        "rgba(255,250,240,.85)", 2.5);
    });
    for (let x = x0 + 0.25; x < x1 - 0.3; x += 0.85) {
      r.line(r.P(x, 0, trackZ + 0.02), r.P(x + 0.45, 0, trackZ + 0.02), SIGN, 4);
    }

    // Marcos: 5 placas igualmente espaçadas, com a distância acumulada.
    for (let i = 0; i <= 4; i++) {
      const x = x0 + (x1 - x0) * (i / 4);
      r.line(r.P(x, -trackHalf, trackZ + 0.02), r.P(x, trackHalf, trackZ + 0.02),
        "rgba(255,250,240,.55)", 2);
      r.line(r.P(x, -1.45, 0), r.P(x, -1.45, 1.3), INK, 3);
      r.box(x - 0.34, -1.56, 1.3, 0.68, 0.16, 0.46, SIGN);
      const label = r.P(x, -1.45, 2.12);
      r.text(`${num((d * i) / 4)} m`, label[0], label[1],
        r.width < 560 ? 12 : 14, "center", 900);
    }
    const start = r.P(x0, trackHalf + 0.55, 0.1);
    const finish = r.P(x1, trackHalf + 0.55, 0.1);
    r.text("largada", start[0], start[1] + 14, r.width < 560 ? 12 : 14, "center", 800, "#5b6b7a");
    r.text("chegada", finish[0], finish[1] + 14, r.width < 560 ? 12 : 14, "center", 800, "#5b6b7a");

    // Seta do deslocamento Δs atrás das placas, crescendo no passo 2.
    const arrowIn = easeOutCubic(clamp((progress - 0.16) / 0.2, 0, 1));
    if (arrowIn > 0.02) {
      const y = -1.95, z = 2.2;
      const a = r.P(x0, y, z), b = r.P(x0 + (x1 - x0) * arrowIn, y, z);
      r.line(a, b, ARROW, 4);
      r.line([a[0], a[1] - 9], [a[0], a[1] + 9], ARROW, 3);
      if (arrowIn > 0.85) {
        // Ponta da seta ao longo da direção da pista na tela.
        const dir = [Math.cos(Math.PI / 6), 0.5];
        [-0.5, 0.5].forEach(off => {
          const ang = Math.atan2(dir[1], dir[0]) + Math.PI + off;
          r.line(b, [b[0] + 17 * Math.cos(ang), b[1] + 17 * Math.sin(ang)], ARROW, 4);
        });
        const mid = r.P(0, y, z + 0.62);
        r.text(`Δs = ${num(d)} m`, mid[0], mid[1], r.width < 560 ? 14 : 17, "center", 900, "#0f7a6e");
      }
    }

    // Carro: avança linearmente (velocidade média constante no modelo),
    // da largada no passo 1 à chegada no passo 3.
    const f = clamp((progress - 0.08) / 0.64, 0, 1);
    const carX = (x0 + 0.65) + f * ((x1 - 0.65) - (x0 + 0.65));
    const wheelZ = trackZ + 0.16;
    r.box(carX - 0.58, -0.37, wheelZ + 0.08, 1.16, 0.74, 0.36, CAR);
    r.box(carX - 0.3, -0.3, wheelZ + 0.44, 0.58, 0.6, 0.34, "#10315c");
    [carX - 0.36, carX + 0.36].forEach(wx => {
      const wp = r.P(wx, 0.4, wheelZ);
      r.circle(wp[0], wp[1], Math.max(6, r.scale * 0.17), INK, "#fffaf0", 2);
    });
    if (progress > 0.55 && progress <= 0.8) {
      const p = r.P(carX, 0, wheelZ + 1.35);
      r.text(`v = ${fmt(v.speedMs)} m/s`, p[0], p[1], r.width < 560 ? 13 : 16, "center", 900, "#d14a38");
    }
    if (progress > 0.8) {
      const p = r.P(carX, 0, wheelZ + 1.35);
      r.text(`= ${fmt(v.speedKmh)} km/h`, p[0], p[1], r.width < 560 ? 14 : 17, "center", 900, "#b57f04");
    }

    // Cronômetro: ponteiro gira com o avanço; leitura é o tempo decorrido.
    const cx = r.width - (r.width < 560 ? 52 : 72);
    const cy = r.titleSafe() + (r.width < 560 ? 44 : 56);
    const rad = r.width < 560 ? 27 : 34;
    r.ctx.save();
    r.ctx.fillStyle = INK;
    r.ctx.fillRect(cx - 4, cy - rad - 9, 8, 10);
    r.ctx.restore();
    r.circle(cx, cy, rad, "#fffaf0", INK, 3.5);
    const hand = -Math.PI / 2 + f * Math.PI * 2;
    r.line([cx, cy], [cx + (rad - 8) * Math.cos(hand), cy + (rad - 8) * Math.sin(hand)],
      "#d14a38", 3.5);
    r.circle(cx, cy, 4, INK, null);
    r.text(`Δt = ${num(Math.round(f * t))} s`, cx, cy + rad + 18,
      r.width < 560 ? 12 : 14, "center", 900);

    if (progress > 0.88) {
      r.text(`v = ${num(d)}/${num(t)} = ${num(v.speedMs)} m/s = ${num(v.speedKmh)} km/h`,
        r.width / 2, r.height - 34, r.width < 560 ? 18 : 28, "center", 900);
    }
  },
};
