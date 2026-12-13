// Cena de Matemática — Probabilidade clássica numa urna isométrica.
// Contrato: mathlab.iso/1. Quando todos os casos possíveis são igualmente
// prováveis, P(evento) = casos favoráveis / casos possíveis, um número
// entre 0 (impossível) e 1 (certo). O complementar é 1 − P.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Maior divisor comum (Euclides), para simplificar a fração. */
function gcd(a, b) {
  a = Math.abs(a); b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

/**
 * Probabilidade clássica: p = favoráveis/possíveis, o percentual
 * correspondente, o complementar 1 − p e a fração simplificada.
 * Ex.: (3, 6) → p = 0,5, 50%, complementar 0,5, simplificada 1/2.
 */
export function computeProbability(favoraveis, possiveis) {
  const p = possiveis > 0 ? favoraveis / possiveis : 0;
  const d = gcd(favoraveis, possiveis);
  return {
    p,
    percent: p * 100,
    complement: 1 - p,
    simplified: { num: favoraveis / d, den: possiveis / d },
  };
}

/** Inteiros nas faixas dos sliders, com favoráveis nunca acima dos possíveis. */
export function normalizeProbabilityParams(params) {
  const possiveis = clamp(Math.round(params.possiveis), 2, 12);
  return {
    favoraveis: clamp(Math.round(params.favoraveis), 0, possiveis),
    possiveis,
  };
}

/** Decimal pt-BR com 2 casas; "≈" quando o arredondamento esconde casas. */
function dec(n) {
  const exact = Math.abs(n * 100 - Math.round(n * 100)) < 1e-9;
  return `${exact ? "" : "≈ "}${fmt(n, 2)}`;
}

/** Percentual pt-BR: inteiro quando exato, senão 1 casa com "≈". */
function pct(n) {
  const exact = Math.abs(n - Math.round(n)) < 1e-9;
  return exact ? `${fmt(n, 0)}%` : `≈ ${fmt(n, 1)}%`;
}

const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const CORAL = "#ef6f5c";
const PLATE = "#10315c";
const NAVY = "#0a2342";
const CREAM = "#fffaf0";

export const probabilityScene = {
  contract: "mathlab.iso/1",
  id: "matematica-probabilidade",
  area: "Matemática",
  group: "Estatística e probabilidade",
  subject: "Probabilidade",
  title: "Probabilidade",
  subtitle: "casos favoráveis sobre casos possíveis",
  parameters: [
    { id: "favoraveis", label: "Casos favoráveis", min: 0, max: 12, step: 1, default: 3, unit: "casos" },
    { id: "possiveis", label: "Casos possíveis", min: 2, max: 12, step: 1, default: 6, unit: "casos" },
  ],
  normalizeParams: normalizeProbabilityParams,
  note: "Vale para casos igualmente prováveis (bolas iguais, dado honesto): P = favoráveis/possíveis. As bolas são esquemáticas — o que conta é a quantidade de cada cor, não o tamanho do desenho.",
  steps: [
    { id: "possiveis", title: "Os casos possíveis" },
    { id: "favoraveis", title: "Os casos favoráveis" },
    { id: "probabilidade", title: "P = favoráveis / possíveis" },
    { id: "complementar", title: "O complementar: 1 − P" },
  ],
  legend: [
    { color: GOLD, label: "casos favoráveis (o evento)" },
    { color: TEAL, label: "demais casos possíveis" },
    { color: CORAL, label: "complementar (não acontecer)" },
    { color: PLATE, label: "urna" },
  ],
  stepContent(params, i) {
    const { favoraveis: fav, possiveis: poss } = normalizeProbabilityParams(params);
    const c = computeProbability(fav, poss);
    const rest = poss - fav;
    const frac = `${fav}/${poss}`;
    const simp = c.simplified.den === 1
      ? `${c.simplified.num}`
      : `${c.simplified.num}/${c.simplified.den}`;
    return [
      {
        title: "Os casos possíveis",
        text: `A urna tem ${poss} bolas iguais: são os ${poss} casos possíveis, todos com a mesma chance de sair. É como um dado honesto, que tem 6 casos possíveis (1, 2, 3, 4, 5 e 6).`,
        formula: `casos possíveis = <strong>${poss}</strong>`,
      },
      {
        title: "Os casos favoráveis",
        text: fav === 0
          ? "Nenhuma bola é favorável ao evento: ele não pode acontecer."
          : fav === poss
            ? "Todas as bolas são favoráveis: o evento acontece com certeza."
            : `Das ${poss} bolas, ${fav} são favoráveis ao evento (douradas). No dado, sair número par tem 3 casos favoráveis: 2, 4 e 6.`,
        formula: `casos favoráveis = <strong>${fav}</strong>`,
      },
      {
        title: "P = favoráveis / possíveis",
        text: `A probabilidade é a razão entre favoráveis e possíveis: ${frac}${simp !== frac ? `, que simplifica para ${simp}` : ""}. No dado, P(par) = 3/6 = 1/2 = 50%.`,
        formula: `P = ${frac} = ${simp} = ${dec(c.p)} = <strong>${pct(c.percent)}</strong>`,
      },
      {
        title: "O complementar: 1 − P",
        text: `Não acontecer é o evento complementar: são os ${rest} casos restantes (coral). Como um dos dois sempre ocorre, P + P(complementar) = 1.`,
        formula: `1 − P = 1 − ${dec(c.p)} = <strong>${dec(c.complement)}</strong> = ${pct(c.complement * 100)}`,
      },
    ][i];
  },
  describe(params) {
    const { favoraveis: fav, possiveis: poss } = normalizeProbabilityParams(params);
    const c = computeProbability(fav, poss);
    return `Urna isométrica com ${poss} bolas iguais, os casos possíveis. ${fav} bolas douradas são os casos favoráveis ao evento e ${poss - fav} bolas são os demais casos. A probabilidade é ${fav} sobre ${poss}, igual a ${dec(c.p)}, ou ${pct(c.percent)}. O complementar, a probabilidade de o evento não acontecer, é 1 menos P, igual a ${dec(c.complement)}, ou ${pct(c.complement * 100)}, mostrado numa barra de proporção abaixo da urna.`;
  },
  draw(r, params, progress) {
    const { favoraveis: fav, possiveis: poss } = normalizeProbabilityParams(params);
    const c = computeProbability(fav, poss);
    const mobile = r.width < 560;
    r.title("PROBABILIDADE", "favoráveis sobre possíveis");
    // Tabuleiro 9×6,5; bottom maior reserva a barra de proporção.
    r.fit(-4.05, 5.7, 6.85);
    r.board(9, 6.5);

    const favIn = easeOutCubic(clamp((progress - 0.25) / 0.25, 0, 1));
    const compIn = easeOutCubic(clamp((progress - 0.75) / 0.2, 0, 1));

    // Base da urna (placa) sob as bolas.
    r.box(-2.85, -2.35, 0, 5.7, 4.7, 0.18, PLATE);

    // Bolas em grade 4×3 (até 12), de trás para a frente. As primeiras
    // `fav` são o evento: sobem e ficam douradas no passo 2; no passo 4
    // as demais viram coral (o complementar).
    const cols = 4, spacing = 1.22;
    const balls = [];
    for (let i = 0; i < poss; i++) {
      const col = i % cols, row = Math.floor(i / cols);
      const rows = Math.ceil(poss / cols);
      balls.push({
        i,
        x: (col - (cols - 1) / 2) * spacing,
        y: (row - (rows - 1) / 2) * spacing,
      });
    }
    balls.sort((a, b) => a.x + a.y - (b.x + b.y));
    const radius = r.scale * 0.42;
    for (const b of balls) {
      const appear = easeOutCubic(clamp(progress / 0.2 - b.i * 0.03, 0, 1));
      if (appear <= 0) continue;
      const isFav = b.i < fav;
      const lift = isFav ? favIn * 0.3 : compIn * 0.18;
      const [sx, sy] = r.P(b.x, b.y, 0.62 + lift);
      const color = isFav
        ? (favIn > 0.05 ? GOLD : TEAL)
        : (compIn > 0.05 ? CORAL : TEAL);
      // Sombra de contato no fundo da urna.
      const [gx, gy] = r.P(b.x, b.y, 0.2);
      r.ctx.save();
      r.ctx.fillStyle = "rgba(10,35,66,.22)";
      r.ctx.beginPath();
      r.ctx.ellipse(gx, gy, radius * 0.95, radius * 0.36, 0, 0, Math.PI * 2);
      r.ctx.fill();
      r.ctx.restore();
      r.circle(sx, sy, radius * appear, color, CREAM, 2.5);
      // Brilho para ler como bola, não disco.
      r.circle(sx - radius * 0.32, sy - radius * 0.34, radius * 0.2 * appear,
        "rgba(255,250,240,.85)", null);
    }

    // Paredes frontais translúcidas da urna, sobre as bolas.
    r.box(-2.85, 2.17, 0.18, 5.7, 0.18, 0.85, NAVY, 0.3);
    r.box(2.67, -2.35, 0.18, 0.18, 4.7, 0.85, NAVY, 0.3);

    // Etiquetas curtas, abaixo da faixa do título.
    if (progress < 0.25) {
      r.pin(1.83, 1.22, 0.7, mobile ? `${poss} possíveis` : `${poss} casos possíveis`, 58, 40);
    } else if (progress < 0.75) {
      const label = mobile ? `${fav} favoráveis` : `${fav} casos favoráveis`;
      if (fav > 0) r.pin(-1.83, -1.22, 0.95, label, -58, -6, "right");
      else r.pin(-1.83, -1.22, 0.7, label, -58, -6, "right");
    } else {
      const rest = poss - fav;
      r.pin(1.83, 1.22, 0.85, mobile ? `${rest} restantes` : `${rest} casos restantes`, 58, 40);
    }

    // Barra de proporção (passos 3–4): P em dourado, complementar em coral.
    const barIn = easeOutCubic(clamp((progress - 0.55) / 0.2, 0, 1));
    if (barIn > 0) {
      const bx = mobile ? 36 : 90;
      const bw = r.width - bx * 2;
      const boardBottomY = r.P(4.5, 3.25, -0.58)[1];
      const barY = Math.min(boardBottomY + 26, r.height - 80);
      const barH = 15;
      r.ctx.save();
      r.ctx.globalAlpha = barIn;
      r.ctx.fillStyle = CORAL;
      r.ctx.fillRect(bx, barY - barH / 2, bw, barH);
      r.ctx.fillStyle = GOLD;
      r.ctx.fillRect(bx, barY - barH / 2, bw * c.p * barIn, barH);
      r.ctx.strokeStyle = NAVY;
      r.ctx.lineWidth = 1.6;
      r.ctx.strokeRect(bx, barY - barH / 2, bw, barH);
      r.ctx.restore();
      if (barIn > 0.5) {
        if (c.p > 0.12)
          r.text(`P = ${pct(c.percent)}`, bx + (bw * c.p) / 2, barY - 22, mobile ? 12 : 14, "center", 900);
        if (c.complement > 0.12)
          r.text(mobile ? `1−P = ${pct(c.complement * 100)}` : `complementar = ${pct(c.complement * 100)}`,
            bx + bw * c.p + (bw * c.complement) / 2, barY - 22, mobile ? 12 : 14, "center", 900);
      }
    }

    // Passo 3: a fração; passo final: a equação-resumo com o complementar.
    if (progress > 0.5 && progress < 0.8) {
      const simp = c.simplified.den === 1 ? `${c.simplified.num}` : `${c.simplified.num}/${c.simplified.den}`;
      const eq = `P = ${fav}/${poss} = ${simp} = ${pct(c.percent)}`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? (eq.length > 22 ? 16 : 19) : 28, "center", 900);
    }
    if (progress > 0.88) {
      const eq = `P = ${pct(c.percent)} · 1 − P = ${pct(c.complement * 100)}`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? (eq.length > 26 ? 15 : 18) : 28, "center", 900);
    }
  },
};
