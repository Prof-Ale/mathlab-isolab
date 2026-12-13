// Gera catalogo.json na raiz do site (é a raiz que o GitHub Pages
// serve neste repositório; tools/, dist/ ou public/ não seriam
// publicados) a partir do manifesto de cenas,
// da fonte editorial de didática (src/didatica.json) e do fallback
// visual em SVG textual (fallback/*.svg). Uso: npm run catalogo
// Determinístico byte a byte, sem carimbo de tempo variável: rodar
// duas vezes produz o mesmo arquivo (teste em integracao.test.mjs). Obrigatório
// ao adicionar cena, mudar metadado, preencher didática ou gerar
// fallback — tests/integracao.test.mjs falha se o catalogo.json
// versionado divergir das fontes. Nunca editar catalogo.json à mão.
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { serializeCatalog } from "../src/catalogo.js";
import { loadCatalog } from "./catalogo-fontes.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { catalog, version, manifestoSha256 } = loadCatalog(root);
writeFileSync(join(root, "catalogo.json"), serializeCatalog(catalog));
console.log(
  `catalogo.json gerado: ${catalog.totalCenas} cenas, IsoLab v${version}, ` +
  `didática rascunho ${catalog.resumo.didaticaRascunho}/` +
  `${catalog.totalCenas}, fallback ${catalog.resumo.fallbackVisual}, ` +
  `manifesto sha256 ${manifestoSha256.slice(0, 12)}…`,
);
