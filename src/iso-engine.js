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
  let pendingTitle = null;
  // Faixa reservada no topo do canvas: nenhum desenho da cena entra nela.
  const titleSafe = () => (W < 560 ? 80 : 92);

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(320, rect.width);
    H = Math.max(300, rect.height);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    K = Math.min(W / 15, (H - titleSafe() - 52) / 11);
    OX = W / 2;
    OY = titleSafe() + K * 6.3;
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
    ctx.fillStyle = "rgba(10,35,66,.12)";
    ctx.beginPath();
    ctx.ellipse(OX, OY + (w + d) * 0.25 * K + 16, K * 4.2, K * 0.42, 0, 0, Math.PI * 2);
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
    const a = P(x, y, z);
    const scale = W < 560 ? 0.52 : 1; // etiquetas cabem no mobile
    const margin = W < 560 ? 122 : 150;
    const bx = align === "right"
      ? clamp(a[0] + dx * scale, margin, W - 16)
      : clamp(a[0] + dx * scale, 16, W - margin);
    const b = [bx, a[1] + dy * scale];
    line(a, [b[0], a[1]], "rgba(10,35,66,.72)", 1.7);
    line([b[0], a[1]], b, "rgba(10,35,66,.72)", 1.7);
    ctx.beginPath(); ctx.arc(a[0], a[1], 4.5, 0, Math.PI * 2);
    ctx.fillStyle = "#fffaf0"; ctx.fill();
    ctx.strokeStyle = "#0a2342"; ctx.lineWidth = 2; ctx.stroke();
    text(label, b[0] + (align === "left" ? 7 : -7), b[1], W < 560 ? 12 : 15, align);
  }

  /** Texto sem halo, para sobre fundos escuros (medidores, caixas). */
  function textPlain(str, x, y, size = 14, align = "center", weight = 850, color = "#ffffff") {
    ctx.save();
    ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = "middle";
    ctx.fillStyle = color; ctx.fillText(str, x, y);
    ctx.restore();
  }

  /** Enquadra a cena: top/bottom são os extremos verticais projetados
   *  (em unidades, relativos à origem) e halfWidth a meia-largura projetada.
   *  Garante cena inteira abaixo da faixa do título e acima da equação final. */
  function fit(top, bottom, halfWidth) {
    const topSafe = titleSafe(), bottomSafe = 52;
    K = Math.min((W - 40) / (2 * halfWidth), (H - topSafe - bottomSafe) / (bottom - top));
    OX = W / 2;
    OY = topSafe - top * K;
  }

  /** Título diferido: registrado aqui, desenhado por flushTitle() depois
   *  de toda a cena — nunca fica embaixo de blocos ou etiquetas. */
  function title(str, sub) { pendingTitle = [str, sub]; }

  function flushTitle() {
    if (!pendingTitle) return;
    const [str, sub] = pendingTitle;
    pendingTitle = null;
    // Fundo da faixa segura, para o título ler sobre qualquer resíduo.
    ctx.save();
    ctx.fillStyle = "rgba(251,246,233,.94)";
    ctx.fillRect(0, 0, W, titleSafe());
    ctx.restore();
    text(str, 24, W < 560 ? 28 : 34, W < 560 ? 19 : 28, "left", 900);
    text(sub, 24, W < 560 ? 54 : 64, W < 560 ? 11.5 : 14, "left", 650, "#5b6b7a");
  }

  function circle(cx, cy, r, fill, stroke, width = 2) {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }

  function begin(bg = "#fbf6e9") {
    pendingTitle = null;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  }

  return {
    canvas, ctx, resize, begin, fit, titleSafe, P, poly, line, box, board, text, textPlain, pin, title, flushTitle, circle,
    get width() { return W; }, get height() { return H; }, get scale() { return K; },
  };
}
