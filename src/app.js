// MathLab IsoLab — aplicação: liga motor, player e manifesto de cenas à página.
import { createIsoRenderer, clamp, lerp, easeOutCubic, fmt } from "./iso-engine.js";
import { STEP_TARGETS, stepIndexForProgress, clampStep } from "./player.js";
import { SCENES, defaultParams } from "./scenes/manifest.js";

const $ = id => document.getElementById(id);
const canvas = $("scene");
const renderer = createIsoRenderer(canvas);
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const state = {
  scene: SCENES[0],
  params: defaultParams(SCENES[0]),
  progress: STEP_TARGETS[0],
  playing: false,
  tween: null,
  last: 0,
};

// Navegação por subáreas: Matemática em Números, Álgebra, Geometria,
// Estatística e probabilidade e Financeira e funções;
// Física em Mecânica, Fluidos e energia, Óptica e Eletricidade. Ordem fixa.
const TAB_GROUPS = [
  { area: "Matemática", group: "Números", label: "Matemática · Números" },
  { area: "Matemática", group: "Álgebra", label: "Matemática · Álgebra" },
  { area: "Matemática", group: "Geometria", label: "Matemática · Geometria" },
  { area: "Matemática", group: "Estatística e probabilidade", label: "Matemática · Estatística e probabilidade" },
  { area: "Matemática", group: "Financeira e funções", label: "Matemática · Financeira e funções" },
  { area: "Física", group: "Mecânica", label: "Física · Mecânica" },
  { area: "Física", group: "Fluidos e energia", label: "Física · Fluidos e energia" },
  { area: "Física", group: "Óptica", label: "Física · Óptica" },
  { area: "Física", group: "Eletricidade", label: "Física · Eletricidade" },
];

function buildTabs() {
  const tabs = $("tabs");
  tabs.innerHTML = "";
  for (const { area, group: groupName, label: labelText } of TAB_GROUPS) {
    const scenes = SCENES.filter(s => s.area === area && (s.group ?? s.area) === groupName);
    if (!scenes.length) continue;
    const group = document.createElement("div");
    group.className = "tab-group";
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", `Cenas de ${labelText}`);
    const label = document.createElement("span");
    label.className = "tab-area";
    label.textContent = labelText;
    group.appendChild(label);
    for (const scene of scenes) {
      const btn = document.createElement("button");
      btn.className = "tab";
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(scene === state.scene));
      btn.textContent = scene.title;
      btn.onclick = () => setScene(scene);
      group.appendChild(btn);
    }
    tabs.appendChild(group);
  }
}

function buildParams() {
  const box = $("params");
  box.innerHTML = "<h3>Parâmetros</h3>";
  const controls = [];
  for (const p of state.scene.parameters) {
    const label = document.createElement("label");
    const out = document.createElement("output");
    const input = document.createElement("input");
    input.type = "range";
    input.min = p.min; input.max = p.max; input.step = p.step;
    input.value = state.params[p.id];
    input.setAttribute("aria-label", p.label);
    const show = () => {
      const v = state.params[p.id];
      out.textContent = `${Number.isInteger(p.step) ? v : fmt(v)} ${p.unit}`;
    };
    controls.push({ p, input, show });
    input.oninput = () => {
      state.params[p.id] = Number(input.value);
      if (state.scene.normalizeParams)
        state.params = state.scene.normalizeParams(state.params);
      for (const c of controls) { c.input.value = state.params[c.p.id]; c.show(); }
      draw();
    };
    label.append(`${p.label} `, out, input);
    box.appendChild(label);
    show();
  }
  if (state.scene.note) {
    const note = document.createElement("p");
    note.className = "note";
    note.textContent = state.scene.note;
    box.appendChild(note);
  }
}

function updatePanel() {
  const i = stepIndexForProgress(state.progress);
  const content = state.scene.stepContent(state.params, i);
  $("sceneKicker").textContent = `${state.scene.area} · ${state.scene.subject}`;
  $("stepTitle").textContent = content.title;
  $("stepText").textContent = content.text;
  $("formula").innerHTML = content.formula;
  $("description").textContent = state.scene.describe(state.params);
  $("stepCount").textContent = `${i + 1} / ${state.scene.steps.length}`;
  $("seek").value = Math.round(state.progress * 1000);
  $("live").textContent = `Passo ${i + 1} de ${state.scene.steps.length}: ${content.title}. ${content.text}`;
  $("legend").innerHTML = (state.scene.legendFor?.(state.params) ?? state.scene.legend)
    .map(l => `<span><i class="chip" style="background:${l.color}"></i>${l.label}</span>`)
    .join("");
  document.querySelectorAll(".step-chip").forEach((chip, j) =>
    chip.setAttribute("aria-current", j === i ? "step" : "false"));
}

function buildStepChips() {
  const box = $("stepChips");
  box.innerHTML = "";
  state.scene.steps.forEach((step, i) => {
    const btn = document.createElement("button");
    btn.className = "step-chip";
    btn.type = "button";
    btn.textContent = `${i + 1}. ${step.title}`;
    btn.onclick = () => goStep(i);
    box.appendChild(btn);
  });
}

function draw() {
  renderer.begin();
  state.scene.draw(renderer, state.params, state.progress);
  renderer.flushTitle();
  updatePanel();
}

function setPlaying(v) {
  state.playing = v;
  state.last = performance.now();
  $("play").textContent = v ? "❚❚ Pausar" : "▶ Reproduzir";
  if (v) requestAnimationFrame(tick);
}

function tick(now) {
  if (!state.playing && !state.tween) return;
  const dt = Math.min(50, now - state.last);
  state.last = now;
  if (state.tween) {
    const t = clamp((now - state.tween.start) / state.tween.duration, 0, 1);
    state.progress = lerp(state.tween.from, state.tween.to, easeOutCubic(t));
    if (t >= 1) state.tween = null;
  } else if (state.playing) {
    state.progress += dt / (reduced ? 14000 : 10000);
    if (state.progress >= 1) { state.progress = 1; setPlaying(false); }
  }
  draw();
  if (state.playing || state.tween) requestAnimationFrame(tick);
}

function goStep(i) {
  setPlaying(false);
  const to = STEP_TARGETS[clampStep(i, state.scene.steps.length)];
  if (reduced) { state.progress = to; draw(); return; }
  state.tween = { from: state.progress, to, start: performance.now(), duration: 650 };
  state.last = performance.now();
  requestAnimationFrame(tick);
}

function setScene(scene) {
  state.scene = scene;
  state.params = defaultParams(scene);
  state.progress = STEP_TARGETS[0];
  state.tween = null;
  setPlaying(false);
  buildTabs(); buildParams(); buildStepChips(); draw();
}

$("play").onclick = () => {
  if (state.progress >= 1) state.progress = 0;
  setPlaying(!state.playing);
  draw();
};
$("prev").onclick = () => goStep(stepIndexForProgress(state.progress) - 1);
$("next").onclick = () => goStep(stepIndexForProgress(state.progress) + 1);
$("seek").oninput = e => {
  setPlaying(false); state.tween = null;
  state.progress = Number(e.target.value) / 1000;
  draw();
};
$("png").onclick = () => {
  canvas.toBlob(blob => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `mathlab-isolab-${state.scene.id}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
};
canvas.addEventListener("keydown", e => {
  if (e.key === "ArrowRight") { e.preventDefault(); goStep(stepIndexForProgress(state.progress) + 1); }
  if (e.key === "ArrowLeft") { e.preventDefault(); goStep(stepIndexForProgress(state.progress) - 1); }
  if (e.key === " ") { e.preventDefault(); $("play").click(); }
});
window.addEventListener("resize", () => { renderer.resize(); draw(); });

buildTabs(); buildParams(); buildStepChips();
renderer.resize();
draw();
