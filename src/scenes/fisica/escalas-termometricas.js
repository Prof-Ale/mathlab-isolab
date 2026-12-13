// Cena de Física — Escalas termométricas (°C, °F e K).
// Contrato: mathlab.iso/1.
//
// Três termômetros lado a lado medem a MESMA temperatura: as colunas
// ficam na mesma altura, o que muda é o número de cada escala.
//   TF = 1,8·TC + 32
//   TK = TC + 273   (aproximação escolar declarada; o valor mais
//                    preciso seria 273,15)
// Pontos fixos: gelo 0 °C = 32 °F = 273 K; vapor 100 °C = 212 °F =
// 373 K. Zero absoluto: −273 °C = 0 K, limite inferior de temperatura.
// A faixa desenhada vai de −50 °C a 100 °C; o zero absoluto fica muito
// abaixo dela, por isso a base do Kelvin é marcada como escala cortada.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Converte uma temperatura em °C para °F e K (TK = TC + 273,
 *  aproximação escolar declarada na cena). */
export function computeScales(tc) {
  return { tc, tf: 1.8 * tc + 32, tk: tc + 273 };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const CORAL = "#ef6f5c";
const GLASS = "#d7e5f2";

// Termômetros em diagonal isométrica com x + y constante: os topos e as
// linhas dos pontos fixos ficam alinhados na tela.
const CENTERS = [
  { x: -2.1, y: 2.4, color: CORAL, name: "Celsius", unit: "°C" },
  { x: 0, y: 0.3, color: GOLD, name: "Fahrenheit", unit: "°F" },
  { x: 2.1, y: -1.8, color: TEAL, name: "Kelvin", unit: "K" },
];
const TUBE_Z = 0.3; // base da coluna
const TUBE_H = 3.1; // altura do tubo (faixa −50 °C a 100 °C)
const fracOf = (tc) => clamp((tc + 50) / 150, 0, 1); // −50→0, 100→1

/** Número pt-BR sem zeros à direita, com sinal de menos tipográfico. */
function num(v, digits = 1) {
  let s = fmt(v, digits);
  if (s.includes(",")) s = s.replace(/0+$/, "").replace(/,$/, "");
  return s.replace("-", "−");
}

export const thermometricScalesScene = {
  contract: "mathlab.iso/1",
  id: "fisica-escalas-termometricas",
  area: "Física",
  group: "Termologia",
  subject: "Escalas termométricas",
  title: "Escalas termométricas",
  subtitle: "°C, °F e K: a mesma temperatura, três números",
  parameters: [
    { id: "tc", label: "Temperatura", min: -50, max: 100, step: 1, default: 25, unit: "°C" },
  ],
  note: "Hipóteses: os três termômetros medem a mesma temperatura, por isso as colunas ficam na mesma altura — o que muda é o número de cada escala. Conversões: TF = 1,8·TC + 32 e TK = TC + 273 (aproximação escolar declarada; o valor mais preciso é 273,15). A faixa desenhada vai de −50 °C a 100 °C; o zero absoluto (−273 °C = 0 K) fica muito abaixo dela, então a base do termômetro Kelvin é marcada como escala cortada, sem altura proporcional até o zero.",
  steps: [
    { id: "tres-escalas", title: "Três escalas, a mesma temperatura" },
    { id: "pontos-fixos", title: "Pontos fixos: gelo e vapor" },
    { id: "conversao", title: "Converter: TF = 1,8·TC + 32" },
    { id: "kelvin", title: "Kelvin e o zero absoluto" },
  ],
  legend: [
    { color: CORAL, label: "Celsius (°C)" },
    { color: GOLD, label: "Fahrenheit (°F)" },
    { color: TEAL, label: "Kelvin (K)" },
    { color: NAVY, label: "pontos fixos e zero absoluto" },
  ],
  stepContent(params, i) {
    const { tc } = params;
    const k = computeScales(tc);
    return [
      {
        title: "Três escalas, a mesma temperatura",
        text: `Os três termômetros estão no mesmo ambiente: as colunas param na mesma altura, porque a temperatura é uma só. O que muda é a régua de cada escala: aqui, ${num(k.tc, 0)} °C, ${num(k.tf)} °F e ${num(k.tk, 0)} K dizem a mesma coisa.`,
        formula: `${num(k.tc, 0)} °C = <strong>${num(k.tf)} °F</strong> = <strong>${num(k.tk, 0)} K</strong>`,
      },
      {
        title: "Pontos fixos: gelo e vapor",
        text: "Cada escala foi calibrada em pontos fixos. No gelo fundindo: 0 °C = 32 °F = 273 K. Na água fervendo (ao nível do mar): 100 °C = 212 °F = 373 K. Entre o gelo e o vapor são 100 graus Celsius, 180 graus Fahrenheit e 100 kelvins — daí o fator 1,8 = 180/100.",
        formula: `gelo: 0 °C = 32 °F = 273 K · vapor: 100 °C = 212 °F = 373 K`,
      },
      {
        title: "Converter: TF = 1,8·TC + 32",
        text: `Para passar de Celsius para Fahrenheit, multiplique por 1,8 e some 32 (o 32 é onde o gelo fica na escala Fahrenheit): TF = 1,8 × ${num(k.tc, 0)} + 32 = ${num(k.tf)} °F. No caminho inverso, TC = (TF − 32)/1,8.`,
        formula: `TF = 1,8·TC + 32 = 1,8 × ${num(k.tc, 0)} + 32 = <strong>${num(k.tf)} °F</strong>`,
      },
      {
        title: "Kelvin e o zero absoluto",
        text: `A escala Kelvin começa no zero absoluto, a menor temperatura possível: −273 °C = 0 K. Por isso ela só desloca a Celsius: TK = TC + 273 (aproximação escolar). Aqui, TK = ${num(k.tc, 0)} + 273 = ${num(k.tk, 0)} K — e nunca existe temperatura abaixo de 0 K.`,
        formula: `TK = TC + 273 = ${num(k.tc, 0)} + 273 = <strong>${num(k.tk, 0)} K</strong> · zero absoluto: −273 °C = 0 K`,
      },
    ][i];
  },
  describe(params) {
    const { tc } = params;
    const k = computeScales(tc);
    return `Três termômetros isométricos lado a lado sobre o tabuleiro — Celsius em coral, Fahrenheit em dourado e Kelvin em verde-azulado — medindo a mesma temperatura, com as três colunas paradas na mesma altura. As leituras são ${num(k.tc, 0)} graus Celsius, ${num(k.tf)} graus Fahrenheit e ${num(k.tk, 0)} kelvins. Linhas tracejadas marcam os pontos fixos do gelo, 0 graus Celsius, 32 Fahrenheit e 273 kelvins, e do vapor, 100 graus Celsius, 212 Fahrenheit e 373 kelvins. A base do termômetro Kelvin indica o zero absoluto, menos 273 graus Celsius igual a 0 kelvin, com a escala cortada porque ele fica muito abaixo da faixa desenhada. As conversões são TF igual a 1,8 vezes TC mais 32 e TK igual a TC mais 273, aproximação escolar.`;
  },
  draw(r, params, progress) {
    const { tc } = params;
    const k = computeScales(tc);
    const mobile = r.width < 560;
    r.title("ESCALAS TERMOMÉTRICAS",
      mobile ? "°C, °F e K — três números" : "°C, °F e K: a mesma temperatura, três números");
    r.fit(-4.25, 4.95, 5.6);
    r.board(8.5, 7);

    const size = mobile ? 11.5 : 14.5;
    const riseIn = easeOutCubic(clamp(progress / 0.2, 0, 1));
    const fixedIn = easeOutCubic(clamp((progress - 0.28) / 0.2, 0, 1));
    const convIn = easeOutCubic(clamp((progress - 0.53) / 0.2, 0, 1));
    const kelvinIn = easeOutCubic(clamp((progress - 0.78) / 0.16, 0, 1));

    const values = [k.tc, k.tf, k.tk];
    const colH = fracOf(tc) * (TUBE_H - 0.2) * riseIn;

    // Termômetros: bulbo, tubo de vidro e coluna colorida.
    CENTERS.forEach((c, idx) => {
      r.box(c.x - 0.42, c.y - 0.42, 0, 0.84, 0.84, 0.5, c.color);
      r.box(c.x - 0.27, c.y - 0.27, TUBE_Z, 0.54, 0.54, TUBE_H, GLASS, 0.85);
      if (colH > 0.03)
        r.box(c.x - 0.16, c.y - 0.16, TUBE_Z, 0.32, 0.32, colH, c.color);
      // Leitura acima do tubo e nome da escala junto ao bulbo.
      const top = r.P(c.x, c.y, TUBE_Z + TUBE_H + 0.42);
      r.text(`${num(values[idx])} ${c.unit}`,
        clamp(top[0], 44, r.width - 44),
        Math.max(top[1], r.titleSafe() + (mobile ? 32 : 38)),
        mobile ? 13 : 17, "center", 900, NAVY);
      const base = r.P(c.x, c.y + 1.05, 0);
      r.text(mobile ? c.unit : c.name, base[0], base[1] + (mobile ? 4 : 8),
        size, "center", 850, NAVY);
    });

    // Pontos fixos (passo 2): linhas tracejadas ligando os três tubos.
    if (fixedIn > 0.02) {
      const a = CENTERS[0], b = CENTERS[2];
      [[0, "gelo"], [100, "vapor"]].forEach(([t, label]) => {
        const z = TUBE_Z + fracOf(t) * (TUBE_H - 0.2);
        const p1 = r.P(a.x - 0.55, a.y + 0.55, z);
        const p2 = r.P(b.x + 0.55, b.y - 0.55, z);
        const end = [p1[0] + (p2[0] - p1[0]) * fixedIn, p1[1]];
        r.line(p1, end, NAVY, 2, [7, 6]);
        if (fixedIn > 0.5)
          r.text(label, Math.max(p1[0] - 8, 30), p1[1] - (mobile ? 11 : 14),
            size, "right", 900, NAVY);
      });
    }

    // Passo 3: a conversão em foco, canto superior direito.
    if (convIn > 0.4 && kelvinIn <= 0.4)
      r.text(mobile ? `TF = 1,8·TC + 32` : `TF = 1,8 × ${num(k.tc, 0)} + 32 = ${num(k.tf)} °F`,
        r.width - 16, r.titleSafe() + (mobile ? 14 : 18),
        mobile ? 12 : 16, "right", 900, "#9a6d02");

    // Passo 4: zero absoluto na base do Kelvin (escala cortada).
    if (kelvinIn > 0.02) {
      const c = CENTERS[2];
      const pTop = r.P(c.x + 0.55, c.y - 0.55, 0.5);
      const pBot = r.P(c.x + 0.55, c.y - 0.55, 0);
      r.line(pTop, pBot, NAVY, 2.4, [4, 4]);
      r.circle(pBot[0], pBot[1], mobile ? 5 : 6.5, NAVY, "#fffaf0", 2);
      r.text(mobile ? "0 K" : "0 K: zero absoluto",
        clamp(pBot[0] + (mobile ? 26 : 10), 60, r.width - (mobile ? 30 : 92)),
        pBot[1] + (mobile ? 16 : 20), size, mobile ? "center" : "left", 900, NAVY);
      r.text(mobile ? "−273 °C = 0 K" : "zero absoluto: −273 °C = 0 K (escala cortada)",
        r.width - 16, r.titleSafe() + (mobile ? 14 : 18),
        mobile ? 12 : 16, "right", 900, "#0d6e64");
    }

    if (progress > 0.88) {
      const eq = mobile
        ? `${num(k.tc, 0)} °C = ${num(k.tf)} °F = ${num(k.tk, 0)} K`
        : `${num(k.tc, 0)} °C = ${num(k.tf)} °F = ${num(k.tk, 0)} K · TF = 1,8·TC + 32`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 16 : 22, "center", 900);
    }
  },
};
