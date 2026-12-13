// Gera o fallback visual estático (fallback/<id>.svg, 960×600) das
// cenas com mediação didática em rascunho (src/didatica.json — hoje o
// piloto de Matemática): passo final, parâmetros padrão, desenhado
// pelo motor real sem navegador (scripts/registrar-cena.mjs grava as
// operações de Canvas 2D; este script as converte em SVG textual:
// polígonos/linhas como <path>, círculos/elipses como <circle>/
// <ellipse>, textos como <text> com fonte sans genérica do sistema).
//
// Por que SVG e não PNG: a rota de publicação disponível
// (github push-files / MCP push_files) só aceita snapshot UTF-8 —
// arquivo binário faz o push falhar ("snapshot file ... is not
// UTF-8"). SVG é texto UTF-8, publica pela mesma rota, escala sem
// borrar no impresso/projetor e mantém o texto selecionável. Os PNGs
// do protótipo anterior (164.948 bytes no total) foram removidos; o
// fallback continua faseado no piloto — as 60 cenas permanecem.
//
// Determinístico byte a byte: ids ordenados, coordenadas arredondadas
// a 0,1 px (diferença invisível em 960×600), comandos de caminho
// relativos (minificação padrão de SVG, exata nesse arredondamento),
// atributos de apresentação em vez de classes CSS (sobrevive a
// inline/sanitizador sem colidir com o CSS da página hospedeira),
// nenhum carimbo de tempo, nenhuma referência externa (sem <image>,
// <script>, @import ou fonte baixada; só a fonte sans do sistema do
// visualizador — a largura do texto pode variar um pouco entre
// sistemas, limitação conhecida e aceita).
//
// Uso: npm run fallback
// Depois de gerar, rode `npm run catalogo` para o catalogo.json
// registrar caminho/tipo/dimensões/bytes de cada SVG.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SCENES } from "../src/scenes/manifest.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const WIDTH = 960;
const HEIGHT = 600;
const BACKGROUND = "#fbf6e9"; // fundo do canvas (clearRect vira isto)

/** Número compacto e determinístico: até `decimals` casas, sem zeros
 *  à direita, sem zero antes do ponto (".5", "-.5"). */
function fmt(value, decimals = 1) {
  let s = Number(value).toFixed(decimals);
  if (s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, "");
  if (s === "-0") s = "0";
  if (s.startsWith("0.")) s = s.slice(1);
  if (s.startsWith("-0.")) s = `-${s.slice(2)}`;
  return s;
}

/** Ponto arredondado a 0,1 px — base de toda a geometria emitida. */
const pt = ([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10];

function escapeXml(text) {
  return String(text)
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

/** Cor do Canvas → { hex, alpha }. Formato desconhecido é erro
 *  explícito: melhor parar do que gerar fallback com cor errada. */
function parseColor(value) {
  if (typeof value !== "string")
    throw new Error(`fallback: cor não suportada: ${JSON.stringify(value)}`);
  const v = value.trim().toLowerCase();
  const named = { white: "#ffffff", black: "#000000" };
  if (v === "transparent") return { hex: "#000000", alpha: 0 };
  if (named[v]) return { hex: named[v], alpha: 1 };
  const hexMatch = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(v);
  if (hexMatch) {
    let h = hexMatch[1];
    if (h.length === 3) h = [...h].map(c => c + c).join("");
    const alpha = h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1;
    return { hex: shortenHex(`#${h.slice(0, 6)}`), alpha };
  }
  const rgbMatch = /^rgba?\(([^)]+)\)$/.exec(v);
  if (rgbMatch) {
    const parts = rgbMatch[1].split(",").map(p => p.trim());
    const [r, g, b] = parts.slice(0, 3).map(p => Math.round(Number(p)));
    const alpha = parts.length > 3 ? Number(parts[3]) : 1;
    const hex = `#${[r, g, b].map(n =>
      n.toString(16).padStart(2, "0")).join("")}`;
    return { hex: shortenHex(hex), alpha };
  }
  throw new Error(`fallback: cor não suportada: ${value}`);
}

function shortenHex(hex) {
  return /^#(.)\1(.)\2(.)\3$/.test(hex)
    ? `#${hex[1]}${hex[3]}${hex[5]}` : hex;
}

/** Atributos de pintura de uma operação fill/stroke/clear/texto.
 *  A raiz do SVG declara fill="none", então traço não precisa repetir
 *  fill="none" e preenchimento sempre declara o seu fill. */
function paintAttrs(op) {
  const style = op.style;
  const globalAlpha = style.globalAlpha ?? 1;
  const attrs = [];
  if (op.kind === "fill" || op.kind === "fillText" || op.kind === "clear") {
    const { hex, alpha } = op.kind === "clear"
      ? { hex: BACKGROUND, alpha: 1 }
      : parseColor(style.fillStyle);
    attrs.push(`fill="${hex}"`);
    const opacity = alpha * globalAlpha;
    if (opacity < 1) attrs.push(`fill-opacity="${fmt(opacity, 3)}"`);
  }
  if (op.kind === "stroke" || op.kind === "strokeText") {
    const { hex, alpha } = parseColor(style.strokeStyle);
    attrs.push(`stroke="${hex}"`);
    const opacity = alpha * globalAlpha;
    if (opacity < 1) attrs.push(`stroke-opacity="${fmt(opacity, 3)}"`);
    if ((style.lineWidth ?? 1) !== 1)
      attrs.push(`stroke-width="${fmt(style.lineWidth, 2)}"`);
    if (style.lineDash?.length)
      attrs.push(`stroke-dasharray="${style.lineDash.map(d => fmt(d, 2)).join(" ")}"`);
    if (style.lineCap && style.lineCap !== "butt")
      attrs.push(`stroke-linecap="${style.lineCap}"`);
    if (style.lineJoin && style.lineJoin !== "miter")
      attrs.push(`stroke-linejoin="${style.lineJoin}"`);
  }
  return attrs;
}

/** Junta números de um comando relativo com o mínimo de separadores
 *  que o parser de SVG exige (sinal ou ponto já separa). */
function joinNums(nums) {
  let out = "";
  for (const n of nums) {
    if (out && !n.startsWith("-") && !n.startsWith(".")) out += " ";
    out += n;
  }
  return out;
}

const TAU = Math.PI * 2;

/** Ponto de um arco/elipse do Canvas no ângulo dado (já arredondado). */
function arcPoint(seg, angle) {
  const rx = seg.t === "A" ? seg.r : seg.rx;
  const ry = seg.t === "A" ? seg.r : seg.ry;
  const rot = seg.rotation ?? 0;
  const x = rx * Math.cos(angle);
  const y = ry * Math.sin(angle);
  return pt([
    seg.c[0] + x * Math.cos(rot) - y * Math.sin(rot),
    seg.c[1] + x * Math.sin(rot) + y * Math.cos(rot),
  ]);
}

/** Converte o caminho gravado em `d` de SVG (comandos relativos).
 *  Arco do Canvas vira comando `a` do SVG; volta completa é dividida
 *  em duas metades (arco SVG de início=fim não desenha nada). */
function pathData(path) {
  let d = "";
  let cur = null;   // ponto atual (arredondado)
  let start = null; // início do subcaminho, para o Z
  const lineTo = ([x, y]) => {
    const dx = Math.round((x - cur[0]) * 10) / 10;
    const dy = Math.round((y - cur[1]) * 10) / 10;
    if (dx === 0 && dy === 0) return;
    if (dx === 0) d += `v${fmt(dy)}`;
    else if (dy === 0) d += `h${fmt(dx)}`;
    else d += `l${joinNums([fmt(dx), fmt(dy)])}`;
    cur = [x, y];
  };
  for (const seg of path) {
    if (seg.t === "M") {
      cur = pt(seg.p);
      start = cur;
      d += `M${fmt(cur[0])} ${fmt(cur[1])}`;
    } else if (seg.t === "L") {
      if (!cur) { cur = pt(seg.p); start = cur; d += `M${fmt(cur[0])} ${fmt(cur[1])}`; }
      else lineTo(pt(seg.p));
    } else if (seg.t === "Z") {
      d += "Z";
      cur = start;
    } else if (seg.t === "Q" || seg.t === "C") {
      const controls = seg.t === "Q" ? [seg.c] : [seg.c1, seg.c2];
      const end = pt(seg.p);
      const nums = [];
      for (const p of [...controls, seg.p]) {
        const [x, y] = pt(p);
        nums.push(fmt(Math.round((x - cur[0]) * 10) / 10),
          fmt(Math.round((y - cur[1]) * 10) / 10));
      }
      d += `${seg.t.toLowerCase()}${joinNums(nums)}`;
      cur = end;
    } else if (seg.t === "A" || seg.t === "E") {
      const rx = seg.t === "A" ? seg.r : seg.rx;
      const ry = seg.t === "A" ? seg.r : seg.ry;
      const rotDeg = ((seg.rotation ?? 0) * 180) / Math.PI;
      let delta = seg.end - seg.start;
      if (seg.ccw) { while (delta > 0) delta -= TAU; }
      else { while (delta < 0) delta += TAU; }
      const begin = arcPoint(seg, seg.start);
      if (!cur) {
        cur = begin;
        start = cur;
        d += `M${fmt(cur[0])} ${fmt(cur[1])}`;
      } else if (cur[0] !== begin[0] || cur[1] !== begin[1]) {
        lineTo(begin); // o Canvas liga o ponto atual ao início do arco
      }
      // Volta completa (ou mais) em metades; arco parcial de uma vez.
      const steps = Math.abs(delta) >= TAU - 1e-9 ? 2 : 1;
      for (let i = 1; i <= steps; i++) {
        const end = arcPoint(seg, seg.start + (delta * i) / steps);
        const sweep = delta > 0 ? 1 : 0; // y para baixo: positivo = horário
        const large = Math.abs(delta) / steps > Math.PI ? 1 : 0;
        const dx = Math.round((end[0] - cur[0]) * 10) / 10;
        const dy = Math.round((end[1] - cur[1]) * 10) / 10;
        d += `a${joinNums([fmt(rx), fmt(ry), fmt(rotDeg), String(large),
          String(sweep), fmt(dx), fmt(dy)])}`;
        cur = end;
      }
    } else {
      throw new Error(`fallback: segmento não suportado: ${seg.t}`);
    }
  }
  return d;
}

/** Círculo/elipse de volta completa e sem rotação viram elemento
 *  próprio (mais curto e legível que arco em <path>); o resto é path. */
function shapeElement(op, clipAttr) {
  const attrs = [...paintAttrs(op), ...(clipAttr ? [clipAttr] : [])];
  const [only] = op.path;
  const fullTurn = only && Math.abs(Math.abs(only.end - only.start) - TAU) < 1e-9;
  if (op.path.length === 1 && only.t === "A" && fullTurn) {
    const [cx, cy] = pt(only.c);
    return `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(only.r)}" ${attrs.join(" ")}/>`;
  }
  if (op.path.length === 1 && only.t === "E" && fullTurn && !only.rotation) {
    const [cx, cy] = pt(only.c);
    return `<ellipse cx="${fmt(cx)}" cy="${fmt(cy)}" rx="${fmt(only.rx)}" ry="${fmt(only.ry)}" ${attrs.join(" ")}/>`;
  }
  return `<path d="${pathData(op.path)}" ${attrs.join(" ")}/>`;
}

function textElement(op, clipAttr) {
  const style = op.style;
  const fontMatch = /(\d+)?\s*([0-9.]+)px/.exec(style.font ?? "");
  if (!fontMatch)
    throw new Error(`fallback: fonte não suportada: ${style.font}`);
  const weight = fontMatch[1] ? Number(fontMatch[1]) : 400;
  const size = Number(fontMatch[2]);
  const anchor = { left: null, center: "middle", right: "end" }[style.textAlign];
  if (anchor === undefined)
    throw new Error(`fallback: textAlign não suportado: ${style.textAlign}`);
  const baseline = {
    alphabetic: null, middle: "central", top: "hanging",
    bottom: "text-after-edge",
  }[style.textBaseline];
  if (baseline === undefined)
    throw new Error(`fallback: textBaseline não suportado: ${style.textBaseline}`);
  const [x, y] = pt(op.at);
  const attrs = [
    `x="${fmt(x)}"`, `y="${fmt(y)}"`,
    `font-size="${fmt(size, 2)}"`,
    ...(weight !== 400 ? [`font-weight="${weight}"`] : []),
    ...(anchor ? [`text-anchor="${anchor}"`] : []),
    ...(baseline ? [`dominant-baseline="${baseline}"`] : []),
    ...paintAttrs(op),
    ...(clipAttr ? [clipAttr] : []),
  ];
  return `<text ${attrs.join(" ")}>${escapeXml(op.text)}</text>`;
}

/** Operações gravadas → documento SVG completo e determinístico.
 *  save/restore/clip do Canvas viram pilha de clipPath (clip novo
 *  intersecta o vigente, como no Canvas). */
function renderSvg(scene, recorded) {
  const defs = [];
  const body = [];
  const clipStack = [0]; // quadro inicial + um por save (0 = sem clip)
  let clipCount = 0;
  const clipAttr = () => clipStack[clipStack.length - 1]
    ? `clip-path="url(#clip-${clipStack[clipStack.length - 1]})"` : null;
  for (const op of recorded.ops) {
    if (op.kind === "save") {
      clipStack.push(clipStack[clipStack.length - 1]);
    } else if (op.kind === "restore") {
      if (clipStack.length > 1) clipStack.pop(); // restore sem save: no-op
    } else if (op.kind === "clip") {
      clipCount += 1;
      const parent = clipStack[clipStack.length - 1];
      const parentAttr = parent ? ` clip-path="url(#clip-${parent})"` : "";
      defs.push(`<clipPath id="clip-${clipCount}"><path d="${pathData(op.path)}"${parentAttr}/></clipPath>`);
      clipStack[clipStack.length - 1] = clipCount;
    } else if (op.kind === "fillText" || op.kind === "strokeText") {
      body.push(textElement(op, clipAttr()));
    } else if (["fill", "stroke", "clear"].includes(op.kind)) {
      const element = shapeElement(op, clipAttr());
      // Elemento idêntico e opaco logo em seguida não muda o desenho
      // (ex.: clearRect de tela cheia + fill do fundo): emite uma vez.
      if (element !== body[body.length - 1] || element.includes("-opacity"))
        body.push(element);
    } else {
      throw new Error(`fallback: operação não suportada: ${op.kind}`);
    }
  }
  const title = `${scene.title} — fallback visual do MathLab IsoLab`;
  const desc = `Imagem estática da cena "${scene.title}" (${scene.subtitle}), ` +
    `passo final (4 de 4) com parâmetros padrão, gerada do motor ` +
    `isométrico do MathLab IsoLab para uso offline ou impresso.`;
  return [
    `<!-- Gerado por \`npm run fallback\` (scripts/gerar-fallback.mjs) a partir`,
    `     das operações reais do motor; não editar à mão. SVG textual UTF-8,`,
    `     sem referências externas; fonte sans genérica do sistema. -->`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" ` +
      `viewBox="0 0 ${WIDTH} ${HEIGHT}" role="img" ` +
      `aria-labelledby="titulo descricao" fill="none" ` +
      `font-family="system-ui,-apple-system,'Segoe UI',sans-serif">`,
    `<title id="titulo">${escapeXml(title)}</title>`,
    `<desc id="descricao">${escapeXml(desc)}</desc>`,
    ...(defs.length ? [`<defs>${defs.join("")}</defs>`] : []),
    ...body,
    `</svg>`,
    ``,
  ].join("\n");
}

const didatica = JSON.parse(
  readFileSync(join(root, "src/didatica.json"), "utf8"));
// Só o piloto com mediação completa ganha fallback; metadados
// só-da-cena (Matemática desde a v0.11.0) não disparam geração.
const sceneIds = Object.entries(didatica.cenas)
  .filter(([, e]) => e.erroComum).map(([id]) => id).sort();
const outDir = join(root, "fallback");
mkdirSync(outDir, { recursive: true });
let total = 0;
for (const sceneId of sceneIds) {
  const scene = SCENES.find(s => s.id === sceneId);
  if (!scene) throw new Error(`fallback: cena desconhecida "${sceneId}"`);
  const recorded = JSON.parse(execFileSync(process.execPath, [
    join(root, "scripts/registrar-cena.mjs"),
    sceneId, String(WIDTH), String(HEIGHT),
  ], { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }));
  if (recorded.scene !== sceneId || recorded.width !== WIDTH ||
      recorded.height !== HEIGHT || recorded.passo !== 4)
    throw new Error(`fallback: registro inesperado para ${sceneId}`);
  const svg = renderSvg(scene, recorded);
  const path = join(outDir, `${sceneId}.svg`);
  writeFileSync(path, svg, "utf8");
  const bytes = Buffer.byteLength(svg, "utf8");
  total += bytes;
  console.log(`fallback/${sceneId}.svg  ${WIDTH}×${HEIGHT}  ${bytes} bytes`);
}
console.log(`total: ${sceneIds.length} imagens SVG, ${total} bytes ` +
  `(${(total / 1024).toFixed(1)} KiB)`);
