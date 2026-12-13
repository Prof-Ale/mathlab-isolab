// Cena de Física — Câmara escura de orifício.
// Contrato: mathlab.iso/1.
//
// Geometria (semelhança de triângulos): objeto de altura o a uma
// distância p do orifício; imagem de altura i no fundo da caixa, a
// uma distância p' do orifício. Os raios do topo e da base do objeto
// cruzam no orifício, formando dois triângulos semelhantes:
//   i/o = p'/p   →   i = o·p'/p, invertida em relação ao objeto.
// A caixa é uma maquete com faces deslocadas (sugestão isométrica) e
// o corte frontal mostra os raios no plano vertical, sobre o
// tabuleiro como palco. A escala vertical é normalizada para caber
// e as distâncias horizontais são esquemáticas — os rótulos mostram
// os valores reais em centímetros.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Altura da imagem i = o·p'/p (cm), a razão i/o = p'/p e o sinal
 *  da inversão: a imagem é sempre invertida (ampliação negativa). */
export function computePinhole(objectCm, objectDistCm, imageDistCm) {
  const ratio = imageDistCm / objectDistCm;
  return {
    imageCm: objectCm * ratio,
    ratio,
    magnification: -ratio,
    inverted: true,
  };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";

const num = n => fmt(n, Number.isInteger(n) ? 0 : 1);

export const pinholeScene = {
  contract: "mathlab.iso/1",
  id: "fisica-camara-escura",
  area: "Física",
  group: "Óptica",
  subject: "Óptica geométrica",
  title: "Câmara escura",
  subtitle: "imagem invertida: i/o = p'/p",
  parameters: [
    { id: "objeto", label: "Altura do objeto o", min: 10, max: 40, step: 2, default: 20, unit: "cm" },
    { id: "p", label: "Distância objeto–orifício p", min: 20, max: 80, step: 5, default: 40, unit: "cm" },
    { id: "pp", label: "Profundidade da caixa p'", min: 10, max: 40, step: 5, default: 20, unit: "cm" },
  ],
  note: "Hipóteses: orifício pontual, raios retos e fundo plano da caixa como anteparo; difração e tamanho real do orifício são desprezados. O desenho é esquemático (escala normalizada para caber); os rótulos mostram os valores reais. A imagem é sempre invertida.",
  steps: [
    { id: "objeto", title: "Objeto diante do orifício" },
    { id: "raios", title: "Os raios cruzam no orifício" },
    { id: "imagem", title: "Imagem invertida no fundo" },
    { id: "semelhanca", title: "A semelhança quantifica" },
  ],
  legend: [
    { color: TEAL, label: "objeto (árvore)" },
    { color: GOLD, label: "raios de luz e orifício" },
    { color: CORAL, label: "imagem invertida" },
    { color: NAVY, label: "caixa da câmara escura" },
  ],
  stepContent(params, i) {
    const { objeto: o, p, pp } = params;
    const c = computePinhole(o, p, pp);
    return [
      {
        title: "Objeto diante do orifício",
        text: `Uma árvore de o = ${num(o)} cm fica a p = ${num(p)} cm do orifício de uma caixa fechada, cujo fundo — o anteparo — está a p' = ${num(pp)} cm do orifício. Só a luz que passa pelo orifício entra na caixa.`,
        formula: `o = <strong>${num(o)} cm</strong> · p = <strong>${num(p)} cm</strong> · p' = <strong>${num(pp)} cm</strong>`,
      },
      {
        title: "Os raios cruzam no orifício",
        text: "O raio que sai do topo da árvore só pode seguir reto: passa pelo orifício e chega à parte de baixo do fundo. O raio da base chega à parte de cima. Todos os raios se cruzam no orifício — é esse cruzamento que vira a imagem de cabeça para baixo.",
        formula: `raio do topo → parte de baixo · raio da base → parte de cima`,
      },
      {
        title: "Imagem invertida no fundo",
        text: `No fundo da caixa forma-se a imagem da árvore, invertida e com altura i = ${num(c.imageCm)} cm. ${c.ratio < 1 ? "Como p' é menor que p, a imagem sai menor que o objeto." : c.ratio > 1 ? "Como p' é maior que p, a imagem sai maior que o objeto." : "Como p' é igual a p, a imagem tem o mesmo tamanho do objeto — só que invertida."}`,
        formula: `i = <strong>${num(c.imageCm)} cm</strong> (invertida)`,
      },
      {
        title: "A semelhança quantifica",
        text: "Os dois triângulos — objeto–orifício e orifício–imagem — são semelhantes: têm o mesmo ângulo no orifício e lados verticais paralelos. Logo, a razão entre as alturas é a razão entre as distâncias. É o princípio da máquina fotográfica e do olho humano.",
        formula: `i/o = p'/p → i = o·p'/p = ${num(o)} × ${num(pp)}/${num(p)} = <strong>${num(c.imageCm)} cm</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { objeto: o, p, pp } = params;
    const c = computePinhole(o, p, pp);
    return `Maquete de uma câmara escura sobre o tabuleiro isométrico, em corte frontal. À esquerda, uma árvore de ${num(o)} centímetros de altura está a ${num(p)} centímetros do orifício da caixa, cujo fundo fica a ${num(pp)} centímetros do orifício. Os raios do topo e da base da árvore cruzam no orifício e projetam no fundo uma imagem invertida de ${num(c.imageCm)} centímetros. Por semelhança de triângulos, a razão entre a altura da imagem e a do objeto é igual à razão entre as distâncias: i sobre o igual a p linha sobre p.`;
  },
  draw(r, params, progress) {
    const { objeto: o, p, pp } = params;
    const c = computePinhole(o, p, pp);
    r.title("CÂMARA ESCURA", "imagem invertida: i/o = p'/p");
    r.fit(-3.7, 4.3, 6.25);
    r.board(9, 4.8);

    const mobile = r.width < 560;
    const size = mobile ? 11.5 : 15;
    const top = r.titleSafe() + (mobile ? 24 : 30);
    const bottom = r.height - (mobile ? 54 : 86);
    const cy = (top + bottom) / 2;
    const halfAvail = (bottom - top) / 2;
    const drawHalf = halfAvail - (mobile ? 14 : 18);
    // Escala vertical única (cm → px): objeto e imagem na mesma escala.
    const scale = Math.min(drawHalf / Math.max(o, c.imageCm), mobile ? 3.4 : 5.4);

    // Posições horizontais esquemáticas; afastam com p e p'.
    const xObject = mobile ? 54 : 118;
    const xHole = (mobile ? 132 : 302) + (p - 20) / 60 * (mobile ? 48 : 118);
    const xBack = xHole + (mobile ? 54 : 92) + (pp - 10) / 30 * (mobile ? 44 : 108);
    const boxHalf = drawHalf + (mobile ? 8 : 12);
    const ext = mobile ? [13, -9] : [26, -17]; // deslocamento da maquete

    const objTop = [xObject, cy - o * scale];
    const objBase = [xObject, cy];
    const objMid = [xObject, cy - (o / 2) * scale];
    const hole = [xHole, cy];
    const imgTip = [xBack, cy + c.imageCm * scale]; // topo do objeto → embaixo
    const imgMid = [xBack, cy + (c.imageCm / 2) * scale];

    // Eixo óptico tracejado.
    r.line([xObject - 26, cy], [xBack + 18, cy], "rgba(10,35,66,.3)", 1.6, [6, 6]);

    const raysIn = easeOutCubic(clamp((progress - 0.25) / 0.22, 0, 1));
    const imageIn = easeOutCubic(clamp((progress - 0.5) / 0.22, 0, 1));

    // Caixa: interior claro, faces da maquete (topo e lateral) e
    // paredes; a parede frontal tem a abertura do orifício no eixo.
    const bx0 = xHole, bx1 = xBack, by0 = cy - boxHalf, by1 = cy + boxHalf;
    r.poly([[bx0 + ext[0], by0 + ext[1]], [bx1 + ext[0], by0 + ext[1]],
      [bx1, by0], [bx0, by0]], "#33506e", null); // face superior
    r.poly([[bx1, by0], [bx1 + ext[0], by0 + ext[1]],
      [bx1 + ext[0], by1 + ext[1]], [bx1, by1]], "#223c59", null); // lateral
    r.poly([[bx0, by0], [bx1, by0], [bx1, by1], [bx0, by1]],
      "rgba(253,246,227,.88)", null); // interior (corte)
    const wall = mobile ? 4 : 5.5;
    r.line([bx0, by0], [bx1, by0], NAVY, wall);
    r.line([bx0, by1], [bx1, by1], NAVY, wall);
    r.line([bx1, by0], [bx1, by1], NAVY, wall);
    const gap = mobile ? 6 : 8;
    r.line([bx0, by0], [bx0, cy - gap], NAVY, wall);
    r.line([bx0, cy + gap], [bx0, by1], NAVY, wall);
    r.circle(hole[0], hole[1], mobile ? 3.5 : 4.5, GOLD, "#9a6d02", 1.8);

    // Raios: topo → orifício → ponta da imagem; meio → meio; base no eixo.
    if (raysIn > 0) {
      const grow = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      const ray = (a, end, color, w, dash = []) => {
        if (raysIn <= 0.5) r.line(a, grow(a, hole, raysIn * 2), color, w, dash);
        else {
          r.line(a, hole, color, w, dash);
          r.line(hole, grow(hole, end, (raysIn - 0.5) * 2), color, w, dash);
        }
      };
      ray(objTop, imgTip, GOLD, mobile ? 2.6 : 3.4);
      ray(objMid, imgMid, TEAL, mobile ? 2 : 2.6, [7, 5]);
      ray(objBase, [xBack, cy], BLUE, mobile ? 2 : 2.6, [7, 5]);
    }

    // Árvore-objeto: tronco e copa, com o topo exatamente em o.
    const tree = (x, hPx, dir, trunk, canopy, alpha = 1) => {
      const yBase = cy, yTop = cy - dir * hPx;
      r.ctx.save();
      r.ctx.globalAlpha = alpha;
      r.line([x, yBase], [x, yBase - dir * hPx * 0.45], trunk, mobile ? 5 : 7);
      const cyCanopy = yBase - dir * hPx * 0.72;
      const rad = hPx * 0.28;
      r.circle(x, cyCanopy, rad, canopy, "rgba(10,35,66,.25)", 1.6);
      r.circle(x, yTop + dir * 2, 3, GOLD, null); // marca do topo medido
      r.ctx.restore();
    };
    tree(xObject, o * scale, 1, "#7a4a21", TEAL);
    // Imagem invertida no fundo (copa para baixo), surge no passo 3.
    if (imageIn > 0)
      tree(xBack - (mobile ? 12 : 16), c.imageCm * scale, -1, "#a8542f", CORAL, imageIn);

    // Rótulos dos elementos.
    r.text(mobile ? `objeto ${num(o)} cm` : `objeto o = ${num(o)} cm`,
      xObject, Math.max(top + 2, objTop[1] - 15), size, "center", 900, "#0d6e64");
    r.text("orifício", xHole - 14, cy - (mobile ? 16 : 20), size, "right", 900, "#9a6d02");
    if (imageIn > 0.6) {
      const xLab = xBack + ext[0] + 8;
      const labAlign = mobile || xLab > r.width - 190 ? "right" : "left";
      const labX = labAlign === "right" ? r.width - 10 : xLab;
      r.text(mobile ? `imagem ${num(c.imageCm)} cm` : `imagem i = ${num(c.imageCm)} cm`,
        labX, cy + (c.imageCm / 2) * scale, size, labAlign, 900, "#c7432f");
      r.text("invertida", labX,
        cy + (c.imageCm / 2) * scale + (mobile ? 16 : 20),
        size, labAlign, 900, "#c7432f");
    }

    // Distâncias p e p': cota no desktop; rótulos no eixo no mobile.
    if (!mobile) {
      const yDim = bottom + 26;
      const dim = (x1, x2, label) => {
        r.line([x1, yDim], [x2, yDim], "rgba(10,35,66,.55)", 1.8);
        r.line([x1, yDim - 6], [x1, yDim + 6], "rgba(10,35,66,.55)", 1.8);
        r.line([x2, yDim - 6], [x2, yDim + 6], "rgba(10,35,66,.55)", 1.8);
        r.text(label, (x1 + x2) / 2, yDim - 12, 14, "center", 900, NAVY);
      };
      dim(xObject, xHole, `p = ${num(p)} cm`);
      dim(xHole, xBack, `p' = ${num(pp)} cm`);
    } else {
      r.text(`p = ${num(p)}`, (xObject + xHole) / 2, cy + 20, 11.5, "center", 900, NAVY);
      r.text(`p' = ${num(pp)}`, (xHole + xBack) / 2, cy - 14, 11.5, "center", 900, NAVY);
    }

    // Semelhança (passo 4): razão nos dois triângulos, canto superior.
    if (progress > 0.75 && progress <= 0.88) {
      r.text(mobile ? `i/o = p'/p = ${fmt(c.ratio, 2)}` : `triângulos semelhantes: i/o = p'/p = ${fmt(c.ratio, 2)}`,
        r.width - 24, r.titleSafe() + (mobile ? 14 : 16),
        mobile ? 12.5 : 17, "right", 900, TEAL);
    }

    if (progress > 0.88) {
      const eq = mobile
        ? `i = o·p'/p = ${num(c.imageCm)} cm`
        : `i = o·p'/p = ${num(o)} × ${num(pp)}/${num(p)} = ${num(c.imageCm)} cm (invertida)`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 17 : 22, "center", 900);
    }
  },
};
