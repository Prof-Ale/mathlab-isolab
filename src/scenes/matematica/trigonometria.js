// Cena de Matemática — Trigonometria no triângulo retângulo.
// Contrato: mathlab.iso/1.
//
// Escolha de projeção (honestidade do ângulo): um triângulo deitado no
// plano do tabuleiro teria o ângulo θ distorcido pela projeção
// isométrica — o desenho mentiria sobre sen/cos. Por isso o triângulo é
// desenhado num plano vertical FRONTAL (coordenadas de tela, abaixo da
// faixa segura do título e acima da equação final), onde ângulo e razões
// entre lados são visualmente verdadeiros; o tabuleiro isométrico entra
// só como palco/base da rampa. A escala em pixels por unidade é
// normalizada para caber, mas os rótulos mostram os valores reais.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Razões trigonométricas de θ e os catetos para a hipotenusa dada:
 *  oposto = hip·sen θ, adjacente = hip·cos θ. */
export function computeTrig(angleDeg, hyp) {
  const rad = (angleDeg * Math.PI) / 180;
  const sine = Math.sin(rad);
  const cosine = Math.cos(rad);
  const tangent = Math.tan(rad);
  return {
    angleDeg,
    hyp,
    opposite: hyp * sine,
    adjacent: hyp * cosine,
    sine,
    cosine,
    tangent,
  };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";

/** Valores exatos dos ângulos notáveis, quando θ ∈ {30°, 45°, 60°}. */
const NOTABLE = {
  30: { sine: "1/2", cosine: "√3/2", tangent: "√3/3" },
  45: { sine: "√2/2", cosine: "√2/2", tangent: "1" },
  60: { sine: "√3/2", cosine: "1/2", tangent: "√3" },
};

export const trigScene = {
  contract: "mathlab.iso/1",
  id: "matematica-trigonometria",
  area: "Matemática",
  group: "Geometria",
  subject: "Geometria plana",
  title: "Trigonometria",
  subtitle: "seno, cosseno e tangente no triângulo retângulo",
  parameters: [
    { id: "angulo", label: "Ângulo θ", min: 15, max: 75, step: 15, default: 30, unit: "°" },
    { id: "hipotenusa", label: "Hipotenusa", min: 4, max: 10, step: 1, default: 10, unit: "u" },
  ],
  note: "O cateto oposto fica em frente ao ângulo θ; o adjacente fica ao lado dele. Mudando o ângulo de referência, os papéis dos catetos trocam.",
  steps: [
    { id: "triangulo", title: "O triângulo e o ângulo θ" },
    { id: "seno", title: "Seno: oposto sobre hipotenusa" },
    { id: "cosseno", title: "Cosseno: adjacente sobre hipotenusa" },
    { id: "tangente", title: "Tangente e ângulos notáveis" },
  ],
  legend: [
    { color: CORAL, label: "hipotenusa" },
    { color: TEAL, label: "cateto oposto a θ" },
    { color: BLUE, label: "cateto adjacente a θ" },
    { color: GOLD, label: "ângulo θ" },
  ],
  stepContent(params, i) {
    const t = computeTrig(params.angulo, params.hipotenusa);
    const notable = NOTABLE[t.angleDeg];
    return [
      {
        title: "O triângulo e o ângulo θ",
        text: `Num triângulo retângulo, fixamos um ângulo agudo θ = ${t.angleDeg}°. Em frente a ele está o cateto oposto (${fmt(t.opposite)} u); ao lado dele, o cateto adjacente (${fmt(t.adjacent)} u); em frente ao ângulo reto, a hipotenusa (${fmt(t.hyp)} u).`,
        formula: `θ = <strong>${t.angleDeg}°</strong> · hipotenusa = <strong>${fmt(t.hyp)} u</strong>`,
      },
      {
        title: "Seno: oposto sobre hipotenusa",
        text: `O seno de θ compara o cateto oposto com a hipotenusa. É uma razão, sem unidade — e depende só do ângulo, não do tamanho do triângulo.`,
        formula: `sen ${t.angleDeg}° = oposto/hipotenusa = ${fmt(t.opposite)}/${fmt(t.hyp)} = <strong>${fmt(t.sine, 2)}</strong>`,
      },
      {
        title: "Cosseno: adjacente sobre hipotenusa",
        text: `O cosseno de θ compara o cateto adjacente com a hipotenusa. Repare: quando θ cresce, o adjacente encolhe e o cosseno diminui.`,
        formula: `cos ${t.angleDeg}° = adjacente/hipotenusa = ${fmt(t.adjacent)}/${fmt(t.hyp)} = <strong>${fmt(t.cosine, 2)}</strong>`,
      },
      {
        title: "Tangente e ângulos notáveis",
        text: notable
          ? `A tangente compara os dois catetos. E ${t.angleDeg}° é um ângulo notável: sen ${t.angleDeg}° = ${notable.sine}, cos ${t.angleDeg}° = ${notable.cosine} e tan ${t.angleDeg}° = ${notable.tangent} — vale decorar 30°, 45° e 60°.`
          : `A tangente compara os dois catetos, sem passar pela hipotenusa. Mova o ângulo para 30°, 45° ou 60° para ver os valores exatos dos ângulos notáveis.`,
        formula: `tan ${t.angleDeg}° = oposto/adjacente = ${fmt(t.opposite)}/${fmt(t.adjacent)} = <strong>${fmt(t.tangent, 2)}</strong>`,
      },
    ][i];
  },
  describe(params) {
    const t = computeTrig(params.angulo, params.hipotenusa);
    return `Triângulo retângulo em forma de rampa sobre o tabuleiro isométrico, desenhado de frente para o ângulo de ${t.angleDeg} graus ser o ângulo verdadeiro. A hipotenusa mede ${fmt(t.hyp)} unidades, o cateto oposto ao ângulo mede ${fmt(t.opposite)} unidades e o cateto adjacente mede ${fmt(t.adjacent)} unidades. Assim, o seno vale ${fmt(t.sine, 2)}, o cosseno vale ${fmt(t.cosine, 2)} e a tangente vale ${fmt(t.tangent, 2)}.`;
  },
  draw(r, params, progress) {
    const t = computeTrig(params.angulo, params.hipotenusa);
    const rad = (t.angleDeg * Math.PI) / 180;
    r.title("TRIGONOMETRIA", "sen θ · cos θ · tan θ no triângulo retângulo");

    // Palco isométrico: tabuleiro 9×4,8 enquadrado pelos cantos
    // projetados, inteiro abaixo da faixa do título.
    r.fit(-3.7, 4.3, 6.25);
    r.board(9, 4.8);

    // Triângulo no plano frontal (tela): A = vértice do ângulo θ,
    // B = ângulo reto, C = topo do cateto oposto. Escala normalizada
    // para caber entre a faixa do título e a equação final, crescendo
    // um pouco com a hipotenusa para o slider ter efeito visual.
    const mobile = r.width < 560;
    const topLimit = r.titleSafe() + (mobile ? 30 : 38);
    const yBase = r.height - (mobile ? 96 : 104);
    const availW = r.width - (mobile ? 84 : 190);
    const availH = yBase - topLimit;
    const fitScale = Math.min(availW / t.adjacent, availH / t.opposite);
    const scale = Math.min(fitScale, (mobile ? 34 : 54) * (0.6 + 0.04 * t.hyp));
    const triW = t.adjacent * scale;
    const triH = t.opposite * scale;
    const xA = (r.width - triW) / 2 - (mobile ? 8 : 16);
    const A = [xA, yBase];
    const B = [xA + triW, yBase];
    const C = [xA + triW, yBase - triH];
    const ctx = r.ctx;

    // Sombra da rampa sobre o tabuleiro.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(xA + triW / 2, yBase + 12, triW * 0.52, mobile ? 9 : 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10,35,66,.13)";
    ctx.fill();
    ctx.restore();

    // Corpo da rampa.
    const body = easeOutCubic(clamp(progress / 0.2, 0, 1));
    if (body > 0) {
      r.poly([A, B, C], `rgba(255,243,214,${0.92 * body})`, null);
    }

    // Destaque do passo atual: brilho sob os lados da razão em foco.
    const glow = (a, b, from, to) => {
      const g = easeOutCubic(clamp((progress - from) / 0.08, 0, 1)) *
        (1 - easeOutCubic(clamp((progress - to) / 0.08, 0, 1)));
      if (g > 0) r.line(a, b, `rgba(233,169,12,${0.45 * g})`, mobile ? 13 : 17);
    };
    glow(C, B, 0.26, 0.5); // seno: oposto…
    glow(A, C, 0.26, 0.5); // …e hipotenusa
    glow(A, B, 0.52, 0.75); // cosseno: adjacente…
    glow(A, C, 0.52, 0.75); // …e hipotenusa
    glow(C, B, 0.78, 1.01); // tangente: oposto…
    glow(A, B, 0.78, 1.01); // …e adjacente

    // Lados desenhando em sequência (adjacente, oposto, hipotenusa).
    const side = (a, b, color, from) => {
      const f = easeOutCubic(clamp((progress - from) / 0.16, 0, 1));
      if (f <= 0) return;
      r.line(a, [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f],
        color, mobile ? 4.5 : 6);
    };
    side(A, B, BLUE, 0.02);
    side(B, C, TEAL, 0.1);
    side(A, C, CORAL, 0.18);

    // Marca do ângulo reto em B.
    if (progress > 0.3) {
      const m = mobile ? 15 : 19;
      r.line([B[0] - m, B[1]], [B[0] - m, B[1] - m], NAVY, 2.4);
      r.line([B[0] - m, B[1] - m], [B[0], B[1] - m], NAVY, 2.4);
    }

    // Arco do ângulo θ em A (ângulo de tela = ângulo verdadeiro).
    const arcF = easeOutCubic(clamp((progress - 0.22) / 0.18, 0, 1));
    if (arcF > 0) {
      const arcR = clamp(triW * 0.34, 26, mobile ? 44 : 58);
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
        // Afasta o rótulo da hipotenusa também nos ângulos pequenos.
        const dist = Math.max(arcR + 30, 19 / Math.sin(mid));
        r.text(`θ = ${t.angleDeg}°`,
          A[0] + Math.cos(mid) * dist,
          A[1] - Math.sin(mid) * dist,
          mobile ? 13 : 16, "center", 900, "#9a6d02");
      }
    }

    // Rótulos dos lados com os valores reais.
    if (progress > 0.36) {
      const size = mobile ? 12.5 : 16;
      const hypMid = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2];
      // Desloca perpendicularmente à hipotenusa, para fora do triângulo.
      const nx = Math.sin(rad), ny = Math.cos(rad);
      r.text(`hip. ${fmt(t.hyp)} u`,
        hypMid[0] - nx * (mobile ? 18 : 24),
        hypMid[1] - ny * (mobile ? 18 : 24),
        size, "center", 900, "#c7432f");
      r.text(`op. ${fmt(t.opposite)} u`, B[0] - 10, (B[1] + C[1]) / 2,
        size, "right", 900, "#0d6e64");
      r.text(`adj. ${fmt(t.adjacent)} u`, (A[0] + B[0]) / 2, yBase + 24,
        size, "center", 900, "#1f5f98");
    }

    // Razão do passo em foco, no canto superior direito (abaixo do título).
    const chipY = r.titleSafe() + (mobile ? 20 : 26);
    const chipSize = mobile ? 14 : 19;
    if (progress > 0.28 && progress < 0.52) {
      r.text(`sen ${t.angleDeg}° = ${fmt(t.sine, 2)}`, r.width - 24, chipY,
        chipSize, "right", 900, "#0d6e64");
    } else if (progress >= 0.52 && progress < 0.78) {
      r.text(`cos ${t.angleDeg}° = ${fmt(t.cosine, 2)}`, r.width - 24, chipY,
        chipSize, "right", 900, "#1f5f98");
    } else if (progress >= 0.78 && progress <= 0.88) {
      r.text(`tan ${t.angleDeg}° = ${fmt(t.tangent, 2)}`, r.width - 24, chipY,
        chipSize, "right", 900, "#9a6d02");
    }

    if (progress > 0.88) {
      const eq = mobile
        ? `sen=${fmt(t.sine, 2)} · cos=${fmt(t.cosine, 2)} · tan=${fmt(t.tangent, 2)}`
        : `sen ${t.angleDeg}° = ${fmt(t.sine, 2)} · cos ${t.angleDeg}° = ${fmt(t.cosine, 2)} · tan ${t.angleDeg}° = ${fmt(t.tangent, 2)}`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 19 : 22, "center", 900);
    }
  },
};
