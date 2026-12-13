// Cena de Física — Efeito fotoelétrico (fótons ejetando elétrons).
// Contrato: mathlab.iso/1.
//
// Um fóton entrega toda a sua energia E = h·f a um único elétron.
// Para o elétron escapar do metal é preciso pagar a função trabalho φ;
// o que sobra vira energia cinética, no máximo:
//   Ec,máx = h·f − φ        (só há ejeção se h·f > φ)
// A frequência de corte é f₀ = φ/h: abaixo dela, nenhum elétron sai,
// por maior que seja a intensidade — intensidade é número de fótons,
// e cada fóton continua com a mesma energia h·f.
//
// Constantes e hipóteses declaradas: h ≈ 4,14×10⁻¹⁵ eV·s (valor
// aproximado, por isso as energias são escritas com ≈); φ = 2,07 eV
// é um metal-exemplo escolhido para dar f₀ = 5,0×10¹⁴ Hz exato, sem
// identificar um metal real. Com f em ×10¹⁴ Hz, E sai direto em eV:
// E = 4,14×10⁻¹⁵ × f×10¹⁴ = 0,414·f.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

const H_EV_S = 4.14e-15; // constante de Planck aproximada, em eV·s

/** Limpa ruído de ponto flutuante: 2,07/0,414 deve dar 5, não 5,000…001. */
const clean = (v) => Math.round(v * 1e10) / 1e10;

/** Efeito fotoelétrico: f em ×10¹⁴ Hz, φ em eV.
 *  Retorna a energia do fóton ePhoton = h·f (eV), a energia cinética
 *  máxima do elétron ejetado ecMax = h·f − φ (eV; zero quando não há
 *  ejeção) e a frequência de corte fCutoff = φ/h (em ×10¹⁴ Hz). */
export function computePhotoelectric({ f, phi }) {
  const ePhoton = clean(H_EV_S * f * 1e14);
  const ecMax = clean(Math.max(0, ePhoton - phi));
  const fCutoff = clean(phi / (H_EV_S * 1e14));
  return { ePhoton, ecMax, fCutoff };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const CORAL = "#ef6f5c";
const PLATE = "#5b7a9e";

/** Número pt-BR sem zeros à direita: 4,140 → "4,14"; 10,0 → "10". */
function num(v, digits = 2) {
  let s = fmt(v, digits);
  if (s.includes(",")) s = s.replace(/0+$/, "").replace(/,$/, "");
  return s.replace("-", "−");
}

export const photoelectricScene = {
  contract: "mathlab.iso/1",
  id: "fisica-efeito-fotoeletrico",
  area: "Física",
  group: "Ondas e moderna",
  subject: "Física moderna",
  title: "Efeito fotoelétrico",
  subtitle: "Ec,máx = h·f − φ · só ejeta se f > f₀",
  parameters: [
    { id: "f", label: "Frequência da luz f", min: 1, max: 15, step: 0.5, default: 10, unit: "×10¹⁴ Hz" },
    { id: "phi", label: "Função trabalho φ do metal", min: 1, max: 4, step: 0.01, default: 2.07, unit: "eV" },
    { id: "intensidade", label: "Intensidade (nº de fótons)", min: 1, max: 4, step: 1, default: 2, unit: "—" },
  ],
  note: "Hipóteses: constante de Planck aproximada h ≈ 4,14×10⁻¹⁵ eV·s (por isso as energias levam ≈) e metal-exemplo com φ = 2,07 eV no padrão, escolhido para a frequência de corte dar f₀ = 5,0×10¹⁴ Hz exato — não identifica um metal real. Cada fóton entrega toda a sua energia h·f a um único elétron; Ec,máx é o máximo possível (elétrons reais podem sair com menos). Intensidade significa mais fótons por segundo, cada um com a mesma energia h·f: abaixo do corte, aumentar a intensidade não ejeta elétron nenhum. O número de fótons e elétrons desenhados e o comprimento das trajetórias são esquemáticos, fora de escala.",
  steps: [
    { id: "fotons", title: "A luz chega em fótons" },
    { id: "energia", title: "Energia de cada fóton: E = h·f" },
    { id: "ejecao", title: "Ejeção e frequência de corte f₀" },
    { id: "intensidade", title: "Intensidade não compensa frequência" },
  ],
  legend: [
    { color: GOLD, label: "fótons (energia h·f cada um)" },
    { color: PLATE, label: "placa metálica (função trabalho φ)" },
    { color: TEAL, label: "elétrons ejetados (e⁻)" },
    { color: CORAL, label: "limiar φ / sem ejeção" },
  ],
  stepContent(params, i) {
    const { f, phi, intensidade } = params;
    const k = computePhotoelectric({ f, phi });
    const emits = k.ePhoton > phi;
    return [
      {
        title: "A luz chega em fótons",
        text: `A luz não chega como uma onda contínua de energia, e sim em pacotes: os fótons. Aqui a frequência é f = ${num(f, 1)}×10¹⁴ Hz e a placa metálica tem função trabalho φ = ${num(phi)} eV — o preço mínimo, em energia, para arrancar um elétron do metal.`,
        formula: `f = <strong>${num(f, 1)}×10¹⁴ Hz</strong> · φ = <strong>${num(phi)} eV</strong>`,
      },
      {
        title: "Energia de cada fóton: E = h·f",
        text: `Cada fóton carrega E = h·f, com h ≈ 4,14×10⁻¹⁵ eV·s. Para f = ${num(f, 1)}×10¹⁴ Hz, E ≈ ${num(k.ePhoton)} eV por fóton. É a frequência — não a intensidade — que decide a energia de cada pacote.`,
        formula: `E = h·f ≈ 4,14×10⁻¹⁵ × ${num(f, 1)}×10¹⁴ = <strong>${num(k.ePhoton)} eV</strong>`,
      },
      {
        title: "Ejeção e frequência de corte f₀",
        text: emits
          ? `Como E ≈ ${num(k.ePhoton)} eV supera φ = ${num(phi)} eV, o elétron escapa e a sobra vira energia cinética: Ec,máx = h·f − φ ≈ ${num(k.ecMax)} eV. A frequência de corte deste metal é f₀ = φ/h = ${num(k.fCutoff, 1)}×10¹⁴ Hz: abaixo dela, nada sai.`
          : `Aqui E ≈ ${num(k.ePhoton)} eV não paga φ = ${num(phi)} eV, então nenhum elétron escapa. A frequência de corte é f₀ = φ/h = ${num(k.fCutoff, 1)}×10¹⁴ Hz e estamos abaixo dela (f = ${num(f, 1)}×10¹⁴ Hz): sem ejeção, qualquer que seja a intensidade.`,
        formula: emits
          ? `Ec,máx = h·f − φ ≈ ${num(k.ePhoton)} − ${num(phi)} = <strong>${num(k.ecMax)} eV</strong> · f₀ = ${num(k.fCutoff, 1)}×10¹⁴ Hz`
          : `E ≈ ${num(k.ePhoton)} eV &lt; φ = ${num(phi)} eV → <strong>sem ejeção</strong> (f &lt; f₀ = ${num(k.fCutoff, 1)}×10¹⁴ Hz)`,
      },
      {
        title: "Intensidade não compensa frequência",
        text: emits
          ? `A intensidade está em ${num(intensidade, 0)}: mais fótons por segundo ejetam mais elétrons por segundo, mas cada elétron continua saindo com no máximo Ec,máx ≈ ${num(k.ecMax)} eV. Intensidade muda a quantidade; frequência muda a energia de cada um.`
          : `A intensidade está em ${num(intensidade, 0)}: chegam mais fótons, mas cada um segue com E ≈ ${num(k.ePhoton)} eV, abaixo de φ = ${num(phi)} eV. Um elétron não soma a energia de vários fótons — continua sem ejeção. Para ejetar, só aumentando a frequência acima de f₀ = ${num(k.fCutoff, 1)}×10¹⁴ Hz.`,
        formula: `intensidade = mais fótons · energia de cada um = <strong>h·f</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { f, phi, intensidade } = params;
    const k = computePhotoelectric({ f, phi });
    const emits = k.ePhoton > phi;
    return `Maquete sobre o tabuleiro isométrico do efeito fotoelétrico: fótons dourados, desenhados como trajetórias onduladas, chegam pela esquerda a uma placa metálica vertical. A frequência da luz é ${num(f, 1)} vezes dez à décima quarta hertz, então cada fóton carrega energia E igual a h vezes f, aproximadamente ${num(k.ePhoton)} elétron-volts, com h aproximadamente 4,14 vezes dez à menos quinze elétron-volt segundo. A função trabalho do metal é ${num(phi)} elétron-volts e a frequência de corte é ${num(k.fCutoff, 1)} vezes dez à décima quarta hertz. ${emits
      ? `Como a energia do fóton supera a função trabalho, elétrons são ejetados para a direita com energia cinética máxima de aproximadamente ${num(k.ecMax)} elétron-volts.`
      : "Como a energia de cada fóton é menor que a função trabalho, nenhum elétron é ejetado."} A intensidade está em ${num(intensidade, 0)}, o que significa apenas mais fótons, cada um com a mesma energia. Barras à direita comparam a energia do fóton, a função trabalho e a sobra que vira energia cinética.`;
  },
  draw(r, params, progress) {
    const { f, phi, intensidade } = params;
    const k = computePhotoelectric({ f, phi });
    const emits = k.ePhoton > phi;
    const mobile = r.width < 560;
    r.title("EFEITO FOTOELÉTRICO", "Ec,máx = h·f − φ · só ejeta se f > f₀");
    r.fit(-3.7, 4.3, 6.25);
    r.board(9, 4.8);

    const left = mobile ? 18 : 46;
    const right = r.width - left;
    const top = r.titleSafe() + (mobile ? 12 : 20);
    const bottom = r.height - (mobile ? 62 : 76);
    const ctx = r.ctx;
    const size = mobile ? 11.5 : 15;
    const ext = mobile ? [10, -7] : [18, -12]; // extrusão da maquete

    // Geometria: placa vertical no centro-esquerda, fótons vindo da
    // esquerda, elétrons saindo para a direita, barras de energia à direita.
    const cx = left + (right - left) * (mobile ? 0.40 : 0.40);
    const plateW = mobile ? 14 : 24;
    const plateH = (bottom - top) * (mobile ? 0.52 : 0.56);
    const cy = top + (bottom - top) * 0.44;
    const yTop = cy - plateH / 2, yBot = cy + plateH / 2;
    const nPhotons = intensidade * 2; // desenho esquemático
    const rowsY = Array.from({ length: nPhotons }, (_, j) =>
      yTop + (plateH * (j + 0.5)) / nPhotons);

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

    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, right - left, bottom - top);
    ctx.clip();

    const photonsIn = easeOutCubic(clamp(progress / 0.2, 0, 1));
    const energyIn = easeOutCubic(clamp((progress - 0.25) / 0.2, 0, 1));
    const ejectIn = easeOutCubic(clamp((progress - 0.5) / 0.22, 0, 1));
    const intensityIn = easeOutCubic(clamp((progress - 0.75) / 0.15, 0, 1));

    // Fótons: trajetórias onduladas da esquerda até a face da placa.
    const startX = left + (mobile ? 12 : 24);
    const endX = cx - plateW / 2;
    rowsY.forEach((yEnd, j) => {
      const yStart = yEnd - (mobile ? 30 : 48);
      const dx = endX - startX, dy = yEnd - yStart;
      const len = Math.hypot(dx, dy);
      const px = -dy / len, py = dx / len; // perpendicular
      const head = photonsIn;
      ctx.save();
      ctx.beginPath();
      const segs = 36;
      for (let s = 0; s <= segs; s++) {
        const t = (s / segs) * head;
        const wave = Math.sin(t * len * 0.55 + j) * (mobile ? 2.6 : 3.6);
        const x = startX + dx * t + px * wave;
        const y = yStart + dy * t + py * wave;
        if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "#b57f04";
      ctx.lineWidth = mobile ? 1.8 : 2.4;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();
      // Cabeça do fóton: ponto dourado com contorno.
      const hx = startX + dx * head, hy = yStart + dy * head;
      r.circle(hx, hy, mobile ? 3.4 : 4.6, GOLD, NAVY, 1.4);
    });

    // Placa metálica com extrusão isométrica.
    const xP = cx - plateW / 2;
    r.poly([[xP + ext[0], yTop + ext[1]], [xP + plateW + ext[0], yTop + ext[1]],
      [xP + plateW, yTop], [xP, yTop]], "#3d5a7d", null);
    r.poly([[xP + plateW, yTop], [xP + plateW + ext[0], yTop + ext[1]],
      [xP + plateW + ext[0], yBot + ext[1]], [xP + plateW, yBot]], "#3d5a7d", null);
    r.poly([[xP, yTop], [xP + plateW, yTop], [xP + plateW, yBot], [xP, yBot]],
      PLATE, NAVY, 2);

    // Elétrons ejetados (só se h·f > φ): saem para a direita e para cima;
    // o comprimento da trajetória é esquemático e cresce com Ec,máx.
    if (emits && ejectIn > 0) {
      const reach = (mobile ? 40 : 78) *
        (0.45 + 0.55 * Math.sqrt(clamp(k.ecMax / 4, 0, 1)));
      rowsY.forEach((yStart, j) => {
        const t = clamp(ejectIn * 1.35 - j * 0.05, 0, 1);
        if (t <= 0) return;
        const sx = cx + plateW / 2 + ext[0];
        const sy = yStart + ext[1] * 0.4;
        const ex = sx + reach, ey = sy - reach * (0.35 + 0.1 * (j % 3));
        const x = sx + (ex - sx) * t, y = sy + (ey - sy) * t;
        r.line([sx, sy], [x, y], TEAL, mobile ? 1.6 : 2.2, [4, 4]);
        r.circle(x, y, mobile ? 4.4 : 6, TEAL, "#fffaf0", 2);
        r.textPlain("−", x, y - 0.5, mobile ? 9 : 11, "center", 900);
      });
      if (ejectIn > 0.6)
        r.text("e⁻ ejetados", cx + plateW / 2 + (mobile ? 54 : 76),
          Math.max(top + 34, yTop - (mobile ? 16 : 22)),
          size, "center", 900, "#0d6e64");
    }

    // Abaixo do corte: fótons chegam, mas nenhum elétron sai.
    if (!emits && ejectIn > 0.3) {
      ctx.save();
      ctx.globalAlpha = ejectIn;
      r.text("✕ sem ejeção", cx + plateW / 2 + (mobile ? 38 : 66),
        cy - (mobile ? 6 : 10), mobile ? 12.5 : 16, "center", 900, "#c7432f");
      r.text(mobile ? "E < φ" : "E = h·f < φ", cx + plateW / 2 + (mobile ? 38 : 66),
        cy + (mobile ? 12 : 16), size, "center", 850, "#c7432f");
      ctx.restore();
    }

    // Barras de energia à direita: E = h·f contra o limiar φ; a sobra
    // acima de φ é Ec,máx (teal); faltando energia, o vão vai em coral.
    const barW = mobile ? 20 : 34;
    const barGap = mobile ? 10 : 16;
    const barsRight = right - (mobile ? 14 : 30);
    const phiBarX = barsRight - barW;
    const eBarX = phiBarX - barGap - barW;
    const baseY = bottom - (mobile ? 44 : 58);
    const topY = top + (mobile ? 42 : 54);
    const scale = (baseY - topY) / 6.5; // escala até 6,5 eV (f máx → 6,21 eV)
    const eH = k.ePhoton * scale, phiH = phi * scale;
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.65 * energyIn;
    // Barra E: parte que paga φ em dourado, sobra Ec,máx em teal.
    const paidH = Math.min(eH, phiH);
    r.poly([[eBarX, baseY - paidH], [eBarX + barW, baseY - paidH],
      [eBarX + barW, baseY], [eBarX, baseY]], GOLD, NAVY, 1.6);
    if (emits)
      r.poly([[eBarX, baseY - eH], [eBarX + barW, baseY - eH],
        [eBarX + barW, baseY - phiH], [eBarX, baseY - phiH]], TEAL, NAVY, 1.6);
    else
      r.poly([[eBarX, baseY - phiH], [eBarX + barW, baseY - phiH],
        [eBarX + barW, baseY - eH], [eBarX, baseY - eH]],
        "rgba(239,111,92,.35)", CORAL, 1.6);
    // Barra φ e linha do limiar atravessando as duas.
    r.poly([[phiBarX, baseY - phiH], [phiBarX + barW, baseY - phiH],
      [phiBarX + barW, baseY], [phiBarX, baseY]], NAVY, NAVY, 1.6);
    r.line([eBarX - 6, baseY - phiH], [barsRight + 6, baseY - phiH],
      CORAL, 2, [6, 4]);
    ctx.restore();
    r.text(`${num(k.ePhoton)} eV`, eBarX + barW / 2, baseY - eH - 12,
      mobile ? 10.5 : 13, "center", 900, "#9a6d02");
    r.text(`${num(phi)} eV`, phiBarX + barW / 2, baseY - phiH - 12,
      mobile ? 10.5 : 13, "center", 900, NAVY);
    r.text("E = h·f", eBarX + barW / 2, baseY + (mobile ? 12 : 15),
      mobile ? 10.5 : 13, "center", 850, NAVY);
    r.text("φ", phiBarX + barW / 2, baseY + (mobile ? 12 : 15),
      mobile ? 11 : 14, "center", 900, NAVY);
    if (ejectIn > 0.3) {
      const chip = emits ? `Ec,máx ≈ ${num(k.ecMax)} eV`
        : (mobile ? "E < φ" : "falta energia: E < φ");
      r.text(chip, (eBarX + barsRight) / 2, top + (mobile ? 16 : 22),
        mobile ? 11.5 : 15, "center", 900, emits ? "#0d6e64" : "#c7432f");
    }
    ctx.restore(); // fim do recorte ao painel

    // Rótulos da luz, da placa e da frequência de corte.
    r.text(`f = ${num(f, 1)}×10¹⁴ Hz`, left + 10, top + (mobile ? 14 : 18),
      size, "left", 900, "#9a6d02");
    if (ejectIn > 0.3)
      r.text(`f₀ = ${num(k.fCutoff, 1)}×10¹⁴ Hz`, left + 10,
        top + (mobile ? 32 : 42), size, "left", 850, NAVY);
    if (!mobile)
      r.text("placa metálica", cx,
        Math.max(top + 14, yTop + ext[1] - 16),
        size, "center", 900, NAVY);
    r.text(`φ = ${num(phi)} eV`, cx, yBot + (mobile ? 14 : 18),
      size, "center", 850, NAVY);

    // Passo 4: a moral da intensidade, dentro do painel.
    if (intensityIn > 0.4) {
      const msg = emits
        ? (mobile ? "mais fótons → mais e⁻, mesmo Ec,máx"
                  : "mais intensidade → mais elétrons, mesmo Ec,máx")
        : (mobile ? "mais fótons → continua sem ejeção"
                  : "mais intensidade → mais fótons, continua sem ejeção");
      r.text(msg, left + (eBarX - 14 - left) / 2, bottom - (mobile ? 13 : 17),
        mobile ? 11 : 14.5, "center", 900, emits ? "#0d6e64" : "#c7432f");
    }

    if (progress > 0.88) {
      const eq = emits
        ? (mobile
          ? `Ec,máx ≈ ${num(k.ePhoton)} − ${num(phi)} = ${num(k.ecMax)} eV`
          : `Ec,máx = h·f − φ ≈ ${num(k.ePhoton)} − ${num(phi)} = ${num(k.ecMax)} eV`)
        : (mobile
          ? `h·f ≈ ${num(k.ePhoton)} eV < φ → sem ejeção`
          : `h·f ≈ ${num(k.ePhoton)} eV < φ = ${num(phi)} eV → sem ejeção (f < f₀)`);
      r.text(eq, r.width / 2, r.height - 34, mobile ? 15.5 : 24, "center", 900);
    }
  },
};
