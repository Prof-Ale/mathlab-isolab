// MathLab IsoLab — aplicação: liga motor, player e manifesto de cenas à página.
import { createIsoRenderer, clamp, lerp, easeOutCubic, fmt } from "./iso-engine.js";
import { STEP_TARGETS, stepIndexForProgress, clampStep } from "./player.js";
import { SCENES, defaultParams } from "./scenes/manifest.js";
import { TAB_GROUPS } from "./tab-groups.js";
import {
  parseRoute, hashForScene, historyActionForChange,
} from "./deep-link.js";

const $ = id => document.getElementById(id);
const canvas = $("scene");
const renderer = createIsoRenderer(canvas);
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Deep-link por cena e passo (spec do Professor Alê, 2026-12-13):
// #<sceneId>?passo=N abre direto naquela cena naquele passo (N 1–4;
// inválido/NaN/<1 cai no passo 1; acima do máximo sofre clamp p/ o
// máximo). &embed=1 é flag reservada: o parser reconhece e a URL a
// preserva, SEM alteração visual nesta fase. &modo=projecao é extra do
// IsoLab: oculta cabeçalho/abas e ocupa a largura. Hash vazio cai na
// primeira cena; id desconhecido cai na primeira cena + toast
// acessível, sem quebrar. Ver src/deep-link.js.
const initial = parseRoute(window.location.hash, SCENES);

const state = {
  scene: initial.scene,
  params: defaultParams(initial.scene),
  progress: STEP_TARGETS[initial.stepIndex],
  playing: false,
  tween: null,
  last: 0,
  embed: initial.embed,
  modo: initial.modo,
};

// URL sempre compartilhável, com histórico de navegação de verdade
// (decisão revista do Professor Alê, 2026-12-13): trocar de CENA usa
// history.pushState — o botão Voltar do aluno desfaz a troca de cena;
// trocar de PASSO usa history.replaceState — o Voltar não vira uma
// escada de passos. Edição manual do hash e voltar/avançar continuam
// funcionando via hashchange/popstate (applyHash).
function currentUrlState() {
  return {
    sceneId: state.scene.id,
    passo: stepIndexForProgress(state.progress) + 1,
    embed: state.embed,
    modo: state.modo,
  };
}

function syncUrl(prev) {
  const next = currentUrlState();
  // Sem estado anterior (passo avançando na reprodução/seek, mesma
  // cena) é sempre replace; troca de cena passa o estado anterior e
  // vira push pela política de historyActionForChange.
  const action = prev ? historyActionForChange(prev, next) : "replace";
  if (action === "none") return;
  const hash = hashForScene(state.scene, next);
  if (window.location.hash === hash) return;
  if (action === "push") history.pushState(null, "", hash);
  else history.replaceState(null, "", hash);
}

function applyDisplayMode() {
  // embed=1 é flag reservada (spec): reconhecida e preservada na URL,
  // sem nenhuma alteração visual nesta fase. Só o extra
  // modo=projecao muda a apresentação.
  document.body.classList.toggle("modo-projecao", state.modo === "projecao");
}

// Navegação por subáreas: lista em tab-groups.js (testada contra o manifesto).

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
  const stepBefore = stepIndexForProgress(state.progress);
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
  // Cruzar de passo reproduzindo atualiza o ?passo= com replace
  // (no máximo 3 trocas por reprodução, nenhuma entrada nova).
  if (state.playing && stepIndexForProgress(state.progress) !== stepBefore) syncUrl();
  if (state.playing || state.tween) requestAnimationFrame(tick);
}

function goStep(i, { sync = true } = {}) {
  setPlaying(false);
  const target = clampStep(i, state.scene.steps.length);
  const to = STEP_TARGETS[target];
  if (reduced) { state.progress = to; draw(); }
  else {
    state.tween = { from: state.progress, to, start: performance.now(), duration: 650 };
    state.last = performance.now();
    requestAnimationFrame(tick);
  }
  // A URL já aponta para o passo de destino durante a animação:
  // copiar o link no meio do caminho compartilha o passo certo.
  // Passo é sempre replaceState (decisão de 2026-12-13).
  if (sync) {
    const prev = currentUrlState();
    history.replaceState(null, "",
      hashForScene(state.scene, { ...prev, passo: target + 1 }));
  }
}

function setScene(scene, { syncHash = true, stepIndex = 0 } = {}) {
  const prev = currentUrlState();
  state.scene = scene;
  state.params = defaultParams(scene);
  state.progress = STEP_TARGETS[clampStep(stepIndex, scene.steps.length)];
  state.tween = null;
  setPlaying(false);
  document.title = `IsoLab — ${scene.title} · MathLab`;
  hideToast();
  buildTabs(); buildParams(); buildStepChips(); draw();
  // Trocar de cena atualiza o hash sem recarregar, com pushState
  // (decisão revista de 2026-12-13: o Voltar desfaz a troca de cena;
  // passo é que é replace). Embed/modo são preservados ao navegar.
  // Via applyHash (voltar/avançar/edição manual) syncHash é false: a
  // entrada já existe no histórico, nada é empilhado de novo.
  if (syncHash) syncUrl(prev);
}

// Toast acessível da spec: elemento próprio role=status
// aria-live=polite (index.html), texto exato vindo do router; visível
// por alguns segundos e anunciado por leitor de tela. Elemento
// separado do #live para o updatePanel não apagar o aviso.
let toastTimer = null;
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 6000);
}
function hideToast() {
  clearTimeout(toastTimer);
  const toast = $("toast");
  if (toast) { toast.hidden = true; toast.textContent = ""; }
}

function applyHash() {
  const resolved = parseRoute(window.location.hash, SCENES);
  // embed não tem efeito visual: só modo=projecao redesenha.
  const modeChanged = resolved.modo !== state.modo;
  state.embed = resolved.embed;
  state.modo = resolved.modo;
  if (modeChanged) applyDisplayMode();
  if (resolved.invalid) {
    if (resolved.scene !== state.scene)
      setScene(resolved.scene, { syncHash: false });
    // Normaliza para a cena exibida, preservando embed/modo pedidos.
    history.replaceState(null, "", hashForScene(state.scene, currentUrlState()));
    showToast(resolved.toast);
  } else if (resolved.scene !== state.scene) {
    setScene(resolved.scene, { syncHash: false, stepIndex: resolved.stepIndex });
  } else if (resolved.stepIndex !== stepIndexForProgress(state.progress)) {
    goStep(resolved.stepIndex, { sync: false });
  }
  if (modeChanged) { renderer.resize(); draw(); }
  // Passo inválido/fora da faixa ou parâmetro desconhecido: a URL é
  // normalizada para a forma canônica do estado exibido, sem criar
  // entrada nova no histórico.
  const canonical = hashForScene(state.scene, currentUrlState());
  if (!resolved.invalid && window.location.hash !== canonical &&
      resolved.stepIndex === stepIndexForProgress(state.progress))
    history.replaceState(null, "", canonical);
}

// pushState/replaceState não disparam hashchange; edição manual do
// hash e voltar/avançar entre entradas (uma por cena visitada, pela
// política push-cena/replace-passo) disparam hashchange
// e popstate — applyHash é idempotente para o mesmo hash, então ouvir
// os dois é seguro.
window.addEventListener("hashchange", applyHash);
window.addEventListener("popstate", applyHash);

$("play").onclick = () => {
  if (state.progress >= 1) { state.progress = 0; syncUrl(); }
  setPlaying(!state.playing);
  draw();
};
$("prev").onclick = () => goStep(stepIndexForProgress(state.progress) - 1);
$("next").onclick = () => goStep(stepIndexForProgress(state.progress) + 1);
$("seek").oninput = e => {
  setPlaying(false); state.tween = null;
  const stepBefore = stepIndexForProgress(state.progress);
  state.progress = Number(e.target.value) / 1000;
  draw();
  if (stepIndexForProgress(state.progress) !== stepBefore) syncUrl();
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

document.title = `IsoLab — ${state.scene.title} · MathLab`;
applyDisplayMode();
buildTabs(); buildParams(); buildStepChips();
renderer.resize();
draw();
// Boot confirmado: desarma o vigia do index.html (v0.12.1), que
// avisaria na tela se o grafo de módulos não inicializasse.
clearTimeout(window.__isolabBootTimer);
// URL sempre compartilhável e canônica: normaliza hash vazio,
// desconhecido, passo inválido ou parâmetro estranho para o estado
// exibido, sem criar entrada extra no histórico.
if (window.location.hash !== hashForScene(state.scene, currentUrlState()))
  history.replaceState(null, "", hashForScene(state.scene, currentUrlState()));
if (initial.invalid) showToast(initial.toast);
