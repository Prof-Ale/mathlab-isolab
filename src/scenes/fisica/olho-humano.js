// Cena de Física — Olho humano: miopia, hipermetropia e lentes corretivas.
// Contrato: mathlab.iso/1.
//
// Modelo QUALITATIVO, sem dioptrias: raios paralelos (objeto distante)
// entram no olho e convergem. No olho normal o foco cai sobre a retina;
// na miopia, antes dela; na hipermetropia, atrás dela. A lente
// corretiva é divergente na miopia e convergente na hipermetropia, e
// traz o foco de volta para a retina. O globo é desenhado em painel
// frontal sobre o tabuleiro (palco), levemente alongado na miopia e
// encurtado na hipermetropia, como nos esquemas clássicos.
import { clamp, easeOutCubic } from "../../iso-engine.js";

/**
 * Estado óptico qualitativo do olho.
 * defeito: 0 = normal, 1 = miopia, 2 = hipermetropia.
 * correcao: 0 = sem lente, 1 = com lente corretiva.
 * Retorna { defeito, correcao, focusOffset, lens }, onde
 * focusOffset = -1 (foco antes da retina), 0 (sobre a retina) ou
 * +1 (atrás da retina), já considerando a correção, e
 * lens = "nenhuma" | "divergente" | "convergente".
 */
export function computeEye(defeito, correcao) {
  const d = clamp(Math.round(defeito) || 0, 0, 2);
  const c = correcao ? 1 : 0;
  const lens = c === 1 && d === 1 ? "divergente"
    : c === 1 && d === 2 ? "convergente"
    : "nenhuma";
  const focusOffset = d === 0 || c === 1 ? 0 : d === 1 ? -1 : 1;
  return { defeito: d, correcao: c, focusOffset, lens };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";

const DEFEITO_NOME = ["olho normal", "miopia", "hipermetropia"];
const FOCO_TEXTO = {
  "-1": "antes da retina",
  0: "sobre a retina",
  1: "atrás da retina",
};

/** Lente corretiva em coordenadas de tela: convergente (biconvexa,
 *  grossa no centro) ou divergente (bicôncava, fina no centro). */
function correctiveLens(r, x, cy, halfH, kind, ghost) {
  const ctx = r.ctx;
  const w = halfH * 0.34;
  ctx.save();
  ctx.beginPath();
  if (kind === "convergente") {
    ctx.moveTo(x, cy - halfH);
    ctx.quadraticCurveTo(x + w, cy, x, cy + halfH);
    ctx.quadraticCurveTo(x - w, cy, x, cy - halfH);
  } else {
    ctx.moveTo(x - w * 0.8, cy - halfH);
    ctx.lineTo(x + w * 0.8, cy - halfH);
    ctx.quadraticCurveTo(x, cy, x + w * 0.8, cy + halfH);
    ctx.lineTo(x - w * 0.8, cy + halfH);
    ctx.quadraticCurveTo(x, cy, x - w * 0.8, cy - halfH);
  }
  ctx.closePath();
  ctx.fillStyle = ghost ? "rgba(47,127,196,.08)" : "rgba(47,127,196,.28)";
  ctx.fill();
  ctx.strokeStyle = BLUE;
  ctx.lineWidth = 2.6;
  if (ghost) ctx.setLineDash([6, 5]);
  ctx.stroke();
  ctx.restore();
}

export const eyeScene = {
  contract: "mathlab.iso/1",
  id: "fisica-olho-humano",
  area: "Física",
  group: "Óptica",
  subject: "Defeitos da visão",
  title: "Olho humano",
  subtitle: "miopia, hipermetropia e a lente corretiva",
  parameters: [
    { id: "defeito", label: "Defeito: 0 normal · 1 miopia · 2 hipermetropia", min: 0, max: 2, step: 1, default: 1, unit: "0/1/2" },
    { id: "correcao", label: "Correção: 0 sem lente · 1 com lente", min: 0, max: 1, step: 1, default: 0, unit: "0/1" },
  ],
  note: "Hipóteses: modelo qualitativo, sem dioptrias nem medidas do globo. Raios paralelos representam um objeto distante. O globo aparece levemente alongado na miopia e encurtado na hipermetropia (uma das causas possíveis); o que importa é onde o foco cai em relação à retina.",
  steps: [
    { id: "sistema", title: "O olho como sistema óptico" },
    { id: "foco", title: "Onde o foco cai" },
    { id: "defeito", title: "O defeito de visão" },
    { id: "correcao", title: "A lente corretiva" },
  ],
  legend: [
    { color: GOLD, label: "raios de luz (objeto distante)" },
    { color: CORAL, label: "retina" },
    { color: BLUE, label: "cristalino e lente corretiva" },
    { color: TEAL, label: "ponto focal" },
  ],
  stepContent(params, i) {
    const e = computeEye(params.defeito, params.correcao);
    const nome = DEFEITO_NOME[e.defeito];
    const lenteCerta = e.defeito === 1 ? "divergente" : "convergente";
    return [
      {
        title: "O olho como sistema óptico",
        text: "Córnea e cristalino funcionam como uma lente convergente: eles refratam a luz que entra pela pupila e formam a imagem no fundo do olho, sobre a retina — é ela que transforma luz em sinal nervoso.",
        formula: "córnea + cristalino = <strong>lente convergente</strong> · imagem na <strong>retina</strong>",
      },
      {
        title: "Onde o foco cai",
        text: "Para um objeto distante, os raios chegam praticamente paralelos. A imagem é nítida quando eles convergem exatamente sobre a retina; se o foco cai antes ou depois, a retina recebe um borrão.",
        formula: `neste ajuste (${nome}${e.correcao ? ", com correção" : ""}): foco <strong>${FOCO_TEXTO[e.focusOffset]}</strong>`,
      },
      {
        title: "O defeito de visão",
        text: e.defeito === 0
          ? "No olho normal (sem defeito), a convergência do sistema óptico combina com o tamanho do globo: o foco de objetos distantes cai sobre a retina e a imagem é nítida."
          : e.defeito === 1
            ? "Na miopia, o sistema converge demais para o tamanho do globo (muitas vezes alongado): o foco cai antes da retina e objetos distantes ficam borrados. De perto, a imagem ainda pode ser nítida."
            : "Na hipermetropia, o sistema converge de menos para o tamanho do globo (muitas vezes encurtado): o foco cairia atrás da retina, e a imagem — sobretudo de perto — fica borrada.",
        formula: e.defeito === 0
          ? "olho normal → foco <strong>sobre a retina</strong>"
          : `${nome} sem correção → foco <strong>${e.defeito === 1 ? "antes" : "atrás"} da retina</strong>`,
      },
      {
        title: "A lente corretiva",
        text: e.defeito === 0
          ? "Sem defeito, nenhuma lente é necessária para enxergar de longe: o foco já está sobre a retina. Experimente mudar o defeito para 1 ou 2 e ligar a correção."
          : e.correcao === 1
            ? `A lente ${e.lens} ${e.defeito === 1 ? "espalha um pouco os raios antes de entrarem no olho, compensando a convergência excessiva" : "ajuda a convergir os raios antes de entrarem no olho, compensando a convergência insuficiente"}: o foco volta para sobre a retina e a imagem fica nítida.`
            : `Para corrigir a ${nome} usa-se uma lente ${lenteCerta} na frente do olho (óculos ou lente de contato). Ligue a correção (1) e veja o foco voltar para a retina.`,
        formula: e.defeito === 0
          ? "sem defeito → <strong>nenhuma lente</strong>"
          : `${nome} → lente <strong>${lenteCerta}</strong> → foco <strong>sobre a retina</strong>`,
      },
    ][i];
  },
  describe(params) {
    const e = computeEye(params.defeito, params.correcao);
    const nome = DEFEITO_NOME[e.defeito];
    const lente = e.lens !== "nenhuma"
      ? ` Uma lente ${e.lens} na frente do olho corrige o defeito e traz o foco de volta para a retina.`
      : e.defeito === 0
        ? " Nenhuma lente corretiva é necessária."
        : ` Sem correção, a imagem fica borrada; uma lente ${e.defeito === 1 ? "divergente" : "convergente"} traria o foco de volta para a retina.`;
    return `Painel frontal sobre o tabuleiro isométrico mostrando um globo ocular em corte, com cristalino na frente e a retina destacada no fundo. Raios paralelos de um objeto distante entram pela pupila e convergem. No ajuste atual, ${nome}${e.correcao ? " com correção" : " sem correção"}, o foco cai ${FOCO_TEXTO[e.focusOffset]}.${lente} O modelo é qualitativo, sem dioptrias.`;
  },
  draw(r, params, progress) {
    const e = computeEye(params.defeito, params.correcao);
    const mobile = r.width < 560;
    r.title("OLHO HUMANO", "miopia, hipermetropia e a lente corretiva");
    r.fit(-3.7, 4.3, 6.25);
    r.board(9, 4.8);

    // Geometria do painel frontal, entre a faixa do título e a equação.
    const top = r.titleSafe();
    const bottomLim = r.height - (mobile ? 58 : 66);
    const cy = (top + bottomLim) / 2 + (mobile ? 4 : 6);
    const R = mobile ? 50 : 122;
    const cx = mobile ? 218 : 492;
    // Globo alongado na miopia, encurtado na hipermetropia (qualitativo).
    const rx = R * (e.defeito === 1 ? 1.13 : e.defeito === 2 ? 0.9 : 1);
    const retinaX = cx + rx * 0.86;
    const pupilX = cx - rx * 0.8;
    const lensX = cx - rx - (mobile ? 34 : 58);
    const rayX0 = mobile ? 14 : 44;
    const h = R * 0.38; // altura dos raios paralelos extremos
    const ctx = r.ctx;

    // Sombra do globo sobre o palco.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy + R + (mobile ? 8 : 14), rx * 0.95, mobile ? 8 : 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10,35,66,.13)";
    ctx.fill();
    ctx.restore();

    // Globo ocular.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, R, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#fffaf0";
    ctx.fill();
    ctx.strokeStyle = NAVY;
    ctx.lineWidth = mobile ? 2.4 : 3.2;
    ctx.stroke();
    ctx.restore();

    // Retina destacada: arco interno no fundo do olho.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.9, R * 0.9, 0, -1.15, 1.15);
    ctx.strokeStyle = CORAL;
    ctx.lineWidth = mobile ? 5 : 8;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.restore();

    // Íris (dois segmentos com a abertura da pupila) e cristalino.
    const irisHalf = R * 0.46;
    r.line([pupilX, cy - R * 0.78], [pupilX, cy - irisHalf], TEAL, mobile ? 5 : 8);
    r.line([pupilX, cy + irisHalf], [pupilX, cy + R * 0.78], TEAL, mobile ? 5 : 8);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx - rx * 0.62, cy, R * 0.15, R * 0.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(47,127,196,.35)";
    ctx.fill();
    ctx.strokeStyle = BLUE;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();

    // Posição do foco conforme o estado (antes / na / atrás da retina).
    const focusX = retinaX + e.focusOffset * R * (e.focusOffset < 0 ? 0.42 : 0.34);
    const focus = [focusX, cy];
    const hasLens = e.lens !== "nenhuma";
    // Prévia tracejada da lente certa no passo 4, se a correção estiver desligada.
    const ghost = !hasLens && e.defeito !== 0 && progress > 0.72;
    const ghostKind = e.defeito === 1 ? "divergente" : "convergente";

    // Raios: paralelos da esquerda, (desvio na lente corretiva),
    // entrada na pupila e convergência até o foco — e além, até a
    // retina, quando o foco não está sobre ela.
    const rayIn = easeOutCubic(clamp((progress - 0.04) / 0.3, 0, 1));
    const spread = hasLens ? (e.lens === "divergente" ? 1.22 : 0.72) : 1;
    [-1, 0, 1].forEach(s => {
      if (rayIn <= 0.02) return;
      const y0 = cy + s * h;
      const entry = [pupilX, cy + s * h * spread * 0.92];
      const pts = [[rayX0, y0]];
      if (hasLens) pts.push([lensX, y0]);
      pts.push(entry, focus);
      // Continuação até a retina: divergindo após o foco (miopia) ou
      // ainda convergindo ao atingi-la (hipermetropia, foco virtual atrás).
      if (e.focusOffset !== 0 && s !== 0) {
        const t = (retinaX - entry[0]) / (focusX - entry[0]);
        const yHit = entry[1] + (cy - entry[1]) * t;
        pts.push([retinaX, clamp(yHit, cy - R * 0.8, cy + R * 0.8)]);
      }
      // Desenha a polilinha até a fração rayIn do comprimento total.
      let total = 0;
      const segs = [];
      for (let i = 1; i < pts.length; i++) {
        const len = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        segs.push(len); total += len;
      }
      let budget = total * rayIn;
      for (let i = 1; i < pts.length && budget > 0; i++) {
        const len = segs[i - 1];
        const f = clamp(budget / len, 0, 1);
        const end = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f,
                     pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
        // Trecho além da retina (foco virtual) tracejado e mais fraco.
        const beyond = e.focusOffset > 0 && i >= 3 && pts[i][0] > retinaX;
        r.line(pts[i - 1], end, beyond ? "rgba(181,127,4,.55)" : "#b57f04",
          mobile ? 2.2 : 3, beyond ? [5, 5] : []);
        budget -= len;
      }
    });

    // Lente corretiva (real ou prévia tracejada).
    if (hasLens || ghost) {
      correctiveLens(r, lensX, cy, h * 1.35, hasLens ? e.lens : ghostKind, ghost);
      const label = `lente ${hasLens ? e.lens : ghostKind}${ghost ? "?" : ""}`;
      r.text(label, lensX, cy - h * 1.35 - (mobile ? 13 : 18),
        mobile ? 11.5 : 15, "center", 900, "#1f5f98");
    }

    // Marcador do foco.
    const focusIn = easeOutCubic(clamp((progress - 0.34) / 0.18, 0, 1));
    if (focusIn > 0.1 && rayIn > 0.8) {
      r.circle(focus[0], focus[1], (mobile ? 5 : 7) * focusIn, TEAL, "#fffaf0", 2);
      const fl = e.focusOffset === 0 ? "foco na retina"
        : e.focusOffset < 0 ? "foco antes" : "foco atrás";
      r.text(fl, clamp(focus[0], 58, r.width - 58), cy + R * (mobile ? 0.52 : 0.62),
        mobile ? 11.5 : 15, "center", 900, "#0d6e64");
    }

    // Rótulos das partes e do estado atual.
    const size = mobile ? 11.5 : 15;
    r.text("raios paralelos", rayX0 + 2,
      mobile ? cy + h + 10 : cy - h - 24, size, "left", 800, "#9a6d02");
    if (!mobile)
      r.text("(objeto distante)", rayX0 + 2, cy - h - 46, 13, "left", 700, "#9a6d02");
    r.text("cristalino", cx - rx * 0.62 - (mobile ? 34 : 0),
      mobile ? cy + R - 4 : cy + R + 22,
      size, "center", 800, "#1f5f98");
    r.text("retina", clamp(cx + rx * 0.52, 40, r.width - 40), cy + R * (mobile ? 0.84 : 0.8),
      size, "center", 900, "#c7432f");
    const chip = mobile
      ? `${DEFEITO_NOME[e.defeito]}${e.defeito === 0 ? "" : e.correcao ? " · com lente" : " · sem lente"}`
      : `${DEFEITO_NOME[e.defeito]}${e.defeito === 0 ? "" : e.correcao ? " · corrigida" : " · sem correção"}`;
    r.text(chip, r.width - (mobile ? 12 : 24), top + (mobile ? 16 : 22),
      mobile ? 12.5 : 17, "right", 900, NAVY);

    if (progress > 0.88) {
      const eq = mobile
        ? (e.focusOffset === 0 ? "foco na retina ✓"
          : e.focusOffset < 0 ? "foco antes da retina" : "foco atrás da retina")
        : (e.focusOffset === 0
          ? `${DEFEITO_NOME[e.defeito]}${e.lens !== "nenhuma" ? ` + lente ${e.lens}` : ""}: foco sobre a retina ✓`
          : `${DEFEITO_NOME[e.defeito]} sem correção: foco ${FOCO_TEXTO[e.focusOffset]}`);
      r.text(eq, r.width / 2, r.height - 34, mobile ? 17 : 25, "center", 900);
    }
  },
};
