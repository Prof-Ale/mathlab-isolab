// MathLab IsoLab — motor isométrico próprio em Canvas 2D.
// Projeção verdadeira a 30°, blocos de três tons, tabuleiro flutuante,
// etiquetas com linhas-guia. Sem dependências e sem chamadas externas.

export const COS30 = Math.cos(Math.PI / 6);

/** Projeta um ponto do mundo (x, y, z) para a tela. x desce à direita,
 *  y desce à esquerda, z sobe. k = pixels por unidade. */
export function projectPoint(x, y, z, k, ox, oy) {
  return [ox + (x - y) * COS30 * k, oy + ((x + y) * 0.5 - z) * k];
}

export function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function easeOutCubic(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }

/** Clareia (amt > 0) ou escurece (amt < 0) uma cor #rrggbb. */
export function shadeColor(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp((n >> 16) + amt, 0, 255);
  const g = clamp(((n >> 8) & 255) + amt, 0, 255);
  const b = clamp((n & 255) + amt, 0, 255);
  return `rgb(${r},${g},${b})`;
}

/** Formata número em pt-BR (vírgula decimal). */
export function fmt(n, digits = 1) {
  return n.toLocaleString("pt-BR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function createIsoRenderer(canvas) {
  const ctx = canvas.getContext("2d");
  let W = 900, H = 560, K = 54, OX = 450, OY = 150;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(320, rect.width);
    H = Math.max(300, rect.height);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    K = Math.min(W / 12.2, H / 8.7);
    OX = W / 2;
    OY = H * 0.24;
  }

  const P = (x, y, z = 0) => projectPoint(x, y, z, K, OX, OY);

  function poly(points, fill, stroke = "rgba(10,35,66,.12)", width = 1) {
    ctx.beginPath();
    points.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }

  function line(a, b, color = "#0a2342", width = 2, dash = []) {
    ctx.save();
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
    ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.setLineDash(dash); ctx.lineCap = "round"; ctx.stroke();
    ctx.restore();
  }

  /** Caixa isométrica de três tons: frente (+y) média, lado (+x) escuro, topo claro. */
  function box(x, y, z, dx, dy, dz, color, alpha = 1) {
    ctx.save(); ctx.globalAlpha = alpha;
    poly([P(x, y + dy, z), P(x + dx, y + dy, z), P(x + dx, y + dy, z + dz), P(x, y + dy, z + dz)], shadeColor(color, -8));
    poly([P(x + dx, y, z), P(x + dx, y + dy, z), P(x + dx, y + dy, z + dz), P(x + dx, y, z + dz)], shadeColor(color, -42));
    poly([P(x, y, z + dz), P(x + dx, y, z + dz), P(x + dx, y + dy, z + dz), P(x, y + dy, z + dz)], shadeColor(color, 34));
    ctx.restore();
  }

  function board(w, d, color = "#e8d9b8") {
    ctx.save();
    ctx.fillStyle = "rgba(10,35,66,.16)";
    ctx.beginPath();
    ctx.ellipse(OX, OY + (w + d) * 0.25 * K + 34, K * 4.6, K * 0.62, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.restore();
    box(-w / 2, -d / 2, -0.58, w, d, 0.58, color);
    ctx.fillStyle = "rgba(10,35,66,.16)";
    for (let x = -w / 2 + 0.45; x < w / 2; x += 0.75)
      for (let y = -d / 2 + 0.45; y < d / 2; y += 0.75) {
        const p = P(x, y, 0.012);
        ctx.beginPath(); ctx.arc(p[0], p[1], 1.6, 0, Math.PI * 2); ctx.fill();
      }
  }

  function text(str, x, y, size = 15, align = "left", weight = 800, color = "#0a2342") {
    ctx.save();
    ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = "middle";
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(251,246,233,.92)";
    ctx.strokeText(str, x, y);
    ctx.fillStyle = color; ctx.fillText(str, x, y);
    ctx.restore();
  }

  /** Etiqueta com pino: ponto no mundo → linha-guia → texto. */
  function pin(x, y, z, label, dx, dy, align = "left") {
    const a = P(x, y, z), b = [a[0] + dx, a[1] + dy];
    line(a, [b[0], a[1]], "rgba(10,35,66,.72)", 1.7);
    line([b[0], a[1]], b, "rgba(10,35,66,.72)", 1.7);
    ctx.beginPath(); ctx.arc(a[0], a[1], 4.5, 0, Math.PI * 2);
    ctx.fillStyle = "#fffaf0"; ctx.fill();
    ctx.strokeStyle = "#0a2342"; ctx.lineWidth = 2; ctx.stroke();
    text(label, b[0] + (align === "left" ? 7 : -7), b[1], W < 560 ? 12 : 15, align);
  }

  function title(str, sub) {
    text(str, 28, 34, W < 560 ? 20 : 28, "left", 900);
    text(sub, 28, 63, W < 560 ? 12 : 14, "left", 650, "#5b6b7a");
  }

  function circle(cx, cy, r, fill, stroke, width = 2) {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }

  function begin(bg = "#fbf6e9") {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  }

  return {
    canvas, ctx, resize, begin, P, poly, line, box, board, text, pin, title, circle,
    get width() { return W; }, get height() { return H; }, get scale() { return K; },
  };
}
