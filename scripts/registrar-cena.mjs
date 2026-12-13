// Registra as chamadas de desenho de uma cena (motor real, passo final,
// parâmetros padrão) como JSON de operações, para
// scripts/gerar-fallback.mjs transformar em SVG estático textual
// (fallback visual offline; SVG, não PNG, porque a rota de publicação
// só aceita snapshot UTF-8). Uso interno do `npm run fallback`:
//   node scripts/registrar-cena.mjs <id-da-cena> [largura] [altura]
// Sem navegador e sem dependências: um Canvas 2D mínimo que grava as
// operações em vez de pintar. Se uma cena usar um recurso não gravável
// (gradiente, sombra), o script para com erro explícito em vez de
// gerar imagem errada em silêncio.
import { createIsoRenderer } from "../src/iso-engine.js";
import { SCENES, defaultParams } from "../src/scenes/manifest.js";

const [sceneId, widthArg = "960", heightArg = "600"] = process.argv.slice(2);
const scene = SCENES.find(s => s.id === sceneId);
if (!scene) {
  console.error(`cena desconhecida: ${sceneId}`);
  process.exit(1);
}
const W = Number(widthArg);
const H = Number(heightArg);

const ops = [];
const IDENTITY = [1, 0, 0, 1, 0, 0];
const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const multiply = (m, n) => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

class RecordingContext {
  constructor() {
    this.state = {
      fillStyle: "#000000", strokeStyle: "#000000", lineWidth: 1,
      globalAlpha: 1, font: "10px sans-serif", textAlign: "left",
      textBaseline: "alphabetic", lineDash: [], lineCap: "butt",
      lineJoin: "miter",
      transform: IDENTITY,
    };
    this.stack = [];
    this.path = [];
  }
  // Propriedades de estilo são lidas/escritas direto no objeto pela
  // cena e pelo motor; espelhamos no estado gravável.
  get fillStyle() { return this.state.fillStyle; }
  set fillStyle(v) { this.state.fillStyle = v; }
  get strokeStyle() { return this.state.strokeStyle; }
  set strokeStyle(v) { this.state.strokeStyle = v; }
  get lineWidth() { return this.state.lineWidth; }
  set lineWidth(v) { this.state.lineWidth = v; }
  get globalAlpha() { return this.state.globalAlpha; }
  set globalAlpha(v) { this.state.globalAlpha = v; }
  get font() { return this.state.font; }
  set font(v) { this.state.font = v; }
  get textAlign() { return this.state.textAlign; }
  set textAlign(v) { this.state.textAlign = v; }
  get textBaseline() { return this.state.textBaseline; }
  set textBaseline(v) { this.state.textBaseline = v; }
  get lineCap() { return this.state.lineCap; }
  set lineCap(v) { this.state.lineCap = v; }
  get lineJoin() { return this.state.lineJoin; }
  set lineJoin(v) { this.state.lineJoin = v; }
  set shadowBlur(v) { if (v) throw new Error("fallback: shadowBlur não suportado"); }
  set shadowColor(v) { /* sem blur, sem efeito */ }
  set shadowOffsetY(v) { /* idem */ }
  set lineDashOffset(v) { if (v) throw new Error("fallback: lineDashOffset não suportado"); }

  // save/restore também são gravados: o conversor SVG precisa deles
  // para desfazer clip na mesma hora que o Canvas desfaria.
  save() {
    this.stack.push(structuredClone(this.state));
    ops.push({ kind: "save" });
  }
  restore() {
    if (this.stack.length) this.state = this.stack.pop();
    ops.push({ kind: "restore" });
  }
  setLineDash(dash) { this.state.lineDash = [...dash]; }
  setTransform(a, b, c, d, e, f) { this.state.transform = [a, b, c, d, e, f]; }
  translate(x, y) {
    this.state.transform = multiply(this.state.transform, [1, 0, 0, 1, x, y]);
  }
  rotate(angle) {
    const cos = Math.cos(angle), sin = Math.sin(angle);
    this.state.transform = multiply(this.state.transform, [cos, sin, -sin, cos, 0, 0]);
  }
  scale(x, y) {
    this.state.transform = multiply(this.state.transform, [x, 0, 0, y, 0, 0]);
  }
  createRadialGradient() {
    throw new Error("fallback: gradiente não suportado pelo conversor SVG");
  }
  createLinearGradient() {
    throw new Error("fallback: gradiente não suportado pelo conversor SVG");
  }
  measureText(text) {
    const size = Number(/([0-9.]+)px/.exec(this.state.font)?.[1] ?? 10);
    return { width: text.length * size * 0.55 };
  }

  pt(x, y) { return apply(this.state.transform, x, y); }
  beginPath() { this.path = []; }
  moveTo(x, y) { this.path.push({ t: "M", p: this.pt(x, y) }); }
  lineTo(x, y) { this.path.push({ t: "L", p: this.pt(x, y) }); }
  closePath() { this.path.push({ t: "Z" }); }
  quadraticCurveTo(cx, cy, x, y) {
    this.path.push({ t: "Q", c: this.pt(cx, cy), p: this.pt(x, y) });
  }
  bezierCurveTo(c1x, c1y, c2x, c2y, x, y) {
    this.path.push({ t: "C", c1: this.pt(c1x, c1y), c2: this.pt(c2x, c2y), p: this.pt(x, y) });
  }
  rect(x, y, w, h) {
    this.moveTo(x, y); this.lineTo(x + w, y);
    this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath();
  }
  roundRect(x, y, w, h) { this.rect(x, y, w, h); }
  arc(x, y, r, start, end, counterclockwise = false) {
    const [cx, cy] = this.pt(x, y);
    this.path.push({ t: "A", c: [cx, cy], r, start, end, ccw: counterclockwise });
  }
  ellipse(x, y, rx, ry, rotation, start, end, counterclockwise = false) {
    const [cx, cy] = this.pt(x, y);
    this.path.push({ t: "E", c: [cx, cy], rx, ry, rotation, start, end, ccw: counterclockwise });
  }
  snapshot(kind, extra = {}) {
    const { transform, ...style } = this.state;
    ops.push({ kind, path: structuredClone(this.path), style: structuredClone(style), ...extra });
  }
  fill() { this.snapshot("fill"); }
  stroke() { this.snapshot("stroke"); }
  clip() { this.snapshot("clip"); }
  fillRect(x, y, w, h) {
    const p = this.path;
    this.beginPath(); this.rect(x, y, w, h); this.snapshot("fill");
    this.path = p;
  }
  strokeRect(x, y, w, h) {
    const p = this.path;
    this.beginPath(); this.rect(x, y, w, h); this.snapshot("stroke");
    this.path = p;
  }
  clearRect(x, y, w, h) {
    const p = this.path;
    this.beginPath(); this.rect(x, y, w, h); this.snapshot("clear");
    this.path = p;
  }
  fillText(text, x, y) {
    this.snapshot("fillText", { text, at: this.pt(x, y) });
  }
  strokeText(text, x, y) {
    this.snapshot("strokeText", { text, at: this.pt(x, y) });
  }
}

const ctx = new RecordingContext();
const canvas = {
  width: W, height: H,
  getContext: () => ctx,
  getBoundingClientRect: () => ({ width: W, height: H }),
};
// O motor lê window.devicePixelRatio no resize; 1 = coordenadas lógicas.
globalThis.window = { devicePixelRatio: 1 };

const renderer = createIsoRenderer(canvas);
renderer.resize();
renderer.begin();
scene.draw(renderer, defaultParams(scene), 1);
renderer.flushTitle();

process.stdout.write(JSON.stringify({
  scene: scene.id, width: W, height: H, passo: 4, progress: 1, ops,
}));
