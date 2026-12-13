// Cena de Física — Decaimento radioativo e meia-vida.
// Contrato: mathlab.iso/1.
//
// Uma amostra radioativa perde, em média, metade dos núcleos ainda
// não decaídos a cada meia-vida T:
//   N = N₀·(1/2)^(t/T)
// N é a quantidade que RESTA do isótopo original (o produto do
// decaimento não é contado aqui). A lei é estatística: vale para um
// número enorme de átomos; não se prevê qual átomo decai, nem é
// "metade exata" para poucos átomos.
//
// Os 64 blocos isométricos representam a FRAÇÃO restante da amostra
// (cada bloco não é um átomo); quais blocos apagam é um sorteio fixo
// do desenho, só para sugerir o caráter aleatório — o valor de N vem
// sempre da fórmula. As barras à direita mostram a fração N/N₀ após
// 0, 1, 2, … 6 meias-vidas, em escala linear.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Limpa ruído de ponto flutuante: 80·(1/2)³ deve dar 10 exato. */
const clean = (v) => Math.round(v * 1e10) / 1e10;

/** Decaimento: N = N₀·(1/2)^(t/T). n0 na unidade que se quiser (aqui,
 *  gramas do isótopo); t e halfLife na mesma unidade de tempo.
 *  Retorna { n, halfLives } com halfLives = t/T. */
export function computeHalfLife({ n0, t, halfLife }) {
  const halfLives = clean(t / halfLife);
  const n = clean(n0 * Math.pow(0.5, halfLives));
  return { n, halfLives };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const CORAL = "#ef6f5c";
const SPENT = "#b9c4cf"; // bloco já decaído (apagado)

const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", ",": "," };
const sup = (s) => String(s).split("").map((c) => SUP[c] ?? c).join("");

/** Número pt-BR sem zeros à direita: 10,0 → "10"; 2,50 → "2,5". */
function num(v, digits = 2) {
  let s = fmt(v, digits);
  if (s.includes(",")) s = s.replace(/0+$/, "").replace(/,$/, "");
  return s.replace("-", "−");
}

// Grade 8×8 = 64 blocos representativos. A ordem em que apagam é um
// embaralhamento determinístico (sorteio fixo do desenho): os blocos
// que restam ficam espalhados, como átomos que ainda não decaíram.
const GRID = 8;
const BLOCKS = GRID * GRID;
const RANK = (() => {
  const order = Array.from({ length: BLOCKS }, (_, i) => i)
    .sort((a, b) => ((a * 2654435761) % 997) - ((b * 2654435761) % 997));
  const rank = new Array(BLOCKS);
  order.forEach((idx, r) => { rank[idx] = r; });
  return rank;
})();

export const halfLifeScene = {
  contract: "mathlab.iso/1",
  id: "fisica-decaimento-meia-vida",
  area: "Física",
  group: "Ondas e moderna",
  subject: "Física moderna",
  title: "Decaimento e meia-vida",
  subtitle: "N = N₀·(1/2)^(t/T) · metade a cada meia-vida",
  parameters: [
    { id: "n0", label: "Quantidade inicial N₀", min: 10, max: 160, step: 10, default: 80, unit: "g" },
    { id: "meiasVidas", label: "Meias-vidas decorridas (t/T)", min: 0, max: 6, step: 0.5, default: 3, unit: "—" },
  ],
  note: "Hipóteses: N é a quantidade que resta do isótopo radioativo original (o produto do decaimento não é contado) e T é a meia-vida característica desse isótopo. A lei N = N₀·(1/2)^(t/T) é estatística: vale, em média, para um número enorme de átomos — não se prevê qual átomo decai, e para poucos átomos não é uma metade exata. Os 64 blocos representam a fração restante da amostra (cada bloco não é um átomo); quais apagam é um sorteio fixo do desenho, e o valor de N vem sempre da fórmula. As barras mostram a fração N/N₀ em escala linear. No passo do carbono-14, T ≈ 5.730 anos é o valor de livro declarado, e a datação real exige calibração.",
  steps: [
    { id: "amostra", title: "A amostra radioativa inicial" },
    { id: "metade", title: "A cada meia-vida, resta metade" },
    { id: "formula", title: "N = N₀·(1/2)^(t/T)" },
    { id: "estatistica", title: "Estatística e datação por carbono-14" },
  ],
  legend: [
    { color: TEAL, label: "blocos: fração que ainda não decaiu" },
    { color: SPENT, label: "blocos apagados: já decaíram" },
    { color: GOLD, label: "barras: fração N/N₀ por meia-vida" },
    { color: CORAL, label: "marcador: instante t/T escolhido" },
  ],
  stepContent(params, i) {
    const { n0, meiasVidas } = params;
    const k = computeHalfLife({ n0, t: meiasVidas, halfLife: 1 });
    const exact = Number.isInteger(meiasVidas);
    const chain = [0, 1, 2, 3]
      .map((j) => `${num(n0 * Math.pow(0.5, j), 1)} g`).join(" → ");
    return [
      {
        title: "A amostra radioativa inicial",
        text: `Temos N₀ = ${num(n0, 0)} g de um isótopo radioativo. Cada núcleo instável pode decair a qualquer momento, transformando-se em outro núcleo — e não há como prever quando um núcleo específico vai decair. Os 64 blocos representam a amostra inteira: no início, todos acesos.`,
        formula: `N₀ = <strong>${num(n0, 0)} g</strong> do isótopo original`,
      },
      {
        title: "A cada meia-vida, resta metade",
        text: `A meia-vida T é o tempo para restar, em média, metade do que havia: ${chain}… Repare que nunca chega a zero de uma vez — cada meia-vida corta pela metade o que restou, não o valor inicial.`,
        formula: `${chain} → …`,
      },
      {
        title: "N = N₀·(1/2)^(t/T)",
        text: `Depois de t/T = ${num(meiasVidas, 1)} meias-vidas, resta N = N₀·(1/2)^(t/T) = ${num(n0, 0)}·(1/2)${sup(num(meiasVidas, 1))} ${exact ? "=" : "≈"} ${num(k.n, 1)} g do isótopo original. O expoente conta quantas vezes a amostra foi cortada pela metade.`,
        formula: `N = ${num(n0, 0)}·(1/2)<sup>${num(meiasVidas, 1)}</sup> ${exact ? "=" : "≈"} <strong>${num(k.n, 1)} g</strong>`,
      },
      {
        title: "Estatística e datação por carbono-14",
        text: "A metade é uma média para um número enorme de átomos: com poucos átomos, o resultado flutua e ninguém prevê qual deles decai. É essa regularidade que permite datar materiais orgânicos pelo carbono-14 (meia-vida de livro T ≈ 5.730 anos): mede-se a fração de C-14 que restou e estima-se há quanto tempo o organismo morreu — na prática, com calibração, porque a produção de C-14 na atmosfera variou ao longo do tempo.",
        formula: `C-14: T ≈ 5.730 anos (valor de livro) · fração restante → idade estimada`,
      },
    ][i];
  },
  describe(params) {
    const { n0, meiasVidas } = params;
    const k = computeHalfLife({ n0, t: meiasVidas, halfLife: 1 });
    const lit = Math.round(BLOCKS * Math.pow(0.5, meiasVidas));
    return `Grade isométrica de 64 blocos sobre o tabuleiro representando a fração restante de uma amostra radioativa de ${num(n0, 0)} gramas do isótopo original. A cada meia-vida, metade dos blocos apaga, espalhados pela grade, porque não se prevê qual átomo decai. Após ${num(meiasVidas, 1)} meias-vidas restam cerca de ${lit} dos 64 blocos acesos, e a quantidade restante é N igual a N zero vezes um meio elevado a t sobre T, ou seja, ${num(n0, 0)} vezes um meio elevado a ${num(meiasVidas, 1)}, ${Number.isInteger(meiasVidas) ? "igual a" : "aproximadamente"} ${num(k.n, 1)} gramas. À direita, barras mostram a fração restante após zero a seis meias-vidas, com um marcador no instante escolhido. A lei é estatística e vale em média para um número enorme de átomos.`;
  },
  draw(r, params, progress) {
    const { n0, meiasVidas } = params;
    const k = computeHalfLife({ n0, t: meiasVidas, halfLife: 1 });
    const mobile = r.width < 560;
    r.title("DECAIMENTO E MEIA-VIDA", "N = N₀·(1/2)^(t/T) · metade a cada meia-vida");
    r.fit(-3.9, 4.7, 6.4);
    r.board(10.5, 4.8);

    const left = mobile ? 18 : 46;
    const right = r.width - left;
    const top = r.titleSafe() + (mobile ? 12 : 20);
    const bottom = r.height - (mobile ? 62 : 76);
    const ctx = r.ctx;
    const size = mobile ? 11.5 : 15;

    // Painel translúcido sobre o tabuleiro (mesmo molde das demais cenas).
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(r.width / 2, bottom + 12, (right - left) * 0.46,
      mobile ? 8 : 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10,35,66,.13)";
    ctx.fill();
    ctx.restore();
    r.poly([[left, top], [right, top], [right, bottom], [left, bottom]],
      "rgba(255,250,240,.55)", "rgba(10,35,66,.4)", 2);

    // O decaimento anima nos passos 2–3: o expoente exibido vai de 0
    // até o t/T escolhido; no passo 1 a amostra está inteira.
    const decayIn = easeOutCubic(clamp((progress - 0.25) / 0.5, 0, 1));
    const shownExp = meiasVidas * decayIn;
    const shownFrac = Math.pow(0.5, shownExp);
    const shownN = n0 * shownFrac;
    const markerIn = easeOutCubic(clamp((progress - 0.5) / 0.2, 0, 1));
    const statsIn = easeOutCubic(clamp((progress - 0.75) / 0.15, 0, 1));

    // Grade de blocos à esquerda: acesos = fração restante de 64.
    // Desenha do fundo para a frente (x + y crescente).
    const cell = 0.62, block = 0.5;
    const gx = -1.7, gy = 0.35; // centro da grade no tabuleiro
    const litFloat = BLOCKS * shownFrac;
    const cells = [];
    for (let j = 0; j < GRID; j++)
      for (let i = 0; i < GRID; i++) cells.push([i, j]);
    cells.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));
    cells.forEach(([i, j]) => {
      const alive = clamp(litFloat - RANK[j * GRID + i], 0, 1);
      const x = gx + (i - (GRID - 1) / 2) * cell - block / 2;
      const y = gy + (j - (GRID - 1) / 2) * cell - block / 2;
      const h = 0.12 + 0.34 * alive;
      r.box(x, y, 0, block, block, h,
        alive > 0.5 ? TEAL : SPENT, 0.45 + 0.55 * Math.max(alive, 0.35));
    });

    // Barras da fração N/N₀ após 0..6 meias-vidas (escala linear).
    const barsLeft = right - (mobile ? 84 : 176);
    const barsRight = right - (mobile ? 12 : 24);
    const baseY = bottom - (mobile ? 40 : 52);
    const topY = top + (mobile ? 44 : 58);
    const slot = (barsRight - barsLeft) / 7;
    const barW = slot * 0.62;
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, right - left, bottom - top);
    ctx.clip();
    for (let j = 0; j <= 6; j++) {
      const frac = Math.pow(0.5, j);
      const h = Math.max(2, frac * (baseY - topY));
      const x = barsLeft + slot * j + (slot - barW) / 2;
      const isCurrent = Math.abs(j - meiasVidas) < 0.26;
      r.poly([[x, baseY - h], [x + barW, baseY - h], [x + barW, baseY], [x, baseY]],
        isCurrent && markerIn > 0.3 ? CORAL : GOLD, NAVY, 1.4);
      r.text(String(j), x + barW / 2, baseY + (mobile ? 11 : 14),
        mobile ? 10.5 : 12.5, "center", 850, NAVY);
    }
    r.line([barsLeft - 4, baseY], [barsRight + 4, baseY], NAVY, 2);
    // Marcador no t/T escolhido (interpola entre as barras).
    if (markerIn > 0.3) {
      const mx = barsLeft + slot * (meiasVidas + 0.5);
      const my = baseY - Math.pow(0.5, meiasVidas) * (baseY - topY);
      ctx.save();
      ctx.globalAlpha = markerIn;
      r.line([mx, topY - (mobile ? 8 : 12)], [mx, baseY], CORAL, 2, [6, 4]);
      r.circle(mx, my, mobile ? 4.4 : 5.6, CORAL, "#fffaf0", 2);
      ctx.restore();
    }
    ctx.restore(); // fim do recorte ao painel

    // Rótulos: contador da amostra, grade e barras.
    r.text(`N ${decayIn >= 1 && Number.isInteger(meiasVidas) ? "=" : "≈"} ${num(shownN, 1)} g`,
      left + 10, top + (mobile ? 14 : 18), mobile ? 14 : 18, "left", 900,
      "#0d6e64");
    r.text(mobile ? "64 blocos = fração da amostra"
                  : "64 blocos representam a fração da amostra",
      left + 10, top + (mobile ? 32 : 42), mobile ? 10.5 : 13, "left", 700,
      "#5b6b7a");
    r.text(`N₀ = ${num(n0, 0)} g`, barsLeft + slot / 2, topY - (mobile ? 12 : 16),
      mobile ? 10.5 : 13, "center", 900, NAVY);
    r.text(mobile ? "N/N₀ × t/T" : "fração N/N₀ × meias-vidas (t/T)",
      (barsLeft + barsRight) / 2, top + (mobile ? 14 : 18),
      mobile ? 11 : 14, "center", 900, NAVY);
    if (markerIn > 0.3)
      r.text(`t/T = ${num(meiasVidas, 1)}`,
        clamp(barsLeft + slot * (meiasVidas + 0.5), barsLeft + 26, barsRight - 26),
        baseY + (mobile ? 26 : 32), mobile ? 11 : 13.5, "center", 900, "#c7432f");

    // Passo 4: a ressalva estatística, dentro do painel.
    if (statsIn > 0.4) {
      const cxMsg = left + (barsLeft - 16 - left) / 2;
      if (mobile) {
        r.text("média p/ muitos átomos", cxMsg, bottom - 27, 10.5, "center", 900, NAVY);
        r.text("qual decai, ninguém prevê", cxMsg, bottom - 12, 10.5, "center", 900, NAVY);
      } else {
        r.text("vale em média p/ muitos átomos · qual decai, ninguém prevê",
          cxMsg, bottom - 17, 13.5, "center", 900, NAVY);
      }
    }

    if (progress > 0.88) {
      const exact = Number.isInteger(meiasVidas);
      const eq = mobile
        ? `N = ${num(n0, 0)}·(1/2)${sup(num(meiasVidas, 1))} ${exact ? "=" : "≈"} ${num(k.n, 1)} g`
        : `N = N₀·(1/2)^(t/T) = ${num(n0, 0)}·(1/2)${sup(num(meiasVidas, 1))} ${exact ? "=" : "≈"} ${num(k.n, 1)} g`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 16 : 24, "center", 900);
    }
  },
};
