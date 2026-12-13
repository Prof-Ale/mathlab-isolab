// MathLab IsoLab — export de metadados das cenas (catalogo.json na raiz
// do site), fonte do catálogo gerado do lado consumidor na integração
// com o MathLab Aulas Visuais (Fase 0 aprimorada). Lógica pura e
// determinística: mesma entrada → mesmo arquivo, sem carimbo de tempo.
// Regenerar com `npm run catalogo` (scripts/gerar-catalogo.mjs) sempre
// que uma cena entrar, mudar de metadado, ganhar mediação didática
// (src/didatica.json) ou fallback visual (fallback/); o teste em
// tests/integracao.test.mjs falha se o catalogo.json divergir.
//
// Campos aditivos da Fase 0 (contrato segue /1), reconciliados com a
// especificação técnica do Professor Alê de 2026-12-13: o catálogo
// expõe também os nomes da spec — versaoIsoLab, totalCenas,
// hashManifesto (alias de manifestoSha256) e, por cena, totalPassos,
// formulaPrincipal, conceitoChave, urlCanonica e curriculum — sem
// remover nem renomear nenhum campo anterior. Gerador e arquivo ficam
// em scripts/gerar-catalogo.mjs + catalogo.json na raiz porque é a raiz
// que o GitHub Pages serve; tools/, dist/ ou public/ não seriam
// publicados neste repositório. Determinismo byte a byte: nenhum
// carimbo de tempo variável entra no arquivo (teste roda o gerador
// duas vezes e compara os bytes).
//
// Campos aditivos anteriores (mantidos):
// - didatica: mediação didática por cena. "rascunho" = texto proposto
//   aguardando revisão editorial; "pendente" = ainda sem mediação,
//   campos explicitamente nulos. Nunca preencher por inferência: a
//   fórmula do passo final de cada cena é um exemplo com números, não
//   a fórmula geral, então formulaPrincipal só entra quando escrita e
//   revisável na fonte (src/didatica.json).
// - Fronteira de metadados (decisão do Professor Alê, 2026-12-13): o
//   IsoLab/catalogo.json exporta o que é DA CENA (conceitoChave,
//   formulaPrincipal, totalPassos, título, grupo, URL, fallback).
//   erroComum/perguntaDisparadora/suporteDUA são mediação dependente
//   de ano/bimestre/turma: a mediação oficial mora no MathLab Aulas
//   Visuais (bloco ecossistema); aqui, no piloto, eles são só
//   rascunho/sugestão não-oficial, marcados em didatica.mediacao
//   (status + nota + campos) e no bloco fronteiraMetadados do topo —
//   nunca verdade única, e o rascunho não é apagado.
// - fallbackVisual: imagem estática SVG textual do passo final
//   (parâmetros padrão) para uso offline/impresso, ou null quando
//   ainda não gerada. SVG, não PNG: a rota de publicação só aceita
//   snapshot UTF-8 (binário faz o push falhar).

export const CATALOG_CONTRACT = "mathlab.isolab-catalogo/1";
export const SCENE_CONTRACT = "mathlab.iso/1";
export const DIDATICA_CONTRACT = "mathlab.isolab-didatica/1";
export const DIDATICA_FIELDS = [
  "conceitoCentral",
  "erroComum",
  "perguntaDisparadora",
  "suporteDUA",
  "formulaPrincipal",
];
/** Campos de mediação dependente de contexto (ano/bimestre/turma):
 *  no IsoLab são só sugestão do piloto; a mediação oficial mora no
 *  MathLab Aulas Visuais (bloco ecossistema). Decisão de 2026-12-13. */
export const MEDIACAO_FIELDS = [
  "erroComum",
  "perguntaDisparadora",
  "suporteDUA",
];
export const MEDIACAO_NOTA =
  "erroComum, perguntaDisparadora e suporteDUA dependem de " +
  "ano/bimestre/turma: aqui são apenas sugestão não-oficial do " +
  "piloto IsoLab; a mediação oficial mora no MathLab Aulas Visuais " +
  "(bloco ecossistema) e pode divergir desta sugestão.";
/** Nota curta por cena (a completa vai uma vez em fronteiraMetadados,
 *  para o catálogo não repetir o mesmo parágrafo 60 vezes). */
export const MEDIACAO_NOTA_CURTA =
  "Sugestão não-oficial do piloto IsoLab (ou pendente); mediação " +
  "oficial no MathLab Aulas Visuais, bloco ecossistema — ver " +
  "fronteiraMetadados.";

/** Didática de uma cena a partir da fonte editorial (mapa id → objeto).
 *  Ausente → pendente com campos nulos; presente → rascunho validado
 *  pelo gerador (validateDidaticaSource). O bloco `mediacao` marca a
 *  fronteira de 2026-12-13: os campos de mediação são sugestão
 *  não-oficial do piloto (ou pendentes), nunca a mediação oficial —
 *  essa mora no Aulas Visuais. conceitoCentral/formulaPrincipal são
 *  da cena e seguem exportados como conceitoChave/formulaPrincipal. */
export function didaticaForScene(sceneId, didatica = {}) {
  const entry = didatica[sceneId];
  const hasMediacao = entry && MEDIACAO_FIELDS.some(f => entry[f]);
  const mediacao = {
    status: hasMediacao ? "sugestao-nao-oficial" : "pendente",
    campos: [...MEDIACAO_FIELDS],
    nota: MEDIACAO_NOTA_CURTA,
  };
  if (!entry) {
    return {
      status: "pendente",
      ...Object.fromEntries(DIDATICA_FIELDS.map(f => [f, null])),
      mediacao,
    };
  }
  return {
    status: entry.status,
    ...Object.fromEntries(DIDATICA_FIELDS.map(f => [f, entry[f] ?? null])),
    mediacao,
  };
}

/** Valida a fonte editorial contra o manifesto: id desconhecido,
 *  status inválido ou rascunho incompleto são erros (o gerador para).
 *  Retorna lista de erros, vazia = válida. */
export function validateDidaticaSource(didatica, scenes) {
  const errors = [];
  const ids = new Set(scenes.map(s => s.id));
  for (const [id, entry] of Object.entries(didatica ?? {})) {
    if (!ids.has(id)) errors.push(`didatica: id desconhecido "${id}"`);
    if (!entry || typeof entry !== "object") {
      errors.push(`didatica ${id}: entrada não é um objeto`);
      continue;
    }
    if (entry.status !== "rascunho")
      errors.push(`didatica ${id}: status deve ser "rascunho" na fonte ` +
        `(pendente é a ausência da cena), veio "${entry.status}"`);
    // Metadados da cena são obrigatórios; mediação é opcional
    // (fronteira: oficial no Aulas Visuais), mas se vier, vem completa.
    for (const field of ["conceitoCentral", "formulaPrincipal"])
      if (typeof entry[field] !== "string" || !entry[field].trim())
        errors.push(`didatica ${id}: campo "${field}" vazio no rascunho`);
    const mediacao = MEDIACAO_FIELDS.filter(f => f in entry);
    if (mediacao.length && mediacao.length !== MEDIACAO_FIELDS.length)
      errors.push(`didatica ${id}: mediação incompleta`);
    for (const field of mediacao)
      if (typeof entry[field] !== "string" || !entry[field].trim())
        errors.push(`didatica ${id}: campo "${field}" vazio no rascunho`);
    for (const key of Object.keys(entry))
      if (key !== "status" && !DIDATICA_FIELDS.includes(key))
        errors.push(`didatica ${id}: campo desconhecido "${key}"`);
  }
  return errors;
}

/** Metadados públicos de cada cena, na ordem do manifesto. Só o que um
 *  consumidor precisa para listar, linkar e mediar: sem dados pessoais,
 *  sem texto protegido, sem vínculo curricular (isso é decisão
 *  editorial registrada do lado consumidor, nunca inferida aqui).
 *  `didatica` é o mapa da fonte editorial; `fallback` é o mapa
 *  id → { caminho, largura, altura, bytes, passo, parametros }. */
export function catalogScenes(scenes, baseUrl, { didatica = {}, fallback = {} } = {}) {
  const base = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return scenes.map(scene => {
    const did = didaticaForScene(scene.id, didatica);
    const urlCanonica = `${base}#${scene.id}`;
    return {
      id: scene.id,
      titulo: scene.title,
      subtitulo: scene.subtitle,
      area: scene.area,
      grupo: scene.group,
      assunto: scene.subject,
      totalPassos: scene.steps.length,
      // Nomes da spec derivados da fonte didática: no piloto em
      // rascunho vêm preenchidos; nas demais, null com
      // didatica.status "pendente" (faseamento, não redução — as 60
      // cenas permanecem). Nunca derivados por inferência da cena.
      formulaPrincipal: did.formulaPrincipal,
      conceitoChave: did.conceitoCentral,
      url: urlCanonica,
      urlCanonica,
      // Sem vínculo curricular aprovado: correspondência cena↔objetivo
      // é decisão editorial do lado consumidor; candidatos em rascunho
      // ficam fora do catálogo. Nunca inventar vínculo aqui.
      curriculum: { status: "sem-vinculo-aprovado" },
      didatica: did,
      fallbackVisual: fallback[scene.id] ?? null,
    };
  });
}

/** Forma canônica da lista de cenas, para o hash do manifesto. */
export function canonicalCatalogScenes(cenas) {
  return JSON.stringify(cenas);
}

/** Objeto completo do catalogo.json. `manifestoSha256` é o SHA-256 da
 *  forma canônica da lista de cenas, calculado pelo script gerador. */
export function buildCatalog(scenes, { version, baseUrl, manifestoSha256, didatica = {}, fallback = {} }) {
  const cenas = catalogScenes(scenes, baseUrl, { didatica, fallback });
  return {
    contrato: CATALOG_CONTRACT,
    versaoIsoLab: version,
    contratoCena: SCENE_CONTRACT,
    urlBase: baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`,
    totalCenas: cenas.length,
    // Regra do Professor Alê (2026-12-13): os módulos do IsoLab estão
    // definidos e não diminuem. Didática pendente e fallbackVisual
    // nulo são faseamento de preenchimento, não redução de escopo:
    // todas as cenas permanecem no catálogo com o mesmo peso.
    escopo: `Todas as ${cenas.length} cenas/módulos definidos do IsoLab, ` +
      "com o mesmo peso; didatica pendente e fallbackVisual nulo são " +
      "faseamento de preenchimento, não redução de escopo.",
    // Fronteira de metadados (decisão do Professor Alê, 2026-12-13):
    // cena é do IsoLab; mediação contextual é do Aulas Visuais.
    fronteiraMetadados: {
      daCena: "IsoLab/catalogo.json exporta o que é da cena: id, " +
        "titulo, subtitulo, area, grupo, assunto, totalPassos, " +
        "conceitoChave, formulaPrincipal, urlCanonica e fallbackVisual.",
      mediacao: MEDIACAO_NOTA,
    },
    manifestoSha256,
    // Nome da spec para o mesmo hash (alias, mesmo valor).
    hashManifesto: manifestoSha256,
    resumo: {
      didaticaRascunho: cenas.filter(c => c.didatica.status === "rascunho").length,
      didaticaPendente: cenas.filter(c => c.didatica.status === "pendente").length,
      fallbackVisual: cenas.filter(c => c.fallbackVisual !== null).length,
    },
    cenas,
  };
}

/** Serialização estável do arquivo (indentação fixa + newline final). */
export function serializeCatalog(catalog) {
  return `${JSON.stringify(catalog, null, 2)}\n`;
}
