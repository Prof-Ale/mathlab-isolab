// Fase 0 da integração IsoLab ↔ Aulas Visuais, reconciliada com a
// especificação técnica do Professor Alê de 2026-12-13 e com as
// decisões revistas do mesmo dia: parseRoute, passo com clamp,
// histórico push-cena/replace-passo, embed reservado sem efeito
// visual, toast acessível, alias de id, fronteira de metadados
// (mediação do piloto = sugestão não-oficial), fallback SVG textual
// e catalogo.json determinístico nas 60 cenas (módulos definidos,
// não diminuem).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { SCENES } from "../src/scenes/manifest.js";
import {
  parseHash,
  parseRoute,
  parseStep,
  sceneIdFromHash,
  sceneFromHash,
  resolveSceneFromHash,
  hashForScene,
  historyActionForChange,
  INVALID_SCENE_MESSAGE,
  SCENE_ID_ALIASES,
} from "../src/deep-link.js";
import {
  CATALOG_CONTRACT,
  DIDATICA_FIELDS,
  MEDIACAO_FIELDS,
  serializeCatalog,
  validateDidaticaSource,
} from "../src/catalogo.js";
import { loadCatalog, svgDimensions } from "../scripts/catalogo-fontes.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE_URL = "https://prof-ale.github.io/mathlab-isolab/";

test("deep-link: hash válido resolve para a cena certa", () => {
  assert.equal(sceneIdFromHash("#matematica-fracoes"), "matematica-fracoes");
  assert.equal(sceneFromHash("#matematica-fracoes", SCENES).id,
    "matematica-fracoes");
  assert.equal(sceneFromHash("#fisica-efeito-doppler", SCENES).id,
    "fisica-efeito-doppler");
  const resolved = resolveSceneFromHash("#fisica-efeito-doppler", SCENES);
  assert.equal(resolved.scene.id, "fisica-efeito-doppler");
  assert.equal(resolved.found, true);
  assert.equal(resolved.invalid, false);
});

test("deep-link: hash vazio ou ausente cai na primeira cena", () => {
  for (const hash of ["", "#", null, undefined]) {
    const resolved = resolveSceneFromHash(hash, SCENES);
    assert.equal(resolved.scene, SCENES[0], JSON.stringify(hash));
    assert.equal(resolved.found, false);
    assert.equal(resolved.invalid, false);
    assert.equal(resolved.requestedId, null);
  }
});

test("parseRoute: #inexistente cai em SCENES[0] com toast da spec", () => {
  // Busca exata e case-sensitive: maiúsculas não resolvem; hash
  // malformado também é inválido. Nunca throw, nunca tela branca.
  for (const hash of ["#cena-que-nao-existe", "#matematica-fracoes/4",
    "#MATEMATICA-FRACOES", "#%E0%A4%A", "#inexistente?passo=3"]) {
    const resolved = parseRoute(hash, SCENES);
    assert.equal(resolved.scene, SCENES[0], hash);
    assert.equal(resolved.found, false, hash);
    assert.equal(resolved.invalid, true, hash);
    assert.equal(resolved.passo, 1, hash);
    assert.equal(resolved.toast,
      "Cena não encontrada; exibindo cena inicial.", hash);
    assert.equal(resolved.toast, INVALID_SCENE_MESSAGE, hash);
  }
  // Hash válido/vazio não gera toast.
  assert.equal(parseRoute("#matematica-fracoes", SCENES).toast, null);
  assert.equal(parseRoute("", SCENES).toast, null);
  // O toast no HTML é acessível: role=status + aria-live=polite.
  const html = readFileSync(join(root, "index.html"), "utf8");
  assert.match(html,
    /id="toast"[^>]*role="status"[^>]*aria-live="polite"/);
});

test("deep-link: toda cena tem hash canônico que resolve de volta", () => {
  for (const scene of SCENES) {
    assert.equal(hashForScene(scene), `#${scene.id}`);
    assert.equal(sceneFromHash(hashForScene(scene), SCENES), scene);
  }
});

test("ids de cena: únicos, kebab-case estável com prefixo de área", () => {
  // Id é imutável depois de publicado: link profundo e catálogo do
  // consumidor apontam para ele. Renomear = quebrar link; cena nova
  // ganha id novo. Ver docs/contrato-mathlab-iso-1.md.
  const ids = SCENES.map(s => s.id);
  assert.equal(new Set(ids).size, ids.length, "ids duplicados");
  for (const scene of SCENES) {
    assert.match(scene.id, /^(matematica|fisica)-[a-z0-9]+(-[a-z0-9]+)*$/,
      scene.id);
    const prefix = scene.area === "Matemática" ? "matematica-" : "fisica-";
    assert.ok(scene.id.startsWith(prefix),
      `${scene.id} deveria começar com ${prefix}`);
  }
});

test("catalogo.json: sincronizado com as fontes (regenerar é obrigatório)", () => {
  // Fontes: manifesto + src/didatica.json + fallback/*.svg.
  const expected = serializeCatalog(loadCatalog(root).catalog);
  const actual = readFileSync(join(root, "catalogo.json"), "utf8");
  assert.equal(actual, expected,
    "catalogo.json divergiu das fontes — rode `npm run catalogo`");
});

test("catalogo.json: contrato, versão e URL profunda por cena", () => {
  const catalog = JSON.parse(readFileSync(join(root, "catalogo.json"), "utf8"));
  const { version } = JSON.parse(
    readFileSync(join(root, "package.json"), "utf8"));
  assert.equal(catalog.contrato, CATALOG_CONTRACT);
  assert.equal(catalog.versaoIsoLab, version);
  assert.equal(catalog.contratoCena, "mathlab.iso/1");
  assert.equal(catalog.totalCenas, SCENES.length);
  assert.deepEqual(catalog.cenas.map(c => c.id), SCENES.map(s => s.id));
  for (const cena of catalog.cenas) {
    assert.ok(cena.titulo && cena.area && cena.grupo, cena.id);
    assert.equal(cena.url, `${BASE_URL}#${cena.id}`);
    // A URL profunda do catálogo resolve para a cena no deep-link.
    assert.equal(sceneFromHash(new URL(cena.url).hash, SCENES).id, cena.id);
  }
});

const MATEMATICA = SCENES.filter(c => c.area === "Matemática").map(c => c.id);
const PILOTO = [
  "matematica-fracoes",
  "matematica-porcentagem",
  "matematica-area-perimetro",
  "matematica-media",
  "matematica-mediana-moda",
];

test("deep-link com passo: ?passo=N abre no passo N (1–4)", () => {
  for (let n = 1; n <= 4; n++) {
    const resolved = resolveSceneFromHash(
      `#matematica-fracoes?passo=${n}`, SCENES);
    assert.equal(resolved.scene.id, "matematica-fracoes");
    assert.equal(resolved.passo, n);
    assert.equal(resolved.stepIndex, n - 1);
  }
  assert.equal(sceneIdFromHash("#matematica-fracoes?passo=3"),
    "matematica-fracoes");
});

test("deep-link com passo: inválido/NaN/<1 cai no passo 1", () => {
  for (const passo of ["0", "-1", "abc", "NaN", "2.5", "", " 3", "3 "]) {
    const resolved = resolveSceneFromHash(
      `#matematica-fracoes?passo=${encodeURIComponent(passo)}`, SCENES);
    assert.equal(resolved.scene.id, "matematica-fracoes", passo);
    assert.equal(resolved.passo, 1, passo);
    assert.equal(resolved.invalid, false, passo);
  }
  assert.equal(parseStep("4"), 4);
  assert.equal(parseStep(null), 1);
  // Cena inválida: passo pedido não se aplica à cena exibida.
  const invalid = resolveSceneFromHash("#nao-existe?passo=4", SCENES);
  assert.equal(invalid.invalid, true);
  assert.equal(invalid.passo, 1);
});

test("parseRoute: #id e #id?passo=3 (1-based fora, 0-based dentro)", () => {
  const plain = parseRoute("#matematica-fracoes", SCENES);
  assert.equal(plain.scene.id, "matematica-fracoes");
  assert.equal(plain.passo, 1);
  assert.equal(plain.stepIndex, 0);
  const stepped = parseRoute("#matematica-fracoes?passo=3", SCENES);
  assert.equal(stepped.scene.id, "matematica-fracoes");
  assert.equal(stepped.passo, 3);
  assert.equal(stepped.stepIndex, 2);
});

test("deep-link com passo: acima do máximo sofre clamp (?passo=99 → 4)", () => {
  // Decisão do coordenador p/ a inconsistência da spec: > máximo
  // clampa no máximo; inválido/<1 (teste acima) cai no passo 1.
  for (const passo of ["5", "99", "1000000"]) {
    const resolved = parseRoute(
      `#matematica-fracoes?passo=${passo}`, SCENES);
    assert.equal(resolved.passo, 4, passo);
    assert.equal(resolved.stepIndex, 3, passo);
  }
  assert.equal(parseStep("99"), 4);
  assert.equal(parseStep("99", 4), 4);
  assert.equal(hashForScene("matematica-fracoes", { passo: 99 }),
    "#matematica-fracoes?passo=4");
});

test("deep-link: embed e modo=projecao no parser, com queda segura", () => {
  assert.deepEqual(parseHash("#matematica-media?passo=2&embed=1"), {
    sceneId: "matematica-media", passo: 2, stepIndex: 1,
    embed: true, modo: null,
  });
  assert.equal(parseHash("#matematica-media?embed=true").embed, true);
  for (const v of ["0", "false", "sim", ""])
    assert.equal(parseHash(`#matematica-media?embed=${v}`).embed, false, v);
  assert.equal(parseHash("#matematica-media?modo=projecao").modo, "projecao");
  assert.equal(
    parseHash("#matematica-media?modo=proje%C3%A7%C3%A3o").modo, "projecao");
  assert.equal(parseHash("#matematica-media?modo=cinema").modo, null);
  // Parâmetro desconhecido é ignorado, não quebra.
  const parsed = parseHash("#matematica-media?passo=3&foo=bar");
  assert.equal(parsed.passo, 3);
});

test("deep-link: roundtrip hash canônico de toda cena, passo e modo", () => {
  for (const scene of SCENES)
    for (const passo of [1, 2, 3, 4])
      for (const extra of [{}, { embed: true }, { modo: "projecao" },
        { embed: true, modo: "projecao" }]) {
        const hash = hashForScene(scene, { passo, ...extra });
        const parsed = parseHash(hash);
        assert.equal(parsed.sceneId, scene.id, hash);
        assert.equal(parsed.passo, passo, hash);
        assert.equal(parsed.embed, extra.embed ?? false, hash);
        assert.equal(parsed.modo, extra.modo ?? null, hash);
        // Canônico é ponto fixo: re-serializar não muda.
        assert.equal(hashForScene(scene, parsed), hash);
      }
  // Passo 1 é o padrão e fica fora da URL.
  assert.equal(hashForScene("matematica-fracoes", { passo: 1 }),
    "#matematica-fracoes");
  assert.equal(hashForScene("matematica-fracoes", { passo: 3, embed: true }),
    "#matematica-fracoes?passo=3&embed=1");
});

test("histórico (decisão revista 2026-12-13): push na cena, replace no passo", () => {
  // O argumento do botão Voltar do aluno venceu o replaceState-para-
  // tudo da spec: cena nova empilha (Voltar desfaz a troca de cena),
  // passo novo substitui (Voltar não vira escada de passos).
  assert.equal(historyActionForChange(
    "#matematica-fracoes", "#matematica-media"), "push");
  assert.equal(historyActionForChange(
    "#matematica-fracoes?passo=3", "#matematica-media?passo=3"), "push");
  assert.equal(historyActionForChange(
    "#matematica-fracoes?passo=4", "#matematica-media"), "push");
  assert.equal(historyActionForChange(
    "#matematica-fracoes", "#matematica-fracoes?passo=2"), "replace");
  assert.equal(historyActionForChange(
    "#matematica-fracoes?passo=2", "#matematica-fracoes?passo=4"), "replace");
  assert.equal(historyActionForChange(
    "#matematica-fracoes?passo=2",
    "#matematica-fracoes?passo=2&embed=1"), "replace");
  assert.equal(historyActionForChange(
    "#matematica-fracoes?passo=2", "#matematica-fracoes?passo=2"), "none");
  assert.equal(historyActionForChange(
    "#matematica-fracoes?passo=1", "#matematica-fracoes"), "none");
  assert.equal(historyActionForChange(
    "#matematica-fracoes", "#matematica-fracoes?modo=projecao"), "replace");
  // Fiação no app: syncUrl empilha só quando a política manda push;
  // passo (goStep) e normalização seguem replaceState.
  const app = readFileSync(join(root, "src/app.js"), "utf8");
  assert.match(app, /action === "push"\) history\.pushState/);
  assert.match(app, /history\.replaceState/);
});

test("catalogo.json: Matemática com metadados, Física pendente explícita", () => {
  const catalog = JSON.parse(readFileSync(join(root, "catalogo.json"), "utf8"));
  // Os módulos estão definidos e não diminuem: as 60 cenas permanecem,
  // com o mesmo peso; pendente é faseamento, não redução de escopo.
  assert.equal(catalog.totalCenas, 60);
  assert.equal(catalog.cenas.length, SCENES.length);
  assert.match(catalog.escopo, /não redução de escopo/);
  assert.deepEqual(catalog.resumo, {
    didaticaRascunho: MATEMATICA.length,
    didaticaPendente: SCENES.length - MATEMATICA.length,
    fallbackVisual: PILOTO.length,
  });
  // Fronteira de metadados (2026-12-13): o catálogo declara no topo
  // o que é da cena e que a mediação contextual é do Aulas Visuais.
  assert.match(catalog.fronteiraMetadados.daCena, /conceitoChave/);
  assert.match(catalog.fronteiraMetadados.daCena, /totalPassos/);
  assert.match(catalog.fronteiraMetadados.mediacao,
    /sugestão não-oficial/);
  assert.match(catalog.fronteiraMetadados.mediacao, /Aulas Visuais/);
  for (const cena of catalog.cenas) {
    assert.deepEqual(Object.keys(cena.didatica),
      ["status", ...DIDATICA_FIELDS, "mediacao"], cena.id);
    // Mediação marcada como sugestão não-oficial (piloto) ou pendente
    // (resto) — nunca verdade única; rascunho preservado, não apagado.
    assert.deepEqual(cena.didatica.mediacao.campos, MEDIACAO_FIELDS, cena.id);
    assert.match(cena.didatica.mediacao.nota, /ecossistema/, cena.id);
    if (MATEMATICA.includes(cena.id)) {
      assert.equal(cena.didatica.status, "rascunho", cena.id);
      for (const field of ["conceitoCentral", "formulaPrincipal"])
        assert.ok(typeof cena.didatica[field] === "string" &&
          cena.didatica[field].length > 20, `${cena.id}.${field}`);
      if (PILOTO.includes(cena.id)) {
        assert.equal(cena.didatica.mediacao.status,
          "sugestao-nao-oficial", cena.id);
        for (const field of MEDIACAO_FIELDS)
          assert.ok(cena.didatica[field].length > 20, `${cena.id}.${field}`);
      } else {
        // Fronteira: sem mediação nova fora do piloto.
        assert.equal(cena.didatica.mediacao.status, "pendente", cena.id);
        for (const field of MEDIACAO_FIELDS)
          assert.equal(cena.didatica[field], null, `${cena.id}.${field}`);
        assert.equal(cena.fallbackVisual, null, cena.id);
      }
    } else {
      assert.equal(cena.didatica.status, "pendente", cena.id);
      assert.equal(cena.didatica.mediacao.status, "pendente", cena.id);
      for (const field of DIDATICA_FIELDS)
        assert.equal(cena.didatica[field], null, `${cena.id}.${field}`);
      assert.equal(cena.fallbackVisual, null, cena.id);
    }
  }
});

test("didatica.json: fonte editorial validada contra o manifesto", () => {
  const fonte = JSON.parse(
    readFileSync(join(root, "src/didatica.json"), "utf8"));
  assert.deepEqual(Object.keys(fonte.cenas).sort(), [...MATEMATICA].sort());
  assert.equal(MATEMATICA.length, 22);
  assert.deepEqual(validateDidaticaSource(fonte.cenas, SCENES), []);
  // Erros que o gerador deve barrar:
  const completo = fonte.cenas[PILOTO[0]];
  assert.ok(validateDidaticaSource(
    { "cena-inventada": completo }, SCENES).length > 0);
  assert.ok(validateDidaticaSource(
    { [PILOTO[0]]: { ...completo, erroComum: "" } }, SCENES).length > 0);
  // Entrada só-da-cena (sem mediação) é válida; mediação parcial, não.
  const { erroComum, perguntaDisparadora, suporteDUA, ...soCena } = completo;
  assert.deepEqual(validateDidaticaSource(
    { [PILOTO[0]]: soCena }, SCENES), []);
  assert.ok(validateDidaticaSource(
    { [PILOTO[0]]: { ...soCena, erroComum: "x" } }, SCENES).length > 0);
  assert.ok(validateDidaticaSource(
    { [PILOTO[0]]: { ...completo, status: "aprovado" } }, SCENES).length > 0);
});

test("fallback visual: SVG textual do piloto confere com o catálogo", () => {
  // SVG, não PNG: a rota de publicação (push-files/MCP) só aceita
  // snapshot UTF-8 — binário faz o push falhar. Tetos medidos na
  // conversão: 16.913–61.558 bytes/cena (porcentagem é a maior, grade
  // 10×10 com 758 operações), 154.339 no total, abaixo dos 164.948
  // bytes dos PNGs removidos; em gzip, ≈12,5 KB no total.
  const catalog = JSON.parse(readFileSync(join(root, "catalogo.json"), "utf8"));
  let total = 0;
  for (const id of PILOTO) {
    const cena = catalog.cenas.find(c => c.id === id);
    const fb = cena.fallbackVisual;
    assert.deepEqual(Object.keys(fb),
      ["caminho", "tipo", "largura", "altura", "bytes", "passo",
        "parametros"], id);
    assert.equal(fb.caminho, `fallback/${id}.svg`);
    assert.equal(fb.tipo, "image/svg+xml");
    assert.equal(fb.largura, 960, id);
    assert.equal(fb.altura, 600, id);
    assert.equal(fb.passo, 4);
    assert.equal(fb.parametros, "padrao");
    const path = join(root, fb.caminho);
    assert.equal(statSync(path).size, fb.bytes, id);
    assert.deepEqual(svgDimensions(readFileSync(path)),
      { largura: fb.largura, altura: fb.altura }, id);
    assert.ok(fb.bytes < 65_000, `${id}: ${fb.bytes} bytes`);
    total += fb.bytes;
    // UTF-8 válido, título acessível da cena, texto de verdade e
    // nenhuma referência externa (xmlns é identificador, não busca).
    const svg = new TextDecoder("utf-8", { fatal: true })
      .decode(readFileSync(path));
    assert.ok(!svg.includes("\0"), id);
    assert.match(svg, /<svg[^>]*width="960" height="600"/, id);
    assert.ok(svg.includes(`<title id="titulo">${cena.titulo}`), id);
    assert.match(svg, /<text[^>]*font-size=/, id);
    assert.doesNotMatch(svg,
      /<image|<script|@import|href=|url\(\s*['"]?https?:/i, id);
  }
  assert.ok(total < 165_000, `fallback total: ${total} bytes`);
});

test("fallback visual: gerador determinístico, 2x byte a byte idêntico", () => {
  const paths = PILOTO.map(id => join(root, "fallback", `${id}.svg`));
  const before = paths.map(p => readFileSync(p));
  const runs = [];
  for (let i = 0; i < 2; i++) {
    execFileSync(process.execPath,
      [join(root, "scripts/gerar-fallback.mjs")], { cwd: root });
    runs.push(paths.map(p => readFileSync(p)));
  }
  for (const [i, id] of PILOTO.entries()) {
    assert.ok(runs[0][i].equals(runs[1][i]), `${id}: gerador divergiu`);
    assert.ok(runs[0][i].equals(before[i]),
      `${id}: gerador divergiu do arquivo versionado`);
  }
});

test("árvore publicada: nenhum binário, tudo UTF-8 válido (push UTF-8)", () => {
  // A rota de publicação só aceita snapshot UTF-8; um único binário
  // (foi o caso dos PNGs de fallback) derruba o push inteiro. Este
  // teste varre a árvore publicada (tudo, exceto o workflow, que é
  // excluído do manifesto de push) e cobra UTF-8 válido sem NUL.
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const files = [];
  const walk = dir => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        // .git/node_modules não são árvore publicada: no CI o checkout
        // traz .git/index binário e a varredura derrubava a suíte
        // (falha da v0.10.0, Actions #12) sem nenhum binário real.
        if (![".github", ".git", "node_modules"].includes(entry.name))
          walk(path);
      } else files.push(path);
    }
  };
  walk(root);
  assert.ok(files.length > 90, `arquivos: ${files.length}`);
  for (const path of files) {
    const rel = path.slice(root.length + 1);
    assert.doesNotMatch(rel, /\.(png|jpe?g|gif|webp|ico|pdf|zip|woff2?|ttf)$/i,
      `${rel}: binário na árvore publicada`);
    const bytes = readFileSync(path);
    assert.ok(!bytes.includes(0), `${rel}: contém byte NUL`);
    assert.doesNotThrow(() => decoder.decode(bytes),
      `${rel}: não é UTF-8 válido`);
  }
});

test("embed=1: flag reservada no parser, preservada e sem efeito visual", () => {
  const resolved = parseRoute("#matematica-media?passo=2&embed=1", SCENES);
  assert.equal(resolved.embed, true);
  // Preservada na URL canônica ao navegar de cena/passo.
  assert.equal(
    hashForScene("matematica-fracoes", { passo: 3, embed: resolved.embed }),
    "#matematica-fracoes?passo=3&embed=1");
  // Sem alteração visual: nenhuma regra CSS de embed e o app não
  // alterna classe visual por embed (só modo=projecao, extra).
  const css = readFileSync(join(root, "assets/css/app.css"), "utf8");
  assert.doesNotMatch(css, /body\.embed/);
  const app = readFileSync(join(root, "src/app.js"), "utf8");
  assert.doesNotMatch(app, /classList\.toggle\("embed"/);
  // Histórico push-cena/replace-passo é testado no teste próprio;
  // embed não cria entrada nem efeito visual por si só.
  assert.match(app, /history\.replaceState/);
  // Acessibilidade intacta: região viva do passo e descrição seguem.
  const html = readFileSync(join(root, "index.html"), "utf8");
  assert.match(html, /id="live"/);
  assert.match(html, /Descrição acessível da cena/);
});

test("alias de id: mecanismo vazio hoje, router resolve aposentado", () => {
  assert.deepEqual(SCENE_ID_ALIASES, {});
  const aliases = { "matematica-fracoes-antigo": "matematica-fracoes" };
  const resolved = parseRoute(
    "#matematica-fracoes-antigo?passo=2", SCENES, aliases);
  assert.equal(resolved.scene.id, "matematica-fracoes");
  assert.equal(resolved.viaAlias, true);
  assert.equal(resolved.invalid, false);
  assert.equal(resolved.passo, 2);
  // Alias apontando p/ id inexistente continua queda segura + toast.
  const broken = parseRoute("#antigo", SCENES, { antigo: "sumiu" });
  assert.equal(broken.scene, SCENES[0]);
  assert.equal(broken.invalid, true);
  assert.equal(broken.toast, INVALID_SCENE_MESSAGE);
});

test("catalogo.json: esquema da spec nas 60 cenas, sem vínculo inventado", () => {
  const catalog = JSON.parse(readFileSync(join(root, "catalogo.json"), "utf8"));
  assert.equal(catalog.versaoIsoLab,
    JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version);
  assert.equal(catalog.totalCenas, 60);
  assert.equal(catalog.cenas.length, 60);
  assert.match(catalog.hashManifesto, /^[0-9a-f]{64}$/);
  assert.equal(catalog.hashManifesto, catalog.manifestoSha256);
  for (const [i, cena] of catalog.cenas.entries()) {
    const scene = SCENES[i];
    for (const field of ["id", "titulo", "subtitulo", "area", "grupo",
      "totalPassos", "formulaPrincipal", "conceitoChave", "urlCanonica",
      "curriculum"])
      assert.ok(field in cena, `${cena.id}: falta ${field}`);
    assert.equal(cena.titulo, scene.title, cena.id);
    assert.equal(cena.subtitulo, scene.subtitle, cena.id);
    assert.equal(cena.totalPassos, scene.steps.length, cena.id);
    assert.equal(cena.urlCanonica, `${BASE_URL}#${cena.id}`, cena.id);
    assert.equal(cena.urlCanonica, cena.url, cena.id);
    assert.deepEqual(cena.curriculum,
      { status: "sem-vinculo-aprovado" }, cena.id);
    // Derivados da fonte didática: piloto rascunho preenchido; resto
    // null + status pendente (faseamento, as 60 permanecem).
    if (MATEMATICA.includes(cena.id)) {
      assert.equal(cena.didatica.status, "rascunho", cena.id);
      assert.equal(cena.formulaPrincipal,
        cena.didatica.formulaPrincipal, cena.id);
      assert.equal(cena.conceitoChave,
        cena.didatica.conceitoCentral, cena.id);
      assert.ok(cena.formulaPrincipal.length > 5, cena.id);
      assert.ok(cena.conceitoChave.length > 20, cena.id);
    } else {
      assert.equal(cena.didatica.status, "pendente", cena.id);
      assert.equal(cena.formulaPrincipal, null, cena.id);
      assert.equal(cena.conceitoChave, null, cena.id);
    }
  }
});

test("catalogo.json: gerador determinístico, 2x byte a byte idêntico", () => {
  const path = join(root, "catalogo.json");
  const before = readFileSync(path);
  const runs = [];
  for (let i = 0; i < 2; i++) {
    execFileSync(process.execPath,
      [join(root, "scripts/gerar-catalogo.mjs")], { cwd: root });
    runs.push(readFileSync(path));
  }
  assert.ok(runs[0].equals(runs[1]), "gerador divergiu entre execuções");
  assert.ok(runs[0].equals(before), "gerador divergiu do arquivo versionado");
  // Sem carimbo de tempo variável no arquivo.
  assert.doesNotMatch(runs[0].toString("utf8"),
    /geradoEm|timestamp|dataGeracao/i);
});
