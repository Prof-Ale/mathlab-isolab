// Cena de Física — Quantidade de movimento e colisão.
// Contrato: mathlab.iso/1. Hipóteses declaradas: pista horizontal, atrito
// desprezível durante a colisão (curta), os dois carrinhos se movem no
// mesmo sentido (velocidades ≥ 0) e a colisão é perfeitamente inelástica:
// eles grudam e seguem juntos. Para o carrinho 1 alcançar o 2 é preciso
// v₁ > v₂; a animação é esquemática (posições e tempos não estão em escala).
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Quantidade de movimento Q = m·v de cada carrinho e a velocidade final
 *  da colisão perfeitamente inelástica (grudam): v' = Q/(m₁ + m₂). */
export function computeMomentum(m1, v1, m2, v2) {
  const q1 = m1 * v1;
  const q2 = m2 * v2;
  const qTotal = q1 + q2;
  return { q1, q2, qTotal, finalSpeedMs: qTotal / (m1 + m2) };
}

const TRACK = "#33506e";
const CART1 = "#159a8c";
const CART2 = "#ef6f5c";
const ARROW = "#b57f04";
const BAR = "#10315c";
const INK = "#0a2342";

/** Número em pt-BR sem casa decimal desnecessária (12, não 12,0). */
const num = n => fmt(n, Number.isInteger(n) ? 0 : 1);

/** Medidores de Q antes e depois da colisão: mesmo comprimento, pois Q
 *  se conserva. A barra "depois" só enche após a colisão (reveal 0..1). */
function momentumBars(r, qTotal, revealAfter) {
  const mobile = r.width < 560;
  const w = mobile ? 102 : 168;
  const x = r.width - w - (mobile ? 14 : 26), y = r.titleSafe() + (mobile ? 6 : 10), barH = mobile ? 16 : 20, gap = mobile ? 25 : 34;
  const rows = [
    ["antes", 1],
    ["depois", revealAfter],
  ];
  rows.forEach(([label, frac], i) => {
    const by = y + i * gap;
    r.ctx.save();
    r.ctx.fillStyle = "rgba(10,35,66,.12)";
    r.ctx.fillRect(x, by, w, barH);
    r.ctx.fillStyle = BAR;
    r.ctx.fillRect(x, by, w * clamp(frac, 0, 1), barH);
    r.ctx.strokeStyle = "rgba(10,35,66,.45)";
    r.ctx.strokeRect(x, by, w, barH);
    r.ctx.restore();
    r.text(label, x - 8, by + barH / 2, r.width < 560 ? 12 : 14, "right", 900);
    if (frac > 0.55)
      r.textPlain(`${num(qTotal)} kg·m/s`, x + w / 2, by + barH / 2, 13, "center", 850);
  });
}

/** Seta de velocidade ao longo da pista (+x), comprimento ∝ v. */
function speedArrow(r, x, z, v, label) {
  const len = 0.35 + v * 0.16;
  const a = r.P(x, 0, z), b = r.P(x + len, 0, z);
  r.line(a, b, ARROW, 4);
  const dir = [Math.cos(Math.PI / 6), 0.5];
  [-0.5, 0.5].forEach(off => {
    const ang = Math.atan2(dir[1], dir[0]) + Math.PI + off;
    r.line(b, [b[0] + 15 * Math.cos(ang), b[1] + 15 * Math.sin(ang)], ARROW, 4);
  });
  const mid = r.P(x + len / 2, 0, z + 0.42);
  r.text(label, clamp(mid[0], 64, r.width - 64), mid[1],
    r.width < 560 ? 13 : 16, "center", 900, ARROW);
}

export const momentumScene = {
  contract: "mathlab.iso/1",
  id: "fisica-quantidade-movimento",
  area: "Física",
  group: "Mecânica",
  subject: "Quantidade de movimento",
  title: "Quantidade de movimento",
  subtitle: "colisão em que os carrinhos grudam",
  parameters: [
    { id: "m1", label: "Massa do carrinho 1", min: 1, max: 6, step: 0.5, default: 2, unit: "kg" },
    { id: "v1", label: "Velocidade do carrinho 1", min: 1, max: 10, step: 0.5, default: 6, unit: "m/s" },
    { id: "m2", label: "Massa do carrinho 2", min: 1, max: 6, step: 0.5, default: 4, unit: "kg" },
    { id: "v2", label: "Velocidade do carrinho 2", min: 0, max: 6, step: 0.5, default: 0, unit: "m/s" },
  ],
  note: "Hipóteses: pista horizontal, atrito desprezível durante a colisão e os dois carrinhos no mesmo sentido (para o 1 alcançar o 2, v₁ > v₂). Colisão perfeitamente inelástica: eles grudam e seguem juntos, mas a quantidade de movimento total se conserva.",
  steps: [
    { id: "q-cada", title: "Q de cada carrinho" },
    { id: "q-total", title: "Q total antes da colisão" },
    { id: "colisao", title: "Colisão: eles grudam" },
    { id: "conservacao", title: "Conservação: Q antes = Q depois" },
  ],
  legend: [
    { color: CART1, label: "carrinho 1 (m₁)" },
    { color: CART2, label: "carrinho 2 (m₂)" },
    { color: ARROW, label: "setas de velocidade" },
    { color: BAR, label: "medidores de Q" },
  ],
  stepContent(params, i) {
    const { m1, v1, m2, v2 } = params;
    const q = computeMomentum(m1, v1, m2, v2);
    return [
      {
        title: "Q de cada carrinho",
        text: `Quantidade de movimento é massa vezes velocidade. O carrinho 1 tem ${num(m1)} kg a ${num(v1)} m/s; o carrinho 2, ${num(m2)} kg a ${num(v2)} m/s, no mesmo sentido.`,
        formula: `Q₁ = ${num(m1)} × ${num(v1)} = <strong>${num(q.q1)} kg·m/s</strong> · Q₂ = ${num(m2)} × ${num(v2)} = <strong>${num(q.q2)} kg·m/s</strong>`,
      },
      {
        title: "Q total antes da colisão",
        text: "Como os dois se movem no mesmo sentido, somamos as quantidades de movimento para obter o total do sistema antes do choque.",
        formula: `Q = Q₁ + Q₂ = ${num(q.q1)} + ${num(q.q2)} = <strong>${num(q.qTotal)} kg·m/s</strong>`,
      },
      {
        title: "Colisão: eles grudam",
        text: `Na colisão perfeitamente inelástica, os carrinhos grudam e passam a se mover como um corpo só, de massa ${num(m1)} + ${num(m2)} = ${num(m1 + m2)} kg. Energia cinética se perde (amassado, calor, som), mas Q não.`,
        formula: `massa conjunta = <strong>${num(m1 + m2)} kg</strong> · Q continua <strong>${num(q.qTotal)} kg·m/s</strong>`,
      },
      {
        title: "Conservação: Q antes = Q depois",
        text: "Sem impulso externo apreciável durante o choque, a quantidade de movimento total é a mesma antes e depois. É isso que determina a velocidade final do conjunto.",
        formula: `v' = Q/(m₁ + m₂) = ${num(q.qTotal)}/${num(m1 + m2)} = <strong>${num(q.finalSpeedMs)} m/s</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { m1, v1, m2, v2 } = params;
    const q = computeMomentum(m1, v1, m2, v2);
    return `Pista isométrica horizontal com dois carrinhos no mesmo sentido. O carrinho 1, de ${num(m1)} quilogramas a ${num(v1)} metros por segundo, tem quantidade de movimento de ${num(q.q1)} quilogramas vezes metro por segundo. O carrinho 2, de ${num(m2)} quilogramas a ${num(v2)} metros por segundo, tem ${num(q.q2)}. O total antes da colisão é ${num(q.qTotal)}. Na colisão perfeitamente inelástica eles grudam e seguem juntos com velocidade de ${num(q.finalSpeedMs)} metros por segundo, pois a quantidade de movimento total se conserva. Dois medidores mostram Q antes e depois com o mesmo comprimento.`;
  },
  draw(r, params, progress) {
    const { m1, v1, m2, v2 } = params;
    const q = computeMomentum(m1, v1, m2, v2);
    r.title("MOMENTO LINEAR (Q)", "quantidade de movimento: Q se conserva");
    r.fit(-4.7, 4.9, 7.5);
    r.board(11.5, 5.4, "#dfe7dd");

    const trackHalf = 1.0, trackZ = 0.16;
    // Pista: faixa de asfalto, bordas e faixas centrais tracejadas.
    r.box(-5.2, -trackHalf, 0, 10.4, trackHalf * 2, trackZ, TRACK);
    [-trackHalf + 0.12, trackHalf - 0.12].forEach(y => {
      r.line(r.P(-5.1, y, trackZ + 0.02), r.P(5.1, y, trackZ + 0.02),
        "rgba(255,250,240,.85)", 2.5);
    });
    for (let x = -4.9; x < 4.7; x += 0.85)
      r.line(r.P(x, 0, trackZ + 0.02), r.P(x + 0.45, 0, trackZ + 0.02), "#e9a90c", 4);

    // Tamanho do carrinho cresce com a massa.
    const s1 = 0.62 + m1 * 0.07, s2 = 0.62 + m2 * 0.07;
    const contact = 0.4;                       // ponto do choque
    const hit1 = contact - s1 / 2, hit2 = contact + s2 / 2;
    const start1 = -3.8;
    // O carrinho 2 avança em proporção a v₂/v₁ (esquemático, com teto
    // para nunca nascer sobreposto ao carrinho 1).
    const start2 = hit2 - (hit1 - start1) * Math.min(v1 > 0 ? v2 / v1 : 0, 0.7);

    const approach = easeOutCubic(clamp((progress - 0.08) / 0.42, 0, 1));
    const after = easeOutCubic(clamp((progress - 0.58) / 0.32, 0, 1));
    const roll = after * (0.8 + Math.min(q.finalSpeedMs, 6) * 0.28);
    const x1 = start1 + (hit1 - start1) * approach + roll;
    const x2 = start2 + (hit2 - start2) * approach + roll;

    const cart = (x, s, m, color) => {
      const z = trackZ + 0.16;
      r.box(x - s / 2, -s / 2, z, s, s, s * 0.72, color);
      r.box(x - s * 0.26, -s * 0.32, z + s * 0.72, s * 0.52, s * 0.64, s * 0.4, "#10315c");
      [x - s * 0.32, x + s * 0.32].forEach(wx => {
        const wp = r.P(wx, s / 2 + 0.03, trackZ + 0.14);
        r.circle(wp[0], wp[1], Math.max(6, r.scale * 0.15), INK, "#fffaf0", 2);
      });
      const c = r.P(x, s / 2, z + s * 0.36);
      r.textPlain(`${num(m)} kg`, c[0], c[1], r.width < 560 ? 11 : 13, "center", 900);
      return z + s * 1.12; // topo da cabine
    };
    const top1 = cart(x1, s1, m1, CART1);
    const top2 = cart(x2, s2, m2, CART2);

    // Setas de velocidade: separadas antes, uma só (v') depois do choque.
    if (progress < 0.55) {
      speedArrow(r, x1, top1 + 0.35, v1, `v₁ = ${num(v1)} m/s`);
      if (v2 > 0) speedArrow(r, x2, top2 + 0.35, v2, `v₂ = ${num(v2)} m/s`);
      else {
        const p = r.P(x2, 0, top2 + 0.55);
        r.text("v₂ = 0 (parado)", clamp(p[0], 70, r.width - 70), p[1],
          r.width < 560 ? 12 : 14, "center", 800, "#5b6b7a");
      }
    } else {
      speedArrow(r, (x1 + x2) / 2, Math.max(top1, top2) + 0.35,
        q.finalSpeedMs, `v' = ${num(q.finalSpeedMs)} m/s`);
    }

    // Q de cada carrinho na frente da pista, antes do choque.
    if (progress < 0.55) {
      [[x1, `Q₁ = ${num(q.q1)}`, "#0f7a6e"], [x2, `Q₂ = ${num(q.q2)}`, "#d14a38"]]
        .forEach(([x, label, color]) => {
          const p = r.P(x, trackHalf + 0.62, 0.1);
          r.text(label, clamp(p[0], 56, r.width - 56), p[1] + 12,
            r.width < 560 ? 12 : 15, "center", 900, color);
        });
    }

    // Impacto: estrela no ponto de contato durante o passo da colisão.
    if (progress > 0.5 && progress < 0.68) {
      const c = r.P(contact + roll, 0, trackZ + 0.75);
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        r.line([c[0] + 10 * Math.cos(ang), c[1] + 10 * Math.sin(ang)],
          [c[0] + 24 * Math.cos(ang), c[1] + 24 * Math.sin(ang)], "#d14a38", 3.5);
      }
      r.text("colisão!", clamp(c[0], 60, r.width - 60), c[1] - 44,
        r.width < 560 ? 14 : 17, "center", 900, "#d14a38");
    }
    if (progress >= 0.68) {
      const p = r.P((x1 + x2) / 2, trackHalf + 0.62, 0.1);
      r.text(`grudados: ${num(m1 + m2)} kg`, clamp(p[0], 80, r.width - 80), p[1] + 12,
        r.width < 560 ? 12 : 15, "center", 900, INK);
    }

    momentumBars(r, q.qTotal, clamp((progress - 0.58) / 0.25, 0, 1));

    if (progress > 0.88)
      r.text(`Q: ${num(q.qTotal)} = ${num(q.qTotal)} kg·m/s · v' = ${num(q.finalSpeedMs)} m/s`,
        r.width / 2, r.height - 34, r.width < 560 ? 18 : 28, "center", 900);
  },
};
