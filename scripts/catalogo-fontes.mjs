// Fontes do catalogo.json, compartilhadas entre o gerador
// (scripts/gerar-catalogo.mjs) e o teste de sincronização
// (tests/integracao.test.mjs): manifesto + fonte editorial de
// didática (src/didatica.json) + fallback visual (fallback/*.svg).
// Determinístico: dimensões e bytes vêm dos arquivos versionados.
// O fallback é SVG textual (não PNG binário) porque a rota de
// publicação só aceita snapshot UTF-8; arquivo não-SVG em fallback/
// é erro aqui, para o binário não voltar sem ninguém perceber.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { SCENES } from "../src/scenes/manifest.js";
import {
  DIDATICA_CONTRACT,
  buildCatalog,
  canonicalCatalogScenes,
  catalogScenes,
  validateDidaticaSource,
} from "../src/catalogo.js";

export const BASE_URL = "https://prof-ale.github.io/mathlab-isolab/";

/** Dimensões de um SVG textual a partir de width/height da raiz
 *  (com viewBox como conferência). UTF-8 inválido é erro: é a
 *  garantia de que o arquivo publica pela rota de snapshot UTF-8. */
export function svgDimensions(buffer) {
  const text = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  const root = /<svg\b[^>]*>/.exec(text)?.[0];
  const width = root && /\bwidth="([0-9.]+)"/.exec(root)?.[1];
  const height = root && /\bheight="([0-9.]+)"/.exec(root)?.[1];
  const viewBox = root && /\bviewBox="0 0 ([0-9.]+) ([0-9.]+)"/.exec(root);
  if (!width || !height || !viewBox ||
      Number(width) !== Number(viewBox[1]) ||
      Number(height) !== Number(viewBox[2]))
    throw new Error("arquivo não é SVG válido com width/height/viewBox");
  return { largura: Number(width), altura: Number(height) };
}

/** Mapa id → fallbackVisual a partir de fallback/<id>.svg.
 *  Arquivo de cena desconhecida é erro: fallback órfão não entra.
 *  Arquivo que não seja .svg também é erro (binário não publica). */
export function loadFallback(root, scenes = SCENES) {
  const dir = join(root, "fallback");
  const fallback = {};
  if (!existsSync(dir)) return fallback;
  const ids = new Set(scenes.map(s => s.id));
  for (const file of readdirSync(dir).sort()) {
    if (!file.endsWith(".svg"))
      throw new Error(`fallback/${file}: só SVG textual é publicável ` +
        `(a rota de publicação aceita apenas snapshot UTF-8)`);
    const id = file.slice(0, -4);
    if (!ids.has(id))
      throw new Error(`fallback/${file}: cena desconhecida "${id}"`);
    const path = join(dir, file);
    const { largura, altura } = svgDimensions(readFileSync(path));
    fallback[id] = {
      caminho: `fallback/${file}`,
      tipo: "image/svg+xml",
      largura,
      altura,
      bytes: statSync(path).size,
      passo: 4,
      parametros: "padrao",
    };
  }
  return fallback;
}

/** Carrega e valida todas as fontes; monta o objeto do catálogo. */
export function loadCatalog(root) {
  const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const fonte = JSON.parse(readFileSync(join(root, "src/didatica.json"), "utf8"));
  if (fonte.contrato !== DIDATICA_CONTRACT)
    throw new Error(`src/didatica.json: contrato deve ser "${DIDATICA_CONTRACT}"`);
  const didatica = fonte.cenas ?? {};
  const errors = validateDidaticaSource(didatica, SCENES);
  if (errors.length) throw new Error(errors.join("\n"));
  const fallback = loadFallback(root);
  const manifestoSha256 = createHash("sha256")
    .update(canonicalCatalogScenes(
      catalogScenes(SCENES, BASE_URL, { didatica, fallback })))
    .digest("hex");
  const catalog = buildCatalog(SCENES, {
    version, baseUrl: BASE_URL, manifestoSha256, didatica, fallback,
  });
  return { catalog, didatica, fallback, version, manifestoSha256 };
}
