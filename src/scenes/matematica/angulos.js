// Cena de Matemática — Ângulos e paralelas.
// Contrato: mathlab.iso/1. Duas retas paralelas cortadas por uma
// transversal formam 8 ângulos, mas só dois valores: θ e 180° − θ.
//
// ESCOLHA DE PROJEÇÃO (importante): desenhar o diagrama no plano do
// tabuleiro (x, y) distorceria os ângulos na projeção isométrica — um
// ângulo de 60° não pareceria 60°. Por isso o diagrama vai num painel
// vertical FRONTAL à tela (como um quadro apoiado sobre o tabuleiro),
// em coordenadas de tela derivadas de r.width/r.height e da faixa do
// título: paralelas horizontais de verdade e transversal inclinada de
// θ de verdade, com arcos circulares verdadeiros. O tabuleiro
// isométrico continua embaixo, mantendo a gramática visual do IsoLab.
import { clamp, easeOutCubic } from "../../iso-engine.js";

/**
 * Paralelas cortadas por uma transversal com ângulo θ.
 * Correspondentes, alternos e opostos pelo vértice medem θ;
 * os ângulos vizinhos (suplementares) medem 180° − θ.
 */
export function computeParallelAngles(theta) {
  return {
    theta,
    supplement: 180 - theta,
    corresponding: theta,
    alternate: theta,
    vertical: theta,
  };
}

const NAVY = "#0a2342";
const GOLD = "233,169,12"; // ângulos de θ
const CORAL = "239,111,92"; // suplementares 180° − θ
const TEAL = "#159a8c"; // destaque do passo / marcas de paralelismo

// Os 4 setores em cada cruzamento, em ângulos de tela (radianos,
// y para baixo): leste = 0, oeste = ±π, transversal subindo = −θ,
// transversal descendo = π − θ. NE e SW medem θ; NW e SE, 180° − θ.
function sectors(thetaRad) {
  return [
    { id: "NE", a0: -thetaRad, a1: 0, kind: "theta" },
    { id: "NW", a0: -Math.PI, a1: -thetaRad, kind: "supp" },
    { id: "SW", a0: Math.PI - thetaRad, a1: Math.PI, kind: "theta" },
    { id: "SE", a0: 0, a1: Math.PI - thetaRad, kind: "supp" },
  ];
}

// Pares em destaque por passo: [cruzamento 0=topo/1=base, setor].
const HIGHLIGHTS = [
  [[0, "NE"], [0, "NW"]], // θ e seu suplementar, vizinhos no topo
  [[0, "NE"], [1, "NE"]], // correspondentes
  [[0, "SW"], [1, "NE"]], // alternos internos
  [[0, "NE"], [0, "SW"]], // opostos pelo vértice
];

export const anglesScene = {
  contract: "mathlab.iso/1",
  id: "matematica-angulos",
  area: "Matemática",
  group: "Geometria",
  subject: "Geometria plana",
  title: "Ângulos e paralelas",
  subtitle: "duas paralelas e uma transversal: só dois valores, θ e 180° − θ",
  parameters: [
    { id: "theta", label: "Ângulo θ", min: 30, max: 150, step: 5, default: 60, unit: "°" },
  ],
  note: "r e s são paralelas (r ∥ s); t é a transversal. θ é o ângulo agudo ou obtuso formado no cruzamento de cima, à direita.",
  steps: [
    { id: "suplementares", title: "θ e seu suplementar" },
    { id: "correspondentes", title: "Correspondentes são iguais" },
    { id: "alternos", title: "Alternos internos são iguais" },
    { id: "opostos", title: "Opostos pelo vértice" },
  ],
  legend: [
    { color: "#e9a90c", label: "ângulos de θ" },
    { color: "#ef6f5c", label: "suplementares: 180° − θ" },
    { color: "#159a8c", label: "par em destaque no passo" },
  ],
  stepContent(params, i) {
    const theta = Math.round(params.theta);
    const { supplement } = computeParallelAngles(theta);
    return [
      {
        title: "θ e seu suplementar",
        text: `As retas r e s são paralelas e a transversal t cruza as duas. No cruzamento de cima, o ângulo da direita mede θ = ${theta}°. O vizinho dele, à esquerda, completa a meia-volta sobre a reta r: mede 180° − ${theta}° = ${supplement}°. São ângulos suplementares.`,
        formula: `θ = <strong>${theta}°</strong> · suplementar = 180° − ${theta}° = <strong>${supplement}°</strong>`,
      },
      {
        title: "Correspondentes são iguais",
        text: `O ângulo na mesma posição do cruzamento de baixo — acima de s, à direita de t — é o correspondente do θ. Como r ∥ s, correspondentes têm a mesma medida: também ${theta}°. É a propriedade que define o paralelismo na prática.`,
        formula: `correspondentes: <strong>${theta}° = ${theta}°</strong>`,
      },
      {
        title: "Alternos internos são iguais",
        text: `Entre as paralelas ficam os ângulos internos. Os alternos internos estão em lados opostos da transversal: um mede θ = ${theta}° em cima, à esquerda; o outro, ${theta}° embaixo, à direita. Alternos internos de paralelas são sempre iguais.`,
        formula: `alternos internos: <strong>${theta}° = ${theta}°</strong>`,
      },
      {
        title: "Opostos pelo vértice",
        text: `Ângulos opostos pelo vértice — frente a frente no mesmo cruzamento — são iguais: θ = ${theta}° de um lado, ${theta}° do outro. Resumo dos 8 ângulos: quatro medem ${theta}° e quatro medem ${supplement}°. Só dois valores!`,
        formula: `4 × <strong>${theta}°</strong> e 4 × <strong>${supplement}°</strong> · ${theta}° + ${supplement}° = 180°`,
      },
    ][i];
  },
  describe(params) {
    const theta = Math.round(params.theta);
    const { supplement } = computeParallelAngles(theta);
    return `Quadro frontal sobre o tabuleiro isométrico com duas retas paralelas horizontais, r em cima e s embaixo, cortadas por uma transversal inclinada. O ângulo θ mede ${theta} graus e seu suplementar mede ${supplement} graus. Os oito ângulos formados valem apenas esses dois valores: correspondentes, alternos internos e opostos pelo vértice medem ${theta} graus.`;
  },
  draw(r, params, progress) {
    const theta = Math.round(params.theta);
    const { supplement } = computeParallelAngles(theta);
    const thetaRad = (theta * Math.PI) / 180;
    r.title("ÂNGULOS E PARALELAS", "r ∥ s cortadas pela transversal t");

    // Tabuleiro isométrico embaixo (gramática visual); o painel
    // frontal fica sobre ele. fit() garante tudo abaixo da faixa do
    // título (92 px desktop / 80 px mobile).
    r.fit(-3.8, 4.38, 6.58);
    r.board(10, 5.2);

    // Painel frontal em coordenadas de tela: topo abaixo da faixa do
    // título, base acima da equação final do rodapé.
    const mobile = r.width < 560;
    const px = r.width * (mobile ? 0.05 : 0.09);
    const pw = r.width - 2 * px;
    const py = r.titleSafe() + (mobile ? 24 : 14);
    const ph = r.height - py - 98;
    const ctx = r.ctx;

    // Pés do quadro apoiados no tabuleiro.
    r.line([px + pw * 0.2, py + ph - 2], [px + pw * 0.15, py + ph + 24], NAVY, 6);
    r.line([px + pw * 0.8, py + ph - 2], [px + pw * 0.85, py + ph + 24], NAVY, 6);

    // Painel com sombra suave.
    ctx.save();
    ctx.shadowColor = "rgba(10,35,66,.25)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 16);
    ctx.fillStyle = "#fffaf0";
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 16);
    ctx.strokeStyle = "rgba(10,35,66,.35)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Geometria do diagrama (tela): paralelas horizontais e
    // transversal com direção (cos θ, −sen θ) — inclinação verdadeira.
    const cx = px + pw / 2;
    const y1 = py + ph * 0.32; // reta r
    const y2 = py + ph * 0.72; // reta s
    const xL = px + pw * 0.08;
    const xR = px + pw * 0.92;
    const midY = (y1 + y2) / 2;
    const dir = [Math.cos(thetaRad), -Math.sin(thetaRad)];
    // Cruzamentos: deslocamento ao longo da transversal até cada reta.
    const tHalf = (y2 - y1) / 2 / Math.sin(thetaRad);
    const cross = [
      [cx + dir[0] * tHalf, y1],
      [cx - dir[0] * tHalf, y2],
    ];
    // Meia-extensão da transversal, contida no painel.
    const tLen = Math.min(
      (ph * 0.46) / Math.sin(thetaRad),
      (pw * 0.44) / Math.max(Math.abs(dir[0]), 0.2),
    );

    const stepIdx = progress < 0.24 ? 0 : progress < 0.56 ? 1 : progress < 0.88 ? 2 : 3;
    const stepStarts = [0.02, 0.26, 0.58, 0.9];
    const hlFade = easeOutCubic(clamp((progress - stepStarts[stepIdx]) / 0.14, 0, 1));
    const wedgeIn = easeOutCubic(clamp((progress - 0.03) / 0.06, 0, 1));
    const highlighted = new Set(HIGHLIGHTS[stepIdx].map(([c, s]) => `${c}:${s}`));
    const R = Math.min(54, ph * 0.16);

    // Setores dos 8 ângulos (cunhas com arco), sob as retas.
    if (wedgeIn > 0) {
      for (let c = 0; c < 2; c++) {
        for (const sec of sectors(thetaRad)) {
          const isHl = highlighted.has(`${c}:${sec.id}`);
          const rgb = sec.kind === "theta" ? GOLD : CORAL;
          const alpha = (isHl ? 0.2 + 0.42 * hlFade : 0.16) * wedgeIn;
          ctx.beginPath();
          ctx.moveTo(cross[c][0], cross[c][1]);
          ctx.arc(cross[c][0], cross[c][1], R, sec.a0, sec.a1);
          ctx.closePath();
          ctx.fillStyle = `rgba(${rgb},${alpha})`;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(cross[c][0], cross[c][1], R, sec.a0, sec.a1);
          ctx.strokeStyle = isHl
            ? `rgba(21,154,140,${0.35 + 0.65 * hlFade})`
            : `rgba(${rgb},${0.75 * wedgeIn})`;
          ctx.lineWidth = isHl ? 3.6 : 2;
          ctx.stroke();
        }
      }
    }

    // Retas: paralelas crescem da esquerda; transversal, do centro.
    const growP = easeOutCubic(clamp(progress / 0.07, 0, 1));
    const growT = easeOutCubic(clamp((progress - 0.02) / 0.07, 0, 1));
    for (const y of [y1, y2]) {
      r.line([xL, y], [xL + (xR - xL) * growP, y], NAVY, 3.4);
    }
    r.line(
      [cx - dir[0] * tLen * growT, midY - dir[1] * tLen * growT],
      [cx + dir[0] * tLen * growT, midY + dir[1] * tLen * growT],
      NAVY, 4,
    );

    // Marcas de paralelismo (setinhas iguais em r e s, à direita).
    if (growP > 0.9) {
      for (const y of [y1, y2]) {
        const ax = px + pw * 0.84;
        r.line([ax - 7, y - 6], [ax + 3, y], TEAL, 3);
        r.line([ax - 7, y + 6], [ax + 3, y], TEAL, 3);
        r.line([ax + 3, y - 6], [ax + 13, y], TEAL, 3);
        r.line([ax + 3, y + 6], [ax + 13, y], TEAL, 3);
      }
    }

    // Nomes das retas.
    const nameSize = mobile ? 15 : 19;
    r.text("r", xL - 4, y1 - 16, nameSize, "center", 900, TEAL);
    r.text("s", xL - 4, y2 + 18, nameSize, "center", 900, TEAL);
    const tEnd = [cx + dir[0] * tLen, midY + dir[1] * tLen];
    r.text("t", tEnd[0] + (dir[0] >= 0 ? 14 : -14), tEnd[1] - 6, nameSize, "center", 900, NAVY);

    // Valores: nos ângulos em destaque; no passo final, nos 8.
    const valSize = mobile ? 12.5 : 15.5;
    for (let c = 0; c < 2; c++) {
      for (const sec of sectors(thetaRad)) {
        const isHl = highlighted.has(`${c}:${sec.id}`);
        if (!isHl && stepIdx < 3) continue;
        const mid = (sec.a0 + sec.a1) / 2;
        const lx = cross[c][0] + Math.cos(mid) * (R + 24);
        const ly = cross[c][1] + Math.sin(mid) * (R + 24);
        const value = sec.kind === "theta" ? theta : supplement;
        const label = isHl && sec.kind === "theta" && stepIdx === 0
          ? `θ = ${value}°`
          : `${value}°`;
        r.text(label, lx, ly, isHl ? valSize + 1.5 : valSize, "center", 900,
          sec.kind === "theta" ? "#a87408" : "#c64a38");
      }
    }

    if (progress > 0.88) {
      r.text(`θ = ${theta}° · 180° − θ = ${supplement}°`,
        r.width / 2, r.height - 34, mobile ? 19 : 29, "center", 900);
    }
  },
};
