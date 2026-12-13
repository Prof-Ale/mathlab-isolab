// Cena de Física — Gravitação: lei do inverso do quadrado.
// Contrato: mathlab.iso/1. A cena compara apenas RAZÕES relativas: F₀ é a
// força gravitacional na distância de referência (r = 1), com as massas
// fixas, e F/F₀ = 1/r². Não calcula força absoluta nem usa valor numérico
// de G — a lei F = G·m₁m₂/r² aparece só como forma, com massas fixas.
import { clamp, easeOutCubic, fmt, shadeColor } from "../../iso-engine.js";

/** Razão de força F/F₀ = 1/r², com r em unidades da distância de
 *  referência (r = 1 → F = F₀; r = 2 → F = F₀/4; r = 3 → F = F₀/9). */
export function computeGravityRatio(distanceRatio) {
  return { forceRatio: 1 / (distanceRatio * distanceRatio), distanceRatio };
}

const PLANET = "#1b4f82";
const SATELLITE = "#e9a90c";
const RING = "#8fa6ad";
const FORCE = "#d14a38";
const BAR = "#10315c";
const INK = "#0a2342";

/** Número em pt-BR sem casa decimal desnecessária (2, não 2,0). */
const num = n => fmt(n, Number.isInteger(n) ? 0 : 1);
/** Razão em pt-BR com até 4 casas (0,25; 0,1111; 0,0625). */
const ratio = n => n.toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 4 });

/** Barras comparando F na distância r e no dobro dela (2r), em frações
 *  de F₀ (fundo da barra = F₀). A barra de 2r surge no passo do dobro. */
function forceBars(r, forceR, force2R, revealDouble) {
  const mobile = r.width < 560;
  const w = mobile ? 102 : 168;
  const x = r.width - w - (mobile ? 14 : 26), y = r.titleSafe() + (mobile ? 6 : 10), barH = mobile ? 16 : 20, gap = mobile ? 25 : 34;
  const rows = [
    ["F(r)", forceR, 1],
    ["F(2r)", force2R, revealDouble],
  ];
  rows.forEach(([label, value, reveal], i) => {
    const by = y + i * gap;
    r.ctx.save();
    r.ctx.fillStyle = "rgba(10,35,66,.12)";
    r.ctx.fillRect(x, by, w, barH);
    r.ctx.fillStyle = i === 0 ? BAR : FORCE;
    r.ctx.fillRect(x, by, w * clamp(value, 0, 1) * clamp(reveal, 0, 1), barH);
    r.ctx.strokeStyle = "rgba(10,35,66,.45)";
    r.ctx.strokeRect(x, by, w, barH);
    r.ctx.restore();
    r.text(label, x - 8, by + barH / 2, r.width < 560 ? 12 : 14, "right", 900);
    if (reveal > 0.55)
      r.textPlain(`${ratio(value)} F₀`, x + w / 2, by + barH / 2, 13, "center", 850,
        value > 0.42 ? "#ffffff" : INK);
  });
  r.text("fundo = F₀", x + w, y + gap + barH + 14, r.width < 560 ? 11 : 12, "right", 700, "#5b6b7a");
}

export const gravityScene = {
  contract: "mathlab.iso/1",
  id: "fisica-gravitacao",
  area: "Física",
  group: "Mecânica",
  subject: "Gravitação universal",
  title: "Gravitação",
  subtitle: "a força cai com o quadrado da distância",
  parameters: [
    { id: "r", label: "Distância ao centro do planeta", min: 1, max: 4, step: 0.5, default: 2, unit: "× distância de referência" },
  ],
  note: "Razões relativas: F₀ é a força na distância de referência (r = 1), com as massas do planeta e do satélite fixas. A cena não calcula força absoluta nem usa valor numérico de G; compara F/F₀ = 1/r². Distância medida entre os centros.",
  steps: [
    { id: "atracao", title: "Atração entre massas" },
    { id: "inverso-quadrado", title: "Lei do inverso do quadrado" },
    { id: "dobrar", title: "Dobrar a distância" },
    { id: "queda", title: "Força cai a um quarto" },
  ],
  legend: [
    { color: PLANET, label: "planeta" },
    { color: SATELLITE, label: "satélite" },
    { color: RING, label: "anéis de distância r" },
    { color: FORCE, label: "seta da força F" },
  ],
  stepContent(params, i) {
    const { r } = params;
    const g = computeGravityRatio(r);
    const g2 = computeGravityRatio(2 * r);
    return [
      {
        title: "Atração entre massas",
        text: "Planeta e satélite se atraem gravitacionalmente. A lei de Newton diz que a força cresce com o produto das massas e diminui com a distância entre os centros.",
        formula: `F = G·m₁m₂/r² <strong>(massas fixas nesta cena)</strong>`,
      },
      {
        title: "Lei do inverso do quadrado",
        text: `Com as massas fixas, só a distância muda — e ela entra ao quadrado. Medindo r em unidades da distância de referência, a força vira uma razão simples em relação a F₀.`,
        formula: `F/F₀ = 1/r² = 1/${ratio(r * r)} = <strong>${ratio(g.forceRatio)}</strong> (r = ${num(r)})`,
      },
      {
        title: "Dobrar a distância",
        text: `Se o satélite for de r = ${num(r)} para o dobro, 2r = ${num(2 * r)}, o denominador quadruplica: a força não cai à metade, cai a um quarto do que era.`,
        formula: `F(2r)/F₀ = 1/${num(4 * r * r)} = <strong>${ratio(g2.forceRatio)}</strong> = F(r)/4`,
      },
      {
        title: "Força cai a um quarto",
        text: "Dobrar a distância divide a força por 4; triplicar, por 9. É o inverso do quadrado: a gravidade enfraquece rápido, mas nunca chega a zero.",
        formula: `r = ${num(r)} → F/F₀ = <strong>${ratio(g.forceRatio)}</strong> · r = 3 → F/F₀ = 1/9 ≈ <strong>0,1111</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { r } = params;
    const g = computeGravityRatio(r);
    const g2 = computeGravityRatio(2 * r);
    return `Maquete isométrica de um planeta sobre um tabuleiro, cercado por anéis de distância de 1 a 4 vezes a distância de referência, com um satélite em órbita. O satélite está a ${num(r)} vezes a distância de referência do centro do planeta, com as massas fixas. Pela lei do inverso do quadrado, a força gravitacional é ${ratio(g.forceRatio)} da força de referência F₀. Se a distância dobrar para ${num(2 * r)}, a força cai a um quarto: ${ratio(g2.forceRatio)} de F₀. Uma seta sobre o satélite, apontando para o planeta, encolhe conforme a distância aumenta, e duas barras comparam a força em r e no dobro da distância.`;
  },
  draw(r, params, progress) {
    const dist = params.r;
    const g = computeGravityRatio(dist);
    const g2 = computeGravityRatio(2 * dist);
    r.title("GRAVITAÇÃO", "força cai com o quadrado da distância");
    r.fit(-4.15, 4.7, r.width < 560 ? 7.9 : 7.0);
    r.board(10.5, 5.6, "#d8e2df");

    const cx = -0.7;                 // centro do planeta (mundo)
    const cz = 1.15;                 // altura do centro / plano da órbita
    const center = r.P(cx, 0, cz);
    const planetR = r.scale * 0.95;
    // Raio desenhado de cada anel (escala visual, não é a distância real).
    const ringRadius = d => 0.9 + (d - 1) * 0.85;

    // Anéis de distância r = 1..4: elipses do plano orbital projetado
    // (semi-eixos 1,225·R e 0,707·R na projeção isométrica a 30°).
    const drawRing = (d, color, width, dash) => {
      const R = ringRadius(d) * r.scale;
      r.ctx.save();
      r.ctx.beginPath();
      r.ctx.ellipse(center[0], center[1], R * 1.225, R * 0.707, 0, 0, Math.PI * 2);
      r.ctx.strokeStyle = color; r.ctx.lineWidth = width;
      r.ctx.setLineDash(dash); r.ctx.stroke();
      r.ctx.restore();
    };
    for (let d = 1; d <= 4; d++) drawRing(d, "rgba(90,115,130,.55)", 1.8, [6, 5]);
    drawRing(dist, SATELLITE, 3.2, []); // anel atual em destaque
    // Rótulos dos anéis no lado esquerdo, longe do arco do satélite.
    for (let d = 1; d <= 4; d++) {
      if (r.width < 560 && d !== dist && d !== 4) continue; // mobile: menos rótulos
      const p = r.P(cx - ringRadius(d), 0, cz);
      r.text(`r = ${d}`, p[0] - 8, p[1], r.width < 560 ? 11 : 13, "right",
        d === dist ? 900 : 700, d === dist ? "#b57f04" : "#5b6b7a");
    }

    // Pedestal e sombra do planeta sobre o tabuleiro.
    r.ctx.save();
    r.ctx.fillStyle = "rgba(10,35,66,.16)";
    r.ctx.beginPath();
    const shadow = r.P(cx, 0, 0.02);
    r.ctx.ellipse(shadow[0], shadow[1], planetR * 1.05, planetR * 0.32, 0, 0, Math.PI * 2);
    r.ctx.fill(); r.ctx.restore();
    r.box(cx - 0.3, -0.3, 0, 0.6, 0.6, 0.34, BAR);

    // Planeta: esfera com sombreamento simples e manchas douradas.
    r.circle(center[0], center[1], planetR, PLANET, INK, 2);
    r.ctx.save();
    r.ctx.beginPath(); r.ctx.arc(center[0], center[1], planetR, 0, Math.PI * 2); r.ctx.clip();
    r.ctx.fillStyle = shadeColor(PLANET, 46);
    r.ctx.beginPath();
    r.ctx.arc(center[0] - planetR * 0.38, center[1] - planetR * 0.42, planetR * 0.72, 0, Math.PI * 2);
    r.ctx.fill();
    r.ctx.fillStyle = "rgba(233,169,12,.75)";
    [[-0.35, 0.15, 0.34], [0.3, -0.28, 0.26], [0.42, 0.38, 0.2]].forEach(([fx, fy, fr]) => {
      r.ctx.beginPath();
      r.ctx.ellipse(center[0] + fx * planetR, center[1] + fy * planetR,
        fr * planetR, fr * planetR * 0.62, -0.4, 0, Math.PI * 2);
      r.ctx.fill();
    });
    r.ctx.restore();
    r.text("planeta", center[0] + (r.width < 560 ? 26 : 0), center[1] + planetR + 16,
      r.width < 560 ? 12 : 14, "center", 800, "#5b6b7a");

    // Satélite percorrendo o arco frontal do anel atual com o progresso.
    const theta = Math.PI * (0.08 + 0.72 * progress);
    const R = ringRadius(dist);
    const sat = r.P(cx + R * Math.cos(theta), R * Math.sin(theta), cz);
    const satR = Math.max(9, r.scale * 0.26);

    // Linha da distância (tracejada) do centro ao satélite.
    r.line(center, sat, "rgba(10,35,66,.55)", 1.8, [5, 5]);
    const midDist = [(center[0] + sat[0]) / 2, (center[1] + sat[1]) / 2];
    r.text(`r = ${num(dist)}`, clamp(midDist[0], 52, r.width - 52), midDist[1] + 20,
      r.width < 560 ? 12 : 15, "center", 900, INK);

    // Seta da força sobre o satélite, apontando para o planeta e
    // encolhendo com 1/r² (deslocada da linha da distância).
    const forceIn = easeOutCubic(clamp((progress - 0.2) / 0.2, 0, 1));
    if (forceIn > 0.02) {
      const dx = center[0] - sat[0], dy = center[1] - sat[1];
      const dLen = Math.hypot(dx, dy) || 1;
      const ux = dx / dLen, uy = dy / dLen;
      const px = -uy * 13, py = ux * 13; // deslocamento perpendicular
      const len = Math.min((18 + 70 * g.forceRatio) * forceIn,
        Math.max(dLen - planetR - 8, 14));
      const a = [sat[0] + px, sat[1] + py];
      const b = [a[0] + ux * len, a[1] + uy * len];
      r.line(a, b, FORCE, 4);
      const ang = Math.atan2(uy, ux);
      [-0.45, 0.45].forEach(off => {
        r.line(b, [b[0] - 15 * Math.cos(ang + off), b[1] - 15 * Math.sin(ang + off)], FORCE, 4);
      });
      if (r.width < 560)
        // Mobile: rótulo acima do satélite, longe de "satélite"/"planeta".
        r.text(`F = ${ratio(g.forceRatio)} F₀`,
          clamp(sat[0], 66, r.width - 66), sat[1] - satR - 18,
          12, "center", 900, FORCE);
      else
        r.text(`F = ${ratio(g.forceRatio)} F₀`,
          clamp((a[0] + b[0]) / 2 + px, 66, r.width - 66),
          (a[1] + b[1]) / 2 + py - 6,
          15, "center", 900, FORCE);
    }

    // Corpo do satélite: núcleo dourado com painéis laterais.
    r.ctx.save();
    r.ctx.fillStyle = BAR;
    const pw = satR * 1.15, ph = satR * 0.62;
    r.ctx.fillRect(sat[0] - satR - pw, sat[1] - ph / 2, pw, ph);
    r.ctx.fillRect(sat[0] + satR, sat[1] - ph / 2, pw, ph);
    r.ctx.restore();
    r.circle(sat[0], sat[1], satR, SATELLITE, INK, 2);
    r.circle(sat[0] - satR * 0.3, sat[1] - satR * 0.3, satR * 0.32, "#fff3cf", null);
    r.text("satélite", clamp(sat[0], 56, r.width - 56), sat[1] + satR + 16,
      r.width < 560 ? 12 : 14, "center", 800, "#5b6b7a");

    forceBars(r, g.forceRatio, g2.forceRatio, clamp((progress - 0.5) / 0.25, 0, 1));

    if (progress > 0.88)
      r.text(`r = ${num(dist)} → F/F₀ = 1/${ratio(dist * dist)} = ${ratio(g.forceRatio)}`,
        r.width / 2, r.height - 34, r.width < 560 ? 18 : 28, "center", 900);
  },
};
