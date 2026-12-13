// Cena de Física — Espelhos esféricos côncavo e convexo (equação de Gauss).
// Contrato: mathlab.iso/1.
//
// Escolha de projeção: eixo, objeto, imagem e raios são desenhados num
// plano vertical FRONTAL (coordenadas de tela, abaixo da faixa segura
// do título e acima da equação final), onde os raios principais têm as
// direções verdadeiras do modelo paraxial; no tabuleiro isométrico
// sairiam distorcidos. O tabuleiro entra só como palco. A curvatura do
// espelho é esquemática e a escala em pixels é normalizada para caber
// (imagem muito distante é cortada na margem e sinalizada), mas os
// rótulos mostram os valores reais calculados por Gauss.
//
// Convenção de Gauss (declarada na nota da cena): distâncias à frente
// do espelho são positivas; f > 0 no côncavo e f < 0 no convexo;
// p′ > 0 é imagem real, à frente; p′ < 0 é imagem virtual, atrás.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Espelho esférico pela equação de Gauss: 1/f = 1/p + 1/p′ e
 *  ampliação A = −p′/p. O slider f é o módulo; tipo 0 = côncavo
 *  (f assinado positivo) e tipo 1 = convexo (f assinado negativo).
 *  Com o objeto sobre o foco do côncavo (p = f), 1/p′ = 0 e a imagem
 *  vai para o infinito: pPrimeCm e magnification voltam infinitos e
 *  atInfinity sinaliza o caso para desenho e textos tratarem. */
export function computeSphericalMirror(fCm, pCm, tipo) {
  const convex = Number(tipo) === 1;
  const signedFCm = convex ? -Math.abs(fCm) : Math.abs(fCm);
  const denominator = pCm - signedFCm;
  const atInfinity = Math.abs(denominator) < 1e-9;
  const pPrimeCm = atInfinity ? Infinity : (signedFCm * pCm) / denominator;
  const magnification = atInfinity ? -Infinity : -pPrimeCm / pCm;
  return {
    tipo: convex ? 1 : 0,
    convex,
    fCm: signedFCm,
    signedFCm,
    pCm,
    pPrimeCm,
    magnification,
    atInfinity,
    isReal: !atInfinity && pPrimeCm > 0,
    isVirtual: !atInfinity && pPrimeCm < 0,
    nature: atInfinity ? "no infinito" : pPrimeCm > 0 ? "real" : "virtual",
    orientation: atInfinity ? null : magnification > 0 ? "direita" : "invertida",
  };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";

/** Seta em coordenadas de tela, de a até b (crescendo com f), com
 *  traço opcionalmente tracejado — imagem virtual e prolongamentos. */
function arrow(r, a, b, color, width, f = 1, dash = []) {
  if (f <= 0.01) return;
  const tip = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  const dx = tip[0] - a[0], dy = tip[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (len < 3) return;
  const ux = dx / len, uy = dy / len;
  const head = Math.min(16, len * 0.38);
  r.line(a, [tip[0] - ux * head * 0.7, tip[1] - uy * head * 0.7], color, width, dash);
  if (f > 0.85) {
    r.poly([
      [tip[0] - ux * head - uy * head * 0.45, tip[1] - uy * head + ux * head * 0.45],
      [tip[0] - ux * head + uy * head * 0.45, tip[1] - uy * head - ux * head * 0.45],
      tip,
    ], color, null);
  }
}

/** Recorta o segmento a–b ao retângulo [x0,y0]–[x1,y1] (para os raios
 *  não invadirem a faixa do título nem saírem da tela). Devolve null
 *  se o segmento inteiro fica fora. */
function clipSegment(a, b, x0, y0, x1, y1) {
  let t0 = 0, t1 = 1;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const edges = [[-dx, a[0] - x0], [dx, x1 - a[0]], [-dy, a[1] - y0], [dy, y1 - a[1]]];
  for (const [p, q] of edges) {
    if (Math.abs(p) < 1e-9) {
      if (q < 0) return null;
    } else {
      const t = q / p;
      if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
      if (t0 > t1) return null;
    }
  }
  return [
    [a[0] + dx * t0, a[1] + dy * t0],
    [a[0] + dx * t1, a[1] + dy * t1],
  ];
}

/** Palavras da natureza da imagem: real/virtual, direita/invertida e
 *  maior/menor/mesmo tamanho, a partir de p′ e de A. */
function natureWords(c) {
  if (c.atInfinity) return "imagem no infinito";
  const size = Math.abs(Math.abs(c.magnification) - 1) < 0.01
    ? "do mesmo tamanho"
    : Math.abs(c.magnification) > 1 ? "maior" : "menor";
  return `${c.nature}, ${c.orientation} e ${size}`;
}

export const sphericalMirrorScene = {
  contract: "mathlab.iso/1",
  id: "fisica-espelhos-esfericos",
  area: "Física",
  group: "Óptica",
  subject: "Óptica geométrica",
  title: "Espelhos esféricos",
  subtitle: "côncavo e convexo pela equação de Gauss",
  parameters: [
    { id: "f", label: "Módulo do foco |f|", min: 5, max: 20, step: 1, default: 10, unit: "cm" },
    { id: "p", label: "Distância do objeto p", min: 5, max: 40, step: 1, default: 20, unit: "cm" },
    { id: "tipo", label: "Tipo: 0 côncavo · 1 convexo", min: 0, max: 1, step: 1, default: 0, unit: "0/1" },
  ],
  note: "Convenção de Gauss: distâncias à frente do espelho são positivas; f > 0 no côncavo e f < 0 no convexo (o slider f é o módulo e o tipo dá o sinal); p′ > 0 é imagem real à frente e p′ < 0 é imagem virtual atrás. Modelo paraxial, curvatura esquemática e escala normalizada para caber — imagem muito distante é cortada na margem e sinalizada; os rótulos mostram os valores reais.",
  steps: [
    { id: "objeto-foco", title: "O objeto, o foco F e o centro C" },
    { id: "raios", title: "Os raios principais" },
    { id: "gauss", title: "A equação de Gauss" },
    { id: "natureza", title: "Natureza e tamanho da imagem" },
  ],
  legend: [
    { color: CORAL, label: "objeto" },
    { color: TEAL, label: "imagem (tracejada se virtual)" },
    { color: GOLD, label: "raio incidente" },
    { color: BLUE, label: "raio refletido" },
    { color: NAVY, label: "foco F e centro C" },
  ],
  stepContent(params, i) {
    const { f, p, tipo } = params;
    const c = computeSphericalMirror(f, p, tipo);
    const nome = c.convex ? "convexo" : "côncavo";
    const gauss = c.atInfinity
      ? `1/p′ = 1/f − 1/p = 1/${fmt(c.signedFCm, 0)} − 1/${fmt(p, 0)} = <strong>0</strong> → p′ → ∞`
      : `1/p′ = 1/f − 1/p = 1/${fmt(c.signedFCm, 0)} − 1/${fmt(p, 0)} = ${fmt(1 / c.signedFCm - 1 / p, 3)} → p′ = <strong>${fmt(c.pPrimeCm)} cm</strong>`;
    return [
      {
        title: "O objeto, o foco F e o centro C",
        text: c.convex
          ? `No espelho convexo a face refletora é a de fora da esfera: foco F e centro C ficam atrás do espelho, virtuais. Por Gauss, f é negativo: f = −${fmt(f, 0)} cm, com o objeto a p = ${fmt(p, 0)} cm à frente.`
          : `No espelho côncavo a face refletora é a de dentro da esfera: o foco F fica a f = ${fmt(f, 0)} cm à frente do vértice e o centro C ao dobro, 2f = ${fmt(2 * f, 0)} cm. O objeto está a p = ${fmt(p, 0)} cm do espelho.`,
        formula: `f = <strong>${fmt(c.signedFCm, 0)} cm</strong> (${nome}) · p = <strong>${fmt(p, 0)} cm</strong>`,
      },
      {
        title: "Os raios principais",
        text: c.atInfinity
          ? "O objeto está sobre o foco: o raio paralelo ao eixo reflete passando por F e o raio pelo centro volta sobre si mesmo — os refletidos saem paralelos entre si e nunca se encontram a distância finita."
          : c.convex
            ? "Dois raios bastam: o paralelo ao eixo reflete como se viesse do foco atrás do espelho (prolongamento tracejado) e o que mira o centro C volta sobre si mesmo. Os prolongamentos se cruzam atrás: imagem virtual."
            : "Dois raios bastam: o paralelo ao eixo reflete passando pelo foco F e o que passa pelo centro C volta sobre si mesmo. Onde os refletidos (ou seus prolongamentos) se cruzam, está a ponta da imagem.",
        formula: "paralelo ao eixo → passa por F · pelo centro C → volta sobre si",
      },
      {
        title: "A equação de Gauss",
        text: c.atInfinity
          ? "Com p = f, os termos se cancelam e 1/p′ vale zero: não há imagem a distância finita — ela está no infinito, como os raios paralelos já anunciavam."
          : `Gauss relaciona foco, objeto e imagem: 1/f = 1/p + 1/p′. Isolando p′ com f = ${fmt(c.signedFCm, 0)} cm e p = ${fmt(p, 0)} cm, sai p′ = ${fmt(c.pPrimeCm)} cm${c.isReal ? ", positivo: imagem real, à frente do espelho" : ", negativo: imagem virtual, atrás do espelho"}.`,
        formula: gauss,
      },
      {
        title: "Natureza e tamanho da imagem",
        text: c.atInfinity
          ? "Sem imagem finita, não há tamanho para medir: afastando o objeto um pouco do foco, a imagem reaparece muito longe e muito ampliada."
          : `A ampliação A = −p′/p vale ${fmt(c.magnification)}: sinal ${c.magnification > 0 ? "positivo, imagem direita" : "negativo, imagem invertida"} e módulo ${Math.abs(Math.abs(c.magnification) - 1) < 0.01 ? "igual a 1, mesmo tamanho do objeto" : Math.abs(c.magnification) > 1 ? "maior que 1, imagem ampliada" : "menor que 1, imagem reduzida"}. Resumo: imagem ${natureWords(c)}${c.convex ? " — no convexo é sempre assim, por isso ele amplia o campo de visão" : ""}.`,
        formula: c.atInfinity
          ? "p = f → <strong>imagem no infinito</strong>"
          : `A = −p′/p = −(${fmt(c.pPrimeCm)})/${fmt(p, 0)} = <strong>${fmt(c.magnification)}</strong> · ${natureWords(c)}`,
      },
    ][i];
  },
  describe(params) {
    const { f, p, tipo } = params;
    const c = computeSphericalMirror(f, p, tipo);
    const nome = c.convex ? "convexo" : "côncavo";
    const onde = c.convex
      ? "com foco e centro atrás do espelho"
      : "com foco e centro à frente do espelho";
    if (c.atInfinity) {
      return `Painel frontal sobre o tabuleiro isométrico, com o eixo óptico horizontal e um espelho ${nome} à direita, ${onde}. O objeto, uma seta a ${fmt(p, 0)} centímetros do espelho, está exatamente sobre o foco, pois a distância focal é ${fmt(f, 0)} centímetros. O raio paralelo ao eixo reflete passando pelo foco e o raio pelo centro volta sobre si mesmo; os raios refletidos saem paralelos e a imagem se forma no infinito, sem posição nem tamanho finitos.`;
    }
    return `Painel frontal sobre o tabuleiro isométrico, com o eixo óptico horizontal e um espelho ${nome} à direita, ${onde}. Pela convenção de Gauss, a distância focal assinada é ${fmt(c.signedFCm, 0)} centímetros e o objeto, uma seta, está a ${fmt(p, 0)} centímetros à frente do espelho. O raio paralelo ao eixo reflete ${c.convex ? "como se viesse do foco atrás do espelho" : "passando pelo foco"} e o raio pelo centro volta sobre si mesmo. Pela equação de Gauss, um sobre f igual a um sobre p mais um sobre p linha, a imagem fica a ${fmt(c.pPrimeCm)} centímetros, ${c.isReal ? "à frente do espelho, real" : "atrás do espelho, virtual"}, com ampliação ${fmt(c.magnification)}: imagem ${natureWords(c)}.`;
  },
  draw(r, params, progress) {
    const { f, p, tipo } = params;
    const c = computeSphericalMirror(f, p, tipo);
    const mobile = r.width < 560;
    r.title("ESPELHOS ESFÉRICOS", "Gauss: 1/f = 1/p + 1/p′ · A = −p′/p");

    // Palco isométrico (mesmo enquadramento das outras cenas frontais).
    r.fit(-3.7, 4.3, 6.25);
    r.board(9, 4.8);

    // Geometria frontal: eixo horizontal, vértice do espelho em xM.
    // No convexo o espelho recua para caber foco/centro/imagem atrás.
    // A escala acomoda objeto, imagem e centro, com teto para o caso
    // padrão e corte sinalizado quando p′ foge para muito longe.
    const top = r.titleSafe() + (mobile ? 16 : 22);
    const axisY = mobile ? 144 : 246;
    const botLimit = r.height - (mobile ? 58 : 84);
    const xM = c.convex ? (mobile ? 205 : 470) : (mobile ? 238 : 548);
    const availL = xM - (mobile ? 42 : 64);
    const availR = r.width - xM - (mobile ? 34 : 54);
    const leftExtent = Math.max(
      p,
      c.pPrimeCm > 0 ? Math.min(c.pPrimeCm, 58) : 0,
      c.convex ? f * 0.6 : Math.min(2 * f, 44),
    );
    const rightExtent = Math.max(
      c.convex ? Math.min(2 * f, 44) : 0,
      c.pPrimeCm < 0 ? Math.min(-c.pPrimeCm, 32) : 0,
      4,
    );
    const scale = Math.min(availL / leftExtent, availR / rightExtent, mobile ? 6.4 : 13.5);
    const xObj = xM - p * scale;
    const xF = xM - c.signedFCm * scale;   // convexo: f<0 → F atrás
    const xC = xM - 2 * c.signedFCm * scale;
    const arrowH = mobile ? 38 : 82;
    const tip = [xObj, axisY - arrowH];
    const halfH = mobile ? 52 : 100;       // meia-altura do espelho
    const sag = mobile ? 15 : 25;          // flecha da curvatura esquemática
    const ctx = r.ctx;
    const size = mobile ? 12.5 : 16;

    // Superfície do espelho: côncavo abre para o objeto (bordas mais
    // perto dele), convexo abaúla na direção do objeto.
    const mirrorX = y => {
      const t = clamp((y - axisY) / halfH, -1, 1);
      return c.convex ? xM + sag * t * t : xM - sag * t * t;
    };

    // Sombra do painel sobre o tabuleiro.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(r.width / 2, botLimit + (mobile ? 10 : 16), r.width * 0.4,
      mobile ? 8 : 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10,35,66,.13)";
    ctx.fill();
    ctx.restore();

    // Eixo óptico tracejado.
    r.line([mobile ? 16 : 36, axisY], [r.width - (mobile ? 16 : 36), axisY],
      "rgba(10,35,66,.5)", 2, [7, 7]);

    // Espelho curvo com fundo hachurado à direita.
    ctx.save();
    ctx.beginPath();
    for (let y = axisY - halfH; y <= axisY + halfH; y += 4) {
      const x = mirrorX(y);
      if (y === axisY - halfH) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = NAVY;
    ctx.lineWidth = mobile ? 4.5 : 6;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.restore();
    for (let y = axisY - halfH + 12; y < axisY + halfH; y += mobile ? 15 : 19)
      r.line([mirrorX(y) + 5, y], [mirrorX(y) + (mobile ? 14 : 19), y - (mobile ? 8 : 11)],
        "rgba(10,35,66,.55)", 2);
    r.text(c.convex ? "convexo" : "côncavo",
      xM - (mobile ? 24 : 34), axisY - halfH + 4,
      size, "right", 900, NAVY);

    // Foco e centro (passo 1), com rótulo abaixo do eixo; se o centro
    // foge da tela, o ponto é omitido e o rótulo indica a direção.
    const marksIn = easeOutCubic(clamp(progress / 0.18, 0, 1));
    if (marksIn > 0) {
      ctx.save(); ctx.globalAlpha = marksIn;
      [[xF, "F", GOLD], [xC, "C", NAVY]].forEach(([x, label, color]) => {
        if (x > 18 && x < r.width - 18) {
          r.circle(x, axisY, mobile ? 4.5 : 5.5, color, NAVY, 1.8);
          r.text(label, clamp(x + 13, 22, r.width - 22), axisY + (mobile ? 16 : 20),
            size, "center", 900, color === GOLD ? "#9a6d02" : NAVY);
        }
      });
      ctx.restore();
    }

    // Objeto (passo 1): seta sólida coral sobre o eixo.
    const objIn = easeOutCubic(clamp(progress / 0.16, 0, 1));
    arrow(r, [xObj, axisY], tip, CORAL, mobile ? 4.5 : 6.5, objIn);
    r.circle(xObj, axisY, 4, "#fffaf0", NAVY, 2);
    if (objIn > 0.6) {
      const nearLeft = xObj < (mobile ? 72 : 96);
      r.text("objeto", nearLeft ? xObj + 11 : xObj - 11, axisY - arrowH / 2,
        size, nearLeft ? "left" : "right", 900, "#c7432f");
    }

    // Imagem (revelada no passo 3): posição por p′ com corte na margem
    // quando muito distante; altura |A|·arrowH com teto visual.
    const imgIn = easeOutCubic(clamp((progress - 0.5) / 0.2, 0, 1));
    let xImg = null, imgTipY = null, imgClamped = false;
    if (!c.atInfinity) {
      const xImgRaw = xM - c.pPrimeCm * scale;
      xImg = clamp(xImgRaw, mobile ? 34 : 58, r.width - (mobile ? 34 : 58));
      imgClamped = Math.abs(xImg - xImgRaw) > 1;
      const imgH = clamp(Math.abs(c.magnification) * arrowH, 6,
        c.magnification < 0 ? botLimit - axisY - 6 : axisY - top - 8);
      imgTipY = c.magnification < 0 ? axisY + imgH : axisY - imgH;
    }

    // Raios principais (passo 2), recortados à área útil do painel.
    const rayIn = easeOutCubic(clamp((progress - 0.25) / 0.22, 0, 1));
    if (rayIn > 0) {
      const box = [mobile ? 14 : 30, top + 4, r.width - (mobile ? 14 : 30), botLimit];
      const rayW = mobile ? 3.2 : 4.2;
      const drawRay = (a, b, color, dash = [], withHead = true) => {
        const seg = clipSegment(a, b, ...box);
        if (!seg) return;
        if (withHead) arrow(r, seg[0], seg[1], color, rayW, rayIn, dash);
        else r.line(seg[0], seg[1], color, rayW, dash);
      };
      ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * rayIn;

      // 1) Paralelo ao eixo: incide horizontal e reflete por F
      //    (convexo: diverge como se viesse de F, prolongamento atrás).
      const m1 = [mirrorX(tip[1]), tip[1]];
      drawRay(tip, m1, "#b57f04");
      const dirF = [xF - m1[0], axisY - m1[1]];
      const far = c.convex
        ? [m1[0] - dirF[0] * 3, m1[1] - dirF[1] * 3]
        : [m1[0] + dirF[0] * 3, m1[1] + dirF[1] * 3];
      drawRay(m1, far, BLUE);
      if (c.convex) drawRay(m1, [xF, axisY], BLUE, [6, 6], false);

      // 2) Pelo centro C: incide mirando C e volta sobre si mesmo
      //    (refletido levemente deslocado para as duas setas aparecerem).
      const tHit = (xM - tip[0]) / ((xC - tip[0]) || 1);
      const m2y = tip[1] + (axisY - tip[1]) * tHit;
      if (Math.abs(m2y - axisY) <= halfH + 6) {
        const m2 = [mirrorX(clamp(m2y, axisY - halfH, axisY + halfH)), m2y];
        drawRay(tip, m2, "#b57f04");
        const back = [m2[0] + (tip[0] - m2[0]) * 1.35, m2[1] + (tip[1] - m2[1]) * 1.35];
        const dx = back[0] - m2[0], dy = back[1] - m2[1];
        const len = Math.hypot(dx, dy) || 1;
        const off = [(-dy / len) * 3.5, (dx / len) * 3.5];
        drawRay([m2[0] + off[0], m2[1] + off[1]], [back[0] + off[0], back[1] + off[1]], BLUE);
      } else {
        // Raio pelo centro não alcança o espelho desenhado: mostra só
        // a direção incidente, recortada à área útil.
        drawRay(tip, [xC, axisY], "#b57f04", [6, 6], false);
      }
      ctx.restore();
    }

    // Seta da imagem: sólida se real, tracejada se virtual.
    if (imgIn > 0 && xImg !== null) {
      ctx.save(); ctx.globalAlpha = 0.25 + 0.75 * imgIn;
      arrow(r, [xImg, axisY], [xImg, imgTipY], TEAL, mobile ? 4.5 : 6.5,
        imgIn, c.isVirtual ? [8, 6] : []);
      r.circle(xImg, axisY, 4, "#fffaf0", TEAL, 2);
      if (imgIn > 0.6) {
        const labelY = (axisY + imgTipY) / 2;
        const nearLeft = xImg < (mobile ? 86 : 120);
        r.text(mobile ? "imagem" : `imagem ${c.nature}`,
          clamp(nearLeft ? xImg + 11 : xImg - 11, 40, r.width - 40), labelY,
          size, nearLeft ? "left" : "right", 900, "#0d6e64");
        if (imgClamped)
          r.text(xImg <= r.width / 2 ? "← mais longe" : "mais longe →",
            clamp(xImg, 52, r.width - 52),
            imgTipY + (c.magnification < 0 ? (mobile ? 15 : 19) : -(mobile ? 15 : 19)),
            mobile ? 11.5 : 13.5, "center", 900, "#0d6e64");
      }
      ctx.restore();
    }

    // Caso p = f: sem imagem finita, o aviso ocupa o lugar dela.
    if (c.atInfinity && progress > 0.5) {
      r.text(mobile ? "imagem no infinito" : "raios refletidos paralelos → imagem no infinito",
        r.width / 2, botLimit - (mobile ? 4 : 10), mobile ? 13.5 : 17, "center", 900, "#0d6e64");
    }

    // Fórmula do passo em foco, no canto superior direito (abaixo do título).
    const chipY = r.titleSafe() + (mobile ? 18 : 24);
    const chipSize = mobile ? 12.5 : 18;
    if (progress > 0.25 && progress < 0.5) {
      r.text(mobile ? "paralelo → F" : "paralelo → F · pelo C volta",
        r.width - 22, chipY, chipSize, "right", 900, "#9a6d02");
    } else if (progress >= 0.5 && progress < 0.75) {
      r.text("1/f = 1/p + 1/p′", r.width - 22, chipY, chipSize, "right", 900, "#1f5f98");
    } else if (progress >= 0.75 && progress <= 0.88) {
      r.text(c.atInfinity ? "p′ → ∞" : `A = ${fmt(c.magnification)}`,
        r.width - 22, chipY, chipSize, "right", 900, "#0d6e64");
    }
    // Tipo e sinal de f no canto superior esquerdo.
    r.text(`f = ${fmt(c.signedFCm, 0)} cm`, 22, chipY, chipSize, "left", 900, NAVY);

    if (progress > 0.88) {
      const eq = c.atInfinity
        ? (mobile ? "p = f → imagem no infinito" : "1/f = 1/p + 1/p′ · p = f → p′ → ∞")
        : mobile
          ? `p′ = ${fmt(c.pPrimeCm)} cm · A = ${fmt(c.magnification)}`
          : `p′ = ${fmt(c.pPrimeCm)} cm · A = ${fmt(c.magnification)} · ${natureWords(c)}`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 16.5 : r.width < 780 ? 19 : 25, "center", 900);
    }
  },
};
