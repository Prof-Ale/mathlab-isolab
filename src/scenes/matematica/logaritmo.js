// Cena de Matemática — Logaritmo: a pergunta inversa da potência.
// Contrato: mathlab.iso/1. Quatro degraus isométricos representam as
// potências b^0, b^1, b^2 e b^3. Os degraus sobem em alturas iguais de
// propósito: cada um multiplica o valor pela base, ou seja, a altura é o
// EXPOENTE (escala logarítmica), não o valor — 1, 10, 100 e 1.000 em
// altura proporcional não caberiam em cena nenhuma. Os valores escritos
// são sempre os exatos; resultado não inteiro é escrito com ≈ e duas
// casas. A escala desenhada vai do expoente 0 ao 3: logaritmo maior que
// 3 tem o marcador no último degrau, com o valor exato escrito.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** log_base(y) e a verificação base^log (que devolve y).
 *  Resultado inteiro é encaixado no inteiro exato: log10(1000) é 3,
 *  não 2,9999999999999996. */
export function computeLog(base, y) {
  const raw = Math.log(y) / Math.log(base);
  const log = Math.abs(raw - Math.round(raw)) < 1e-9 ? Math.round(raw) : raw;
  return { log, check: Math.pow(base, log) };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const CORAL = "#ef6f5c";
const PLATE = "#10315c";
const CREAM = "#fffaf0";
// Degraus b^0..b^3: centros em x, alturas iguais por multiplicação.
const CENTERS = [-3.6, -1.2, 1.2, 3.6];
const TOWER_Y = 0.6; // centro dos degraus no tabuleiro
const heightOf = (i) => 0.7 + 0.9 * i;
const TOWER_COLORS = [PLATE, TEAL, GOLD, CORAL];

const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const SUB = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉" };
const sup = (n) => String(n).split("").map((c) => SUP[c]).join("");
const sub = (n) => String(n).split("").map((c) => SUB[c]).join("");

/** Inteiro em pt-BR (1.000, não 1000). */
const int = (n) => fmt(n, 0);

/** Logaritmo escrito: exato sem casas, senão ≈ com duas casas pt-BR. */
function logText(base, y) {
  const { log } = computeLog(base, y);
  return Number.isInteger(log) ? int(log) : `≈ ${fmt(log, 2)}`;
}

/** Leitura do marcador na escala: no degrau, entre degraus ou além dela. */
function reading(base, y) {
  const { log } = computeLog(base, y);
  if (Number.isInteger(log)) {
    return log <= 3
      ? `${int(y)} está exatamente no degrau ${int(base)}${sup(log)}`
      : `${int(y)} = ${int(base)}${sup(log)}, além do último degrau desenhado`;
  }
  const lo = Math.floor(log);
  return `${int(y)} está entre ${int(base)}${sup(lo)} = ${int(Math.pow(base, lo))} e ${int(base)}${sup(lo + 1)} = ${int(Math.pow(base, lo + 1))}`;
}

export const logarithmScene = {
  contract: "mathlab.iso/1",
  id: "matematica-logaritmo",
  area: "Matemática",
  group: "Financeira e funções",
  subject: "Funções",
  title: "Logaritmo",
  subtitle: "a pergunta inversa da potência: qual é o expoente?",
  parameters: [
    { id: "base", label: "Base do logaritmo", min: 2, max: 10, step: 1, default: 10, unit: "—" },
    { id: "y", label: "Valor y (o logaritmando)", min: 1, max: 1000, step: 1, default: 1000, unit: "—" },
  ],
  note: "Os degraus sobem em alturas iguais porque a altura representa o expoente: cada degrau multiplica o valor pela base (escala logarítmica), não é altura proporcional ao valor. A escala desenhada vai de b⁰ a b³; se o logaritmo passar de 3, o marcador fica no último degrau e o valor exato continua escrito. Resultado não inteiro é aproximado com ≈ e duas casas.",
  steps: [
    { id: "potencia", title: "A potência: degraus que multiplicam" },
    { id: "pergunta-inversa", title: "A pergunta inversa: qual expoente?" },
    { id: "definicao", title: "A definição: log_b(y) = x ⟺ b^x = y" },
    { id: "dominio-leitura", title: "Domínio e leitura na escala" },
  ],
  legend: [
    { color: PLATE, label: "degraus: potências b⁰ a b³" },
    { color: NAVY, label: "escala dos expoentes" },
    { color: CORAL, label: "marcador: o valor y na escala" },
  ],
  stepContent(params, i) {
    const { base, y } = params;
    const { log, check } = computeLog(base, y);
    const exact = Number.isInteger(log);
    const powers = [0, 1, 2, 3].map((k) => `${int(base)}${sup(k)} = ${int(Math.pow(base, k))}`).join(", ");
    return [
      {
        title: "A potência: degraus que multiplicam",
        text: `Potência de base ${int(base)} é multiplicação repetida: ${powers}. Cada degrau multiplica o valor por ${int(base)} — por isso os degraus têm a mesma altura: o que cresce de forma regular é o expoente, não o valor.`,
        formula: `${int(base)}⁰ = 1 · ${int(base)}¹ = ${int(base)} · ${int(base)}² = ${int(base * base)} · ${int(base)}³ = <strong>${int(Math.pow(base, 3))}</strong>`,
      },
      {
        title: "A pergunta inversa: qual expoente?",
        text: `A potência responde "quanto vale ${int(base)} elevado a x?". O logaritmo faz a pergunta ao contrário: dado o valor y = ${int(y)}, qual expoente x faz ${int(base)}^x = ${int(y)}? É esse expoente que procuramos na escala.`,
        formula: `${int(base)}<sup>?</sup> = <strong>${int(y)}</strong> → qual é o expoente?`,
      },
      {
        title: "A definição: log_b(y) = x ⟺ b^x = y",
        text: exact
          ? `O expoente procurado é ${int(log)}: log${sub(base)}(${int(y)}) = ${int(log)} porque ${int(base)}${sup(log)} = ${int(check)}. Logaritmo e potência são operações inversas — um desfaz o outro.`
          : `Nenhum expoente inteiro dá exatamente ${int(y)}: o expoente fica entre ${int(Math.floor(log))} e ${int(Math.floor(log) + 1)}, e vale log${sub(base)}(${int(y)}) ≈ ${fmt(log, 2)}. A verificação fecha a conta: ${int(base)}^${fmt(log, 2)} ≈ ${int(y)}.`,
        formula: `log${sub(base)}(${int(y)}) = <strong>${logText(base, y)}</strong> ⟺ ${int(base)}<sup>${exact ? int(log) : fmt(log, 2)}</sup> ${exact ? "=" : "≈"} ${int(y)}`,
      },
      {
        title: "Domínio e leitura na escala",
        text: `Logaritmo só existe para y > 0, com base > 0 e base ≠ 1: potência de base positiva é sempre positiva (nunca 0 nem negativa), e 1 elevado a qualquer expoente continua 1, sem resposta única. Na escala, ${reading(base, y)} — o logaritmo ${logText(base, y)} é a posição de ${int(y)} contada em multiplicações por ${int(base)}.`,
        formula: `y > 0 · base > 0, base ≠ 1 · log${sub(base)}(${int(y)}) = <strong>${logText(base, y)}</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { base, y } = params;
    const { log } = computeLog(base, y);
    const steps = [0, 1, 2, 3]
      .map((k) => `${int(base)} elevado a ${k} igual a ${int(Math.pow(base, k))}`)
      .join(", ");
    return `Quatro degraus isométricos crescentes sobre o tabuleiro, representando as potências de base ${int(base)}: ${steps}. Os degraus sobem em alturas iguais porque a altura é o expoente — cada degrau multiplica o valor por ${int(base)}. Uma linha tracejada liga o topo dos degraus, a escala dos expoentes, e um marcador coral indica a posição do valor ${int(y)} nela: ${reading(base, y)}. O logaritmo de ${int(y)} na base ${int(base)} é ${Number.isInteger(log) ? int(log) : `aproximadamente ${fmt(log, 2)}`}, pois é o expoente que faz ${int(base)} elevado a ele resultar em ${int(y)}.`;
  },
  draw(r, params, progress) {
    const { base, y } = params;
    const { log } = computeLog(base, y);
    const exact = Number.isInteger(log);
    r.title("LOGARITMO", `log${sub(base)}(${int(y)}) — qual expoente dá ${int(y)}?`);
    const mobile = r.width < 560;
    r.fit(-3.9, 4.7, 6.3);
    r.board(10.5, 4.8);

    const towersIn = CENTERS.map((_, i) =>
      easeOutCubic(clamp((progress - i * 0.045) / 0.08, 0, 1)));
    const markerIn = easeOutCubic(clamp((progress - 0.28) / 0.2, 0, 1));
    const scaleIn = easeOutCubic(clamp((progress - 0.53) / 0.2, 0, 1));
    const readIn = easeOutCubic(clamp((progress - 0.78) / 0.16, 0, 1));

    // Posição do marcador na escala de expoentes, recortada ao desenho:
    // log > 3 fica no último degrau (o valor exato vai escrito no rótulo).
    const t = clamp(log, 0, 3);
    const seg = Math.min(2, Math.floor(t));
    const markerX = CENTERS[seg] + (CENTERS[seg + 1] - CENTERS[seg]) * (t - seg);
    const markerZ = heightOf(t) + 0.18;

    // Degraus do fundo para a frente (x crescente desenha por último).
    CENTERS.forEach((cx, i) => {
      const grow = towersIn[i];
      if (grow <= 0.01) return;
      r.box(cx - 0.8, TOWER_Y - 0.8, 0, 1.6, 1.6, heightOf(i) * grow, TOWER_COLORS[i]);
      if (grow > 0.7) {
        const top = r.P(cx, TOWER_Y, heightOf(i) + 0.55);
        const label = `${int(base)}${sup(i)} = ${int(Math.pow(base, i))}`;
        // Potência e valor em duas linhas, sem invadir o degrau vizinho.
        r.text(`${int(base)}${sup(i)}`, top[0], top[1] - (mobile ? 14 : 27),
          mobile ? 13 : 15, "center", 900);
        r.text(`= ${int(Math.pow(base, i))}`, top[0], top[1] + (mobile ? 2 : -8),
          mobile ? 12 : 13.5, "center", 800, "#5b6b7a");
      }
    });

    // Linha da escala dos expoentes ligando os topos (passo 3).
    if (scaleIn > 0.02) {
      const tops = CENTERS.map((cx, i) => r.P(cx, TOWER_Y, heightOf(i) + 0.18));
      for (let i = 0; i < 3; i++) {
        const a = tops[i], b = tops[i + 1];
        const end = [a[0] + (b[0] - a[0]) * clamp(scaleIn * 3 - i, 0, 1),
                     a[1] + (b[1] - a[1]) * clamp(scaleIn * 3 - i, 0, 1)];
        if (scaleIn * 3 > i) r.line(a, end, NAVY, 2.4, [7, 6]);
      }
    }

    // Marcador do valor y (passo 2) e seu logaritmo (passo 3).
    if (markerIn > 0.02) {
      const p = r.P(markerX, TOWER_Y, markerZ);
      r.circle(p[0], p[1], (mobile ? 8 : 10) * (0.5 + 0.5 * markerIn), CORAL, CREAM, 3);
      if (markerIn > 0.5 && scaleIn <= 0.5) {
        // A pergunta inversa, antes de a resposta aparecer.
        r.text("?", p[0] - (mobile ? 26 : 34), Math.max(p[1] - 26, r.titleSafe() + 16),
          mobile ? 20 : 26, "center", 900, CORAL);
        r.text(`${int(base)}^? = ${int(y)}`,
          clamp(p[0], mobile ? 62 : 84, r.width - (mobile ? 62 : 84)),
          p[1] + (mobile ? 30 : 38), mobile ? 13 : 16, "center", 900);
      }
      if (scaleIn > 0.5) {
        const beyond = log > 3;
        const label = `log${sub(base)}(${int(y)}) = ${logText(base, y)}${beyond ? (mobile ? " (além)" : " — além da escala") : ""}`;
        r.text(label,
          clamp(p[0] - (mobile ? 30 : 175), mobile ? 92 : 130, r.width - (mobile ? 92 : 130)),
          p[1] + (mobile ? 44 : 62), mobile ? 13 : 16, "center", 900, "#c94f3d");
      }
    }

    // Passo 4: domínio no canto livre e leitura na escala sobre o palco.
    if (readIn > 0.4) {
      if (mobile)
        r.text("domínio: y>0 · b>0 · b≠1", r.width / 2, r.height - 96, 11.5, "center", 850, NAVY);
      else
        r.text("domínio: y > 0 · base > 0, base ≠ 1",
          r.width - 24, r.titleSafe() + 18, 14.5, "right", 850, NAVY);
      const read = reading(base, y);
      r.text(read, r.width / 2, r.height - 68,
        mobile ? (read.length > 34 ? 12 : 13.5) : 16, "center", 850);
    }

    if (progress > 0.88) {
      const eq = exact
        ? `log${sub(base)}(${int(y)}) = ${int(log)} ⟺ ${int(base)}${sup(log)} = ${int(y)}`
        : `log${sub(base)}(${int(y)}) ≈ ${fmt(log, 2)} ⟺ ${int(base)}^${fmt(log, 2)} ≈ ${int(y)}`;
      const size = mobile ? (eq.length > 26 ? 14.5 : 18) : (eq.length > 30 ? 23 : 28);
      r.text(eq, r.width / 2, r.height - 34, size, "center", 900);
    }
  },
};
