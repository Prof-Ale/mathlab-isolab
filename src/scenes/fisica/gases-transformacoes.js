// Cena de Física — Gases e transformações (isotérmica P1·V1 = P2·V2).
// Contrato: mathlab.iso/1.
//
// Cilindro isométrico com êmbolo móvel e partículas do gás: entre o
// estado 1 e o estado 2 o êmbolo sobe ou desce, com a temperatura
// constante (transformação isotérmica de um gás ideal):
//   P·V = n·R·T   e, a T constante,   P1·V1 = P2·V2.
// Âncora: 2 atm × 3 L → 1 atm × 6 L.
//
// Isobárica e isocórica entram só qualitativamente no passo 4
// (V/T e P/T constantes, com T em kelvin), sem novos parâmetros.
// A altura do êmbolo é esquemática (cresce com √V, recortada ao
// cilindro) para caber em toda a faixa dos sliders; os valores
// escritos de P e V são sempre os exatos da conta.
import { clamp, easeOutCubic, fmt, lerp } from "../../iso-engine.js";

/** Isotérmica de gás ideal: V2 = P1·V1/P2 (P em atm, V em L). */
export function computeIsothermal({ p1, v1, p2 }) {
  return { v2: (p1 * v1) / p2 };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";

// Partículas determinísticas (posições relativas fixas no cilindro):
// [fração em x, fração em y, fração na altura do gás].
const PARTICLES = [
  [0.18, 0.3, 0.2], [0.42, 0.62, 0.55], [0.66, 0.25, 0.78], [0.85, 0.55, 0.35],
  [0.3, 0.8, 0.85], [0.55, 0.42, 0.12], [0.75, 0.78, 0.62], [0.12, 0.58, 0.68],
  [0.48, 0.15, 0.4], [0.9, 0.85, 0.9], [0.25, 0.45, 0.95], [0.62, 0.9, 0.25],
  [0.38, 0.28, 0.72], [0.8, 0.38, 0.08], [0.15, 0.88, 0.45], [0.7, 0.6, 0.95],
];

/** Número pt-BR sem zeros à direita: 6,0 → "6"; 4,50 → "4,5". */
function num(v, digits = 2) {
  let s = fmt(v, digits);
  if (s.includes(",")) s = s.replace(/0+$/, "").replace(/,$/, "");
  return s.replace("-", "−");
}

/** Altura esquemática do gás no cilindro (cresce com √V). */
const gasHeight = (v) => clamp(0.85 * Math.sqrt(v), 0.65, 2.85);

export const gasTransformationsScene = {
  contract: "mathlab.iso/1",
  id: "fisica-gases-transformacoes",
  area: "Física",
  group: "Termologia",
  subject: "Gases",
  title: "Gases e transformações",
  subtitle: "isotérmica: P1·V1 = P2·V2 (T constante)",
  parameters: [
    { id: "p1", label: "Pressão inicial P1", unit: "atm", min: 1, max: 3, step: 0.5, default: 2 },
    { id: "v1", label: "Volume inicial V1", unit: "L", min: 2, max: 4, step: 0.5, default: 3 },
    { id: "p2", label: "Pressão final P2", unit: "atm", min: 1, max: 3, step: 0.5, default: 1 },
  ],
  note: "Hipóteses: gás ideal (PV = nRT) em cilindro com êmbolo móvel sem atrito, quantidade de gás fixa e transformação isotérmica — a temperatura fica constante, sempre medida em kelvin nas relações entre estados. Por isso P1·V1 = P2·V2. A altura do êmbolo e as partículas são esquemáticas (a altura cresce com a raiz quadrada do volume, recortada ao cilindro); os valores escritos de pressão e volume são os exatos. Isobárica e isocórica aparecem só qualitativamente no passo 4.",
  steps: [
    { id: "cilindro", title: "Gás no cilindro com êmbolo" },
    { id: "isotermica", title: "Isotérmica: T constante, o êmbolo se move" },
    { id: "calculo", title: "P1·V1 = P2·V2" },
    { id: "outras", title: "E as outras transformações?" },
  ],
  legend: [
    { color: TEAL, label: "partículas do gás ideal" },
    { color: GOLD, label: "êmbolo móvel" },
    { color: CORAL, label: "manômetro (pressão P)" },
    { color: BLUE, label: "cilindro" },
    { color: NAVY, label: "base e haste do êmbolo" },
  ],
  stepContent(params, i) {
    const { p1, v1, p2 } = params;
    const { v2 } = computeIsothermal(params);
    const expands = v2 > v1, compresses = v2 < v1;
    return [
      {
        title: "Gás no cilindro com êmbolo",
        text: `Um gás ideal está preso num cilindro com êmbolo móvel, no estado 1: pressão P1 = ${num(p1, 1)} atm e volume V1 = ${num(v1, 1)} L. As partículas se movem livremente e empurram o êmbolo — é esse empurrão que chamamos de pressão. Para um gás ideal, vale PV = nRT.`,
        formula: `estado 1: P1 = <strong>${num(p1, 1)} atm</strong> · V1 = <strong>${num(v1, 1)} L</strong> · PV = nRT`,
      },
      {
        title: "Isotérmica: T constante, o êmbolo se move",
        text: `Mantendo a temperatura constante (transformação isotérmica, T em kelvin) e mudando a pressão para P2 = ${num(p2, 1)} atm, o êmbolo ${expands ? "sobe e o gás se expande" : compresses ? "desce e o gás é comprimido" : "não se move: P2 = P1"}. A quantidade de gás não muda — as mesmas partículas ocupam ${expands ? "mais" : compresses ? "menos" : "o mesmo"} espaço.`,
        formula: `T constante (kelvin) · P2 = <strong>${num(p2, 1)} atm</strong> → V2 = ?`,
      },
      {
        title: "P1·V1 = P2·V2",
        text: `A T constante, PV = nRT diz que o produto P·V não muda: P1·V1 = P2·V2. Então V2 = P1·V1/P2 = ${num(p1, 1)} × ${num(v1, 1)}/${num(p2, 1)} = ${num(v2)} L. ${expands ? "Pressão menor, volume maior" : compresses ? "Pressão maior, volume menor" : "Mesma pressão, mesmo volume"}: pressão e volume são inversamente proporcionais na isotérmica.`,
        formula: `V2 = P1·V1/P2 = ${num(p1, 1)} × ${num(v1, 1)}/${num(p2, 1)} = <strong>${num(v2)} L</strong>`,
      },
      {
        title: "E as outras transformações?",
        text: "Se quem fica constante é a pressão (isobárica), volume e temperatura variam juntos: V/T é constante. Se quem fica constante é o volume (isocórica), pressão e temperatura variam juntas: P/T é constante. Nas duas, T precisa estar em kelvin — é a temperatura absoluta que entra em PV = nRT.",
        formula: `isobárica: V/T const · isocórica: P/T const · <strong>T em kelvin</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { p1, v1, p2 } = params;
    const { v2 } = computeIsothermal(params);
    return `Cilindro isométrico com êmbolo móvel dourado e partículas do gás ideal desenhadas como pontos. No estado 1, a pressão é ${num(p1, 1)} atmosferas e o volume é ${num(v1, 1)} litros. Mantendo a temperatura constante, em kelvin, a pressão muda para ${num(p2, 1)} atmosferas e o êmbolo ${v2 > v1 ? "sobe" : v2 < v1 ? "desce" : "fica parado"}, com as mesmas partículas ocupando o novo volume. Na transformação isotérmica, P1 vezes V1 é igual a P2 vezes V2, então o volume final é ${num(v2)} litros. Um manômetro ao lado marca a pressão. Nas outras transformações, isobárica mantém V sobre T constante e isocórica mantém P sobre T constante, sempre com T em kelvin.`;
  },
  draw(r, params, progress) {
    const { p1, v1, p2 } = params;
    const { v2 } = computeIsothermal(params);
    const mobile = r.width < 560;
    r.title("GASES E TRANSFORMAÇÕES", "isotérmica: P1·V1 = P2·V2 (T constante)");
    r.fit(-4.15, 4.35, 6.2);
    r.board(9, 4.8);

    const moveIn = easeOutCubic(clamp((progress - 0.27) / 0.2, 0, 1));
    const calcIn = easeOutCubic(clamp((progress - 0.53) / 0.2, 0, 1));
    const othersIn = easeOutCubic(clamp((progress - 0.78) / 0.16, 0, 1));
    const size = mobile ? 11.5 : 15;
    const ctx = r.ctx;

    // Estado corrente interpolado entre 1 e 2 (passo 2).
    const pNow = lerp(p1, p2, moveIn);
    const vNow = lerp(v1, v2, moveIn);
    const hNow = gasHeight(vNow);

    // Cilindro: base, parede de fundo, gás, êmbolo, parede da frente.
    const cx0 = -1.4, cy0 = -1, cw = 2.8, cd = 2, baseZ = 0.3, topZ = 3.55;
    r.box(-1.75, -1.3, 0, 3.5, 2.6, baseZ, "#33475e");
    ctx.save(); ctx.globalAlpha = 0.35;
    r.poly([r.P(cx0, cy0, baseZ), r.P(cx0 + cw, cy0, baseZ),
      r.P(cx0 + cw, cy0, topZ), r.P(cx0, cy0, topZ)], "#bcd6ea", null);
    ctx.restore();
    // Partículas do gás, espalhadas até a altura do êmbolo.
    PARTICLES.forEach(([fx, fy, fz]) => {
      const p = r.P(cx0 + 0.25 + fx * (cw - 0.5), cy0 + 0.25 + fy * (cd - 0.5),
        baseZ + 0.15 + fz * (hNow - 0.3));
      r.circle(p[0], p[1], mobile ? 3.2 : 4.6, TEAL, "#0d6e64", 1.2);
    });
    // Êmbolo: placa dourada sobre o gás + haste central.
    const pistonZ = baseZ + hNow;
    r.box(cx0 + 0.08, cy0 + 0.08, pistonZ, cw - 0.16, cd - 0.16, 0.34, GOLD);
    r.box(-0.13, -0.13, pistonZ + 0.34, 0.26, 0.26, 0.95, "#33475e");
    ctx.save(); ctx.globalAlpha = 0.26;
    r.poly([r.P(cx0, cy0 + cd, baseZ), r.P(cx0 + cw, cy0 + cd, baseZ),
      r.P(cx0 + cw, cy0 + cd, topZ), r.P(cx0, cy0 + cd, topZ)], "#dcebf6", null);
    ctx.restore();
    [[cx0, cy0], [cx0 + cw, cy0], [cx0 + cw, cy0 + cd], [cx0, cy0 + cd]]
      .forEach(([x, y]) => r.line(r.P(x, y, baseZ), r.P(x, y, topZ), NAVY, 2.2));
    r.poly([r.P(cx0, cy0, topZ), r.P(cx0 + cw, cy0, topZ),
      r.P(cx0 + cw, cy0 + cd, topZ), r.P(cx0, cy0 + cd, topZ)],
      "rgba(255,250,240,0)", NAVY, 2.2);

    // Etiquetas de estado: V à esquerda, êmbolo à direita.
    const stateLabel = moveIn < 0.5
      ? `V1 = ${num(v1, 1)} L` : `V2 = ${num(v2)} L`;
    r.pin(cx0, 0.4, baseZ + hNow / 2, stateLabel, -56, 6, "right");
    r.pin(0.9, 0.75, pistonZ + 0.2, "êmbolo", 52, -30, "left");

    // Manômetro à direita: mostrador com ponteiro na pressão corrente
    // (escala esquemática de 0 a 4 atm).
    const gaugeAnchor = r.P(2.85, 0.1, 2.35);
    const gr = mobile ? 27 : 40;
    const gx = clamp(gaugeAnchor[0], gr + 12, r.width - gr - 12);
    const gy = clamp(gaugeAnchor[1], r.titleSafe() + gr + 8, r.height - gr - 70);
    r.circle(gx, gy, gr, "#fffaf0", NAVY, 2.4);
    for (let a = 0; a <= 4; a++) {
      const ang = Math.PI * (0.75 + a * 0.375); // 0 atm embaixo-esq., varre 270°
      r.line([gx + Math.cos(ang) * gr * 0.78, gy + Math.sin(ang) * gr * 0.78],
        [gx + Math.cos(ang) * gr * 0.92, gy + Math.sin(ang) * gr * 0.92], NAVY, 2);
    }
    const needle = Math.PI * (0.75 + clamp(pNow, 0, 4) * 0.375);
    r.line([gx, gy], [gx + Math.cos(needle) * gr * 0.72,
      gy + Math.sin(needle) * gr * 0.72], CORAL, mobile ? 3 : 4);
    r.circle(gx, gy, mobile ? 4 : 5.5, NAVY, null);
    r.text(`P = ${num(pNow, 1)} atm`, gx, gy + gr + (mobile ? 13 : 17),
      size, "center", 900, "#c7432f");

    // Passo 1/3: estados escritos no canto superior esquerdo livre.
    if (calcIn > 0.4 && othersIn <= 0.4)
      r.text(mobile ? "P·V = const (T fixa)" : "T constante → P·V = constante",
        16, r.titleSafe() + 16, mobile ? 11.5 : 14.5, "left", 850, NAVY);

    // Passo 4: isobárica/isocórica qualitativas, acima da equação final.
    if (othersIn > 0.4) {
      const y = r.height - (mobile ? 66 : 72);
      if (mobile) {
        r.text("isobárica: V/T const", r.width / 2, y - 12, 12, "center", 850, NAVY);
        r.text("isocórica: P/T const · T em K", r.width / 2, y + 8, 12, "center", 850, NAVY);
      } else {
        r.text("isobárica: V/T constante · isocórica: P/T constante · T em kelvin",
          r.width / 2, y, 16, "center", 850, NAVY);
      }
    }

    if (progress > 0.88) {
      const eq = mobile
        ? `P1·V1 = P2·V2 → V2 = ${num(v2)} L`
        : `P1·V1 = P2·V2 → ${num(p1, 1)} × ${num(v1, 1)} = ${num(p2, 1)} × ${num(v2)} → V2 = ${num(v2)} L`;
      r.text(eq, r.width / 2, r.height - 34,
        mobile ? (eq.length > 30 ? 14.5 : 16.5) : 23, "center", 900);
    }
  },
};
