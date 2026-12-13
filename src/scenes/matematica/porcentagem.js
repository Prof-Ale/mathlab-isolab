// Cena de Matemática — Porcentagem numa grade isométrica 10×10.
// Contrato: mathlab.iso/1. Porcentagem é uma fração de denominador 100:
// p% = p/100, e p% de um total é (p/100) × total.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/**
 * Porcentagem como fração, decimal e valor aplicado a um total.
 * fraction e decimal são o mesmo número (p/100) com dois nomes, porque
 * a cena mostra as duas escritas: p% = p/100 = decimal.
 */
export function computePercent(p, total) {
  return {
    fraction: p / 100,
    decimal: p / 100,
    value: (total * p) / 100,
  };
}

/** Garante percentual inteiro 0–100 e total na faixa do slider. */
export function normalizePercentParams(params) {
  return {
    p: clamp(Math.round(params.p), 0, 100),
    total: clamp(Math.round(params.total), 100, 1000),
  };
}

/** Número em pt-BR sem zeros desnecessários: 70 → "70", 52.5 → "52,5". */
function fmtNum(n) {
  const rounded = Math.round(n * 100) / 100;
  return Number.isInteger(rounded) ? fmt(rounded, 0) : fmt(rounded, 1);
}

const PAINTED = "#e9a90c";
const UNPAINTED = "#f3e2ba";
const PLATE = "#10315c";
const NAVY = "#0a2342";

const CELL = 0.62;
const GRID = CELL * 10; // 6,2 unidades de lado
const X0 = -GRID / 2;

export const percentScene = {
  contract: "mathlab.iso/1",
  id: "matematica-porcentagem",
  area: "Matemática",
  group: "Números",
  subject: "Números e operações",
  title: "Porcentagem",
  subtitle: "partes de cada cem",
  parameters: [
    { id: "p", label: "Percentual p", min: 0, max: 100, step: 5, default: 35, unit: "%" },
    { id: "total", label: "Total", min: 100, max: 1000, step: 50, default: 200, unit: "unidades" },
  ],
  normalizeParams: normalizePercentParams,
  note: "Porcentagem é sempre uma comparação com 100: p% significa p partes de cada 100 partes iguais.",
  steps: [
    { id: "todo", title: "O todo em 100 partes" },
    { id: "pintar", title: "Pintar p partes" },
    { id: "escritas", title: "Três escritas do mesmo valor" },
    { id: "aplicar", title: "Aplicar ao total" },
  ],
  legend: [
    { color: PAINTED, label: "partes pintadas (p%)" },
    { color: UNPAINTED, label: "restante da grade" },
    { color: PLATE, label: "placa (o todo)" },
  ],
  stepContent(params, i) {
    const { p, total } = normalizePercentParams(params);
    const c = computePercent(p, total);
    const decimal = fmt(c.decimal, 2);
    return [
      {
        title: "O todo em 100 partes",
        text: "A grade tem 10 fileiras de 10 blocos: são 100 partes iguais. Cada bloco vale 1% do todo.",
        formula: `1 bloco = <strong>1%</strong>`,
      },
      {
        title: "Pintar p partes",
        text: p === 0
          ? "Com p = 0 não pintamos nenhum bloco: 0% é nada do todo."
          : p === 100
            ? "Com p = 100 pintamos a grade inteira: 100% é o todo completo."
            : `Pintamos ${p} dos 100 blocos, fileira por fileira. Cada fileira completa vale 10%.`,
        formula: `${p} de 100 = <strong>${p}%</strong>`,
      },
      {
        title: "Três escritas do mesmo valor",
        text: `O mesmo valor pode ser escrito como porcentagem, como fração de denominador 100 ou como número decimal.`,
        formula: `${p}% = ${p}/100 = <strong>${decimal}</strong>`,
      },
      {
        title: "Aplicar ao total",
        text: `Para achar ${p}% de ${fmtNum(total)}, multiplicamos o decimal pelo total. É pegar ${p} de cada 100 partes iguais de ${fmtNum(total)}.`,
        formula: `${p}% de ${fmtNum(total)} = ${decimal} × ${fmtNum(total)} = <strong>${fmtNum(c.value)}</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { p, total } = normalizePercentParams(params);
    const c = computePercent(p, total);
    return `Grade isométrica de 10 por 10 blocos, totalizando 100 partes iguais, com ${p} blocos pintados de dourado. Isso representa ${p}%, que é o mesmo que a fração ${p}/100 e o decimal ${fmt(c.decimal, 2)}. Aplicado a um total de ${fmtNum(total)} unidades, ${p}% corresponde a ${fmtNum(c.value)} unidades, mostrado também numa barra de proporção abaixo da grade.`;
  },
  draw(r, params, progress) {
    const { p, total } = normalizePercentParams(params);
    const c = computePercent(p, total);
    r.title("PORCENTAGEM", "partes de cada cem");
    // Tabuleiro 8,6×8,6: topo projetado −4,3, base 4,88, meia-largura 7,45.
    // bottom maior reserva espaço para a barra de proporção do passo 4.
    r.fit(-4.55, 6.5, 7.65);
    r.board(8.6, 8.6);

    const paint = easeOutCubic(clamp((progress - 0.12) / 0.26, 0, 1));
    const apply = easeOutCubic(clamp((progress - 0.72) / 0.28, 0, 1));

    // Placa (o todo) sob a grade.
    r.box(X0 - 0.28, X0 - 0.28, 0, GRID + 0.56, GRID + 0.56, 0.12, PLATE);

    // Blocos 10×10, desenhados de trás para a frente (col+row crescente).
    // A pintura avança fileira por fileira: cada fileira completa = 10%.
    const cells = [];
    for (let row = 0; row < 10; row++)
      for (let col = 0; col < 10; col++) cells.push([col, row]);
    cells.sort((a, b) => a[0] + a[1] - (b[0] + b[1]) || a[0] - b[0]);

    const gap = 0.035;
    for (const [col, row] of cells) {
      const n = row * 10 + col;
      const appear = clamp(progress / 0.07 - (col + row) * 0.015, 0, 1);
      if (appear <= 0) continue;
      const paintedLocal = n < p ? clamp(paint * p - n, 0, 1) : 0;
      const lift = easeOutCubic(paintedLocal) * (0.13 + apply * 0.06);
      const color = paintedLocal > 0 ? PAINTED : UNPAINTED;
      r.box(X0 + col * CELL + gap, X0 + row * CELL + gap, 0.12,
        CELL - gap * 2, CELL - gap * 2, 0.13 * appear + lift, color);
    }

    // Etiquetas curtas, sempre abaixo da faixa do título.
    if (progress < 0.3) {
      r.pin(X0, X0, 0.3, "100 partes", -66, -34, "right");
    } else {
      const last = Math.max(p - 1, 0);
      const col = last % 10, row = Math.floor(last / 10);
      const ax = X0 + (col + 0.5) * CELL, ay = X0 + (row + 0.5) * CELL;
      const label = progress > 0.72
        ? `${fmtNum(c.value)} de ${fmtNum(total)}`
        : `${p} de 100`;
      if (col < 5) r.pin(ax, ay, 0.45, label, -64, -46, "right");
      else r.pin(ax, ay, 0.45, label, 64, -46);
    }

    // Barra de proporção do passo 4: o total inteiro, com p% em dourado.
    if (apply > 0) {
      const bx = r.width < 560 ? 36 : 90;
      const bw = r.width - bx * 2;
      const boardBottomY = r.P(4.3, 4.3, -0.58)[1];
      const barY = Math.min(boardBottomY + 30, r.height - 78);
      const barH = 15;
      r.ctx.save();
      r.ctx.globalAlpha = apply;
      r.ctx.fillStyle = UNPAINTED;
      r.ctx.fillRect(bx, barY - barH / 2, bw, barH);
      r.ctx.fillStyle = PAINTED;
      r.ctx.fillRect(bx, barY - barH / 2, bw * (p / 100) * apply, barH);
      r.ctx.strokeStyle = NAVY;
      r.ctx.lineWidth = 1.6;
      r.ctx.strokeRect(bx, barY - barH / 2, bw, barH);
      r.ctx.restore();
      if (apply > 0.5) {
        r.text("0", bx, barY + 24, 12, "left", 800);
        r.text(fmtNum(total), bx + bw, barY + 24, 12, "right", 800);
        if (p >= 10 && p <= 90)
          r.text(fmtNum(c.value), bx + bw * (p / 100), barY - 22, 13, "center", 900);
      }
    }

    // Passo 3: as três escritas; passo final: a equação-resumo.
    if (progress > 0.5 && progress < 0.8)
      r.text(`${p}% = ${p}/100 = ${fmt(c.decimal, 2)}`,
        r.width / 2, r.height - 34, r.width < 560 ? 18 : 26, "center", 900);
    if (progress > 0.88)
      r.text(`${p}% de ${fmtNum(total)} = ${fmtNum(c.value)}`,
        r.width / 2, r.height - 34, r.width < 560 ? 19 : 30, "center", 900);
  },
};
