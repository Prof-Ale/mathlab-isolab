// Cena de Matemática — Circunferência e círculo.
// Contrato: mathlab.iso/1. O disco deita no plano do tabuleiro, então na
// projeção isométrica ele aparece como elipse (eixos alinhados à tela:
// rx = 1,225·R e ry = 0,707·R) com uma pequena espessura de cilindro.
// Isso é a projeção honesta de um círculo deitado — os rótulos sempre
// mostram o raio real do parâmetro, mesmo com a escala visual normalizada.
// Convenção declarada: π ≈ 3,14 em todas as contas da cena.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

export const PI_APPROX = 3.14;

/** Diâmetro, comprimento da circunferência e área do círculo,
 *  com π ≈ 3,14: { diameter: 2r, circumference: 2πr, area: πr² }. */
export function computeCircle(r) {
  return {
    diameter: 2 * r,
    circumference: 2 * PI_APPROX * r,
    area: PI_APPROX * r * r,
  };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";

export const circleScene = {
  contract: "mathlab.iso/1",
  id: "matematica-circunferencia",
  area: "Matemática",
  group: "Geometria",
  subject: "Geometria plana",
  title: "Circunferência e círculo",
  subtitle: "o contorno mede 2πr e o interior, πr²",
  parameters: [
    { id: "r", label: "Raio r", min: 1, max: 6, step: 0.5, default: 5, unit: "u" },
  ],
  note: "Usamos π ≈ 3,14 em todas as contas desta cena. A circunferência é o contorno; o círculo é o interior (o disco).",
  steps: [
    { id: "raio-diametro", title: "Centro, raio e diâmetro" },
    { id: "comprimento", title: "Comprimento da circunferência" },
    { id: "area", title: "Área do círculo" },
    { id: "resumo", title: "Resumo" },
  ],
  legend: [
    { color: GOLD, label: "raio r" },
    { color: TEAL, label: "diâmetro d = 2r" },
    { color: CORAL, label: "circunferência C = 2πr" },
    { color: BLUE, label: "interior do círculo (área A)" },
  ],
  stepContent(params, i) {
    const radius = params.r;
    const { diameter, circumference, area } = computeCircle(radius);
    return [
      {
        title: "Centro, raio e diâmetro",
        text: `O raio r vai do centro até a borda: r = ${fmt(radius)} u. O diâmetro d atravessa o círculo passando pelo centro, de um lado ao outro — vale dois raios.`,
        formula: `d = 2r = 2 × ${fmt(radius)} = <strong>${fmt(diameter)} u</strong>`,
      },
      {
        title: "Comprimento da circunferência",
        text: `Se desenrolarmos o fio do contorno, ele mede um pouco mais de 3 diâmetros: cabem ≈ 3,14 diâmetros, e esse 3,14 é o π. Por isso o comprimento é C = π × d = 2πr.`,
        formula: `C = 2πr ≈ 2 × 3,14 × ${fmt(radius)} = <strong>${fmt(circumference)} u</strong>`,
      },
      {
        title: "Área do círculo",
        text: `A área mede a superfície do interior do disco, em unidades quadradas. Ela cresce com o quadrado do raio: A = πr².`,
        formula: `A = πr² ≈ 3,14 × ${fmt(radius)}² = <strong>${fmt(area)} u²</strong>`,
      },
      {
        title: "Resumo",
        text: `Com r = ${fmt(radius)} u e π ≈ 3,14: o diâmetro é ${fmt(diameter)} u, o contorno mede ${fmt(circumference)} u e o interior tem ${fmt(area)} u². Contorno em u, área em u² — são medidas diferentes.`,
        formula: `C = 2πr = <strong>${fmt(circumference)} u</strong> · A = πr² = <strong>${fmt(area)} u²</strong>`,
      },
    ][i];
  },
  describe(params) {
    const radius = params.r;
    const { diameter, circumference, area } = computeCircle(radius);
    return `Disco isométrico de raio ${fmt(radius)} unidades sobre o tabuleiro, visto como uma elipse por estar deitado, com o centro marcado, o raio em dourado e o diâmetro em verde-azulado valendo ${fmt(diameter)} unidades. O contorno destacado mede ${fmt(circumference)} unidades e o interior pintado tem área de ${fmt(area)} unidades quadradas, usando pi aproximadamente igual a 3,14. Um fio desenrolado na frente do tabuleiro mostra que o comprimento equivale a cerca de 3,14 diâmetros.`;
  },
  draw(r, params, progress) {
    const radius = params.r;
    const { diameter, circumference, area } = computeCircle(radius);
    r.title("CIRCUNFERÊNCIA E CÍRCULO", "C = 2πr · A = πr² · π ≈ 3,14");

    // Raio visual normalizado (unidades do mundo) para o disco caber no
    // tabuleiro em qualquer valor do slider; os rótulos usam o r real.
    const grow = easeOutCubic(clamp(progress / 0.18, 0, 1));
    const R = (1.45 + radius * 0.275) * (0.55 + 0.45 * grow);
    const H = 0.34; // espessura do cilindro

    // Tabuleiro 8×8: extremos projetados dos cantos (topo em z=0,
    // base em z=−0,58) garantem tudo abaixo da faixa do título.
    r.fit(-4.25, 4.85, 7.2);
    r.board(8, 8);

    const center = r.P(0, 0, H);
    const rx = 1.2247 * R * r.scale; // semieixo horizontal da elipse
    const ry = 0.7071 * R * r.scale; // semieixo vertical da elipse
    const ctx = r.ctx;

    // Espessura: elipse da base deslocada para baixo; a do topo a cobre
    // e sobra a faixa lateral do cilindro.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(center[0], center[1] + H * r.scale, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#1d5c8f";
    ctx.fill();
    ctx.restore();

    // Face superior do disco.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(center[0], center[1], rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#dceef7";
    ctx.fill();
    ctx.strokeStyle = "rgba(10,35,66,.35)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Passo da área: o interior pinta de azul.
    const areaFill = easeOutCubic(clamp((progress - 0.54) / 0.22, 0, 1));
    if (areaFill > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(center[0], center[1], rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(47,127,196,${0.42 * areaFill})`;
      ctx.fill();
      ctx.restore();
    }

    // Passo do comprimento: o contorno acende em coral, varrendo a elipse.
    const arc = easeOutCubic(clamp((progress - 0.28) / 0.22, 0, 1));
    if (arc > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(center[0], center[1], rx, ry, 0, 0, Math.PI * 2 * arc);
      ctx.strokeStyle = CORAL;
      ctx.lineWidth = r.width < 560 ? 4 : 5.5;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();
    }

    // Diâmetro (teal) ao longo do eixo x do mundo e raio (dourado) sobre
    // a metade dele: o raio é, visivelmente, metade do diâmetro.
    const pLeft = r.P(-R, 0, H + 0.02);
    const pRight = r.P(R, 0, H + 0.02);
    r.line(pLeft, pRight, TEAL, r.width < 560 ? 4 : 5);
    r.line(center, pRight, GOLD, r.width < 560 ? 5 : 6.5);
    r.circle(pLeft[0], pLeft[1], 4, "#fffaf0", TEAL, 2.5);
    r.circle(pRight[0], pRight[1], 4, "#fffaf0", GOLD, 2.5);
    r.circle(center[0], center[1], 5, NAVY, "#fffaf0", 2);

    const labelSize = r.width < 560 ? 12.5 : 16;
    // Rótulo do raio, acima do meio do segmento dourado.
    r.text(`r = ${fmt(radius)} u`,
      (center[0] + pRight[0]) / 2, (center[1] + pRight[1]) / 2 - 17,
      labelSize, "center", 900, "#9a6d02");
    // Rótulo do diâmetro, abaixo da metade teal.
    r.text(`d = ${fmt(diameter)} u`,
      (center[0] + pLeft[0]) / 2, (center[1] + pLeft[1]) / 2 + 19,
      labelSize, "center", 900, "#0d6e64");
    // Centro, com linha-guia curta para a esquerda.
    r.line(center, [center[0] - 30, center[1] - 22], "rgba(10,35,66,.65)", 1.6);
    r.text("centro", center[0] - 34, center[1] - 26, labelSize - 1, "right", 800);

    if (arc > 0.55) {
      r.text(`C = ${fmt(circumference)} u`, center[0], center[1] - ry - 16,
        labelSize, "center", 900, "#c7432f");
    }
    if (areaFill > 0.55) {
      r.text(`A = ${fmt(area)} u²`, center[0], center[1] + ry * 0.52,
        labelSize, "center", 900, NAVY);
    }

    // Fio desenrolado na frente do tabuleiro (ao longo do eixo x, onde a
    // projeção preserva o comprimento): segmentos de 1 diâmetro mostram
    // que C ≈ 3,14 × d. A escala da barra é própria; a razão é exata.
    const wire = easeOutCubic(clamp((progress - 0.32) / 0.2, 0, 1));
    if (wire > 0) {
      const yWire = 3.52;
      const x0 = -3.3, total = 6.6;
      const seg = total / PI_APPROX; // 1 diâmetro na escala da barra
      const colors = [TEAL, BLUE, NAVY, CORAL];
      const drawn = total * wire;
      for (let i = 0; i < 4; i++) {
        const a = i * seg;
        const b = Math.min((i + 1) * seg, total);
        if (drawn <= a) break;
        const end = Math.min(b, drawn);
        r.line(r.P(x0 + a, yWire, 0.06), r.P(x0 + end, yWire, 0.06),
          colors[i], r.width < 560 ? 5 : 7);
      }
      // Marcas de 1d, 2d, 3d.
      for (let i = 1; i <= 3; i++) {
        if (drawn < i * seg) break;
        const p = r.P(x0 + i * seg, yWire, 0.06);
        r.line([p[0], p[1] - 9], [p[0], p[1] + 9], NAVY, 2.2);
        r.text(`${i}d`, p[0], p[1] - 19, r.width < 560 ? 11 : 13, "center", 850);
      }
      if (wire > 0.6) {
        const mid = r.P(0, yWire + 0.42, 0.06);
        r.text("fio desenrolado: C ≈ 3,14 × d",
          Math.max(mid[0], r.width < 560 ? 104 : 130), mid[1],
          r.width < 560 ? 11 : 15, "center", 900, "#c7432f");
      }
    }

    if (progress > 0.88) {
      r.text(`C = ${fmt(circumference)} u · A = ${fmt(area)} u²`,
        r.width / 2, r.height - 34, r.width < 560 ? 19 : 29, "center", 900);
    }
  },
};
