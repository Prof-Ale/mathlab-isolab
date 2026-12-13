// Cena de Física — Lei de Coulomb (força entre cargas puntiformes).
// Contrato: mathlab.iso/1. Constante declarada: k₀ = 9×10⁹ N·m²/C²
// (aproximação escolar do valor no vácuo). Cargas dadas em μC, com a
// conversão explícita 1 μC = 10⁻⁶ C aplicada no cálculo.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Constante eletrostática adotada (aproximação escolar, no vácuo). */
const K0 = 9e9;

/** Lei de Coulomb: F = k₀·|q₁·q₂|/d², com q₁ e q₂ em μC (convertidos
 *  para C) e d em metros, entre os centros das cargas. Sinais opostos
 *  atraem, sinais iguais repelem; carga nula ⇒ força nula. */
export function computeCoulomb(q1MicroC, q2MicroC, dM) {
  const q1C = q1MicroC * 1e-6;
  const q2C = q2MicroC * 1e-6;
  const forceN = (K0 * Math.abs(q1C * q2C)) / (dM * dM);
  return {
    q1MicroC,
    q2MicroC,
    dM,
    q1C,
    q2C,
    k0: K0,
    forceN,
    forceAtDoubleN: forceN / 4, // dobrar d divide F por 4
    attractive: q1MicroC * q2MicroC < 0,
    repulsive: q1MicroC * q2MicroC > 0,
    neutral: q1MicroC === 0 || q2MicroC === 0,
  };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";
const GRAY = "#8fa6ad";

/** Número pt-BR sem zeros à direita: 0,60 → "0,6"; −2,0 → "−2". */
function num(v, digits = 2) {
  let s = fmt(v, digits);
  if (s.includes(",")) s = s.replace(/0+$/, "").replace(/,$/, "");
  return s.replace("-", "−");
}

/** Carga em μC com sinal explícito: "+3 μC", "−2 μC", "0 μC". */
function charge(q) {
  if (q === 0) return "0 μC";
  return `${q > 0 ? "+" : "−"}${num(Math.abs(q), 0)} μC`;
}

/** Força em N com casas conforme a ordem de grandeza (0,009 a 22,5). */
function force(f) {
  if (f === 0) return "0";
  if (f >= 10) return num(f, 1);
  if (f >= 0.1) return num(f, 2);
  return num(f, 3);
}

/** Natureza da interação em palavras. */
function nature(c) {
  if (c.neutral) return "sem força (carga nula)";
  return c.attractive ? "atração" : "repulsão";
}

/** Seta de tela de a até b, com ponta triangular. */
function arrow(r, a, b, color, width) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (len < 6) return;
  const ux = dx / len, uy = dy / len;
  const h = Math.min(15, len * 0.4);
  r.line(a, [b[0] - ux * h * 0.7, b[1] - uy * h * 0.7], color, width);
  r.poly([
    [b[0] - ux * h - uy * h * 0.45, b[1] - uy * h + ux * h * 0.45],
    [b[0] - ux * h + uy * h * 0.45, b[1] - uy * h - ux * h * 0.45],
    b,
  ], color, null);
}

/** Texto simples sem halo (sinal dentro da esfera). */
function plain(r, str, x, y, size, color = "#ffffff") {
  const ctx = r.ctx;
  ctx.save();
  ctx.font = `900 ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.restore();
}

export const coulombScene = {
  contract: "mathlab.iso/1",
  id: "fisica-coulomb",
  area: "Física",
  group: "Eletricidade",
  subject: "Lei de Coulomb",
  title: "Lei de Coulomb",
  subtitle: "força entre duas cargas puntiformes",
  parameters: [
    { id: "q1", label: "Carga q₁", min: -5, max: 5, step: 1, default: 3, unit: "μC" },
    { id: "q2", label: "Carga q₂", min: -5, max: 5, step: 1, default: -2, unit: "μC" },
    { id: "d", label: "Distância d entre os centros", min: 0.1, max: 1, step: 0.05, default: 0.3, unit: "m" },
  ],
  note: "Hipóteses e constantes declaradas: cargas puntiformes no vácuo, distância d medida entre os centros; k₀ = 9×10⁹ N·m²/C² (aproximação escolar) e 1 μC = 10⁻⁶ C. O trilho é esquemático: a separação desenhada é normalizada para caber e o comprimento das setas de força cresce com √F, com teto — não é escala linear; os rótulos mostram os valores reais. Carga nula (q = 0) não exerce nem sofre força elétrica.",
  steps: [
    { id: "cargas-distancia", title: "Duas cargas e a distância" },
    { id: "sinais", title: "Os sinais decidem: atração ou repulsão" },
    { id: "inverso-quadrado", title: "Lei do inverso do quadrado" },
    { id: "valor-final", title: "O valor da força" },
  ],
  legend: [
    { color: CORAL, label: "carga positiva (+)" },
    { color: BLUE, label: "carga negativa (−)" },
    { color: GOLD, label: "setas da força F (iguais e opostas)" },
    { color: TEAL, label: "trilho e cota da distância d" },
    { color: GRAY, label: "carga nula (q = 0)" },
  ],
  stepContent(params, i) {
    const { q1, q2, d } = params;
    const c = computeCoulomb(q1, q2, d);
    return [
      {
        title: "Duas cargas e a distância",
        text: `Sobre o trilho estão q₁ = ${charge(q1)} e q₂ = ${charge(q2)}, com os centros separados por d = ${num(d)} m. Antes de calcular, convertemos para coulombs: 1 μC = 10⁻⁶ C, logo q₁ = ${num(q1, 0)}×10⁻⁶ C e q₂ = ${num(q2, 0)}×10⁻⁶ C. A constante do vácuo adotada é k₀ = 9×10⁹ N·m²/C² (aproximação escolar).`,
        formula: `q₁ = <strong>${charge(q1)}</strong> · q₂ = <strong>${charge(q2)}</strong> · d = <strong>${num(d)} m</strong>`,
      },
      {
        title: "Os sinais decidem: atração ou repulsão",
        text: c.neutral
          ? "Uma das cargas é nula: sem carga, não há interação elétrica — a força é zero qualquer que seja a distância. Mova o controle para longe de zero e observe as setas nascerem."
          : c.attractive
            ? "Sinais opostos se atraem: cada carga é puxada em direção à outra. As duas setas têm o mesmo comprimento porque a força sobre q₁ e sobre q₂ tem o mesmo módulo (ação e reação) — só muda o sentido."
            : "Sinais iguais se repelem: cada carga é empurrada para longe da outra. As duas setas têm o mesmo comprimento porque a força sobre q₁ e sobre q₂ tem o mesmo módulo (ação e reação) — só muda o sentido.",
        formula: c.neutral
          ? "q = 0 → <strong>F = 0</strong>"
          : `sinais ${c.attractive ? "opostos" : "iguais"} → <strong>${nature(c)}</strong> · |F₁| = |F₂|`,
      },
      {
        title: "Lei do inverso do quadrado",
        text: `A distância entra ao quadrado no denominador. Se d dobrar, de ${num(d)} m para ${num(2 * d)} m, a força não cai à metade: cai a um quarto, de ${force(c.forceN)} N para ${force(c.forceAtDoubleN)} N. É a mesma lei do inverso do quadrado da gravitação.`,
        formula: `F(2d) = F(d)/4 = ${force(c.forceN)}/4 = <strong>${force(c.forceAtDoubleN)} N</strong>`,
      },
      {
        title: "O valor da força",
        text: c.neutral
          ? "Com uma carga nula, o produto q₁·q₂ zera e a força é nula, mesmo com a outra carga presente e a distância pequena."
          : `Substituindo na lei de Coulomb, com as cargas já em coulombs (o fator 10⁻¹² vem de μC × μC), obtemos o módulo da força. O sentido é o do passo 2: ${nature(c)}.`,
        formula: `F = 9×10⁹·|(${num(q1, 0)})(${num(q2, 0)})|×10⁻¹²/(${num(d)})² = <strong>${force(c.forceN)} N</strong> · ${nature(c)}`,
      },
    ][i];
  },
  describe(params) {
    const { q1, q2, d } = params;
    const c = computeCoulomb(q1, q2, d);
    const base = `Trilho isométrico sobre o tabuleiro com duas esferas carregadas: q₁ igual a ${charge(q1)} à esquerda e q₂ igual a ${charge(q2)} à direita, com os centros separados por ${num(d)} metros, indicados por uma cota. Carga positiva é coral com sinal de mais, negativa é azul com sinal de menos e carga nula é cinzenta.`;
    if (c.neutral)
      return `${base} Como uma das cargas é nula, não há força elétrica entre elas: F igual a zero.`;
    return `${base} Os sinais são ${c.attractive ? "opostos, então as cargas se atraem e as setas de força apontam uma para a outra" : "iguais, então as cargas se repelem e as setas de força apontam para fora, afastando-as"}. Pela lei de Coulomb, com k₀ igual a 9 vezes 10 elevado a 9 e 1 microcoulomb igual a 10 elevado a menos 6 coulombs, o módulo da força é ${force(c.forceN)} newtons, igual sobre as duas cargas. Se a distância dobrar, a força cai a um quarto: ${force(c.forceAtDoubleN)} newtons.`;
  },
  draw(r, params, progress) {
    const { q1, q2, d } = params;
    const c = computeCoulomb(q1, q2, d);
    const mobile = r.width < 560;
    r.title("LEI DE COULOMB", "F = k₀·|q₁·q₂|/d² · k₀ = 9×10⁹ N·m²/C²");
    r.fit(-3.5, 4.5, mobile ? 5.9 : 6.3);
    r.board(8.6, 4.6);

    // Trilho isométrico ao longo do eixo x do mundo.
    r.box(-3.3, -0.22, 0, 6.6, 0.44, 0.18, TEAL);
    for (let x = -2.9; x <= 2.91; x += 0.725) {
      const a = r.P(x, -0.22, 0.19), b = r.P(x, 0.22, 0.19);
      r.line(a, b, "rgba(255,250,240,.65)", 2);
    }

    // Separação desenhada normalizada (d real vai no rótulo da cota).
    const sep = 1.9 + ((d - 0.1) / 0.9) * 2.9; // d=0,1→1,9 · d=1,0→4,8
    const zc = 0.92; // altura dos centros
    const centers = [r.P(-sep / 2, 0, zc), r.P(sep / 2, 0, zc)];
    const charges = [q1, q2];
    const radius = q => (mobile ? 15 : 21) + Math.abs(q) * (mobile ? 1.6 : 2.6);
    const radii = charges.map(radius);

    // Direção do trilho na tela e perpendicular (para cota e setas).
    const dx = centers[1][0] - centers[0][0];
    const dy = centers[1][1] - centers[0][1];
    const sepPx = Math.hypot(dx, dy) || 1;
    const ux = dx / sepPx, uy = dy / sepPx;
    let px = -uy, py = ux;
    if (py < 0) { px = -px; py = -py; } // perpendicular apontando p/ baixo

    const inF = easeOutCubic(clamp(progress / 0.18, 0, 1));
    const size = mobile ? 12 : 15;

    // Sombras, suportes e esferas.
    charges.forEach((q, i) => {
      const ctr = centers[i], rad = radii[i] * (0.6 + 0.4 * inF);
      const foot = r.P(i === 0 ? -sep / 2 : sep / 2, 0, 0.2);
      r.ctx.save();
      r.ctx.fillStyle = "rgba(10,35,66,.16)";
      r.ctx.beginPath();
      r.ctx.ellipse(foot[0], foot[1] + 4, rad * 0.95, rad * 0.3, 0, 0, Math.PI * 2);
      r.ctx.fill();
      r.ctx.restore();
      r.line([ctr[0], ctr[1] + rad * 0.55], foot, NAVY, mobile ? 3 : 4);
      const fill = q > 0 ? CORAL : q < 0 ? BLUE : GRAY;
      r.circle(ctr[0], ctr[1], rad, fill, NAVY, 2.4);
      r.circle(ctr[0] - rad * 0.34, ctr[1] - rad * 0.36, rad * 0.3,
        "rgba(255,255,255,.55)", null);
      plain(r, q > 0 ? "+" : q < 0 ? "−" : "0", ctr[0], ctr[1] + 1,
        rad * 1.05);
      if (inF > 0.7)
        r.text(`q${i === 0 ? "₁" : "₂"} = ${charge(q)}`,
          clamp(ctr[0] + (i === 0 ? -1 : 1) * (mobile ? 26 : 34), 58, r.width - 58),
          Math.max(r.titleSafe() + 13, ctr[1] - rad - (mobile ? 13 : 17)),
          size, "center", 900, q > 0 ? "#c7432f" : q < 0 ? "#1d5c96" : "#5b6b7a");
    });

    // Cota da distância, abaixo dos centros (perpendicular ao trilho).
    if (inF > 0.7) {
      const off = (mobile ? 40 : 56);
      const a = [centers[0][0] + px * off, centers[0][1] + py * off];
      const b = [centers[1][0] + px * off, centers[1][1] + py * off];
      r.line(centers[0], a, "rgba(10,35,66,.35)", 1.6, [4, 4]);
      r.line(centers[1], b, "rgba(10,35,66,.35)", 1.6, [4, 4]);
      r.line(a, b, NAVY, 2);
      [a, b].forEach(p => r.line(
        [p[0] - px * 6, p[1] - py * 6], [p[0] + px * 6, p[1] + py * 6],
        NAVY, 2));
      r.text(`d = ${num(d)} m`,
        clamp((a[0] + b[0]) / 2 + px * 16, 52, r.width - 52),
        (a[1] + b[1]) / 2 + py * 16, size, "center", 900, NAVY);
    }

    // Setas de força (passo 2): acima das esferas, sentidos conforme os
    // sinais; comprimento esquemático ∝ √F com teto (declarado na nota).
    const forceIn = easeOutCubic(clamp((progress - 0.27) / 0.16, 0, 1));
    if (forceIn > 0.02 && !c.neutral) {
      const cap = mobile ? 62 : 96;
      const len = Math.min(cap, 20 + 88 * Math.sqrt(c.forceN)) * forceIn;
      // Alturas escalonadas: na atração as setas se cruzam em projeção
      // sem colidir, mesmo com a separação desenhada pequena.
      const ups = mobile ? [30, 48] : [42, 62];
      charges.forEach((q, i) => {
        // q₁ à esquerda: atração → +u; repulsão → −u. q₂: o contrário.
        const dir = (i === 0 ? 1 : -1) * (c.attractive ? 1 : -1);
        const base = [centers[i][0] - px * ups[i], centers[i][1] - py * ups[i]];
        const start = [base[0] + ux * dir * (radii[i] * 0.2),
          base[1] + uy * dir * (radii[i] * 0.2)];
        let tip = [start[0] + ux * dir * len, start[1] + uy * dir * len];
        tip = [clamp(tip[0], 22, r.width - 22),
          Math.max(r.titleSafe() + 10, tip[1])];
        arrow(r, start, tip, "#b57f04", mobile ? 4 : 5.5);
      });
      if (forceIn > 0.7)
        r.text(`F = ${force(c.forceN)} N · ${nature(c)}`,
          mobile ? 14 : r.width / 2, r.height - (mobile ? 86 : 96),
          mobile ? 12.5 : 16, mobile ? "left" : "center", 900, "#8a6103");
    } else if (forceIn > 0.7 && c.neutral) {
      r.text(mobile ? "F = 0 (carga nula)" : "F = 0 · carga nula, sem força",
        r.width / 2, r.height - (mobile ? 86 : 96),
        mobile ? 12.5 : 16, "center", 900, "#5b6b7a");
    }

    // Barras F(d) × F(2d) no passo do inverso do quadrado (canto
    // inferior direito, acima da equação final).
    const barsIn = easeOutCubic(clamp((progress - 0.52) / 0.16, 0, 1));
    if (barsIn > 0.02 && !c.neutral) {
      const w = mobile ? 92 : 150, barH = mobile ? 15 : 19, gap = mobile ? 24 : 32;
      const x = r.width - w - (mobile ? 12 : 24);
      const y = r.height - (mobile ? 140 : 158);
      [["F(d)", 1], ["F(2d)", 0.25]].forEach(([label, frac], i) => {
        const by = y + i * gap;
        const reveal = i === 0 ? 1 : barsIn;
        r.ctx.save();
        r.ctx.fillStyle = "rgba(255,250,240,.8)";
        r.ctx.fillRect(x - 4, by - 3, w + 8, barH + 6);
        r.ctx.fillStyle = "rgba(10,35,66,.12)";
        r.ctx.fillRect(x, by, w, barH);
        r.ctx.fillStyle = i === 0 ? NAVY : CORAL;
        r.ctx.fillRect(x, by, w * frac * reveal, barH);
        r.ctx.strokeStyle = "rgba(10,35,66,.45)";
        r.ctx.strokeRect(x, by, w, barH);
        r.ctx.restore();
        r.text(label, x - 8, by + barH / 2, mobile ? 11.5 : 13.5,
          "right", 900);
        if (reveal > 0.6)
          r.textPlain(i === 0 ? `${force(c.forceN)} N` : `${force(c.forceAtDoubleN)} N`,
            x + w / 2, by + barH / 2,
            mobile ? 11 : 12.5, "center", 850,
            frac * reveal > 0.42 ? "#ffffff" : NAVY);
      });
      if (barsIn > 0.6)
        r.text("dobrar d → F/4", x + w, y + gap + barH + 13,
          mobile ? 11 : 12.5, "right", 800, "#5b6b7a");
    }

    if (progress > 0.88) {
      let eq;
      if (c.neutral) {
        eq = mobile ? "F = 0 N · carga nula"
          : "q = 0 → F = 0 N · sem força elétrica";
      } else if (mobile) {
        eq = `F = ${force(c.forceN)} N · ${nature(c)}`;
      } else if (r.width >= 760) {
        eq = `F = 9×10⁹·|(${num(q1, 0)})(${num(q2, 0)})|×10⁻¹²/(${num(d)})² = ${force(c.forceN)} N · ${nature(c)}`;
      } else {
        eq = `F = k₀|q₁q₂|/d² = ${force(c.forceN)} N · ${nature(c)}`;
      }
      r.text(eq, r.width / 2, r.height - 34, mobile ? 16.5 : 25, "center", 900);
    }
  },
};
