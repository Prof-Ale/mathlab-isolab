// Cena de Física — Lentes delgadas (equação de Gauss e aumento linear).
// Contrato: mathlab.iso/1. Convenção de Gauss declarada: f > 0 na
// convergente, f < 0 na divergente; p > 0 (objeto real); p' > 0 imagem
// real do lado oposto da lente, p' < 0 imagem virtual do mesmo lado.
//
// Escolha de projeção: painel FRONTAL sobre o tabuleiro-palco, para os
// raios principais serem retos e verdadeiros. A escala horizontal é
// normalizada (e a vertical, comprimida quando o aumento é grande) para
// caber; os rótulos mostram os valores reais em centímetros. Imagem
// muito distante (p perto de f) sai do painel e é indicada na borda.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Equação de Gauss: 1/f = 1/p + 1/p' → p' = f·p/(p − f), com f assinado
 *  (tipo 0 = convergente, f > 0; tipo 1 = divergente, f < 0).
 *  Aumento linear A = −p'/p. Em p = f (convergente) a imagem vai para o
 *  infinito: p' e A voltam infinitos e atFocus sinaliza o caso. */
export function computeLens(fCm, pCm, tipo) {
  const f = tipo === 1 ? -Math.abs(fCm) : Math.abs(fCm);
  const atFocus = Math.abs(pCm - f) < 1e-9;
  const pPrime = atFocus ? Infinity : (f * pCm) / (pCm - f);
  const magnification = atFocus ? -Infinity : -pPrime / pCm;
  return {
    tipo,
    f,
    p: pCm,
    pPrime,
    magnification,
    atFocus,
    real: Number.isFinite(pPrime) && pPrime > 0,
    inverted: Number.isFinite(magnification) && magnification < 0,
  };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";

/** Número pt-BR sem zeros à direita: 15,0 → "15"; −0,50 → "−0,5". */
function num(v, digits = 1) {
  let s = fmt(v, digits);
  if (s.includes(",")) s = s.replace(/0+$/, "").replace(/,$/, "");
  return s.replace("-", "−");
}

/** Natureza da imagem em palavras (real/virtual, orientação, tamanho). */
function nature(c) {
  if (c.atFocus) return "imagem no infinito";
  const kind = c.real ? "real" : "virtual";
  const orient = c.inverted ? "invertida" : "direita";
  const a = Math.abs(c.magnification);
  const size = a < 0.999 ? "menor" : a > 1.001 ? "maior" : "mesmo tamanho";
  return `${kind} · ${orient} · ${size}`;
}

/** Segmento de tela crescendo com f, com ponta de seta opcional. */
function seg(r, a, b, color, width, f = 1, dash = [], head = false) {
  if (f <= 0.01) return;
  const tip = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  r.line(a, tip, color, width, dash);
  if (!head || f <= 0.85) return;
  const dx = tip[0] - a[0], dy = tip[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (len < 3) return;
  const ux = dx / len, uy = dy / len;
  const h = Math.min(13, len * 0.35);
  r.poly([
    [tip[0] - ux * h - uy * h * 0.45, tip[1] - uy * h + ux * h * 0.45],
    [tip[0] - ux * h + uy * h * 0.45, tip[1] - uy * h - ux * h * 0.45],
    tip,
  ], color, null);
}

export const lensScene = {
  contract: "mathlab.iso/1",
  id: "fisica-lentes",
  area: "Física",
  group: "Óptica",
  subject: "Lentes esféricas",
  title: "Lentes",
  subtitle: "equação de Gauss e aumento linear",
  parameters: [
    { id: "f", label: "Distância focal |f|", min: 5, max: 20, step: 1, default: 10, unit: "cm" },
    { id: "p", label: "Distância do objeto p", min: 10, max: 60, step: 2, default: 30, unit: "cm" },
    { id: "tipo", label: "Tipo (0 conv. · 1 div.)", min: 0, max: 1, step: 1, default: 0, unit: "0/1" },
  ],
  note: "Hipóteses e convenção de Gauss: lente delgada ideal, raios paraxiais; f > 0 na convergente (tipo 0) e f < 0 na divergente (tipo 1); p > 0 para objeto real; p' > 0 é imagem real, do lado oposto da lente, e p' < 0 é imagem virtual, do mesmo lado. O painel é frontal e as escalas são normalizadas para caber — os rótulos mostram os valores reais. Com p = f na convergente, os raios saem paralelos e a imagem vai para o infinito.",
  steps: [
    { id: "objeto", title: "Objeto e focos" },
    { id: "raios", title: "Os raios principais" },
    { id: "gauss", title: "A equação de Gauss" },
    { id: "natureza", title: "Natureza e tamanho da imagem" },
  ],
  legend: [
    { color: CORAL, label: "objeto" },
    { color: TEAL, label: "imagem (tracejada = virtual)" },
    { color: GOLD, label: "raio paralelo → foco" },
    { color: BLUE, label: "raio pelo centro óptico / lente" },
    { color: NAVY, label: "eixo óptico e focos F, F'" },
  ],
  stepContent(params, i) {
    const { f: fAbs, p, tipo } = params;
    const c = computeLens(fAbs, p, tipo);
    const conv = tipo === 0;
    return [
      {
        title: "Objeto e focos",
        text: conv
          ? `A lente convergente (biconvexa) tem f = +${fmt(fAbs, 0)} cm: o foco imagem F' fica ${fmt(fAbs, 0)} cm à direita da lente e o foco objeto F, ${fmt(fAbs, 0)} cm à esquerda. O objeto está a p = ${fmt(p, 0)} cm da lente.`
          : `A lente divergente (bicôncava) tem f = −${fmt(fAbs, 0)} cm na convenção de Gauss: o foco imagem F' é virtual, ${fmt(fAbs, 0)} cm à esquerda da lente, do mesmo lado do objeto, que está a p = ${fmt(p, 0)} cm.`,
        formula: `f = <strong>${conv ? "+" : "−"}${fmt(fAbs, 0)} cm</strong> · p = <strong>${fmt(p, 0)} cm</strong>`,
      },
      {
        title: "Os raios principais",
        text: conv
          ? "Dois raios bastam: o que chega paralelo ao eixo sai passando pelo foco F'; o que passa pelo centro óptico não desvia. Onde eles se cruzam, nasce a ponta da imagem — os prolongamentos tracejados fazem esse papel quando a imagem é virtual."
          : "Dois raios bastam: o que chega paralelo ao eixo sai divergindo como se viesse do foco virtual F' (o prolongamento tracejado mostra isso); o que passa pelo centro óptico não desvia. Os prolongamentos se cruzam do lado do objeto: imagem virtual.",
        formula: "paralelo → foco · centro óptico → sem desvio",
      },
      {
        title: "A equação de Gauss",
        text: c.atFocus
          ? "Com o objeto exatamente sobre o foco (p = f), o denominador p − f zera: os raios refratados saem paralelos entre si e a imagem se forma no infinito — não há imagem projetável em tela alguma."
          : "A equação de Gauss relaciona f, p e p'. Isolando p', obtemos onde a imagem se forma; o sinal de p' já diz de que lado ela está.",
        formula: c.atFocus
          ? `p = f = ${fmt(fAbs, 0)} cm → <strong>imagem no infinito</strong>`
          : `1/(${num(c.f, 0)}) = 1/${fmt(p, 0)} + 1/p' → p' = <strong>${num(c.pPrime)} cm</strong>`,
      },
      {
        title: "Natureza e tamanho da imagem",
        text: c.atFocus
          ? "Sem imagem a distância finita, não há aumento linear definido: afastar ou aproximar um pouco o objeto do foco faz a imagem voltar de muito longe, enorme."
          : `p' ${c.real ? "positivo: imagem real, do lado oposto da lente, projetável numa tela" : "negativo: imagem virtual, do mesmo lado do objeto, vista só olhando através da lente"}. O aumento A = −p'/p vale ${num(c.magnification, 2)}: sinal ${c.inverted ? "negativo, imagem invertida" : "positivo, imagem direita"} e módulo ${Math.abs(c.magnification) < 0.999 ? "menor que 1, imagem menor que o objeto" : Math.abs(c.magnification) > 1.001 ? "maior que 1, imagem maior que o objeto" : "igual a 1, mesmo tamanho do objeto"}.`,
        formula: c.atFocus
          ? "raios emergentes paralelos"
          : `A = −p'/p = −(${num(c.pPrime)})/${fmt(p, 0)} = <strong>${num(c.magnification, 2)}</strong> · ${nature(c)}`,
      },
    ][i];
  },
  describe(params) {
    const { f: fAbs, p, tipo } = params;
    const c = computeLens(fAbs, p, tipo);
    const base = `Painel frontal sobre o tabuleiro isométrico com o eixo óptico horizontal e uma lente ${tipo === 0 ? "convergente biconvexa" : "divergente bicôncava"} de distância focal ${num(c.f, 0)} centímetros na convenção de Gauss. O objeto, uma seta para cima, está a ${fmt(p, 0)} centímetros à esquerda da lente. O raio paralelo ao eixo sai ${tipo === 0 ? "passando pelo foco imagem" : "divergindo como se viesse do foco virtual"} e o raio pelo centro óptico segue sem desvio.`;
    if (c.atFocus)
      return `${base} Como o objeto está exatamente sobre o foco, os raios emergentes são paralelos e a imagem se forma no infinito.`;
    return `${base} Pela equação de Gauss, a imagem se forma a ${num(c.pPrime)} centímetros da lente, ${c.real ? "do lado oposto, real e projetável" : "do mesmo lado do objeto, virtual"}. O aumento linear é ${num(c.magnification, 2)}, imagem ${nature(c).replaceAll(" · ", ", ")}.`;
  },
  draw(r, params, progress) {
    const { f: fAbs, p, tipo } = params;
    const c = computeLens(fAbs, p, tipo);
    const mobile = r.width < 560;
    r.title("LENTES", "1/f = 1/p + 1/p' · A = −p'/p");
    r.fit(-3.7, 4.3, 6.25);
    r.board(9, 4.8);

    // Painel frontal: abaixo da faixa do título, acima da equação final.
    const left = mobile ? 18 : 46;
    const right = r.width - left;
    const top = r.titleSafe() + (mobile ? 12 : 20);
    const bottom = r.height - (mobile ? 62 : 76);
    const axisY = (top + bottom) / 2;
    const xL = r.width * 0.54; // plano da lente
    const ctx = r.ctx;
    const size = mobile ? 11.5 : 15;

    // Escala horizontal (px/cm): cabem objeto, focos e imagem até 45 cm;
    // além disso a imagem sai do painel e é indicada na borda.
    const imgCap = Number.isFinite(c.pPrime) ? clamp(c.pPrime, -45, 45) : 45;
    const leftExtent = Math.max(p, fAbs, -imgCap) + 5;
    const rightExtent = Math.max(fAbs, imgCap) + 5;
    const s = Math.min((xL - left - 18) / leftExtent,
      (right - xL - 18) / rightExtent, mobile ? 4.2 : 9);
    const xObj = xL - p * s;
    const xImg = Number.isFinite(c.pPrime) ? xL + c.pPrime * s : Infinity;
    const imgVisible = Number.isFinite(xImg) && xImg > left + 8 && xImg < right - 8;

    // Altura do objeto; encolhe quando o aumento é grande para a imagem
    // caber (escala vertical comprimida, declarada na nota).
    let hObj = mobile ? 28 : 62;
    const aAbs = Math.abs(c.magnification);
    if (Number.isFinite(aAbs) && aAbs > 1.5)
      hObj = Math.max(mobile ? 12 : 16, (hObj * 1.5) / aAbs);
    const hImg = Number.isFinite(c.magnification) ? c.magnification * hObj : 0; // sinal: A<0 põe a ponta abaixo do eixo
    const tipObj = [xObj, axisY - hObj];
    const tipImg = [xImg, axisY - hImg];
    const lensH = (bottom - top) / 2 - (mobile ? 12 : 18);
    const lensW = mobile ? 10 : 16;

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

    // Tudo que é óptica fica recortado ao painel: raio nenhum invade a
    // faixa do título nem a equação final, mesmo com p' enorme.
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, right - left, bottom - top);
    ctx.clip();

    // Eixo óptico.
    r.line([left + 8, axisY], [right - 8, axisY],
      "rgba(10,35,66,.55)", 2, [8, 6]);

    // Suporte da lente.
    r.line([xL, axisY + lensH], [xL, bottom - (mobile ? 8 : 26)], NAVY, 3);
    r.line([xL - (mobile ? 16 : 26), bottom - (mobile ? 8 : 26)],
      [xL + (mobile ? 16 : 26), bottom - (mobile ? 8 : 26)], NAVY, 3);

    // Lente: biconvexa (tipo 0) ou bicôncava (tipo 1), esquemática.
    ctx.save();
    ctx.beginPath();
    if (tipo === 0) {
      ctx.moveTo(xL, axisY - lensH);
      ctx.quadraticCurveTo(xL + lensW * 1.6, axisY, xL, axisY + lensH);
      ctx.quadraticCurveTo(xL - lensW * 1.6, axisY, xL, axisY - lensH);
    } else {
      ctx.moveTo(xL - lensW, axisY - lensH);
      ctx.quadraticCurveTo(xL + lensW - 5, axisY, xL - lensW, axisY + lensH);
      ctx.lineTo(xL + lensW, axisY + lensH);
      ctx.quadraticCurveTo(xL - lensW + 5, axisY, xL + lensW, axisY - lensH);
      ctx.closePath();
    }
    ctx.fillStyle = "rgba(47,127,196,.32)";
    ctx.fill();
    ctx.strokeStyle = NAVY;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();
    r.circle(xL, axisY, 3.6, "#fffaf0", NAVY, 2);

    // Focos: F (objeto) e F' (imagem), nos lados que a convenção manda.
    const fociIn = easeOutCubic(clamp((progress - 0.1) / 0.14, 0, 1));
    const xF = xL - c.f * s;   // foco objeto
    const xFp = xL + c.f * s;  // foco imagem
    if (fociIn > 0) {
      ctx.save(); ctx.globalAlpha = fociIn;
      r.circle(xF, axisY, 4, GOLD, NAVY, 1.8);
      r.circle(xFp, axisY, 4, GOLD, NAVY, 1.8);
      r.text("F", xF, axisY + (mobile ? 12 : 15), size, "center", 900, NAVY);
      r.text("F'", xFp, axisY + (mobile ? 12 : 15), size, "center", 900, NAVY);
      ctx.restore();
    }

    // Raios principais (passo 2): incidente paralelo + pelo centro,
    // depois os emergentes; prolongamentos tracejados se virtual.
    const rayW = mobile ? 3 : 4;
    const inF = easeOutCubic(clamp((progress - 0.27) / 0.14, 0, 1));
    const outF = easeOutCubic(clamp((progress - 0.41) / 0.14, 0, 1));
    const P1 = [xL, tipObj[1]]; // onde o raio paralelo atinge a lente
    seg(r, tipObj, P1, "#b57f04", rayW, inF, [], true);
    seg(r, tipObj, [xL, axisY], BLUE, rayW, inF, [], true);
    if (outF > 0) {
      const span = right - left;
      // Emergente do raio paralelo: rumo a F' (convergente) ou fugindo
      // de F' virtual (divergente) — o sinal de f resolve os dois.
      const d1 = [Math.sign(c.f) * (xFp - P1[0]), Math.sign(c.f) * (axisY - P1[1])];
      const n1 = Math.hypot(d1[0], d1[1]) || 1;
      seg(r, P1, [P1[0] + (d1[0] / n1) * span, P1[1] + (d1[1] / n1) * span],
        "#b57f04", rayW, outF, [], true);
      // Emergente pelo centro óptico: segue reto.
      const d2 = [xL - tipObj[0], axisY - tipObj[1]];
      const n2 = Math.hypot(d2[0], d2[1]) || 1;
      seg(r, [xL, axisY], [xL + (d2[0] / n2) * span, axisY + (d2[1] / n2) * span],
        BLUE, rayW, outF, [], true);
      // Prolongamentos tracejados até a imagem virtual.
      if (!c.atFocus && !c.real && Number.isFinite(xImg)) {
        seg(r, P1, tipImg, "rgba(21,154,140,.75)", rayW - 0.6, outF, [6, 6]);
        seg(r, [xL, axisY], tipImg, "rgba(21,154,140,.75)", rayW - 0.6, outF, [6, 6]);
      }
    }

    // Objeto (passo 1) e imagem (passo 3), setas a partir do eixo.
    const objF = easeOutCubic(clamp((progress - 0.02) / 0.16, 0, 1));
    seg(r, [xObj, axisY], tipObj, CORAL, mobile ? 4 : 5.5, objF, [], true);
    const imgF = easeOutCubic(clamp((progress - 0.55) / 0.16, 0, 1));
    if (imgVisible && imgF > 0)
      seg(r, [xImg, axisY], tipImg, TEAL, mobile ? 4 : 5.5, imgF,
        c.real ? [] : [6, 5], true);
    ctx.restore(); // fim do recorte ao painel

    // Rótulos (fora do recorte, mas dentro da tela).
    if (objF > 0.85)
      r.text("objeto", clamp(xObj, left + 26, right - 26),
        Math.max(top + 10, tipObj[1] - (mobile ? 11 : 14)),
        size, "center", 900, "#c7432f");
    if (imgVisible && imgF > 0.6) {
      const above = tipImg[1] < axisY;
      // Abaixo do eixo o rótulo vai ao lado da seta, longe da cota p'.
      r.text("imagem", above ? clamp(xImg, left + 28, right - 28)
          : clamp(xImg + (mobile ? 30 : 40), left + 28, right - 28),
        clamp(tipImg[1] + (above ? -1 : 0.4) * (mobile ? 12 : 15),
          top + 10, bottom - 10),
        size, "center", 900, "#0d6e64");
    } else if (!imgVisible && progress > 0.55 && !c.atFocus) {
      // Imagem fora do painel (p perto de f): indica na borda certa.
      const toRight = c.pPrime > 0;
      r.text(toRight ? "imagem →" : "← imagem",
        toRight ? right - 10 : left + 10, axisY - (mobile ? 16 : 22),
        size, toRight ? "right" : "left", 900, "#0d6e64");
    }
    if (!mobile)
      r.text(tipo === 0 ? "lente convergente" : "lente divergente",
        xL, bottom - 12, 13.5, "center", 800, NAVY);

    // Cotas p e p' abaixo do eixo (p' só se a imagem está no painel).
    const bracket = (xa, xb, label) => {
      const y = axisY + (mobile ? 20 : 30);
      r.line([xa, y], [xb, y], "rgba(10,35,66,.6)", 1.8);
      r.line([xa, y - 5], [xa, y + 5], "rgba(10,35,66,.6)", 1.8);
      r.line([xb, y - 5], [xb, y + 5], "rgba(10,35,66,.6)", 1.8);
      r.text(label, clamp((xa + xb) / 2, left + 30, right - 30),
        y + (mobile ? 12 : 15), size, "center", 900, NAVY);
    };
    if (objF > 0.85)
      bracket(xObj, xL, mobile ? `p = ${fmt(p, 0)}` : `p = ${fmt(p, 0)} cm`);
    if (imgVisible && imgF > 0.6)
      bracket(Math.min(xL, xImg), Math.max(xL, xImg),
        mobile ? `p' = ${num(c.pPrime)}` : `p' = ${num(c.pPrime)} cm`);

    // Fórmula/natureza do passo em foco, canto superior direito.
    const chipY = top + (mobile ? 12 : 17);
    if (progress > 0.5 && progress < 0.75) {
      r.text("1/f = 1/p + 1/p'", right - 10, chipY,
        mobile ? 12 : 17, "right", 900, NAVY);
    } else if (progress >= 0.75 && progress <= 0.88) {
      const label = c.atFocus
        ? "imagem no infinito"
        : mobile
          ? `${c.real ? "real" : "virtual"} · ${c.inverted ? "invertida" : "direita"}`
          : nature(c);
      r.text(label, right - 10, chipY, mobile ? 12 : 17, "right", 900, "#0d6e64");
    }

    if (progress > 0.88) {
      let eq;
      if (c.atFocus) {
        eq = mobile ? "p = f → imagem no infinito"
          : "p = f → raios paralelos, imagem no infinito";
      } else if (mobile) {
        eq = `p' = ${num(c.pPrime)} cm · A = ${num(c.magnification, 2)}`;
      } else {
        eq = `1/(${num(c.f, 0)}) = 1/${fmt(p, 0)} + 1/p' → p' = ${num(c.pPrime)} cm · A = ${num(c.magnification, 2)}`;
      }
      r.text(eq, r.width / 2, r.height - 34, mobile ? 16.5 : 25, "center", 900);
    }
  },
};
