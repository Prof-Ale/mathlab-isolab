// Cena de Física — Potencial elétrico e DDP (diferença de potencial).
// Contrato: mathlab.iso/1. Convenções declaradas: carga puntiforme Q,
// k₀ = 9×10⁹ N·m²/C² (valor arredondado usual no ensino médio),
// referencial V = 0 no infinito, V = k₀·Q/d com o sinal de Q.
// ΔV = VB − VA; trabalho do CAMPO τ = q·(VA − VB) = −q·ΔV;
// energia potencial U = q·V. Painel frontal sobre o tabuleiro-palco:
// os círculos são as equipotenciais (escala radial normalizada para
// caber; os rótulos mostram distâncias e potenciais reais).
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

export const K0 = 9e9; // N·m²/C², valor declarado da cena

/** Potencial de carga puntiforme e trabalho do campo de A para B.
 *  Entradas: Q e q em μC (convertidos explicitamente para C),
 *  distâncias em metros. Retorna VA, VB e ΔV = VB − VA em volts,
 *  τ = q·(VA − VB) em joules (trabalho do campo) e UA, UB = q·V. */
export function computePotential(qMicroC, dAM, dBM, qTestMicroC) {
  const Q = qMicroC * 1e-6; // μC → C
  const q = qTestMicroC * 1e-6; // μC → C
  const vA = (K0 * Q) / dAM;
  const vB = (K0 * Q) / dBM;
  const deltaV = vB - vA;
  const workJ = q * (vA - vB); // = −q·ΔV
  return {
    k0: K0, qMicroC, dAM, dBM, qTestMicroC,
    vA, vB, deltaV, workJ, uA: q * vA, uB: q * vB,
  };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";

/** Número pt-BR sem zeros à direita, menos tipográfico: −0,50 → "−0,5". */
function num(v, digits = 2) {
  let s = fmt(v, digits);
  if (s.includes(",")) s = s.replace(/0+$/, "").replace(/,$/, "");
  return s.replace("-", "−");
}

/** Potencial legível: 180000 V → "180 kV"; 7500 V → "7,5 kV"; 0 → "0 V". */
function volt(v) {
  if (v === 0) return "0 V";
  if (Math.abs(v) >= 1000) return `${num(v / 1000, 1)} kV`;
  return `${num(v, 0)} V`;
}

/** Com sinal explícito: +0,09 / −0,09 / 0. */
function signed(v, digits = 2) {
  if (v === 0) return "0";
  return (v > 0 ? "+" : "−") + num(Math.abs(v), digits);
}

/** Trabalho em joules com casas conforme a ordem de grandeza. */
function joules(w) {
  const a = Math.abs(w);
  const digits = a === 0 || a >= 0.1 ? 2 : a >= 0.01 ? 3 : 4;
  return `${signed(w, digits)} J`;
}

/** Segmento com ponta de seta opcional, crescendo com f (0..1). */
function seg(r, a, b, color, width, f = 1, dash = [], head = false) {
  if (f <= 0.01) return;
  const tip = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  r.line(a, tip, color, width, dash);
  if (!head || f <= 0.85) return;
  const dx = tip[0] - a[0], dy = tip[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (len < 3) return;
  const ux = dx / len, uy = dy / len;
  const h = Math.min(12, len * 0.4);
  r.poly([
    [tip[0] - ux * h - uy * h * 0.45, tip[1] - uy * h + ux * h * 0.45],
    [tip[0] - ux * h + uy * h * 0.45, tip[1] - uy * h - ux * h * 0.45],
    tip,
  ], color, null);
}

export const potentialScene = {
  contract: "mathlab.iso/1",
  id: "fisica-potencial-ddp",
  area: "Física",
  group: "Eletricidade",
  subject: "Potencial elétrico e DDP",
  title: "Potencial e DDP",
  subtitle: "V = k₀·Q/d · ΔV = VB − VA · τ = q·(VA − VB)",
  parameters: [
    { id: "Q", label: "Carga fonte Q", min: -8, max: 8, step: 0.5, default: 4, unit: "μC" },
    { id: "dA", label: "Distância do ponto A", min: 0.1, max: 0.6, step: 0.05, default: 0.2, unit: "m" },
    { id: "dB", label: "Distância do ponto B", min: 0.1, max: 0.8, step: 0.05, default: 0.4, unit: "m" },
    { id: "q", label: "Carga de prova q", min: -4, max: 4, step: 0.5, default: 1, unit: "μC" },
  ],
  note: "Hipóteses e convenções: carga fonte puntiforme Q; k₀ = 9×10⁹ N·m²/C² (valor arredondado declarado); μC convertido para C (1 μC = 10⁻⁶ C); referencial V = 0 no infinito, logo V = k₀·Q/d carrega o sinal de Q. ΔV = VB − VA. O trabalho τ = q·(VA − VB) = −q·ΔV é o do CAMPO ao levar q de A para B; a energia potencial é U = q·V. O painel é frontal e a escala radial é normalizada para caber — os rótulos mostram os valores reais.",
  steps: [
    { id: "potencial-ponto", title: "Potencial num ponto" },
    { id: "equipotenciais", title: "Superfícies equipotenciais" },
    { id: "ddp", title: "DDP entre A e B" },
    { id: "trabalho", title: "Trabalho do campo τ = q·(VA − VB)" },
  ],
  legend: [
    { color: CORAL, label: "carga fonte Q (azul se negativa)" },
    { color: "#b57f04", label: "equipotencial de A (VA)" },
    { color: TEAL, label: "equipotencial de B (VB)" },
    { color: GOLD, label: "carga de prova q, de A para B" },
    { color: NAVY, label: "raio com os pontos A e B" },
  ],
  stepContent(params, i) {
    const { Q, dA, dB, q } = params;
    const c = computePotential(Q, dA, dB, q);
    const workWord = c.workJ > 0
      ? "τ positivo: é o campo quem realiza trabalho — q perde energia potencial (U diminui) ao ir de A para B"
      : c.workJ < 0
        ? "τ negativo: o campo se opõe ao deslocamento — um agente externo precisa realizar trabalho e q ganha energia potencial (U aumenta)"
        : "τ nulo: ou q = 0, ou VA = VB (mesma equipotencial), e a energia potencial não muda";
    return [
      {
        title: "Potencial num ponto",
        text: `A carga fonte Q = ${signed(Q, 1)} μC = ${signed(Q, 1)}×10⁻⁶ C cria, a uma distância d, o potencial V = k₀·Q/d, com k₀ = 9×10⁹ N·m²/C² e V = 0 no infinito. O sinal de V é o sinal de Q. No ponto A, a ${num(dA)} m da fonte, o potencial vale ${volt(c.vA)}.`,
        formula: `VA = 9×10⁹·(${signed(Q, 1)}×10⁻⁶)/${num(dA)} = <strong>${volt(c.vA)}</strong>`,
      },
      {
        title: "Superfícies equipotenciais",
        text: `Todos os pontos à mesma distância de Q têm o mesmo potencial: são as equipotenciais, círculos neste corte (esferas no espaço). Sobre uma equipotencial, ΔV = 0 e o campo não realiza trabalho. Em B, a ${num(dB)} m, VB = ${volt(c.vB)} — ${Math.abs(c.vB) < Math.abs(c.vA) ? "mais perto de zero que VA, pois B está mais longe" : Math.abs(c.vB) > Math.abs(c.vA) ? "mais afastado de zero que VA, pois B está mais perto" : "igual a VA, pois as distâncias são iguais"}.`,
        formula: `VB = 9×10⁹·(${signed(Q, 1)}×10⁻⁶)/${num(dB)} = <strong>${volt(c.vB)}</strong>`,
      },
      {
        title: "DDP entre A e B",
        text: `O que importa para mover cargas é a diferença de potencial, a DDP: ΔV = VB − VA = ${volt(c.deltaV)}. É a mesma ideia da pilha: uma pilha de 1,5 V mantém 1,5 V de DDP entre seus terminais, e é essa diferença que empurra as cargas pelo circuito. Aqui os valores são milhares de vezes maiores porque a carga está concentrada perto dos pontos.`,
        formula: `ΔV = VB − VA = ${volt(c.vB)} − (${volt(c.vA)}) = <strong>${volt(c.deltaV)}</strong>`,
      },
      {
        title: "Trabalho do campo τ = q·(VA − VB)",
        text: `Levando a carga de prova q = ${signed(q, 1)} μC de A para B, o trabalho do campo é τ = q·(VA − VB) = −q·ΔV = ${joules(c.workJ)}: ${workWord}. A energia potencial muda de UA = q·VA = ${joules(c.uA)} para UB = q·VB = ${joules(c.uB)}, e τ = UA − UB confere a conta.`,
        formula: `τ = (${signed(q, 1)}×10⁻⁶)·(${volt(c.vA)} − (${volt(c.vB)})) = <strong>${joules(c.workJ)}</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { Q, dA, dB, q } = params;
    const c = computePotential(Q, dA, dB, q);
    return `Painel frontal sobre o tabuleiro isométrico com a carga fonte Q igual a ${signed(Q, 1)} microcoulombs no centro de círculos equipotenciais concêntricos. O ponto A está a ${num(dA)} metros da fonte, sobre a equipotencial de potencial VA igual a ${volt(c.vA)}, e o ponto B a ${num(dB)} metros, com VB igual a ${volt(c.vB)}, usando k₀ igual a 9 vezes 10 elevado a 9 e potencial zero no infinito. A diferença de potencial de A para B é ΔV igual a ${volt(c.deltaV)}. Uma carga de prova q igual a ${signed(q, 1)} microcoulombs viaja de A para B ao longo de um raio, e o trabalho realizado pelo campo é τ igual a ${joules(c.workJ)}, ${c.workJ > 0 ? "positivo, com perda de energia potencial" : c.workJ < 0 ? "negativo, com ganho de energia potencial" : "nulo"}.`;
  },
  draw(r, params, progress) {
    const { Q, dA, dB, q } = params;
    const c = computePotential(Q, dA, dB, q);
    const mobile = r.width < 560;
    r.title("POTENCIAL E DDP", "V = k₀·Q/d · τ = q·(VA − VB)");
    r.fit(-3.7, 4.3, 6.25);
    r.board(9, 4.8);

    // Painel frontal: abaixo da faixa do título, acima da equação final.
    const left = mobile ? 18 : 46;
    const right = r.width - left;
    const top = r.titleSafe() + (mobile ? 12 : 20);
    const bottom = r.height - (mobile ? 62 : 76);
    const ctx = r.ctx;
    const size = mobile ? 11.5 : 15;

    // Centro da fonte e escala radial normalizada: o maior dos dois
    // raios (dA, dB) ocupa maxR; sobra faixa à direita p/ os rótulos.
    const cx = left + (right - left) * 0.4;
    const cy = (top + bottom) / 2;
    const maxR = Math.min((bottom - top) / 2 - (mobile ? 14 : 20),
      (right - left) * 0.35);
    const scale = maxR / Math.max(dA, dB);
    const rA = Math.max(dA * scale, 12);
    const rB = Math.max(dB * scale, 12);
    // Raio onde moram A, B e a viagem de q: para cima e à direita.
    const ang = -0.62;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const pA = [cx + ux * rA, cy + uy * rA];
    const pB = [cx + ux * rB, cy + uy * rB];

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

    // Equipotenciais fracas intermediárias (passo 2), só referência.
    const eqIn = easeOutCubic(clamp((progress - 0.27) / 0.16, 0, 1));
    if (eqIn > 0) {
      ctx.save(); ctx.globalAlpha = 0.55 * eqIn;
      [0.3, 0.5, 0.7, 0.88].forEach(f => {
        const rad = maxR * f;
        if (Math.abs(rad - rA) < 7 || Math.abs(rad - rB) < 7) return;
        r.circle(cx, cy, rad, null, "rgba(90,115,130,.5)", 1.6);
      });
      ctx.restore();
    }

    // Equipotenciais de A (dourada) e de B (teal), com preenchimento leve.
    const aIn = easeOutCubic(clamp((progress - 0.05) / 0.16, 0, 1));
    const bIn = easeOutCubic(clamp((progress - 0.33) / 0.16, 0, 1));
    if (bIn > 0) {
      ctx.save(); ctx.globalAlpha = bIn;
      r.circle(cx, cy, rB, "rgba(21,154,140,.07)", TEAL, mobile ? 2.6 : 3.4);
      ctx.restore();
    }
    if (aIn > 0) {
      ctx.save(); ctx.globalAlpha = aIn;
      r.circle(cx, cy, rA, "rgba(233,169,12,.10)", "#b57f04", mobile ? 2.6 : 3.4);
      ctx.restore();
    }

    // Setinhas radiais do campo: saem de Q > 0, entram em Q < 0.
    if (Q !== 0 && eqIn > 0) {
      const dir = Q > 0 ? 1 : -1;
      [0.5, 1.25, 2.0, 2.75, 3.5, 4.25, 5.0, 5.75].forEach(a => {
        if (Math.abs(a - (ang + Math.PI * 2)) < 0.45) return; // longe do raio AB
        const vx = Math.cos(a), vy = Math.sin(a);
        const r0 = Math.min(rA, rB) * 0.45 + 14;
        const r1 = Math.min(r0 + (mobile ? 20 : 30), maxR - 4);
        if (r1 - r0 < 10) return;
        const p0 = [cx + vx * (dir > 0 ? r0 : r1), cy + vy * (dir > 0 ? r0 : r1)];
        const p1 = [cx + vx * (dir > 0 ? r1 : r0), cy + vy * (dir > 0 ? r1 : r0)];
        seg(r, p0, p1, "rgba(10,35,66,.45)", 2, eqIn, [], true);
      });
    }

    // Raio da fonte até o ponto mais distante, com A e B marcados.
    const far = Math.max(rA, rB);
    seg(r, [cx, cy], [cx + ux * far, cy + uy * far], NAVY, 2.2, aIn, [7, 5]);
    if (aIn > 0.6) r.circle(pA[0], pA[1], mobile ? 5 : 6.5, "#fffaf0", "#b57f04", 3);
    if (bIn > 0.6) r.circle(pB[0], pB[1], mobile ? 5 : 6.5, "#fffaf0", TEAL, 3);

    // Carga de prova q: espera em A e viaja até B no passo do trabalho.
    const travel = easeOutCubic(clamp((progress - 0.72) / 0.18, 0, 1));
    const pq = [pA[0] + (pB[0] - pA[0]) * travel, pA[1] + (pB[1] - pA[1]) * travel];
    if (progress > 0.5) {
      // Trilha do deslocamento já percorrido.
      if (travel > 0.02) r.line(pA, pq, GOLD, mobile ? 3.5 : 5);
      r.circle(pq[0], pq[1], mobile ? 11 : 15, GOLD, NAVY, 2.4);
      r.text(q > 0 ? "+" : q < 0 ? "−" : "0", pq[0], pq[1],
        mobile ? 14 : 19, "center", 900, NAVY);
      r.text(`q = ${signed(q, 1)} μC`, clamp(pq[0] + (mobile ? 30 : 42), left + 44, right - 44),
        clamp(pq[1] + (mobile ? 16 : 20), top + 12, bottom - 12),
        size, "center", 900, "#8a5f02");
    }

    // Carga fonte no centro, cor e sinal conforme Q.
    const srcR = mobile ? 17 : 24;
    r.circle(cx, cy, srcR, Q > 0 ? CORAL : Q < 0 ? BLUE : "#8fa6ad", NAVY, 2.6);
    r.text(Q > 0 ? "+" : Q < 0 ? "−" : "0", cx, cy, mobile ? 20 : 28, "center", 900, "#ffffff");
    ctx.restore(); // fim do recorte ao painel

    // Rótulos (fora do recorte, dentro da tela).
    r.text(`Q = ${signed(Q, 1)} μC`, cx, cy + srcR + (mobile ? 13 : 17),
      size, "center", 900, Q < 0 ? "#1d5a8f" : "#c7432f");
    if (aIn > 0.6) {
      // Rótulo de A à esquerda do ponto, longe do raio e de q.
      r.text(mobile ? `A · ${volt(c.vA)}` : `A · VA = ${volt(c.vA)}`,
        clamp(cx - rA * 0.72, left + 54, right - 54),
        clamp(cy - rA * 0.72 - (mobile ? 10 : 13), top + 12, bottom - 12),
        size, "center", 900, "#8a5f02");
      r.text(`dA = ${num(dA)} m`, clamp(cx + ux * rA * 0.55 - 6, left + 40, right - 40),
        cy + uy * rA * 0.55 + (mobile ? 14 : 17), size - 1, "right", 800, NAVY);
    }
    if (bIn > 0.6) {
      r.text(mobile ? `B · ${volt(c.vB)}` : `B · VB = ${volt(c.vB)}`,
        clamp(pB[0] + (mobile ? 10 : 14), left + 52, right - 52),
        clamp(pB[1] - (mobile ? 16 : 20), top + 12, bottom - 12),
        size, "left", 900, "#0d6e64");
      // dB no trecho externo do raio, se houver espaço entre A e B.
      if (Math.abs(rB - rA) > (mobile ? 44 : 64))
        r.text(`dB = ${num(dB)} m`,
          clamp(cx + ux * ((rA + rB) / 2) + 8, left + 40, right - 40),
          cy + uy * ((rA + rB) / 2) - (mobile ? 12 : 15),
          size - 1, "left", 800, NAVY);
    }
    // Referencial declarado, canto inferior esquerdo do painel.
    r.text("V(∞) = 0", left + 10, bottom - (mobile ? 13 : 16),
      size - 1, "left", 800, "#5b6b7a");

    // Chip do passo em foco, canto superior direito.
    const chipY = top + (mobile ? 12 : 17);
    if (progress > 0.5 && progress < 0.75)
      r.text(`ΔV = ${volt(c.deltaV)}`, right - 10, chipY,
        mobile ? 12.5 : 17, "right", 900, NAVY);
    else if (progress >= 0.75 && progress <= 0.88)
      r.text(`τ = ${joules(c.workJ)}`, right - 10, chipY,
        mobile ? 12.5 : 17, "right", 900, c.workJ < 0 ? "#c7432f" : "#0d6e64");

    if (progress > 0.88) {
      const eq = mobile
        ? `ΔV = ${volt(c.deltaV)} · τ = ${joules(c.workJ)}`
        : `VA = ${volt(c.vA)} · VB = ${volt(c.vB)} · τ = ${joules(c.workJ)}`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 16.5 : 24, "center", 900);
    }
  },
};
