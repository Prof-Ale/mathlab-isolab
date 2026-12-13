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
| `id` | string | kebab-case único, ex.: `matematica-volume` |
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

## Regras de conteúdo

1. Toda fórmula exibida tem função de cálculo exportada e teste em `tests/`.
2. Unidade sempre visível; constantes declaradas (ex.: g = 9,8 m/s²).
3. Números formatados em pt-BR via `fmt()` do motor.
4. Nenhuma chamada externa, nenhum dado pessoal, nenhum texto protegido.
5. Quadro final (progresso = 1) legível como infográfico parado.
