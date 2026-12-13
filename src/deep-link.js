// MathLab IsoLab — deep-link por cena e passo (Fase 0 da integração com
// o MathLab Aulas Visuais, reconciliada com a especificação técnica do
// Professor Alê de 2026-12-13). Lógica pura, sem DOM: o app.js liga isto
// ao location.hash e ao histórico.
//
// Convenção de URL (tudo no fragmento, sem recarregar):
//   #<sceneId>                             cena, passo 1 (canônica)
//   #<sceneId>?passo=<1..N>                passo inicial (1-based p/ o
//                                          professor; interno 0-based)
//   #<sceneId>?passo=N&embed=1             flag RESERVADA: reconhecida
//                                          pelo parser e preservada na
//                                          URL, SEM alteração visual
//                                          nesta fase
//   #<sceneId>?passo=N&modo=projecao       extra do IsoLab (fora da
//                                          spec): projeção ocupando a
//                                          largura, sem cabeçalho/abas
// Id de cena é imutável (ver docs/contrato-mathlab-iso-1.md): renomear
// exige id novo + alias antigo→novo em SCENE_ID_ALIASES, para links já
// publicados continuarem resolvendo (a URL é normalizada p/ a canônica).
//
// Regras de queda segura (nunca throw, nunca tela branca):
// - busca de cena exata e case-sensitive; id desconhecido (ou hash
//   malformado) → primeira cena (SCENES[0]) + toast acessível
//   INVALID_SCENE_MESSAGE (role=status, aria-live=polite no app.js);
// - passo inválido/NaN/não inteiro/< 1 → passo 1;
// - passo > máximo da cena → CLAMP para o máximo (ex.: ?passo=99 numa
//   cena de 4 passos abre no passo 4) — decisão do coordenador que
//   resolve a inconsistência da spec, documentada no CHANGELOG;
// - embed só liga com "1" ou "true"; qualquer outro valor → desligado;
// - modo só aceita "projecao" (com ou sem acento); outro valor → null;
// - parâmetros desconhecidos são ignorados (e somem na normalização).
//
// Histórico (decisão revista pelo Professor Alê em 2026-12-13, que
// substitui o replaceState-para-tudo da spec): trocar de CENA usa
// history.pushState — o botão Voltar do aluno desfaz a troca de cena,
// como ele espera de qualquer navegação — e trocar de PASSO (ou de
// embed/modo) usa history.replaceState, para o Voltar não virar uma
// escada de passos. Normalização de URL (hash inválido, passo fora da
// faixa, alias) também é replace: não cria entrada para um endereço
// que não é destino de navegação. Edição manual do hash e
// voltar/avançar continuam funcionando via hashchange/popstate no
// app.js. Ver historyActionForChange().

export const TOTAL_STEPS = 4;

/** Texto exato do toast acessível de cena não encontrada (spec). */
export const INVALID_SCENE_MESSAGE =
  "Cena não encontrada; exibindo cena inicial.";

/** Alias de ids aposentados → id canônico atual. Vazio hoje: nenhum id
 *  foi renomeado. Renomear uma cena exige id novo no manifesto E uma
 *  entrada aqui ("id-antigo": "id-novo"); o router resolve o alias e o
 *  app normaliza a URL para o id canônico. Nunca reutilizar id antigo
 *  para outro assunto. */
export const SCENE_ID_ALIASES = Object.freeze({});

/** Passo válido (1..totalSteps) a partir do texto do parâmetro.
 *  Inválido/NaN/não inteiro/< 1 → 1; acima do máximo → clamp no máximo. */
export function parseStep(raw, totalSteps = TOTAL_STEPS) {
  const max = Number.isInteger(totalSteps) && totalSteps >= 1
    ? totalSteps : TOTAL_STEPS;
  if (typeof raw !== "string" || !/^-?[0-9]+$/.test(raw)) return 1;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(n, max);
}

function parseEmbed(raw) {
  return raw === "1" || raw === "true";
}

function parseModo(raw) {
  if (typeof raw !== "string") return null;
  const v = raw.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return v === "projecao" ? "projecao" : null;
}

/** Decompõe um hash em { sceneId, passo, stepIndex, embed, modo }.
 *  `passo` é 1-based (como na URL); `stepIndex` é 0-based (player).
 *  Hash vazio/ausente → sceneId null, passo 1. Id malformado (escape
 *  inválido) é devolvido cru para o router marcar inválido + toast. */
export function parseHash(hash, totalSteps = TOTAL_STEPS) {
  const fallback = { sceneId: null, passo: 1, stepIndex: 0, embed: false, modo: null };
  if (typeof hash !== "string") return fallback;
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!raw.trim()) return fallback;
  const q = raw.indexOf("?");
  const idPart = q === -1 ? raw : raw.slice(0, q);
  const queryPart = q === -1 ? "" : raw.slice(q + 1);
  let sceneId;
  try {
    sceneId = decodeURIComponent(idPart).trim() || null;
  } catch {
    sceneId = idPart.trim() || null;
  }
  const params = new URLSearchParams(queryPart);
  const passo = parseStep(params.get("passo"), totalSteps);
  return {
    sceneId,
    passo,
    stepIndex: passo - 1,
    embed: parseEmbed(params.get("embed")),
    modo: parseModo(params.get("modo")),
  };
}

/** Extrai o id de cena de um hash ("#matematica-fracoes?passo=3" → id).
 *  Retorna null para hash vazio ou ausente. */
export function sceneIdFromHash(hash) {
  return parseHash(hash).sceneId;
}

/** Cena correspondente ao hash (busca exata, case-sensitive, com
 *  alias), ou null se o id não existir. */
export function sceneFromHash(hash, scenes, aliases = SCENE_ID_ALIASES) {
  const id = sceneIdFromHash(hash);
  if (!id) return null;
  return scenes.find(scene => scene.id === id)
    ?? scenes.find(scene => scene.id === aliases[id])
    ?? null;
}

/** Router da spec: parseRoute(location.hash, SCENES). Remove o "#",
 *  separa sceneId/query, busca exata case-sensitive (com alias de id
 *  aposentado) e resolve com queda segura: hash válido → aquela cena
 *  naquele passo (clamp no máximo real da cena); vazio → primeira cena,
 *  passo 1, sem aviso; id desconhecido/malformado → primeira cena com
 *  `invalid: true` e `toast` = INVALID_SCENE_MESSAGE para o app exibir
 *  no elemento role=status aria-live=polite. Nunca lança. */
export function parseRoute(hash, scenes, aliases = SCENE_ID_ALIASES) {
  const parsed = parseHash(hash);
  const direct = parsed.sceneId
    ? scenes.find(s => s.id === parsed.sceneId) ?? null
    : null;
  const viaAlias = !direct && parsed.sceneId && aliases[parsed.sceneId]
    ? scenes.find(s => s.id === aliases[parsed.sceneId]) ?? null
    : null;
  const scene = direct ?? viaAlias;
  const invalid = parsed.sceneId !== null && scene === null;
  const resolved = scene ?? scenes[0];
  // Re-parse do passo com o máximo real da cena exibida (clamp certo
  // mesmo se uma cena futura tiver total de passos diferente de 4).
  const query = typeof hash === "string" && hash.includes("?")
    ? hash.slice(hash.indexOf("?") + 1) : "";
  const passo = invalid ? 1
    : parseStep(new URLSearchParams(query).get("passo"),
        resolved.steps?.length ?? TOTAL_STEPS);
  return {
    scene: resolved,
    sceneId: resolved.id,
    requestedId: parsed.sceneId,
    found: scene !== null,
    invalid,
    viaAlias: viaAlias !== null,
    passo,
    stepIndex: passo - 1,
    embed: parsed.embed,
    modo: parsed.modo,
    toast: invalid ? INVALID_SCENE_MESSAGE : null,
  };
}

/** Compatibilidade: nome anterior do router. */
export function resolveSceneFromHash(hash, scenes, aliases = SCENE_ID_ALIASES) {
  return parseRoute(hash, scenes, aliases);
}

/** Hash canônico: "#<id>", com "?passo=N" só quando N > 1 (passo 1 é o
 *  padrão e fica fora da URL), "&embed=1" e "&modo=projecao" quando
 *  ativos. Ordem fixa: passo, embed, modo — mesma entrada, mesmo hash.
 *  Passo acima do máximo sofre clamp; inválido/<1 vira 1 (omitido). */
export function hashForScene(scene, { passo = 1, embed = false, modo = null } = {}) {
  const id = typeof scene === "string" ? scene : scene.id;
  const totalSteps = typeof scene === "string"
    ? TOTAL_STEPS : (scene.steps?.length ?? TOTAL_STEPS);
  const params = new URLSearchParams();
  const p = parseStep(String(passo), totalSteps);
  if (p > 1) params.set("passo", String(p));
  if (embed) params.set("embed", "1");
  if (modo === "projecao") params.set("modo", "projecao");
  const query = params.toString();
  return query ? `#${id}?${query}` : `#${id}`;
}

/** Política de histórico entre dois estados de URL ({sceneId, passo,
 *  embed, modo} ou hashes), decisão revista do Professor Alê em
 *  2026-12-13: cena diferente → "push" (history.pushState; o Voltar
 *  do aluno desfaz a troca de cena); mesma cena com passo/embed/modo
 *  diferente → "replace" (history.replaceState; passo não vira
 *  escada no Voltar); idêntico → "none". */
export function historyActionForChange(prev, next) {
  const a = typeof prev === "string" ? parseHash(prev) : prev;
  const b = typeof next === "string" ? parseHash(next) : next;
  if (a.sceneId !== b.sceneId) return "push";
  if (a.passo !== b.passo || a.embed !== b.embed || a.modo !== b.modo)
    return "replace";
  return "none";
}
