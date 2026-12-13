// Cena de Física — Efeito Doppler (fonte sonora em movimento).
// Contrato: mathlab.iso/1.
//
// Uma fonte (sirene) move-se com velocidade vf emitindo frentes de onda
// circulares; observadores parados à frente e atrás ouvem frequências
// diferentes da emitida f:
//   aproximação:  f' = f·v/(v − vf)    (frentes comprimidas à frente)
//   afastamento:  f' = f·v/(v + vf)    (frentes espaçadas atrás)
// v é a velocidade do som no ar, adotada como 340 m/s (aproximação
// declarada: ela varia com a temperatura e o meio). Âncora conferível:
// f = 306 Hz e vf = 34 m/s dão f' = 306·340/306 = 340 Hz exatos na
// aproximação e f' = 306·340/374 ≈ 278 Hz no afastamento. As frentes
// desenhadas são esquemáticas, com a compressão exagerada para leitura —
// os valores escritos vêm sempre das fórmulas.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Frequências ouvidas por observador parado: aproximação
 *  f·v/(v − vf) e afastamento f·v/(v + vf). Exige vf < v. */
export function computeDoppler({ f, v, vf }) {
  return {
    fApproach: (f * v) / (v - vf),
    fRecede: (f * v) / (v + vf),
  };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";
const V_SOUND = 340; // m/s, aproximação declarada

/** Número pt-BR sem zeros à direita: 340,0 → "340"; 278,20 → "278,2". */
function num(v, digits = 1) {
  let s = fmt(v, digits);
  if (s.includes(",")) s = s.replace(/0+$/, "").replace(/,$/, "");
  return s.replace("-", "−");
}

/** Frequência escrita: exata sem ≈, senão ≈ com uma casa pt-BR. */
function freq(v) {
  return Math.abs(v - Math.round(v)) < 1e-9 ? num(Math.round(v), 0) : `≈ ${num(v)}`;
}

export const dopplerScene = {
  contract: "mathlab.iso/1",
  id: "fisica-efeito-doppler",
  area: "Física",
  group: "Ondas e moderna",
  subject: "Efeito Doppler",
  title: "Efeito Doppler",
  subtitle: "fonte em movimento: f' = f·v/(v ∓ vf)",
  parameters: [
    { id: "f", label: "Frequência emitida f", min: 150, max: 500, step: 1, default: 306, unit: "Hz" },
    { id: "vf", label: "Velocidade da fonte vf", min: 0, max: 60, step: 1, default: 34, unit: "m/s" },
  ],
  note: "Hipóteses: observadores parados, fonte movendo-se com velocidade constante vf (sempre bem abaixo da velocidade do som, como garante a faixa do slider), sem vento. A velocidade do som é adotada como v = 340 m/s, uma aproximação — na prática ela varia com a temperatura e o meio. As frentes circulares desenhadas são esquemáticas, com a compressão à frente e o espaçamento atrás exagerados para leitura; as frequências escritas vêm das fórmulas f' = f·v/(v − vf) e f' = f·v/(v + vf).",
  steps: [
    { id: "fonte", title: "A fonte emite frentes de onda" },
    { id: "compressao", title: "Comprimidas à frente, espaçadas atrás" },
    { id: "formulas", title: "f' = f·v/(v ∓ vf)" },
    { id: "sirene", title: "A sirene que passa: agudo → grave" },
  ],
  legend: [
    { color: CORAL, label: "fonte em movimento (sirene)" },
    { color: BLUE, label: "frentes de onda emitidas" },
    { color: TEAL, label: "observadores parados" },
    { color: GOLD, label: "velocidade da fonte vf" },
  ],
  stepContent(params, i) {
    const { f, vf } = params;
    const k = computeDoppler({ f, v: V_SOUND, vf });
    return [
      {
        title: "A fonte emite frentes de onda",
        text: `A sirene emite um som de frequência f = ${num(f, 0)} Hz enquanto se move a vf = ${num(vf, 0)} m/s. Cada frente de onda é uma circunferência que se expande a v = ${V_SOUND} m/s (aproximação adotada para o som no ar) a partir do ponto onde foi emitida — mas, entre uma emissão e outra, a fonte já andou. É esse deslocamento que deforma o desenho das frentes.`,
        formula: `f = <strong>${num(f, 0)} Hz</strong> · vf = <strong>${num(vf, 0)} m/s</strong> · v(som) ≈ ${V_SOUND} m/s`,
      },
      {
        title: "Comprimidas à frente, espaçadas atrás",
        text: "Como a fonte persegue as frentes que emitiu, à frente elas ficam comprimidas: o comprimento de onda ali é menor. Atrás, a fonte se afasta das frentes, que ficam mais espaçadas: comprimento de onda maior. A velocidade do som não muda — quem muda é o espaçamento, e com ele a frequência que cada observador parado recebe.",
        formula: `à frente: λ menor → f' maior · atrás: λ maior → f' menor`,
      },
      {
        title: "f' = f·v/(v ∓ vf)",
        text: `Para o observador parado à frente, a frequência ouvida é f' = f·v/(v − vf) = ${num(f, 0)} × ${V_SOUND}/(${V_SOUND} − ${num(vf, 0)}) = ${freq(k.fApproach)} Hz, mais aguda que a emitida. Para o observador atrás, f' = f·v/(v + vf) = ${num(f, 0)} × ${V_SOUND}/(${V_SOUND} + ${num(vf, 0)}) = ${freq(k.fRecede)} Hz, mais grave. A fonte emitiu um som só — cada observador ouve o seu.`,
        formula: `aproximação f' = <strong>${freq(k.fApproach)} Hz</strong> · afastamento f' = <strong>${freq(k.fRecede)} Hz</strong>`,
      },
      {
        title: "A sirene que passa: agudo → grave",
        text: `É o que ouvimos quando uma ambulância passa: enquanto ela se aproxima, o som é mais agudo (${freq(k.fApproach)} Hz neste exemplo); depois que passa e se afasta, fica mais grave (${freq(k.fRecede)} Hz) — a queda brusca de tom marca a passagem. A mesma ideia vale para a luz de objetos em movimento, citada aqui só qualitativamente: aproximando-se, a luz é deslocada para o azul; afastando-se, para o vermelho.`,
        formula: `aproximando: agudo · afastando: grave · na luz: azul ↔ vermelho`,
      },
    ][i];
  },
  describe(params) {
    const { f, vf } = params;
    const k = computeDoppler({ f, v: V_SOUND, vf });
    return `Painel frontal sobre o tabuleiro isométrico, visto de cima, com uma sirene coral movendo-se para a direita a ${num(vf, 0)} metros por segundo e emitindo frentes de onda circulares azuis. As frentes ficam comprimidas à frente da fonte e espaçadas atrás dela, desenho esquemático com a compressão exagerada para leitura. Há um observador parado de cada lado: o da frente ouve a frequência de aproximação, ${freq(k.fApproach)} hertz, mais aguda que os ${num(f, 0)} hertz emitidos, e o de trás ouve a de afastamento, ${freq(k.fRecede)} hertz, mais grave. A velocidade do som adotada é de ${V_SOUND} metros por segundo, uma aproximação.`;
  },
  draw(r, params, progress) {
    const { f, vf } = params;
    const k = computeDoppler({ f, v: V_SOUND, vf });
    const mobile = r.width < 560;
    r.title("EFEITO DOPPLER", "f' = f·v/(v ∓ vf) · v(som) ≈ 340 m/s");
    r.fit(-3.7, 4.3, 6.25);
    r.board(9, 4.8);

    const left = mobile ? 18 : 46;
    const right = r.width - left;
    const top = r.titleSafe() + (mobile ? 12 : 20);
    const bottom = r.height - (mobile ? 62 : 76);
    const ctx = r.ctx;
    const size = mobile ? 11.5 : 15;

    // Geometria: fonte no centro do painel movendo-se para a direita;
    // observadores parados nas duas bordas, na mesma altura.
    const cx = r.width / 2;
    const cy = top + (bottom - top) * 0.52;
    const obsL = left + (mobile ? 26 : 44);
    const obsR = right - (mobile ? 26 : 44);

    // Sombra e fundo do painel.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(r.width / 2, bottom + 12, (right - left) * 0.46,
      mobile ? 8 : 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10,35,66,.13)";
    ctx.fill();
    ctx.restore();
    r.poly([[left, top], [right, top], [right, bottom], [left, bottom]],
      "rgba(255,250,240,.55)", "rgba(10,35,66,.4)", 2);

    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, right - left, bottom - top);
    ctx.clip();

    const frontsIn = easeOutCubic(clamp(progress / 0.2, 0, 1));
    const squeezeIn = easeOutCubic(clamp((progress - 0.27) / 0.2, 0, 1));
    const formulaIn = easeOutCubic(clamp((progress - 0.53) / 0.2, 0, 1));
    const sirenIn = easeOutCubic(clamp((progress - 0.78) / 0.14, 0, 1));

    // Frentes de onda: círculos centrados nas posições passadas da fonte.
    // O deslocamento entre centros é exagerado (declarado na nota) para a
    // compressão ser visível; com vf = 0 os círculos são concêntricos.
    const ringR = mobile ? 23 : 40;
    const shift = ringR * 0.55 * (vf / 60) * squeezeIn;
    if (frontsIn > 0.02) {
      ctx.save();
      ctx.globalAlpha = frontsIn;
      for (let i = 5; i >= 1; i--) {
        const grow = clamp(frontsIn * 5 - (5 - i), 0, 1);
        if (grow <= 0) continue;
        r.circle(cx - i * shift, cy, ringR * i * grow, null,
          i % 2 ? BLUE : "#7db3dd", mobile ? 2.2 : 3);
      }
      ctx.restore();
    }

    // Observadores parados: cabeça, corpo e base, um de cada lado.
    const observer = (x) => {
      const headR = mobile ? 7 : 10;
      const bodyH = mobile ? 26 : 38;
      r.circle(x, cy - bodyH / 2 - headR + 2, headR, TEAL, NAVY, 2);
      r.line([x, cy - bodyH / 2 + 2], [x, cy + bodyH / 2], TEAL, mobile ? 6 : 8);
      r.line([x - (mobile ? 10 : 14), cy + bodyH / 2 + 4],
        [x + (mobile ? 10 : 14), cy + bodyH / 2 + 4], NAVY, 2.4);
    };
    observer(obsL);
    observer(obsR);
    r.text("observador parado", left + 8, top + (mobile ? 13 : 17),
      mobile ? 11 : 13.5, "left", 850, "#0d6e64");
    r.text("observador parado", right - 8, top + (mobile ? 13 : 17),
      mobile ? 11 : 13.5, "right", 850, "#0d6e64");

    // Fonte: veículo isométrico simples (corpo extrudado, cabine, rodas,
    // sirene dourada) apontando para a direita.
    const carW = mobile ? 66 : 108;
    const carH = mobile ? 24 : 38;
    const ext = mobile ? [7, -6] : [12, -10];
    const x0 = cx - carW / 2, x1 = cx + carW / 2;
    const y0 = cy - carH / 2, y1 = cy + carH / 2;
    r.poly([[x0 + ext[0], y0 + ext[1]], [x1 + ext[0], y0 + ext[1]],
      [x1, y0], [x0, y0]], "#f6a08f", null);
    r.poly([[x1, y0], [x1 + ext[0], y0 + ext[1]],
      [x1 + ext[0], y1 + ext[1]], [x1, y1]], "#c7432f", null);
    r.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], CORAL, NAVY, 2);
    // Cabine e sirene.
    const cabW = carW * 0.42, cabH = carH * 0.62;
    r.poly([[cx - cabW / 2, y0], [cx + cabW / 2, y0],
      [cx + cabW / 2 - (mobile ? 6 : 10), y0 - cabH],
      [cx - cabW / 2 + (mobile ? 4 : 7), y0 - cabH]], "#8fb8dd", NAVY, 2);
    r.circle(cx, y0 - cabH - (mobile ? 5 : 7), mobile ? 5 : 7, GOLD, NAVY, 2);
    // Rodas.
    [x0 + carW * 0.22, x1 - carW * 0.22].forEach((x) =>
      r.circle(x, y1 + 2, mobile ? 7 : 11, NAVY, "#fffaf0", 2.4));

    // Velocidade da fonte: seta dourada à frente do veículo.
    if (vf > 0) {
      const ax0 = x1 + ext[0] + (mobile ? 8 : 14);
      const ax1 = ax0 + (mobile ? 30 : 52) * (0.4 + 0.6 * (vf / 60));
      r.line([ax0, cy], [ax1, cy], "#b57f04", mobile ? 3 : 4);
      r.poly([[ax1 - 10, cy - 5], [ax1 - 10, cy + 5], [ax1, cy]], "#b57f04", null);
      r.text(`vf = ${num(vf, 0)} m/s`, clamp((ax0 + ax1) / 2, left + 44, right - 44),
        cy + (mobile ? 17 : 23), size, "center", 900, "#9a6d02");
    } else {
      r.text("fonte parada (vf = 0)", cx, cy - carH - (mobile ? 22 : 30),
        size, "center", 900, "#9a6d02");
    }

    // Passo 2: nomear a compressão e o espaçamento.
    if (squeezeIn > 0.6 && formulaIn <= 0.5 && vf > 0) {
      r.text(mobile ? "frentes espaçadas" : "frentes espaçadas atrás",
        clamp(obsL + (mobile ? 52 : 96), left + 58, cx - 58),
        bottom - (mobile ? 15 : 20), mobile ? 11.5 : 14.5, "center", 900, "#1d5c8f");
      r.text(mobile ? "frentes comprimidas" : "frentes comprimidas à frente",
        clamp(obsR - (mobile ? 52 : 96), cx + 58, right - 58),
        bottom - (mobile ? 15 : 20), mobile ? 11.5 : 14.5, "center", 900, "#c94f3d");
    }

    // Passo 3 em diante: frequência ouvida por cada observador.
    if (formulaIn > 0.5) {
      const chipY = bottom - (mobile ? 15 : 20);
      r.text(mobile ? `f' = ${freq(k.fRecede)} Hz` : `atrás: f' = ${freq(k.fRecede)} Hz (grave)`,
        clamp(obsL + (mobile ? 44 : 92), left + 52, cx - 52),
        chipY, mobile ? 12 : 15.5, "center", 900, "#1d5c8f");
      r.text(mobile ? `f' = ${freq(k.fApproach)} Hz` : `à frente: f' = ${freq(k.fApproach)} Hz (agudo)`,
        clamp(obsR - (mobile ? 44 : 92), cx + 52, right - 52),
        chipY, mobile ? 12 : 15.5, "center", 900, "#c94f3d");
    }
    ctx.restore(); // fim do recorte ao painel

    // Passo 4: a queda de tom da sirene que passa, sobre o palco.
    if (sirenIn > 0.5 && progress <= 0.88) {
      r.text(mobile ? "agudo → grave ao passar" : "a sirene que passa: agudo → grave",
        r.width / 2, r.height - 34, mobile ? 15 : 21, "center", 900, NAVY);
    }

    if (progress > 0.88) {
      const eq = mobile
        ? `frente ${freq(k.fApproach)} Hz · atrás ${freq(k.fRecede)} Hz`
        : `f' à frente = ${freq(k.fApproach)} Hz · f' atrás = ${freq(k.fRecede)} Hz`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 15.5 : 24, "center", 900);
    }
  },
};
