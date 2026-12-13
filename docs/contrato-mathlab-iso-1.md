# Contrato de cena `mathlab.iso/1`

Cada cena do IsoLab é um módulo JavaScript que exporta uma definição com
metadados declarativos + três funções. O motor (`src/iso-engine.js`) e o
player (`src/player.js`, `src/app.js`) são genéricos: **um assunto novo é um
módulo de cena novo + uma entrada em `src/scenes/manifest.js`**.

O JSON Schema da parte declarativa está em
[`schema/mathlab-iso-1.schema.json`](../schema/mathlab-iso-1.schema.json) e o
validador executável é `validateScene`/`validateManifest` em
`src/scenes/manifest.js` (rodado pelos testes).

## Campos declarativos

| Campo | Tipo | Regra |
|---|---|---|
| `contract` | string | sempre `"mathlab.iso/1"` |
| `id` | string | kebab-case único com prefixo de área (`matematica-…`/`fisica-…`), ex.: `matematica-volume`. **Imutável depois de publicado** (ver abaixo) |
| `area` | string | ex.: `Matemática`, `Física` |
| `subject` | string | ex.: `Geometria`, `Hidrostática` |
| `title` / `subtitle` | string | título curto da cena |
| `curriculum` | objeto opcional | `grade`, `objective`; vínculo curricular só com revisão humana, nunca inferido |
| `parameters` | lista | cada um com `id`, `label`, `min < max`, `step > 0`, `default` dentro da faixa e `unit` |
| `steps` | lista | exatamente 4 passos, ids únicos, cada um com `title` |
| `legend` | lista | cor `#rrggbb` + rótulo; uma cor = um significado |

## Funções da cena

- `stepContent(params, i)` → `{ title, text, formula }` do passo `i` (0–3).
  `formula` é HTML simples; destaque o resultado com `<strong>`.
- `describe(params)` → descrição acessível equivalente ao que a animação mostra.
- `draw(renderer, params, progress)` → desenha no canvas isométrico.
  `progress` vai de 0 a 1; os passos ocupam as faixas definidas em
  `src/player.js` (alvos 0,08 / 0,38 / 0,72 / 1).

## Id imutável, deep-link e catálogo (integração)

Desde a v0.10.0 (Fase 0 da integração com o MathLab Aulas Visuais,
reconciliada com a especificação técnica do Professor Alê de
2026-12-13 — a spec chama a entrega de v0.9.2; mantemos v0.10.0
porque ela nunca foi publicada e regredir o número criaria duas
versões distintas com o mesmo nome), o `id` da cena é endereço
público. **Os módulos do IsoLab
estão definidos e não diminuem** (regra do Professor Alê,
2026-12-13): nenhuma cena é removida, fundida ou rebaixada por causa
da integração; mediação didática pendente e fallback ainda não gerado
são faseamento de preenchimento, não redução de escopo — todas as 60
cenas permanecem no manifesto, na navegação e no catálogo com o mesmo
peso.

- **Deep-link:** URL canônica
  `https://prof-ale.github.io/mathlab-isolab/#<sceneId>` abre direto
  naquela cena (ex.: `#matematica-fracoes`, `#fisica-efeito-doppler`);
  `?passo=<1..N>` abre no passo N (1-based para o professor, 0-based
  internamente; passo 1 é o padrão e fica fora da URL canônica).
  Router `parseRoute(location.hash, SCENES)` (`src/deep-link.js`):
  remove o `#`, separa sceneId/query, busca exata e case-sensitive.
  Passo inválido/NaN/não inteiro/`< 1` cai no passo 1; passo acima do
  máximo sofre clamp para o máximo (`?passo=99` → passo 4; decisão do
  coordenador p/ a inconsistência da spec). Id desconhecido ou hash
  malformado cai na primeira cena (`SCENES[0]`) com toast acessível
  (`role=status`, `aria-live=polite`) "Cena não encontrada; exibindo
  cena inicial." — nunca throw, nunca tela branca; hash vazio cai na
  primeira cena sem aviso. `&embed=1` é flag **reservada**:
  reconhecida pelo parser e preservada na URL, **sem alteração
  visual** nesta fase. `&modo=projecao` é extra do IsoLab fora da
  spec: oculta cabeçalho, abas e rodapé e ocupa a largura, mantendo
  título da cena, player, controles, parâmetros e descrição
  acessível. Sincronização UI→URL com histórico de navegação
  (**decisão revista do Professor Alê, 2026-12-13**, substituindo o
  replaceState-para-tudo da spec): trocar de cena usa
  `history.pushState` (o botão Voltar do aluno desfaz a troca de
  cena) e trocar de passo/embed/modo — ou normalizar URL
  inválida/fora da faixa — usa `history.replaceState` (o Voltar não
  vira escada de passos). Edição manual do hash e voltar/avançar
  funcionam via `hashchange`/`popstate`; política em ponto único
  (`historyActionForChange` em `src/deep-link.js`), testada. Testado em
  `tests/integracao.test.mjs` (parsing, fallback+toast, clamp, embed
  sem efeito visual, roundtrip, política de histórico).
- **Id é imutável:** depois que uma cena é publicada, seu `id` nunca
  muda — link profundo e catálogo do consumidor apontam para ele.
  Renomear exige id novo no manifesto **e** alias antigo→novo em
  `SCENE_ID_ALIASES` (`src/deep-link.js`; hoje vazio, mecanismo
  testado com alias sintético): o router resolve o alias e a URL é
  normalizada para o id canônico. Cena nova ganha id novo. Remoção de
  cena não está prevista (módulos definidos); se um dia acontecer por
  decisão editorial expressa, o id é aposentado, nunca reutilizado
  para outro assunto.
- **Catálogo:** `catalogo.json` na raiz do site exporta os metadados
  públicos das cenas (contrato `mathlab.isolab-catalogo/1`:
  `versaoIsoLab`, `totalCenas` = 60, escopo, `hashManifesto` — alias
  de `manifestoSha256`, mesmo valor —, resumo e, por cena, `id`,
  `titulo`, `subtitulo`, `area`, `grupo`, assunto, `totalPassos`
  real, `formulaPrincipal`/`conceitoChave` derivados da fonte
  didática (`null` + `didatica.status: "pendente"` fora do piloto em
  rascunho), `urlCanonica`, `curriculum`
  (`{ status: "sem-vinculo-aprovado" }`), `didatica` e
  `fallbackVisual`; campos novos são aditivos, nenhum anterior foi
  removido ou renomeado). Gerador `scripts/gerar-catalogo.mjs` +
  arquivo na raiz porque é a raiz que o GitHub Pages serve neste
  repositório (`tools/`, `dist/` ou `public/` não seriam publicados).
  Determinístico byte a byte, sem carimbo de tempo variável (teste
  roda o gerador 2× e compara os bytes); gerado das fontes (manifesto
  + `src/didatica.json` + `fallback/*.svg`) por `npm run catalogo` e
  o teste de sincronização falha se ele divergir — regenerar é
  obrigatório ao adicionar cena, mudar metadado, preencher didática
  ou gerar fallback. Sem dados pessoais, sem texto protegido e sem
  vínculo curricular inventado: correspondência cena↔objetivo é
  decisão editorial registrada do lado consumidor (candidatos em
  rascunho ficam fora do catálogo), nunca inferida aqui.
- **Decisões argumentadas (não só conformidade com a spec):**
  `embed=1` reservado é superior a um embed visual agora: embutir de
  verdade depende do contrato do consumidor (altura do iframe,
  foco/teclado, comunicação com a página hospedeira), que ainda não
  existe; ocultar abas por conta própria criaria uma aparência de
  embed sem o comportamento, e qualquer ajuste depois quebraria quem
  já linkou. Reservar a flag preserva os links futuros sem prometer o
  que não foi projetado. Já `modo=projecao` fica porque é ortogonal:
  serve à sala de aula hoje (projetor), não depende de consumidor
  nenhum e mantém player, parâmetros e descrição acessível — removê-lo
  só para "limpar a spec" destruiria valor real sem reduzir risco; o
  custo é uma segunda flag, mitigado rotulando-a como extra fora da
  spec em toda a documentação. E o histórico foi **revisto pelo
  Professor Alê em 2026-12-13**: a spec pedia `replaceState` para
  tudo (não poluir o Voltar, pensando no uso embutido), mas o
  argumento do botão Voltar do aluno venceu — trocar de cena é
  navegação e empilha (`pushState`, Voltar desfaz a troca); passo é
  estado dentro da cena e substitui (`replaceState`, sem escada de
  passos). No uso embutido futuro, quem hospeda pode interceptar; a
  política segue em ponto único (`historyActionForChange`) e muda
  com teste, sem tocar nas URLs.
- **Didática e fronteira de metadados (decisão de 2026-12-13):**
  `didatica: { status, conceitoCentral, erroComum,
  perguntaDisparadora, suporteDUA, formulaPrincipal, mediacao }`.
  `rascunho` = texto proposto na fonte editorial `src/didatica.json`,
  aguardando revisão do Professor Alê; `pendente` = ainda sem
  mediação, campos explicitamente nulos. Nunca preencher por
  inferência — em particular, a fórmula do passo final de uma cena é
  um exemplo com números, não a `formulaPrincipal` geral. Fronteira:
  o IsoLab/catalogo.json exporta o que é **da cena**
  (`conceitoChave`, `formulaPrincipal`, `totalPassos`, título, grupo,
  URL, fallback); `erroComum`/`perguntaDisparadora`/`suporteDUA` são
  mediação dependente de ano/bimestre/turma e a mediação **oficial**
  mora no MathLab Aulas Visuais (bloco `ecossistema`). No IsoLab eles
  ficam só como rascunho/**sugestão não-oficial** do piloto, marcados
  em `didatica.mediacao { status: "sugestao-nao-oficial" | "pendente",
  campos, nota }` e no bloco `fronteiraMetadados` do topo do
  catálogo — consumidor não deve tratá-los como verdade única, e o
  rascunho não é apagado.
- **Fallback visual:** `fallbackVisual: { caminho, tipo, largura,
  altura, bytes, passo, parametros }` aponta para a imagem estática
  do passo final com parâmetros padrão (`fallback/<id>.svg`, 960×600,
  `tipo: "image/svg+xml"`), para uso offline/impresso; `null` onde
  ainda não gerada. **SVG textual, não PNG binário:** a rota de
  publicação disponível (`github push-files`/MCP) só aceita snapshot
  UTF-8 e binário faz o push falhar — os PNGs do protótipo foram
  removidos/substituídos sem redução de escopo (60 cenas intactas,
  fallback faseado no piloto). Geração reproduzível e determinística
  por `npm run fallback` (operações reais do motor gravadas por
  `scripts/registrar-cena.mjs`, convertidas por
  `scripts/gerar-fallback.mjs` em polígonos/círculos/linhas/textos,
  fonte sans genérica do sistema, sem referências externas); depois
  de gerar, rodar `npm run catalogo`. Piloto medido: 154.339 bytes
  no total (16.913–61.558/cena), abaixo dos 164.948 bytes dos PNGs
  removidos, ≈12,5 KB em gzip; estender às 60 custaria ≈1,9 MB
  (≈150 KB em gzip), em fases. Limitação: a fonte do texto depende
  da sans do visualizador. Teste de árvore publicada cobra UTF-8
  válido sem binário.

## Regras de conteúdo

1. Toda fórmula exibida tem função de cálculo exportada e teste em `tests/`.
2. Unidade sempre visível; constantes declaradas (ex.: g = 9,8 m/s²).
3. Números formatados em pt-BR via `fmt()` do motor.
4. Nenhuma chamada externa, nenhum dado pessoal, nenhum texto protegido.
5. Quadro final (progresso = 1) legível como infográfico parado.
