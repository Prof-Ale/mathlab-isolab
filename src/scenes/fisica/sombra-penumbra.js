// Cena de Física — Sombra e penumbra de uma fonte extensa.
// Contrato: mathlab.iso/1.
//
// Geometria (semelhança de triângulos): fonte extensa de tamanho S,
// objeto opaco de tamanho O, distância fonte–objeto a (fixa, 40 cm)
// e objeto–anteparo b. Os raios tangentes do mesmo lado (topo da
// fonte → topo do objeto) delimitam a sombra total (umbra):
//   umbra = O + (O − S)·b/a   (zera se a fonte for grande demais)
// Os raios cruzados (base da fonte → topo do objeto) delimitam a
// região total atingida pela sombra parcial:
//   total = O + (O + S)·b/a
// A penumbra é a faixa entre as duas, de cada lado do anteparo.
// O painel é frontal (plano vertical dos raios), sobre o tabuleiro
// isométrico como palco; a escala vertical é normalizada para caber
// e as distâncias horizontais são esquemáticas — os rótulos mostram
// os valores reais em centímetros.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Larguras no anteparo, em cm: sombra total (umbra, nunca negativa),
 *  largura total com penumbra e a faixa de penumbra de cada lado. */
export function computeShadow(sourceCm, objectCm, sourceObjectCm, objectScreenCm) {
  const ratio = objectScreenCm / sourceObjectCm;
  const umbraCm = Math.max(0, objectCm + (objectCm - sourceCm) * ratio);
  const totalCm = objectCm + (objectCm + sourceCm) * ratio;
  const penumbraEachCm = (totalCm - umbraCm) / 2;
  return { umbraCm, totalCm, penumbraEachCm, ratio };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";
const A_CM = 40; // distância fonte–objeto, fixa e declarada

const num = n => fmt(n, Number.isInteger(n) ? 0 : 1);

export const shadowScene = {
  contract: "mathlab.iso/1",
  id: "fisica-sombra-penumbra",
  area: "Física",
  group: "Óptica",
  subject: "Óptica geométrica",
  title: "Sombra e penumbra",
  subtitle: "fonte extensa: umbra e penumbra por semelhança",
  parameters: [
    { id: "fonte", label: "Tamanho da fonte S", min: 4, max: 40, step: 2, default: 12, unit: "cm" },
    { id: "objeto", label: "Tamanho do objeto O", min: 10, max: 40, step: 2, default: 20, unit: "cm" },
    { id: "b", label: "Distância objeto–anteparo b", min: 10, max: 80, step: 5, default: 40, unit: "cm" },
  ],
  note: "Hipóteses: fonte extensa e objeto opaco alinhados pelo centro, raios retos e anteparo plano. A distância fonte–objeto é fixa em a = 40 cm. O desenho é esquemático (escala normalizada para caber); os rótulos mostram os valores reais. Se a fonte for maior que o objeto, a sombra total pode desaparecer e sobrar só penumbra.",
  steps: [
    { id: "fonte", title: "Fonte extensa, objeto e anteparo" },
    { id: "raios", title: "Raios tangentes" },
    { id: "regioes", title: "Sombra total × penumbra" },
    { id: "eclipse", title: "Aplicação: o eclipse" },
  ],
  legend: [
    { color: GOLD, label: "fonte extensa e seus raios" },
    { color: CORAL, label: "objeto opaco" },
    { color: NAVY, label: "sombra total (umbra)" },
    { color: BLUE, label: "penumbra (sombra parcial)" },
  ],
  stepContent(params, i) {
    const { fonte: S, objeto: O, b } = params;
    const s = computeShadow(S, O, A_CM, b);
    return [
      {
        title: "Fonte extensa, objeto e anteparo",
        text: `Diferente de uma fonte pontual, a fonte extensa tem tamanho: aqui S = ${num(S)} cm. O objeto opaco de O = ${num(O)} cm fica a a = ${A_CM} cm da fonte e a b = ${num(b)} cm do anteparo. Cada ponto da fonte projeta a própria sombra — é isso que cria duas regiões no anteparo.`,
        formula: `S = <strong>${num(S)} cm</strong> · O = <strong>${num(O)} cm</strong> · a = <strong>${A_CM} cm</strong> · b = <strong>${num(b)} cm</strong>`,
      },
      {
        title: "Raios tangentes",
        text: "Quatro raios rasantes decidem tudo: os do mesmo lado (topo da fonte → topo do objeto) delimitam a sombra total; os cruzados (base da fonte → topo do objeto) delimitam até onde a sombra parcial alcança. Por semelhança de triângulos, cada afastamento cresce na razão b/a além do objeto.",
        formula: `razão de semelhança b/a = ${num(b)}/${A_CM} = <strong>${fmt(s.ratio, 2)}</strong>`,
      },
      {
        title: "Sombra total × penumbra",
        text: s.umbraCm > 0
          ? `Na sombra total (umbra), nenhum ponto da fonte é visível: é o escuro completo. Na penumbra, parte da fonte aparece e a sombra é parcial — uma faixa de ${num(s.penumbraEachCm)} cm de cada lado.`
          : "Com a fonte maior que o objeto e o anteparo longe, a sombra total desaparece: em todo o anteparo algum ponto da fonte continua visível, e sobra só penumbra. É o que a fórmula diz ao dar valor negativo, truncado em zero.",
        formula: `umbra = O + (O − S)·b/a = <strong>${num(s.umbraCm)} cm</strong> · total = O + (O + S)·b/a = <strong>${num(s.totalCm)} cm</strong>`,
      },
      {
        title: "Aplicação: o eclipse",
        text: "Num eclipse, o Sol é a fonte extensa, a Lua é o objeto opaco e a Terra é o anteparo: quem está na umbra vê o eclipse total; quem está na penumbra, só o parcial. Como o Sol é muito maior que a Lua, a umbra é um cone que se estreita — por isso a faixa de totalidade é tão estreita.",
        formula: `umbra = <strong>${num(s.umbraCm)} cm</strong> · penumbra de cada lado = <strong>${num(s.penumbraEachCm)} cm</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { fonte: S, objeto: O, b } = params;
    const s = computeShadow(S, O, A_CM, b);
    return `Painel frontal sobre o tabuleiro isométrico, com uma fonte extensa de ${num(S)} centímetros à esquerda, um objeto opaco de ${num(O)} centímetros no meio, a ${A_CM} centímetros da fonte, e um anteparo a ${num(b)} centímetros do objeto. Os raios tangentes do mesmo lado delimitam a sombra total, a umbra, de ${num(s.umbraCm)} centímetros, onde nenhum ponto da fonte é visível. Os raios cruzados delimitam a largura total de ${num(s.totalCm)} centímetros, incluindo faixas de penumbra de ${num(s.penumbraEachCm)} centímetros de cada lado, onde parte da fonte aparece. É a mesma geometria do eclipse: Sol como fonte extensa, Lua como objeto e Terra como anteparo.`;
  },
  draw(r, params, progress) {
    const { fonte: S, objeto: O, b } = params;
    const s = computeShadow(S, O, A_CM, b);
    r.title("SOMBRA E PENUMBRA", "fonte extensa: umbra e penumbra");
    r.fit(-3.7, 4.3, 6.25);
    r.board(9, 4.8);

    const mobile = r.width < 560;
    const size = mobile ? 11.5 : 15;
    // Faixa vertical útil: abaixo do título, acima da equação final.
    const top = r.titleSafe() + (mobile ? 24 : 30);
    const bottom = r.height - (mobile ? 54 : 86);
    const cy = (top + bottom) / 2;
    const halfAvail = (bottom - top) / 2;
    // Escala vertical única (cm → px), normalizada para a maior
    // extensão caber: fonte, objeto ou largura total no anteparo.
    const maxHalfCm = Math.max(S, O, s.totalCm) / 2;
    const scale = Math.min((halfAvail - (mobile ? 14 : 18)) / maxHalfCm, mobile ? 3.2 : 5.2);
    const yOf = cm => cy - cm * scale; // cm acima do eixo → tela

    // Posições horizontais esquemáticas; o anteparo afasta com b.
    const xSource = mobile ? 42 : 96;
    const xObject = mobile ? 138 : 300;
    const xScreen = xObject + (mobile ? 78 : 140) + (b - 10) / 70 * (mobile ? 52 : 80);

    const srcTop = [xSource, yOf(S / 2)], srcBot = [xSource, yOf(-S / 2)];
    const objTop = [xObject, yOf(O / 2)], objBot = [xObject, yOf(-O / 2)];
    const umbTop = [xScreen, yOf(s.umbraCm / 2)], umbBot = [xScreen, yOf(-s.umbraCm / 2)];
    const totTop = [xScreen, yOf(s.totalCm / 2)], totBot = [xScreen, yOf(-s.totalCm / 2)];

    // Eixo óptico tracejado.
    r.line([xSource - 14, cy], [xScreen + 16, cy], "rgba(10,35,66,.3)", 1.6, [6, 6]);

    const raysIn = easeOutCubic(clamp((progress - 0.25) / 0.22, 0, 1));
    const regionsIn = easeOutCubic(clamp((progress - 0.5) / 0.22, 0, 1));

    // Cone de penumbra (entre raio cruzado e raio do mesmo lado) e
    // cone da umbra, atrás dos raios e dos corpos.
    if (regionsIn > 0) {
      const a = 0.34 * regionsIn;
      r.poly([objTop, totTop, umbTop], `rgba(47,127,196,${a})`, null);
      r.poly([objBot, umbBot, totBot], `rgba(47,127,196,${a})`, null);
      if (s.umbraCm > 0)
        r.poly([objTop, umbTop, umbBot, objBot], `rgba(10,35,66,${0.42 * regionsIn})`, null);
      else // sem umbra: os cones de penumbra se encontram no eixo
        r.poly([objTop, totTop, totBot, objBot], `rgba(47,127,196,${a * 0.55})`, null);
    }

    // Raios tangentes: cruzados (penumbra) e do mesmo lado (umbra).
    if (raysIn > 0) {
      const grow = (p, q) => [p[0] + (q[0] - p[0]) * raysIn, p[1] + (q[1] - p[1]) * raysIn];
      const ray = (p, mid, end, color, w) => {
        if (raysIn <= 0.5) r.line(p, grow(p, mid), color, w);
        else { r.line(p, mid, color, w); r.line(mid, grow(mid, end), color, w); }
      };
      ray(srcBot, objTop, totTop, GOLD, mobile ? 2.4 : 3);
      ray(srcTop, objBot, totBot, GOLD, mobile ? 2.4 : 3);
      ray(srcTop, objTop, umbTop, "#b57f04", mobile ? 2.4 : 3);
      ray(srcBot, objBot, umbBot, "#b57f04", mobile ? 2.4 : 3);
    }

    // Anteparo: placa clara com as faixas de penumbra e umbra.
    const scrHalf = halfAvail + (mobile ? 2 : 4);
    const scrW = mobile ? 10 : 14;
    r.poly([[xScreen, cy - scrHalf], [xScreen + scrW, cy - scrHalf],
      [xScreen + scrW, cy + scrHalf], [xScreen, cy + scrHalf]],
      "#fdf6e3", "rgba(10,35,66,.35)", 1.6);
    if (regionsIn > 0) {
      r.poly([[xScreen, totTop[1]], [xScreen + scrW, totTop[1]],
        [xScreen + scrW, totBot[1]], [xScreen, totBot[1]]],
        `rgba(47,127,196,${0.55 * regionsIn})`, null);
      if (s.umbraCm > 0)
        r.poly([[xScreen, umbTop[1]], [xScreen + scrW, umbTop[1]],
          [xScreen + scrW, umbBot[1]], [xScreen, umbBot[1]]],
          `rgba(10,35,66,${0.92 * regionsIn})`, null);
    }

    // Fonte extensa: barra luminosa dourada com brilho.
    const srcW = mobile ? 12 : 18;
    r.ctx.save();
    r.ctx.beginPath();
    r.ctx.ellipse(xSource, cy, srcW * 1.5, Math.max(16, (S / 2) * scale + 12),
      0, 0, Math.PI * 2);
    r.ctx.fillStyle = "rgba(233,169,12,.28)";
    r.ctx.fill();
    r.ctx.restore();
    r.poly([[xSource - srcW / 2, srcTop[1]], [xSource + srcW / 2, srcTop[1]],
      [xSource + srcW / 2, srcBot[1]], [xSource - srcW / 2, srcBot[1]]],
      GOLD, "#9a6d02", 2);

    // Objeto opaco: placa coral.
    const objW = mobile ? 10 : 14;
    r.poly([[xObject - objW / 2, objTop[1]], [xObject + objW / 2, objTop[1]],
      [xObject + objW / 2, objBot[1]], [xObject - objW / 2, objBot[1]]],
      CORAL, "#c7432f", 2);

    // Rótulos dos elementos (dentro da tela, fora da faixa do título).
    const eclipse = progress > 0.75;
    r.text(eclipse ? (mobile ? "fonte (Sol)" : `fonte (Sol) S = ${num(S)} cm`)
      : (mobile ? `fonte ${num(S)} cm` : `fonte extensa S = ${num(S)} cm`),
      mobile ? xSource : 14, Math.max(top + 2, srcTop[1] - 14), size, mobile ? "center" : "left", 900, "#9a6d02");
    r.text(eclipse ? (mobile ? "objeto (Lua)" : `objeto (Lua) O = ${num(O)} cm`)
      : (mobile ? `objeto ${num(O)} cm` : `objeto opaco O = ${num(O)} cm`),
      xObject, Math.max(top + 2, objTop[1] - 14), size, "center", 900, "#c7432f");
    r.text(eclipse ? (mobile ? "Terra" : "anteparo (Terra)") : "anteparo", xScreen + scrW / 2, cy - scrHalf - 12, size, "center", 900, NAVY);

    // Distâncias a (fixa) e b: linha de cota no desktop; no mobile,
    // rótulos curtos junto ao eixo para não invadir a equação.
    if (!mobile) {
      const yDim = bottom + 26;
      const dim = (x1, x2, label) => {
        r.line([x1, yDim], [x2, yDim], "rgba(10,35,66,.55)", 1.8);
        r.line([x1, yDim - 6], [x1, yDim + 6], "rgba(10,35,66,.55)", 1.8);
        r.line([x2, yDim - 6], [x2, yDim + 6], "rgba(10,35,66,.55)", 1.8);
        r.text(label, (x1 + x2) / 2, yDim - 12, 14, "center", 900, NAVY);
      };
      dim(xSource, xObject, `a = ${A_CM} cm (fixo)`);
      dim(xObject, xScreen, `b = ${num(b)} cm`);
    } else {
      r.text(`a = ${A_CM}`, (xSource + xObject) / 2, cy - 12, 11.5, "center", 900, NAVY);
      r.text(`b = ${num(b)}`, (xObject + xScreen) / 2, cy + 20, 11.5, "center", 900, NAVY);
    }

    // Rótulos das regiões no anteparo (passo 3 em diante).
    if (regionsIn > 0.6) {
      const xRight = xScreen + scrW + 10;
      const align = mobile || xRight > r.width - 215 ? "right" : "left";
      const xLab = align === "right" ? r.width - 10 : xRight;
      if (s.umbraCm > 0) {
        r.text(mobile ? `sombra ${num(s.umbraCm)} cm` : `sombra total = ${num(s.umbraCm)} cm`,
          xLab, cy, size, align, 900, NAVY);
        r.text(mobile ? `penumbra ${num(s.penumbraEachCm)} cm` : `penumbra = ${num(s.penumbraEachCm)} cm/lado`,
          xLab, (totTop[1] + umbTop[1]) / 2, size, align, 900, "#1f5f98");
      } else {
        r.text(mobile ? "só penumbra" : "sem sombra total: só penumbra",
          xLab, cy, size, align, 900, "#1f5f98");
      }
      r.text(mobile ? `total ${num(s.totalCm)} cm` : `total = ${num(s.totalCm)} cm`,
        xLab, totBot[1] + 4, size, align, 900, "#1f5f98");
    }


    if (progress > 0.88) {
      const eq = mobile
        ? `umbra = ${num(s.umbraCm)} cm · total = ${num(s.totalCm)} cm`
        : `umbra = O + (O − S)·b/a = ${num(s.umbraCm)} cm · total = ${num(s.totalCm)} cm`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 16.5 : 21, "center", 900);
    }
  },
};
