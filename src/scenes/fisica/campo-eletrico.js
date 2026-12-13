// Cena de Física — Campo elétrico de uma carga puntiforme e força
// sobre uma carga de prova. Contrato: mathlab.iso/1. Constante
// declarada: k₀ = 9×10⁹ N·m²/C² (aproximação escolar); cargas em μC,
// com a conversão explícita 1 μC = 10⁻⁶ C. Painel frontal sobre o
// tabuleiro-palco, para as linhas de campo radiais serem verdadeiras.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Constante eletrostática adotada (aproximação escolar, no vácuo). */
const K0 = 9e9;

/** Campo de Q (μC) a d metros: E = k₀·|Q|/d² (N/C), afastando-se de
 *  Q > 0 e apontando para Q < 0. Sobre a prova q (μC), F = |q|·E,
 *  no sentido de E se q > 0 e oposto se q < 0. Os campos "radial"
 *  assinados são positivos para fora (afastando-se da fonte). */
export function computeElectricField(qMicroC, dM, qTestMicroC) {
  const qC = qMicroC * 1e-6;
  const qTestC = qTestMicroC * 1e-6;
  const fieldRadialNC = (K0 * qC) / (dM * dM); // sinal: + para fora
  const fieldNC = Math.abs(fieldRadialNC);
  const forceRadialN = qTestC * fieldRadialNC; // sinal: + para fora
  const forceN = Math.abs(forceRadialN);
  return {
    qMicroC,
    dM,
    qTestMicroC,
    qC,
    qTestC,
    k0: K0,
    fieldNC,
    fieldRadialNC,
    fieldAtDoubleNC: fieldNC / 4, // dobrar d divide E por 4
    forceN,
    forceRadialN,
    fieldOutward: fieldRadialNC > 0,
    fieldInward: fieldRadialNC < 0,
    forceOutward: forceRadialN > 0,
    forceInward: forceRadialN < 0,
    neutralSource: qMicroC === 0,
    neutralTest: qTestMicroC === 0,
  };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";
const GRAY = "#8fa6ad";
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };

/** Número pt-BR sem zeros à direita: 0,20 → "0,2"; −4,0 → "−4". */
function num(v, digits = 2) {
  let s = fmt(v, digits);
  if (s.includes(",")) s = s.replace(/0+$/, "").replace(/,$/, "");
  return s.replace("-", "−");
}

/** Carga em μC com sinal explícito: "+4 μC", "−1 μC", "0 μC". */
function charge(q) {
  if (q === 0) return "0 μC";
  return `${q > 0 ? "+" : "−"}${num(Math.abs(q), 0)} μC`;
}

/** Notação científica pt-BR legível: 900000 → "9,0×10⁵". */
function sci(v) {
  if (v === 0) return "0";
  const exp = Math.floor(Math.log10(Math.abs(v)));
  const mant = v / 10 ** exp;
  const sup = String(exp).split("").map(ch => SUP[ch]).join("");
  // Até 2 casas na mantissa, ao menos 1: 9,0×10⁵ · 2,25×10⁵ · 3,6×10⁴.
  let m = fmt(mant, 2);
  if (m.endsWith("0")) m = m.slice(0, -1);
  return `${m}×10${sup}`;
}

/** Força em N com casas conforme a ordem de grandeza (0,036 a 36). */
function force(f) {
  if (f === 0) return "0";
  if (f >= 10) return num(f, 1);
  if (f >= 0.1) return num(f, 2);
  return num(f, 3);
}

/** Seta de tela de a até b, com ponta triangular. */
function arrow(r, a, b, color, width) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (len < 6) return;
  const ux = dx / len, uy = dy / len;
  const h = Math.min(15, len * 0.4);
  r.line(a, [b[0] - ux * h * 0.7, b[1] - uy * h * 0.7], color, width);
  r.poly([
    [b[0] - ux * h - uy * h * 0.45, b[1] - uy * h + ux * h * 0.45],
    [b[0] - ux * h + uy * h * 0.45, b[1] - uy * h - ux * h * 0.45],
    b,
  ], color, null);
}

/** Texto simples sem halo (sinal dentro da esfera). */
function plain(r, str, x, y, size, color = "#ffffff") {
  const ctx = r.ctx;
  ctx.save();
  ctx.font = `900 ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}

export const electricFieldScene = {
  contract: "mathlab.iso/1",
  id: "fisica-campo-eletrico",
  area: "Física",
  group: "Eletricidade",
  subject: "Campo elétrico",
  title: "Campo elétrico",
  subtitle: "E = k₀·|Q|/d² e a força sobre a carga de prova",
  parameters: [
    { id: "Q", label: "Carga fonte Q", min: -8, max: 8, step: 1, default: 4, unit: "μC" },
    { id: "d", label: "Distância d até o ponto", min: 0.1, max: 0.5, step: 0.05, default: 0.2, unit: "m" },
    { id: "q", label: "Carga de prova q", min: -5, max: 5, step: 1, default: 1, unit: "μC" },
  ],
  note: "Hipóteses e constantes declaradas: carga fonte puntiforme no vácuo, distância d medida do centro de Q até o ponto da prova; k₀ = 9×10⁹ N·m²/C² (aproximação escolar) e 1 μC = 10⁻⁶ C. O painel é frontal e esquemático: a separação desenhada é normalizada para caber, as linhas de campo são radiais representativas (não contagem proporcional a |Q|) e os comprimentos dos vetores E e F são esquemáticos, com teto — os rótulos mostram os valores reais. A carga de prova é ideal: não perturba o campo da fonte.",
  steps: [
    { id: "fonte-campo", title: "A carga fonte cria o campo" },
    { id: "campo-no-ponto", title: "O campo E num ponto" },
    { id: "forca-prova", title: "Força sobre a prova: F = qE" },
    { id: "dobrar-distancia", title: "Dobrar d divide E por 4" },
  ],
  legend: [
    { color: CORAL, label: "carga positiva (+)" },
    { color: BLUE, label: "carga negativa (−)" },
    { color: TEAL, label: "linhas de campo e vetor E" },
    { color: GOLD, label: "vetor força F sobre a prova" },
    { color: GRAY, label: "carga nula (Q ou q = 0)" },
  ],
  stepContent(params, i) {
    const { Q, d, q } = params;
    const c = computeElectricField(Q, d, q);
    const fieldDir = c.neutralSource
      ? "não há campo"
      : c.fieldOutward ? "afastando-se da fonte" : "apontando para a fonte";
    return [
      {
        title: "A carga fonte cria o campo",
        text: c.neutralSource
          ? "Com Q = 0 não há fonte: nenhum campo é criado ao redor e as linhas somem. Mova o controle de Q para longe de zero e veja as linhas radiais nascerem."
          : `A carga fonte Q = ${charge(Q)} modifica o espaço ao redor: em cada ponto existe um campo elétrico E, representado pelas linhas radiais. Como Q é ${Q > 0 ? "positiva, as linhas saem da fonte, afastando-se dela" : "negativa, as linhas entram na fonte, apontando para ela"}. O campo existe mesmo sem nenhuma carga de prova por perto.`,
        formula: `Q = <strong>${charge(Q)}</strong> → linhas ${c.neutralSource ? "inexistentes" : c.fieldOutward ? "saindo de Q" : "entrando em Q"}`,
      },
      {
        title: "O campo E num ponto",
        text: c.neutralSource
          ? `Sem fonte, o campo é nulo em qualquer ponto, inclusive a d = ${num(d)} m de onde Q estaria.`
          : `A d = ${num(d)} m do centro de Q (com Q convertido: ${num(Q, 0)}×10⁻⁶ C), o módulo do campo é dado pelo inverso do quadrado da distância. Nesse ponto, E aponta ${fieldDir} — é o sentido que uma carga de prova positiva sentiria.`,
        formula: `E = 9×10⁹·|${num(Q, 0)}|×10⁻⁶/(${num(d)})² = <strong>${sci(c.fieldNC)} N/C</strong>`,
      },
      {
        title: "Força sobre a prova: F = qE",
        text: c.neutralSource
          ? "Sem campo, a prova não sente força alguma, seja qual for o seu sinal: F = qE = 0."
          : c.neutralTest
            ? `A prova é neutra (q = 0): o campo E = ${sci(c.fieldNC)} N/C continua existindo no ponto, mas não há carga para ele empurrar — a força é zero. O campo é da fonte; a força depende da prova.`
            : `Colocando a prova q = ${charge(q)} nesse ponto, ela sente F = |q|·E. Como q é ${q > 0 ? "positiva, a força tem o mesmo sentido do campo E" : "negativa, a força tem sentido oposto ao do campo E"} — compare as setas verde (E) e dourada (F) sobre a prova.`,
        formula: `F = |q|·E = ${num(Math.abs(q), 0)}×10⁻⁶·${sci(c.fieldNC)} = <strong>${force(c.forceN)} N</strong>`,
      },
      {
        title: "Dobrar d divide E por 4",
        text: `O campo também obedece ao inverso do quadrado: dobrando a distância, de ${num(d)} m para ${num(2 * d)} m, E cai a um quarto${c.neutralSource ? " (continua nulo)" : `, de ${sci(c.fieldNC)} N/C para ${sci(c.fieldAtDoubleNC)} N/C`} — e a força sobre a mesma prova cai na mesma proporção.`,
        formula: `E(2d) = E(d)/4 = <strong>${sci(c.fieldAtDoubleNC)} N/C</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { Q, d, q } = params;
    const c = computeElectricField(Q, d, q);
    const base = `Painel frontal sobre o tabuleiro isométrico com a carga fonte Q igual a ${charge(Q)} à esquerda, cercada por linhas de campo radiais com setas, e a carga de prova q igual a ${charge(q)} à direita, a ${num(d)} metros do centro da fonte, indicados por uma cota. Carga positiva é coral com sinal de mais, negativa é azul com sinal de menos e carga nula é cinzenta.`;
    if (c.neutralSource)
      return `${base} Como a fonte é nula, não há linhas de campo: E é zero no ponto da prova e a força sobre ela também é zero.`;
    const fieldPart = `As linhas ${c.fieldOutward ? "saem da fonte, afastando-se dela" : "entram na fonte, apontando para ela"}. No ponto da prova, o campo vale ${sci(c.fieldNC)} newtons por coulomb, ${c.fieldOutward ? "afastando-se da fonte" : "apontando para a fonte"}, calculado com k₀ igual a 9 vezes 10 elevado a 9 e 1 microcoulomb igual a 10 elevado a menos 6 coulombs.`;
    if (c.neutralTest)
      return `${base} ${fieldPart} A prova é neutra, então a força sobre ela é zero, embora o campo exista. Dobrando a distância, o campo cai a um quarto: ${sci(c.fieldAtDoubleNC)} newtons por coulomb.`;
    return `${base} ${fieldPart} A força sobre a prova é ${force(c.forceN)} newtons, ${q > 0 ? "no mesmo sentido do campo, pois a prova é positiva" : "em sentido oposto ao do campo, pois a prova é negativa"}. Dobrando a distância, o campo cai a um quarto: ${sci(c.fieldAtDoubleNC)} newtons por coulomb.`;
  },
  draw(r, params, progress) {
    const { Q, d, q } = params;
    const c = computeElectricField(Q, d, q);
    const mobile = r.width < 560;
    r.title("CAMPO ELÉTRICO", "E = k₀·|Q|/d² · F = qE · k₀ = 9×10⁹ N·m²/C²");
    r.fit(-3.7, 4.3, 6.25);
    r.board(9, 4.8);

    // Painel frontal: abaixo da faixa do título, acima da equação final.
    const left = mobile ? 18 : 46;
    const right = r.width - left;
    const top = r.titleSafe() + (mobile ? 12 : 20);
    const bottom = r.height - (mobile ? 62 : 76);
    const cy = (top + bottom) / 2 - (mobile ? 4 : 8);
    const srcX = r.width * (mobile ? 0.36 : 0.38);
    // Separação desenhada normalizada (d real vai no rótulo da cota).
    const distPx = (mobile ? 72 : 122) + ((d - 0.1) / 0.4) * (mobile ? 92 : 196);
    const probeX = Math.min(srcX + distPx, right - (mobile ? 34 : 52));
    const size = mobile ? 12 : 15;
    const ctx = r.ctx;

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

    const srcR = (mobile ? 21 : 30) + Math.abs(Q) * (mobile ? 1.1 : 1.7);
    const probeR = (mobile ? 14 : 19) + Math.abs(q) * (mobile ? 0.9 : 1.3);
    const linesIn = easeOutCubic(clamp((progress - 0.03) / 0.18, 0, 1));

    // Linhas de campo radiais recortadas ao painel (passo 1): saem de
    // Q > 0, entram em Q < 0; sem fonte, nenhuma linha.
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, right - left, bottom - top);
    ctx.clip();
    if (linesIn > 0.02 && !c.neutralSource) {
      const nLines = 12;
      const r0 = srcR + 9;
      const r1 = r0 + (mobile ? 66 : 118) * linesIn;
      for (let k = 0; k < nLines; k++) {
        const ang = (k / nLines) * Math.PI * 2 + Math.PI / nLines;
        const ux = Math.cos(ang), uy = Math.sin(ang);
        const inner = [srcX + ux * r0, cy + uy * r0];
        const outer = [srcX + ux * r1, cy + uy * r1];
        if (c.fieldOutward) arrow(r, inner, outer, TEAL, mobile ? 2.4 : 3.2);
        else arrow(r, outer, inner, TEAL, mobile ? 2.4 : 3.2);
      }
    }
    ctx.restore();

    // Esferas: fonte e prova, com sinal e rótulo.
    const sphere = (x, rad, chargeVal, label) => {
      const fill = chargeVal > 0 ? CORAL : chargeVal < 0 ? BLUE : GRAY;
      r.circle(x, cy, rad, fill, NAVY, 2.4);
      r.circle(x - rad * 0.34, cy - rad * 0.36, rad * 0.3,
        "rgba(255,255,255,.55)", null);
      plain(r, chargeVal > 0 ? "+" : chargeVal < 0 ? "−" : "0",
        x, cy + 1, rad * 1.05);
      r.text(label, clamp(x, left + 44, right - 44),
        Math.max(top + 11, cy - rad - (mobile ? 13 : 17)),
        size, "center", 900,
        chargeVal > 0 ? "#c7432f" : chargeVal < 0 ? "#1d5c96" : "#5b6b7a");
    };
    sphere(srcX, srcR, Q, `Q = ${charge(Q)}`);
    const probeIn = easeOutCubic(clamp((progress - 0.3) / 0.14, 0, 1));
    // A prova aparece de fato no passo 3, mas fica esmaecida antes para
    // marcar o ponto onde E é calculado (passo 2).
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.65 * probeIn;
    sphere(probeX, probeR, q, `q = ${charge(q)}`);
    ctx.restore();

    // Cota da distância na base do painel.
    const cotaY = bottom - (mobile ? 18 : 24);
    r.line([srcX, cotaY], [probeX, cotaY], "rgba(10,35,66,.6)", 1.8);
    [srcX, probeX].forEach(x =>
      r.line([x, cotaY - 5], [x, cotaY + 5], "rgba(10,35,66,.6)", 1.8));
    r.text(`d = ${num(d)} m`, clamp((srcX + probeX) / 2, left + 44, right - 44),
      cotaY - (mobile ? 12 : 15), size, "center", 900, NAVY);

    // Vetor E sobre a prova (passo 2), acima dela; comprimento
    // esquemático logarítmico com teto (declarado na nota).
    const eIn = easeOutCubic(clamp((progress - 0.28) / 0.16, 0, 1));
    if (eIn > 0.02 && !c.neutralSource) {
      const dir = c.fieldOutward ? 1 : -1;
      const cap = mobile ? 66 : 104;
      const len = clamp(36 + 30 * Math.log10(c.fieldNC / 1e5), 30, cap) * eIn;
      const y = cy - probeR - (mobile ? 30 : 42);
      const start = [probeX - dir * len * 0.25, y];
      const tip = [clamp(start[0] + dir * len, left + 16, right - 16), y];
      arrow(r, start, tip, TEAL, mobile ? 4 : 5.5);
      if (eIn > 0.7)
        r.text(`E = ${sci(c.fieldNC)} N/C`,
          clamp(probeX + dir * (mobile ? 8 : 14), left + 62, right - 62),
          y - (mobile ? 13 : 16), mobile ? 12 : 15, "center", 900, "#0d6e64");
    } else if (eIn > 0.7 && c.neutralSource) {
      r.text("E = 0 (sem fonte)", clamp(probeX, left + 62, right - 62),
        cy - probeR - (mobile ? 34 : 48), mobile ? 12 : 15,
        "center", 900, "#5b6b7a");
    }

    // Vetor F sobre a prova (passo 3), abaixo dela; sentido conforme o
    // sinal de q em relação a E. Comprimento esquemático ∝ √F, com teto.
    const fIn = easeOutCubic(clamp((progress - 0.53) / 0.16, 0, 1));
    if (fIn > 0.02 && c.forceN > 0) {
      const dir = c.forceOutward ? 1 : -1;
      const cap = mobile ? 66 : 104;
      const len = Math.min(cap, 22 + 58 * Math.sqrt(c.forceN)) * fIn;
      const y = cy + probeR + (mobile ? 30 : 42);
      const start = [probeX - dir * len * 0.25, y];
      const tip = [clamp(start[0] + dir * len, left + 16, right - 16), y];
      arrow(r, start, tip, "#b57f04", mobile ? 4 : 5.5);
      if (fIn > 0.7)
        r.text(`F = ${force(c.forceN)} N`,
          clamp(probeX + dir * (mobile ? 8 : 14), left + 52, right - 52),
          y + (mobile ? 14 : 17), mobile ? 12 : 15, "center", 900, "#8a6103");
    } else if (fIn > 0.7 && c.forceN === 0) {
      r.text(c.neutralTest && !c.neutralSource ? "F = 0 (prova neutra)" : "F = 0",
        clamp(probeX, left + 62, right - 62),
        cy + probeR + (mobile ? 30 : 42), mobile ? 12 : 15,
        "center", 900, "#5b6b7a");
    }

    // Barras E(d) × E(2d) no passo do dobro (canto inferior esquerdo,
    // longe do vetor E e do rótulo da prova no canto superior direito).
    const barsIn = easeOutCubic(clamp((progress - 0.77) / 0.13, 0, 1));
    if (barsIn > 0.02 && !c.neutralSource) {
      const w = mobile ? 92 : 150, barH = mobile ? 15 : 19, gap = mobile ? 24 : 32;
      const x = left + (mobile ? 46 : 62);
      const y = bottom - (mobile ? 78 : 96);
      [["E(d)", 1, sci(c.fieldNC)], ["E(2d)", 0.25, sci(c.fieldAtDoubleNC)]]
        .forEach(([label, frac, value], i) => {
          const by = y + i * gap;
          const reveal = i === 0 ? 1 : barsIn;
          ctx.save();
          ctx.fillStyle = "rgba(255,250,240,.85)";
          ctx.fillRect(x - 4, by - 3, w + 8, barH + 6);
          ctx.fillStyle = "rgba(10,35,66,.12)";
          ctx.fillRect(x, by, w, barH);
          ctx.fillStyle = i === 0 ? TEAL : CORAL;
          ctx.fillRect(x, by, w * frac * reveal, barH);
          ctx.strokeStyle = "rgba(10,35,66,.45)";
          ctx.strokeRect(x, by, w, barH);
          ctx.restore();
          r.text(label, x - 8, by + barH / 2, mobile ? 11.5 : 13.5,
            "right", 900);
          if (reveal > 0.6)
            r.textPlain(value, x + w / 2, by + barH / 2, mobile ? 11 : 12.5,
              "center", 850, frac * reveal > 0.42 ? "#ffffff" : NAVY);
        });
      if (barsIn > 0.6)
        r.text("dobrar d → E/4", x + w, y - 12,
          mobile ? 11 : 12.5, "right", 800, "#5b6b7a");
    }

    if (progress > 0.88) {
      const eq = mobile
        ? `E = ${sci(c.fieldNC)} N/C · F = ${force(c.forceN)} N`
        : `E = k₀|Q|/d² = ${sci(c.fieldNC)} N/C · F = |q|E = ${force(c.forceN)} N`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 16.5 : 25, "center", 900);
    }
  },
};
