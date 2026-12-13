// Cena de Física — Calorimetria (calor sensível Q = m·c·ΔT).
// Contrato: mathlab.iso/1.
//
// Recipiente isométrico com água sobre uma fonte de calor conceitual:
//   Q = m·c·ΔT
// com c da água = 4.200 J/(kg·°C), valor de livro declarado na cena
// (fixo, sem slider). Âncora: 0,5 kg × 4.200 × 20 °C = 42.000 J = 42 kJ.
//
// O passo 4 distingue calor sensível (a temperatura muda) de calor
// latente (mudança de fase, com platô de temperatura) apenas de forma
// conceitual, sem quantificar o latente. A cor da água, o termômetro
// e o vapor são esquemáticos: o termômetro marca a variação ΔT, não
// uma temperatura inicial inventada.
import { clamp, easeOutCubic, fmt, lerp } from "../../iso-engine.js";

/** Calor específico da água, valor de livro: 4.200 J/(kg·°C). */
export const WATER_SPECIFIC_HEAT = 4200;

/** Q = m·c·ΔT em joules (m em kg, c em J/(kg·°C), ΔT em °C),
 *  com o mesmo valor convertido para kJ. */
export function computeCalorimetry({ m, c, deltaT }) {
  const q = m * c * deltaT;
  return { q, qKJ: q / 1000 };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";

/** Número pt-BR sem zeros à direita: 42,0 → "42"; 0,50 → "0,5". */
function num(v, digits = 2) {
  let s = fmt(v, digits);
  if (s.includes(",")) s = s.replace(/0+$/, "").replace(/,$/, "");
  return s.replace("-", "−");
}

/** Mistura duas cores #rrggbb (t = 0 → a, t = 1 → b). Retorna hex,
 *  porque r.box() sombreia a cor esperando #rrggbb. */
function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s) => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, t))
    .toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
}

export const calorimetryScene = {
  contract: "mathlab.iso/1",
  id: "fisica-calorimetria",
  area: "Física",
  group: "Termologia",
  subject: "Calorimetria",
  title: "Calorimetria",
  subtitle: "calor sensível: Q = m·c·ΔT",
  parameters: [
    { id: "m", label: "Massa de água m", unit: "kg", min: 0.1, max: 2, step: 0.1, default: 0.5 },
    { id: "deltaT", label: "Variação de temperatura ΔT", unit: "°C", min: 5, max: 60, step: 5, default: 20 },
  ],
  note: "Hipóteses: recipiente ideal, sem perdas para o ambiente — todo o calor da fonte vai para a água. O calor específico da água é o valor de livro c = 4.200 J/(kg·°C), fixo na cena. Q = m·c·ΔT vale para o calor sensível, quando a temperatura muda sem mudança de fase; na mudança de fase o calor é latente e a temperatura fica em platô (passo 4, só conceitual, sem quantificar). Cor da água, chama, vapor e termômetro são esquemáticos: o termômetro marca a variação ΔT, sem supor uma temperatura inicial.",
  steps: [
    { id: "recipiente", title: "Água no recipiente" },
    { id: "aquecimento", title: "A fonte entrega calor: a temperatura sobe" },
    { id: "calculo", title: "Q = m·c·ΔT" },
    { id: "sensivel-latente", title: "Sensível × latente: o platô da mudança de fase" },
  ],
  legend: [
    { color: BLUE, label: "água (esquenta: azul → coral)" },
    { color: CORAL, label: "chama / fonte de calor" },
    { color: GOLD, label: "termômetro (marca ΔT)" },
    { color: TEAL, label: "vapor e curva T × Q" },
    { color: NAVY, label: "recipiente e fogareiro" },
  ],
  stepContent(params, i) {
    const { m, deltaT } = params;
    const c = WATER_SPECIFIC_HEAT;
    const k = computeCalorimetry({ m, c, deltaT });
    return [
      {
        title: "Água no recipiente",
        text: `Temos m = ${num(m, 1)} kg de água num recipiente sobre uma fonte de calor. Para aquecer essa água, a fonte precisa entregar energia — é essa energia transferida que chamamos de calor Q.`,
        formula: `m = <strong>${num(m, 1)} kg</strong> de água · c = 4.200 J/(kg·°C) (valor de livro)`,
      },
      {
        title: "A fonte entrega calor: a temperatura sobe",
        text: `Com a chama acesa, a temperatura da água sobe de ΔT = ${num(deltaT, 0)} °C e começa a sair vapor. Sem mudança de fase, esse é o calor sensível: ele aparece como variação de temperatura, que o termômetro registra.`,
        formula: `ΔT = <strong>${num(deltaT, 0)} °C</strong> · sem mudança de fase → calor sensível`,
      },
      {
        title: "Q = m·c·ΔT",
        text: `O calor sensível é proporcional à massa, ao calor específico e à variação de temperatura: Q = m·c·ΔT. Para a água, c = 4.200 J/(kg·°C) (valor de livro): cada quilograma precisa de 4.200 J para subir 1 °C. Aqui, Q = ${num(m, 1)} × 4.200 × ${num(deltaT, 0)} = ${fmt(k.q, 0)} J = ${num(k.qKJ, 1)} kJ.`,
        formula: `Q = m·c·ΔT = ${num(m, 1)} × 4.200 × ${num(deltaT, 0)} = <strong>${fmt(k.q, 0)} J = ${num(k.qKJ, 1)} kJ</strong>`,
      },
      {
        title: "Sensível × latente: o platô da mudança de fase",
        text: "Nem todo calor muda a temperatura. Ao derreter gelo ou ferver água, o calor recebido é latente: ele muda a fase da substância e a temperatura fica parada, num platô da curva T × Q. Q = m·c·ΔT só descreve os trechos inclinados, de calor sensível — no platô, ΔT = 0 e a fórmula não se aplica.",
        formula: `sensível: T muda · latente: fase muda, T em <strong>platô</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { m, deltaT } = params;
    const k = computeCalorimetry({ m, c: WATER_SPECIFIC_HEAT, deltaT });
    return `Recipiente isométrico com ${num(m, 1)} quilogramas de água sobre um fogareiro com chama. Conforme a água aquece, sua cor passa de azul para coral, o termômetro ao lado sobe marcando a variação de temperatura de ${num(deltaT, 0)} graus Celsius e vapor sai da superfície. O calor sensível é Q igual a m vezes c vezes delta T, com c da água igual a 4.200 joules por quilograma e grau Celsius, valor de livro: ${num(m, 1)} vezes 4.200 vezes ${num(deltaT, 0)} igual a ${fmt(k.q, 0)} joules, ou ${num(k.qKJ, 1)} quilojoules. Um pequeno gráfico de temperatura por calor mostra o platô da mudança de fase, onde o calor é latente e a temperatura não muda.`;
  },
  draw(r, params, progress) {
    const { m, deltaT } = params;
    const k = computeCalorimetry({ m, c: WATER_SPECIFIC_HEAT, deltaT });
    const mobile = r.width < 560;
    r.title("CALORIMETRIA", "calor sensível: Q = m·c·ΔT");
    r.fit(-4.05, 4.35, 6.2);
    r.board(9, 4.8);

    const heatIn = easeOutCubic(clamp((progress - 0.27) / 0.2, 0, 1));
    const calcIn = easeOutCubic(clamp((progress - 0.53) / 0.2, 0, 1));
    const plateauIn = easeOutCubic(clamp((progress - 0.78) / 0.16, 0, 1));
    const size = mobile ? 11.5 : 15;

    // Fogareiro: base escura e chama conceitual sob o recipiente.
    r.box(-1.9, -1.4, 0, 3.8, 2.8, 0.32, "#33475e");
    if (heatIn > 0.02) {
      const base = r.P(0, 1.05, 0.32);
      const fw = (mobile ? 15 : 22) * heatIn, fh = (mobile ? 20 : 30) * heatIn;
      r.poly([[base[0] - fw, base[1]], [base[0] - fw * 0.35, base[1] - fh * 0.72],
        [base[0], base[1] - fh], [base[0] + fw * 0.35, base[1] - fh * 0.72],
        [base[0] + fw, base[1]]], CORAL, null);
      r.poly([[base[0] - fw * 0.45, base[1]], [base[0], base[1] - fh * 0.62],
        [base[0] + fw * 0.45, base[1]]], GOLD, null);
    }

    // Recipiente: parede de fundo translúcida, água, parede da frente.
    const px = -1.5, py = -1.1, pz = 0.55, pw = 3, pd = 2.2, ph = 1.9;
    const ctx = r.ctx;
    ctx.save();
    ctx.globalAlpha = 0.35;
    r.poly([r.P(px, py, pz), r.P(px + pw, py, pz), r.P(px + pw, py, pz + ph),
      r.P(px, py, pz + ph)], "#bcd6ea", null);
    ctx.restore();
    // Água: cor esquemática conforme o aquecimento do passo 2.
    const waterColor = mix(BLUE, CORAL, heatIn * clamp(deltaT / 60, 0.25, 1));
    r.box(px + 0.14, py + 0.14, pz + 0.1, pw - 0.28, pd - 0.28, 1.22, waterColor);
    // Bolhas de fervura esquemáticas quando já aqueceu.
    if (heatIn > 0.5) {
      ctx.save(); ctx.globalAlpha = (heatIn - 0.5) * 1.4;
      [[-0.8, 0.5], [0.1, 0.75], [0.85, 0.45], [-0.35, 0.2], [0.55, 0.1]]
        .forEach(([bx, by]) => {
          const p = r.P(bx, by, pz + 1.34);
          r.circle(p[0], p[1], mobile ? 3 : 4.5, "#fffaf0", null);
        });
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = 0.28;
    r.poly([r.P(px, py + pd, pz), r.P(px + pw, py + pd, pz),
      r.P(px + pw, py + pd, pz + ph), r.P(px, py + pd, pz + ph)], "#dcebf6", null);
    ctx.restore();
    // Arestas do recipiente e borda superior.
    [[px, py], [px + pw, py], [px + pw, py + pd], [px, py + pd]].forEach(([x, y]) =>
      r.line(r.P(x, y, pz), r.P(x, y, pz + ph), NAVY, 2.2));
    r.poly([r.P(px, py, pz + ph), r.P(px + pw, py, pz + ph),
      r.P(px + pw, py + pd, pz + ph), r.P(px, py + pd, pz + ph)],
      "rgba(255,250,240,0)", NAVY, 2.2);

    // Vapor: círculos subindo da superfície (passo 2 em diante).
    if (heatIn > 0.35) {
      ctx.save(); ctx.globalAlpha = 0.55 * heatIn;
      [[-0.7, 0, 2.85], [0.05, -0.25, 3.2], [0.75, 0.1, 2.95], [-0.25, 0.3, 3.5]]
        .forEach(([vx, vy, vz]) => {
          const p = r.P(vx, vy, vz);
          r.circle(p[0], p[1], mobile ? 6 : 9, "#ffffff", "rgba(10,35,66,.25)", 1.4);
        });
      ctx.restore();
    }

    // Termômetro à esquerda: bulbo + coluna cuja altura marca ΔT
    // (escala esquemática até 60 °C, o máximo do slider).
    const th = r.P(-2.55, 0.55, 0);
    const thTop = r.P(-2.55, 0.55, 2.45);
    const thX = clamp(th[0], 34, r.width - 34);
    r.line([thX, th[1]], [thX, thTop[1]], NAVY, mobile ? 5 : 7);
    r.line([thX, th[1]], [thX, thTop[1]], "#fffaf0", mobile ? 2.6 : 3.6);
    const fillFrac = clamp(deltaT / 60, 0, 1) * heatIn;
    if (fillFrac > 0.01)
      r.line([thX, th[1]], [thX, lerp(th[1], thTop[1], fillFrac)],
        CORAL, mobile ? 2.6 : 3.6);
    r.circle(thX, th[1] + (mobile ? 7 : 10), mobile ? 8 : 11, CORAL, NAVY, 2);
    r.text(`ΔT = ${num(deltaT, 0)} °C`, thX,
      Math.max(thTop[1] - (mobile ? 12 : 16), r.titleSafe() + 13),
      size, "center", 900, "#c7432f");

    // Etiquetas curtas com pinos.
    r.pin(0.6, 1.1, 1.15, `água m = ${num(m, 1)} kg`, 64, 34, "left");
    if (heatIn > 0.4)
      r.pin(0, 1.35, 0.35, "fonte de calor", -58, 40, "right");

    // Passo 3: dados da conta no canto superior direito.
    if (calcIn > 0.4 && plateauIn <= 0.4)
      r.text(mobile ? "c = 4.200 J/(kg·°C)" : "c(água) = 4.200 J/(kg·°C) — livro",
        r.width - 16, r.titleSafe() + 16, mobile ? 11.5 : 14.5, "right", 850, NAVY);

    // Passo 4: mini-gráfico T × Q com o platô da mudança de fase.
    if (plateauIn > 0.15) {
      const gw = mobile ? 104 : 150, gh = mobile ? 74 : 104;
      const gx = r.width - gw - 14, gy = r.titleSafe() + 12;
      ctx.save(); ctx.globalAlpha = plateauIn;
      r.poly([[gx, gy], [gx + gw, gy], [gx + gw, gy + gh], [gx, gy + gh]],
        "rgba(255,250,240,.92)", "rgba(10,35,66,.45)", 1.6);
      const ax = gx + 16, ay = gy + gh - 16, aw = gw - 28, ah = gh - 34;
      r.line([ax, ay], [ax + aw, ay], NAVY, 2);
      r.line([ax, ay], [ax, ay - ah], NAVY, 2);
      const pts = [[0, 0], [0.32, 0.45], [0.68, 0.45], [1, 0.92]]
        .map(([fx, fy]) => [ax + aw * fx, ay - ah * fy]);
      for (let i = 0; i < 3; i++)
        r.line(pts[i], pts[i + 1], i === 1 ? TEAL : CORAL, mobile ? 2.6 : 3.4);
      r.text("T", ax - 2, ay - ah - 7, mobile ? 11 : 13, "center", 900);
      r.text("Q", ax + aw + 2, ay + 8, mobile ? 11 : 13, "center", 900);
      r.text("platô", (pts[1][0] + pts[2][0]) / 2, pts[1][1] - (mobile ? 10 : 13),
        mobile ? 11 : 13, "center", 900, "#0d6e64");
      r.text(mobile ? "sensível" : "sensível (T sobe)", ax + aw * 0.16,
        ay - ah * 0.22 - 12, mobile ? 10 : 12, "center", 800, "#c7432f");
      ctx.restore();
    }

    if (progress > 0.88) {
      const eq = mobile
        ? `Q = ${num(m, 1)} × 4.200 × ${num(deltaT, 0)} = ${num(k.qKJ, 1)} kJ`
        : `Q = m·c·ΔT = ${num(m, 1)} × 4.200 × ${num(deltaT, 0)} = ${fmt(k.q, 0)} J = ${num(k.qKJ, 1)} kJ`;
      r.text(eq, r.width / 2, r.height - 34,
        mobile ? (eq.length > 30 ? 14 : 16.5) : 24, "center", 900);
    }
  },
};
