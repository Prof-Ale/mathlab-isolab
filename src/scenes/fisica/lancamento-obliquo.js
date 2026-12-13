// Cena de Física — Lançamento oblíquo (projétil).
// Contrato: mathlab.iso/1. Hipóteses declaradas: sem resistência do ar,
// solo plano, lançamento e pouso na mesma altura, g = 9,8 m/s².
// A trajetória é desenhada num painel frontal sobre o tabuleiro-palco,
// com a mesma escala nos dois eixos: a parábola e o ângulo θ são os
// verdadeiros. O painel reescala para caber (o alcance pode passar de
// 160 m), mas todos os rótulos mostram os valores reais.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

export const G = 9.8; // m/s²

/** Componentes de v0, tempo de voo, alcance e altura máxima.
 *  vx é constante (sem ar); vy zera no topo e inverte na descida. */
export function computeProjectile(v0, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  const vx = v0 * Math.cos(rad);
  const vy = v0 * Math.sin(rad);
  return {
    vx,
    vy,
    flightTimeS: (2 * vy) / G,
    rangeM: (v0 * v0 * Math.sin(2 * rad)) / G,
    maxHeightM: (vy * vy) / (2 * G),
  };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const CORAL = "#ef6f5c";
const PLATE = "#10315c";
const CREAM = "#fffaf0";

export const projectileScene = {
  contract: "mathlab.iso/1",
  id: "fisica-lancamento-obliquo",
  area: "Física",
  group: "Mecânica",
  subject: "Cinemática",
  title: "Lançamento oblíquo",
  subtitle: "a parábola do projétil: alcance, altura e tempo de voo",
  parameters: [
    { id: "v0", label: "Velocidade inicial v0", min: 10, max: 40, step: 2, default: 20, unit: "m/s" },
    { id: "theta", label: "Ângulo de lançamento θ", min: 15, max: 75, step: 5, default: 45, unit: "°" },
  ],
  note: "Hipóteses: sem resistência do ar, solo plano, lançamento e pouso na mesma altura, g = 9,8 m/s². O painel reescala a trajetória para caber na tela; os valores escritos são os reais.",
  steps: [
    { id: "decomposicao", title: "Decompor v0 em vx e vy" },
    { id: "altura-maxima", title: "Subida e altura máxima" },
    { id: "tempo-voo", title: "Tempo de voo" },
    { id: "alcance", title: "Alcance e o ângulo de 45°" },
  ],
  legend: [
    { color: GOLD, label: "trajetória e vetor v0" },
    { color: TEAL, label: "componentes vx e vy" },
    { color: CORAL, label: "projétil e altura máxima H" },
    { color: PLATE, label: "painel: plano do lançamento" },
  ],
  stepContent(params, i) {
    const { v0, theta } = params;
    const p = computeProjectile(v0, theta);
    return [
      {
        title: "Decompor v0 em vx e vy",
        text: `O lançador dispara com v0 = ${fmt(v0, 0)} m/s a θ = ${fmt(theta, 0)}°. Essa velocidade se decompõe em vx, horizontal, e vy, vertical. Sem resistência do ar, vx fica constante o voo inteiro; quem muda é vy, puxada pela gravidade.`,
        formula: `vx = v0·cosθ = <strong>${fmt(p.vx)} m/s</strong> · vy = v0·senθ = <strong>${fmt(p.vy)} m/s</strong>`,
      },
      {
        title: "Subida e altura máxima",
        text: `Na subida, a gravidade freia vy até ela zerar no topo da parábola — ali o projétil só tem velocidade horizontal. A altura máxima depende só de vy e de g.`,
        formula: `no topo vy = 0 · H = vy²/(2g) = <strong>${fmt(p.maxHeightM)} m</strong>`,
      },
      {
        title: "Tempo de voo",
        text: `Subir leva vy/g segundos e descer leva o mesmo tempo, pois o pouso é na mesma altura do lançamento. O tempo total de voo é o dobro do tempo de subida.`,
        formula: `T = 2·vy/g = 2 × ${fmt(p.vy)}/9,8 = <strong>${fmt(p.flightTimeS)} s</strong>`,
      },
      {
        title: "Alcance e o ângulo de 45°",
        text: `Enquanto voa, o projétil avança com vx constante: o alcance é vx vezes o tempo de voo. Para a mesma v0, o alcance é máximo a 45° — ângulos complementares (30° e 60°, por exemplo) dão o mesmo alcance, um mais alto e outro mais rasante.`,
        formula: `R = v0²·sen(2θ)/g = <strong>${fmt(p.rangeM)} m</strong>${theta === 45 ? " · alcance máximo para esta v0" : ""}`,
      },
    ][i];
  },
  describe(params) {
    const { v0, theta } = params;
    const p = computeProjectile(v0, theta);
    return `Painel azul-marinho sobre um tabuleiro, com um lançador no canto esquerdo disparando um projétil a ${fmt(v0, 0)} metros por segundo, com ângulo de ${fmt(theta, 0)} graus. O vetor velocidade inicial se decompõe em componente horizontal de ${fmt(p.vx)} metros por segundo e vertical de ${fmt(p.vy)} metros por segundo. A trajetória parabólica dourada sobe até a altura máxima de ${fmt(p.maxHeightM)} metros, onde a velocidade vertical é zero, e pousa a ${fmt(p.rangeM)} metros do lançamento, após ${fmt(p.flightTimeS)} segundos de voo, sem resistência do ar e com gravidade de 9,8 metros por segundo ao quadrado.`;
  },
  draw(r, params, progress) {
    const { v0, theta } = params;
    const p = computeProjectile(v0, theta);
    r.title("LANÇAMENTO OBLÍQUO", "sem resistência do ar · g = 9,8 m/s²");
    const mobile = r.width < 560;
    // Tabuleiro isométrico como palco; o lançamento vive no painel frontal.
    r.fit(-3.6, 4.4, 6.4);
    r.board(9.5, 5.6);

    const py = r.titleSafe() + 10;
    const ph = r.height - py - 76;
    const pw = Math.min(r.width * (mobile ? 0.94 : 0.84), ph * 1.85);
    const px = (r.width - pw) / 2;
    const ctx = r.ctx;
    // Pés do painel sobre o tabuleiro.
    r.line([px + pw * 0.22, py + ph - 2], [px + pw * 0.17, py + ph + 24], NAVY, 6);
    r.line([px + pw * 0.78, py + ph - 2], [px + pw * 0.83, py + ph + 24], NAVY, 6);
    ctx.save();
    ctx.shadowColor = "rgba(10,35,66,.25)";
    ctx.shadowBlur = 16; ctx.shadowOffsetY = 7;
    ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 16);
    ctx.fillStyle = PLATE; ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 16);
    ctx.strokeStyle = "rgba(255,250,240,.35)"; ctx.lineWidth = 2; ctx.stroke();

    // Escala única (px por metro) nos dois eixos: parábola e θ verdadeiros.
    // Margens: topo p/ rótulos, base p/ cota do alcance, lados p/ lançador/alvo.
    const gy = py + ph - (mobile ? 40 : 46); // solo dentro do painel
    const availW = pw - (mobile ? 92 : 124);
    const availH = gy - py - (mobile ? 40 : 48);
    const scale = Math.min(availW / p.rangeM, availH / Math.max(p.maxHeightM, 0.01));
    const trajW = p.rangeM * scale;
    const trajH = p.maxHeightM * scale;
    const ox = px + (pw - trajW) / 2; // origem (lançamento), trajetória centrada
    const lx = ox + trajW;            // pouso
    const apex = [ox + trajW / 2, gy - trajH];
    // Ponto da parábola: s = fração do alcance; y = 4·H·s·(1−s).
    const Q = s => [ox + trajW * s, gy - 4 * trajH * s * (1 - s)];

    // Solo do painel, com hachuras.
    r.line([px + 14, gy], [px + pw - 14, gy], CREAM, 2.6);
    for (let x = px + 26; x < px + pw - 20; x += 26)
      r.line([x, gy + 2], [x - 8, gy + 11], "rgba(255,250,240,.45)", 1.8);

    // Fração do voo: topo (s = 0,5) chega no passo 2, pouso no passo 4.
    const f = progress < 0.33
      ? 0.5 * clamp((progress - 0.08) / 0.25, 0, 1)
      : 0.5 + 0.5 * clamp((progress - 0.33) / 0.5, 0, 1);
    const reveal = easeOutCubic(clamp(progress / 0.2, 0, 1));

    // Trajetória completa (tracejada, o plano) e trecho já voado (sólido).
    if (reveal > 0.02) {
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const q = Q(i / 60);
        i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
      }
      ctx.strokeStyle = `rgba(233,169,12,${0.38 * reveal})`;
      ctx.lineWidth = mobile ? 2.5 : 3;
      ctx.setLineDash([7, 6]);
      ctx.stroke();
      ctx.restore();
    }
    if (f > 0.005) {
      ctx.save();
      ctx.beginPath();
      const n = Math.max(2, Math.round(60 * f));
      for (let i = 0; i <= n; i++) {
        const q = Q((i / n) * f);
        i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
      }
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = mobile ? 4 : 5;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();
    }

    // Cota da altura máxima: vertical tracejada do topo ao solo.
    if (reveal > 0.3) {
      r.line(apex, [apex[0], gy], "rgba(255,179,163,.85)", 2, [6, 5]);
      r.circle(apex[0], apex[1], mobile ? 5 : 6.5, CORAL, CREAM, 2.5);
      const hLabel = `H = ${fmt(p.maxHeightM)} m`;
      if (trajH < 74) {
        // Trajetória rasante: rótulo acima do topo, sem esmagar no solo.
        r.textPlain(hLabel, apex[0], Math.max(apex[1] - 18, py + 18),
          mobile ? 13 : 15, "center", 900, "#ffb3a3");
      } else {
        // Dentro da parábola, à esquerda da cota, o fundo é livre.
        if (mobile)
          r.textPlain(hLabel, apex[0] + 10, gy - trajH / 2, 13, "left", 900, "#ffb3a3");
        else
          r.textPlain(hLabel, apex[0] - 10, gy - trajH / 2, 15, "right", 900, "#ffb3a3");
        if (!mobile)
          r.textPlain("vy = 0 no topo", apex[0] + 12, apex[1] - 4, 13.5, "left", 800,
            "rgba(255,250,240,.9)");
      }
    }

    // Cota do alcance, abaixo do solo.
    if (reveal > 0.3) {
      const cy = gy + (mobile ? 24 : 28);
      r.line([ox, cy], [lx, cy], TEAL, 2.4);
      r.line([ox, cy - 6], [ox, cy + 6], TEAL, 2.4);
      r.line([lx, cy - 6], [lx, cy + 6], TEAL, 2.4);
      r.textPlain(`R = ${fmt(p.rangeM)} m`, (ox + lx) / 2, cy + (mobile ? 14 : 16),
        mobile ? 13.5 : 15.5, "center", 900, "#7fe0d2");
    }

    // Lançador na origem: base, roda e cano inclinado a θ.
    const rad = (theta * Math.PI) / 180;
    const dir = [Math.cos(rad), -Math.sin(rad)];
    ctx.save();
    ctx.beginPath(); ctx.roundRect(ox - (mobile ? 34 : 42), gy - 16, mobile ? 40 : 50, 16, 5);
    ctx.fillStyle = "#33506e"; ctx.fill();
    ctx.strokeStyle = "rgba(255,250,240,.5)"; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.restore();
    r.circle(ox - (mobile ? 18 : 22), gy - 4, mobile ? 7 : 9, NAVY, CREAM, 2.5);
    const barrel = mobile ? 34 : 44;
    r.line([ox - dir[0] * 6, gy - dir[1] * 6],
      [ox + dir[0] * barrel, gy + dir[1] * barrel], CREAM, mobile ? 9 : 11);

    // Vetor v0 a partir da boca do cano, com componentes vx/vy tracejadas.
    const vecIn = easeOutCubic(clamp((progress - 0.02) / 0.18, 0, 1));
    if (vecIn > 0.02) {
      const vLen = (mobile ? 52 : 72) * (0.55 + 0.45 * (v0 / 40)) * vecIn;
      const tip = [ox + dir[0] * (barrel + vLen), gy + dir[1] * (barrel + vLen)];
      const base = [ox + dir[0] * barrel, gy + dir[1] * barrel];
      // Componentes projetadas a partir da origem do vetor.
      r.line(base, [tip[0], base[1]], TEAL, 2.4, [6, 5]);
      r.line([tip[0], base[1]], tip, TEAL, 2.4, [6, 5]);
      r.line(base, tip, GOLD, mobile ? 4 : 5);
      const perp = [-dir[1], dir[0]];
      for (const sign of [-1, 1])
        r.line(tip, [tip[0] - 13 * dir[0] + sign * 6 * perp[0],
                     tip[1] - 13 * dir[1] + sign * 6 * perp[1]], GOLD, mobile ? 3.5 : 4.5);
      if (vecIn > 0.6) {
        const fs = mobile ? 12.5 : 14.5;
        r.textPlain(`v0 = ${fmt(v0, 0)} m/s`,
          clamp(tip[0] + 8, px + 58, px + pw - 58), Math.max(tip[1] - 14, py + 16),
          fs, "center", 900, "#ffd34d");
        // Ângulo rasante: a componente vx fica junto ao solo, então o
        // rótulo vai acima da tracejada para não cair sobre o chão.
        r.textPlain(`vx = ${fmt(p.vx)}`,
          clamp((base[0] + tip[0]) / 2, px + 44, px + pw - 44),
          theta < 30 ? base[1] - 15 : base[1] + 16,
          fs - 1, "center", 850, "#7fe0d2");
        r.textPlain(`vy = ${fmt(p.vy)}`,
          clamp(tip[0] + (mobile ? 34 : 42), px + 44, px + pw - 44),
          (base[1] + tip[1]) / 2 + (mobile ? 20 : 0), fs - 1, "center", 850, "#7fe0d2");
        // Arco do ângulo θ entre o solo e a direção do lançamento.
        const arcR = mobile ? 40 : 52;
        ctx.save();
        ctx.beginPath();
        ctx.arc(ox, gy, arcR, -rad, 0);
        ctx.strokeStyle = "rgba(255,250,240,.9)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
        const mid = rad / 2;
        r.textPlain(`θ = ${fmt(theta, 0)}°`,
          ox + Math.cos(mid) * (arcR + (mobile ? 20 : 26)),
          gy - Math.sin(mid) * (arcR + (mobile ? 20 : 26)),
          fs, "center", 900, CREAM);
      }
    }

    // Alvo no ponto de pouso e o projétil percorrendo a parábola.
    r.line([lx - 9, gy], [lx + 9, gy], CORAL, 4);
    const pos = Q(f);
    r.circle(pos[0], pos[1], mobile ? 7.5 : 9.5, CORAL, CREAM, 3);
    if (progress > 0.55 && progress <= 0.88 && !mobile)
      r.textPlain(`t = ${fmt(f * p.flightTimeS)} s de ${fmt(p.flightTimeS)} s`,
        clamp(pos[0], px + 86, px + pw - 86), Math.max(pos[1] - 26, py + 16),
        13.5, "center", 850, "rgba(255,250,240,.92)");

    if (progress > 0.88) {
      const eq = mobile
        ? `R=${fmt(p.rangeM)} m · H=${fmt(p.maxHeightM)} m · T=${fmt(p.flightTimeS)} s`
        : `R = ${fmt(p.rangeM)} m · H = ${fmt(p.maxHeightM)} m · T = ${fmt(p.flightTimeS)} s`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 18 : 28, "center", 900);
    }
  },
};
