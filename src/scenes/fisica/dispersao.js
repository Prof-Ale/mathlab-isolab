// Cena de Física — Dispersão da luz no prisma.
// Contrato: mathlab.iso/1.
//
// Modelo QUALITATIVO: o índice de refração do vidro depende da cor
// (n maior para o violeta), por isso cada cor desvia um ângulo
// diferente ao atravessar o prisma e a luz branca se abre num
// espectro ordenado. A cena NÃO usa valores numéricos de n por cor:
// o desvio é representado só pela ORDEM (deviationRank crescente do
// vermelho ao violeta). O prisma é desenhado em painel frontal sobre
// o tabuleiro (palco), com o feixe branco entrando pela face esquerda
// e o leque de cores projetado num anteparo à direita.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/**
 * Cores do espectro em ordem de desvio crescente no prisma:
 * o vermelho desvia menos e o violeta, mais. deviationRank é apenas
 * a posição na ordem (1 = menor desvio), não um ângulo nem um valor
 * de índice de refração.
 */
export function computeDispersion() {
  return [
    { color: "vermelho", hex: "#e23b2e", deviationRank: 1 },
    { color: "laranja", hex: "#f07d1a", deviationRank: 2 },
    { color: "amarelo", hex: "#e9c40c", deviationRank: 3 },
    { color: "verde", hex: "#2ea84f", deviationRank: 4 },
    { color: "azul", hex: "#2f7fc4", deviationRank: 5 },
    { color: "anil", hex: "#3f51b5", deviationRank: 6 },
    { color: "violeta", hex: "#7b3fa0", deviationRank: 7 },
  ];
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const BLUE = "#2f7fc4";

export const dispersionScene = {
  contract: "mathlab.iso/1",
  id: "fisica-dispersao",
  area: "Física",
  group: "Óptica",
  subject: "Dispersão e espectro",
  title: "Dispersão da luz",
  subtitle: "o prisma abre a luz branca em espectro",
  parameters: [
    { id: "abertura", label: "Abertura do leque de cores", min: 0.5, max: 1.5, step: 0.25, default: 1, unit: "×" },
  ],
  note: "Hipóteses: modelo qualitativo. O índice de refração do vidro depende da cor — maior para o violeta, menor para o vermelho —, mas a cena não usa valores numéricos de n nem de ângulo de desvio: só a ordem das cores, com o violeta desviando mais. A abertura do leque é um recurso visual.",
  steps: [
    { id: "branca", title: "A luz branca" },
    { id: "prisma", title: "O prisma refrata" },
    { id: "desvio", title: "Cada cor desvia diferente" },
    { id: "espectro", title: "O espectro ordenado" },
  ],
  legend: [
    { color: GOLD, label: "feixe de luz branca" },
    { color: BLUE, label: "prisma de vidro" },
    { color: "#e23b2e", label: "vermelho: desvia menos" },
    { color: "#7b3fa0", label: "violeta: desvia mais" },
  ],
  stepContent(params, i) {
    const cores = computeDispersion();
    return [
      {
        title: "A luz branca",
        text: "A luz branca do Sol ou de uma lâmpada não é uma cor só: ela é a mistura de todas as cores do espectro visível, viajando juntas no mesmo feixe.",
        formula: "luz branca = <strong>mistura de todas as cores</strong>",
      },
      {
        title: "O prisma refrata",
        text: "Ao entrar no vidro do prisma e ao sair dele, a luz muda de direção: é a refração. Como as duas faces do prisma não são paralelas, os desvios se somam e o feixe sai inclinado para a base do prisma.",
        formula: "refração nas duas faces → feixe desvia <strong>para a base</strong>",
      },
      {
        title: "Cada cor desvia diferente",
        text: "O índice de refração do vidro depende da cor: é maior para o violeta e menor para o vermelho. Por isso cada cor desvia um ângulo diferente — o violeta desvia mais, o vermelho, menos — e o feixe se abre em leque.",
        formula: "n depende da cor → <strong>violeta desvia mais</strong> que o vermelho",
      },
      {
        title: "O espectro ordenado",
        text: `Projetado no anteparo, o leque vira uma faixa ordenada de cores: ${cores.map(c => c.color).join(", ")}. É o mesmo fenômeno do arco-íris, onde gotas de água fazem o papel do prisma.`,
        formula: "vermelho → violeta: <strong>desvio crescente</strong>",
      },
    ][i];
  },
  describe(params) {
    const cores = computeDispersion();
    return `Painel frontal sobre o tabuleiro isométrico: um feixe de luz branca entra pela face esquerda de um prisma triangular de vidro e sai pela face direita aberto em leque, projetando no anteparo um espectro ordenado de ${cores.length} cores: ${cores.map(c => c.color).join(", ")}. Como o índice de refração do vidro depende da cor, o vermelho desvia menos e o violeta desvia mais, ficando o violeta mais inclinado para a base do prisma. A abertura do leque está em ${fmt(params.abertura, 2)} vezes o valor de referência; o modelo é qualitativo, sem valores numéricos de índice de refração.`;
  },
  draw(r, params, progress) {
    const cores = computeDispersion();
    const mobile = r.width < 560;
    r.title("DISPERSÃO DA LUZ", "o prisma abre a luz branca em espectro");
    r.fit(-3.7, 4.3, 6.25);
    r.board(9, 4.8);

    // Geometria do painel frontal, entre a faixa do título e a equação.
    const top = r.titleSafe();
    const apex = mobile ? [126, top + 24] : [300, top + 58];
    const baseY = mobile ? r.height - 62 : r.height - 118;
    const half = mobile ? 50 : 96;
    const baseL = [apex[0] - half, baseY];
    const baseR = [apex[0] + half, baseY];
    const screenX = mobile ? r.width - 30 : r.width - 92;
    const screenTop = top + (mobile ? 18 : 34);
    const screenBottom = r.height - (mobile ? 54 : 72);
    const ctx = r.ctx;
    const size = mobile ? 11.5 : 15;

    // Sombra do prisma sobre o palco.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(apex[0], baseY + (mobile ? 7 : 12), half * 1.05,
      mobile ? 7 : 11, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10,35,66,.13)";
    ctx.fill();
    ctx.restore();

    // Anteparo à direita.
    ctx.save();
    ctx.fillStyle = "#fffaf0";
    ctx.strokeStyle = NAVY;
    ctx.lineWidth = 2.2;
    const sw = mobile ? 12 : 18;
    ctx.beginPath();
    ctx.roundRect(screenX, screenTop, sw, screenBottom - screenTop, 5);
    ctx.fill(); ctx.stroke();
    ctx.restore();
    r.text("anteparo", Math.min(screenX + sw / 2, r.width - 38), screenTop - (mobile ? 11 : 14),
      size, "center", 800, "#5b6b7a");

    // Pontos de entrada (face esquerda) e saída (face direita).
    const lerpPt = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const entry = lerpPt(apex, baseL, 0.46);
    const exitBase = lerpPt(apex, baseR, 0.46);
    const source = [mobile ? 14 : 42, entry[1] - (mobile ? 14 : 26)];

    // Ângulos de saída: desvio crescente do vermelho ao violeta,
    // limitado para o violeta ainda atingir o anteparo.
    const baseAng = 6; // graus, vermelho (menor desvio)
    const dxScreen = screenX - exitBase[0];
    const maxAng = (Math.atan2(screenBottom - 8 - exitBase[1], dxScreen) * 180) / Math.PI;
    const spread = Math.min(2.6 * params.abertura, Math.max(0.6, (maxAng - baseAng) / 6));
    const angOf = rank => ((baseAng + (rank - 1) * spread) * Math.PI) / 180;
    const exitOf = rank => lerpPt(apex, baseR, 0.46 + (rank - 4) * 0.016);
    const hitOf = rank => {
      const ex = exitOf(rank);
      return [screenX, ex[1] + Math.tan(angOf(rank)) * (screenX - ex[0])];
    };

    // Feixe branco até o prisma (passo 1) e travessia (passo 2).
    const beamIn = easeOutCubic(clamp(progress / 0.22, 0, 1));
    if (beamIn > 0.02) {
      const end = lerpPt(source, entry, beamIn);
      r.line(source, end, "rgba(10,35,66,.35)", mobile ? 7 : 10);
      r.line(source, end, "#f7d774", mobile ? 4 : 6.5);
      r.text("luz branca", source[0] + 2, source[1] - (mobile ? 15 : 20),
        size, "left", 900, "#9a6d02");
    }

    // Prisma de vidro (sobre o feixe de entrada, sob o leque de saída).
    r.poly([apex, baseL, baseR], "rgba(47,127,196,.20)", NAVY, 2.6);
    r.text("prisma", apex[0], mobile ? baseY - 14 : baseY + 24, size, "center", 800, "#1f5f98");

    // Dentro do prisma as cores já se separam um pouco; fora, o leque
    // abre até o anteparo (passos 2–3) e as faixas acendem (passo 4).
    const fanIn = easeOutCubic(clamp((progress - 0.26) / 0.34, 0, 1));
    if (fanIn > 0.02) {
      cores.forEach(c => {
        const ex = exitOf(c.deviationRank);
        const hit = hitOf(c.deviationRank);
        const innerEnd = lerpPt(entry, ex, clamp(fanIn * 1.6, 0, 1));
        r.line(entry, innerEnd, c.hex, mobile ? 2 : 2.8);
        if (fanIn > 0.35) {
          const outerEnd = lerpPt(ex, hit, clamp((fanIn - 0.35) / 0.65, 0, 1));
          r.line(ex, outerEnd, c.hex, mobile ? 2.4 : 3.6);
        }
      });
    }
    const bandIn = easeOutCubic(clamp((progress - 0.58) / 0.2, 0, 1));
    if (bandIn > 0.05) {
      cores.forEach(c => {
        const hit = hitOf(c.deviationRank);
        ctx.save();
        ctx.globalAlpha = bandIn;
        ctx.fillStyle = c.hex;
        ctx.fillRect(screenX + 2, hit[1] - (mobile ? 3 : 5),
          sw - 4, mobile ? 6 : 10);
        ctx.restore();
      });
    }

    // Rótulos do desvio extremo, junto ao leque.
    const labelIn = easeOutCubic(clamp((progress - 0.5) / 0.2, 0, 1));
    if (labelIn > 0.4) {
      const redHit = hitOf(1), violetHit = hitOf(7);
      const midX = (exitBase[0] + screenX) / 2;
      r.text(mobile ? "vermelho · menos" : "vermelho desvia menos",
        midX, clamp(redHit[1] - (mobile ? 26 : 44), top + 14, r.height - 60),
        size, "center", 900, "#c22e22");
      r.text(mobile ? "violeta · mais" : "violeta desvia mais",
        midX, clamp(violetHit[1] + (mobile ? 20 : 30), top + 14, r.height - (mobile ? 52 : 64)),
        size, "center", 900, "#63307f");
    }

    if (progress > 0.88) {
      const eq = mobile
        ? "violeta desvia mais"
        : "n depende da cor: violeta desvia mais";
      r.text(eq, r.width / 2, r.height - 34, mobile ? 17 : 26, "center", 900);
    }
  },
};
