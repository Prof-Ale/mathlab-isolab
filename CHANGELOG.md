# Changelog

## v0.12.1 — 2026-12-13

Correção urgente: a v0.12.0 abriu em branco no navegador real
(canvas vazio, seletor de cenas vazio), apesar de Actions verde,
catálogo correto e nenhum JS de runtime ter mudado desde a
v0.11.0 (diff conferido: só didatica.json, catalogo.json, versão
e docs). Causa: só o `app.js` tinha cache-busting (`?v=`); os 65
submódulos importados por URL limpa ficaram sujeitos a cache
velho/falho da janela de deploy, e uma falha em qualquer um
derruba o grafo inteiro sem aviso.

- `index.html` ganha importmap versionando cada módulo de `src/`
  (`?v=<versão>`) e CSS versionado: o grafo inteiro troca de URL
  a cada release, imune a cache misto.
- Vigia de boot no `index.html`: se a interface não inicializar
  em 5 s, a página avisa e pede recarregar — nunca mais branco
  calado. O `app.js` desarma o vigia ao concluir o boot.
- Teste de regressão cobra importmap cobrindo todos os módulos
  de `src/` com a versão do `package.json`, CSS versionado e
  vigia presente. Testes 100/100. Catálogo regenerado (60/60).
## v0.12.0 — 2026-12-13

Metadados da cena completos também em Física — cobertura total
(autorização do Professor Alê em 2026-12-13: publicar sem
ressalvas):

- As 38 cenas de Física ganham `conceitoChave` +
  `formulaPrincipal` em `src/didatica.json` (status `rascunho`),
  redigidos e auditados entrada a entrada contra parâmetros,
  faixas, fórmulas exibidas e hipóteses declaradas de cada cena.
  Cada fórmula declara condições, domínios e casos-fronteira para
  não induzir erro exportada sozinha (atrito parado × deslizando,
  p = f com imagem no infinito, ângulo limite, prova neutra,
  referencial V(∞) = 0, observadores parados no Doppler, corte
  fotoelétrico, umbra ausente, meia-vida estatística, constantes
  e aproximações escolares declaradas).
- Catálogo regenerado: 60/60 cenas com metadados da cena em
  rascunho, 0 pendentes, fallback visual nas 5 do piloto.
  Fronteira mantida: nenhum `erroComum`/`perguntaDisparadora`/
  `suporteDUA` novo — mediação completa continua só no piloto,
  como sugestão não-oficial; a oficial mora no Aulas Visuais.
- Teste de cobertura cobra as 60 cenas sem cravar texto. Nenhuma
  cena nova/removida: os 60 módulos permanecem íntegros.

## v0.11.0 — 2026-12-13

Metadados da cena completos em Matemática (autorização do Professor
Alê em 2026-12-13, com os ajustes da auditoria do rascunho):

- As 17 cenas de Matemática restantes ganham `conceitoChave` +
  `formulaPrincipal` em `src/didatica.json` (status `rascunho`),
  com os 3 ajustes auditados: juros declarando `i` decimal
  (2%/mês ⇒ i = 0,02; 10% ⇒ i = 0,10), função exponencial com o
  caso fronteira b = 1 e condições a > 0, b > 0, e ângulos/paralelas
  com a ressalva de θ = 90° (oito ângulos retos). Condições mínimas
  acrescentadas onde a fórmula exportada sozinha poderia induzir
  erro (a, c ≠ 0 na regra de três; 0 ≤ p ≤ n na combinatória;
  casos possíveis > 0; k > 0; θ agudo).
- Matemática 22/22 com metadados da cena; as 38 cenas de Física
  seguem `pendente` explícitas, para lote próprio. Fronteira
  mantida: nenhum `erroComum`/`perguntaDisparadora`/`suporteDUA`
  novo — mediação completa continua só no piloto de 5 cenas, como
  sugestão não-oficial; a oficial mora no Aulas Visuais.
- Validação da fonte didática aceita entrada só-da-cena e barra
  mediação parcial; teste de cobertura cobra Matemática 22/22.
  Nenhuma cena nova/removida: os 60 módulos permanecem íntegros.

## v0.10.1 — 2026-12-13

Correção urgente da v0.10.0, que falhou em duas frentes apesar dos
testes locais verdes:

- **CI vermelho (Actions #12):** o teste de árvore UTF-8 varria o
  repositório inteiro e, no checkout do CI, encontrava `.git/index`
  (binário) — localmente, sem `.git`, passava. A varredura agora
  exclui `.git`/`node_modules`/`.github`, que não são árvore
  publicada.
- **Deep-link "inativo" no site:** o navegador serviu `index.html` e
  `catalogo.json` novos com `src/app.js` antigo (v0.9.1) em cache —
  hash não era lido nem escrito. O script agora carrega com
  cache-busting versionado (`src/app.js?v=0.10.1`), cobrado por
  teste contra a versão do `package.json`.
- **Regressão:** novo `tests/boot.test.mjs` executa o boot real do
  `app.js` com hash (cena/passo/clamp/toast), cobra o cache-busting
  e verifica que todo import relativo de `src/` resolve para arquivo
  presente. Nenhuma cena alterada; os 60 módulos permanecem.

## v0.10.0 — 2026-12-13

Fase 0 da integração IsoLab ↔ MathLab Aulas Visuais (autorizada pelo
Professor Alê; só o lado IsoLab — nenhum outro repositório alterado),
**reconciliada com a especificação técnica detalhada do Professor Alê
de 2026-12-13**. A spec chama esta entrega de "v0.9.2"; mantemos
**v0.10.0** porque a v0.10.0 local nunca foi publicada — regredir o
número criaria duas versões distintas com o mesmo nome no histórico
local e no pacote de continuidade, sem nenhum ganho. Nenhuma cena nova
e nenhuma removida: **os módulos do IsoLab estão definidos e não
diminuem** — as 60 cenas permanecem no manifesto, na navegação e no
catálogo com o mesmo peso; preencher mediação/fallback só no piloto é
faseamento, não redução de escopo.

- **Deep-link por cena e passo:** URL canônica `/#<sceneId>` e
  `/#<sceneId>?passo=<1..N>` (passo 1-based para o professor, 0-based
  internamente; passo 1 é o padrão e fica fora da URL canônica).
  Router `parseRoute(location.hash, SCENES)` em `src/deep-link.js`:
  remove o `#`, separa sceneId/query, busca exata e case-sensitive;
  id desconhecido ou hash malformado cai na primeira cena
  (`SCENES[0]`) com toast acessível (`role=status`,
  `aria-live=polite`) "Cena não encontrada; exibindo cena inicial." —
  nunca throw, nunca tela branca. Passo inválido/NaN/não
  inteiro/`< 1` cai no passo 1; passo acima do máximo sofre **clamp
  para o máximo** (`?passo=99` abre no passo 4) — decisão do
  coordenador que resolve a inconsistência da spec nesse ponto.
- **Histórico (decisão revista do Professor Alê, 2026-12-13):**
  trocar de **cena** sincroniza a URL com `history.pushState` — o
  botão Voltar do aluno desfaz a troca de cena, como ele espera de
  qualquer navegação — e trocar de **passo** (ou embed/modo, ou
  normalizar URL inválida/fora da faixa) usa `history.replaceState`,
  para o Voltar não virar uma escada de passos. Substitui o
  replaceState-para-tudo da spec original: o argumento do Voltar do
  aluno venceu o de não poluir o histórico. Política em ponto único
  (`historyActionForChange`), testada; edição manual do hash e
  voltar/avançar funcionam via `hashchange`/`popstate`.
- **`embed=1` reservado (spec):** flag reconhecida pelo parser e
  preservada na URL ao navegar, **sem alteração visual** nesta fase
  (a implementação anterior ocultava abas/rodapé; removido).
  `modo=projecao` permanece como extra documentado do IsoLab, fora da
  spec: oculta cabeçalho/abas/rodapé e ocupa a largura, mantendo
  título da cena, player, controles, parâmetros e descrição
  acessível. Acessibilidade inalterada nos dois casos.
- **Catálogo exportado:** `catalogo.json` na raiz do site, contrato
  `mathlab.isolab-catalogo/1`. Gerador em
  `scripts/gerar-catalogo.mjs` + arquivo na raiz porque é a raiz que o
  GitHub Pages serve neste repositório (`tools/`, `dist/` ou
  `public/` não seriam publicados). Determinístico byte a byte, sem
  carimbo de tempo variável; teste roda o gerador duas vezes e
  compara os bytes, além do teste de sincronização com as fontes.
  Campos da spec expostos aditivamente, sem quebrar os anteriores:
  `versaoIsoLab`, `totalCenas` (60), `hashManifesto` (alias de
  `manifestoSha256`, mesmo valor) e, por cena, `id`, `titulo`,
  `subtitulo`, `area`, `grupo`, `totalPassos` (real, do manifesto),
  `formulaPrincipal` e `conceitoChave` (derivados da fonte didática:
  piloto em rascunho preenchido; demais `null` com
  `didatica.status: "pendente"` — faseamento, não redução),
  `urlCanonica` (URL profunda canônica) e `curriculum`
  (`{ status: "sem-vinculo-aprovado" }` — nenhum vínculo curricular
  inventado; candidatos em rascunho ficam fora do catálogo).
  Regenerar com `npm run catalogo` é obrigatório ao adicionar cena,
  preencher didática ou gerar fallback; nunca editar à mão. Sem dados
  pessoais, sem texto protegido.
- **Mediação didática (piloto):** campo `didatica` por cena
  (`status`, `conceitoCentral`, `erroComum`, `perguntaDisparadora`,
  `suporteDUA`, `formulaPrincipal`), com fonte editorial versionada
  em `src/didatica.json`. Rascunho de qualidade para o piloto de
  Matemática — frações, porcentagem, área e perímetro, média,
  mediana/moda — aguardando revisão do Professor Alê; as outras 55
  cenas entram como `pendente` explícito, campos nulos. A
  `formulaPrincipal` não é derivada automaticamente das demais cenas:
  a fórmula do passo final é um exemplo com números, não a fórmula
  geral. **Fronteira de metadados (decisão do Professor Alê,
  2026-12-13):** o IsoLab/catalogo.json exporta o que é da cena
  (`conceitoChave`, `formulaPrincipal`, `totalPassos` etc.);
  `erroComum`/`perguntaDisparadora`/`suporteDUA` são mediação
  dependente de ano/bimestre/turma e a mediação oficial mora no
  MathLab Aulas Visuais (bloco `ecossistema`). No IsoLab o rascunho
  do piloto fica só como **sugestão não-oficial**, marcada no
  catálogo em `didatica.mediacao { status, campos, nota }`
  (`"sugestao-nao-oficial"` no piloto, `"pendente"` nas demais) e no
  bloco `fronteiraMetadados` do topo — sem apagar o rascunho e sem
  virar verdade única.
- **Fallback visual offline em SVG textual (protótipo medido):**
  imagens estáticas do passo final com parâmetros padrão para as 5
  cenas do piloto, em `fallback/<id>.svg` (960×600), referenciadas
  no catálogo como `fallbackVisual { caminho, tipo, largura, altura,
  bytes, passo, parametros }` (`tipo: "image/svg+xml"`); `null` nas
  demais (faseamento, não corte). **Troca PNG → SVG por motivo
  técnico de publicação:** a rota disponível (`github push-files`/
  MCP `push_files`) só aceita snapshot UTF-8 — os PNGs binários
  faziam o push falhar ("snapshot file … is not UTF-8"). Os 5 PNGs
  foram removidos e substituídos por SVG gerado das operações reais
  do motor sem navegador (`npm run fallback`:
  `scripts/registrar-cena.mjs` grava o desenho,
  `scripts/gerar-fallback.mjs` converte em polígonos/círculos/
  linhas/textos com fonte sans genérica, sem referências externas,
  determinístico byte a byte; o rasterizador Pillow saiu). Não é
  redução de escopo: as 60 cenas permanecem e o fallback segue
  faseado no piloto. Peso medido: 16.913 a 61.558 bytes por cena,
  **154.339 bytes no total**, abaixo dos **164.948 bytes** dos PNGs
  removidos (28.538–35.755/cena); em gzip ≈12,5 KB no total.
  Porcentagem é a única maior que o PNG (61.558 contra 35.750: grade
  10×10 = 758 elementos); em troca escala sem borrar e o texto é
  selecionável, com a limitação de a fonte ser a sans do sistema do
  visualizador. Na mesma média, as 60 cenas custariam ≈1,9 MB
  (≈150 KB em gzip) — viável em fases. Teste novo varre a árvore
  publicada e cobra UTF-8 válido sem binário, para o problema não
  voltar.
- **Id de cena imutável + alias:** regra documentada em
  `docs/contrato-mathlab-iso-1.md` e no guia de autoria, com teste de
  ids únicos em kebab-case com prefixo de área. Renomear exige id
  novo + alias antigo→novo em `SCENE_ID_ALIASES`
  (`src/deep-link.js`, hoje vazio e testado com alias sintético); o
  router resolve o alias e a URL é normalizada para o id canônico.
- Testes: 95/95 em `tests/integracao.test.mjs` e demais: parsing
  `#id` e `#id?passo=3`, `#inexistente` com fallback + toast, clamp
  `?passo=99` → 4, passo inválido → 1, embed no parser sem efeito
  visual, política de histórico push-cena/replace-passo, alias,
  fronteira de metadados (sugestão não-oficial), esquema da spec nas
  60 cenas, fallback SVG (esquema, teto de peso, determinismo 2×
  byte a byte), árvore publicada só UTF-8 e determinismo do gerador
  do catálogo 2× byte a byte.

## v0.9.1 — 2026-12-13

Correção de navegação: a v0.9.0 publicou as 8 cenas de Termologia e
Ondas e moderna no manifesto (60 cenas), mas a lista de abas
(`TAB_GROUPS`) não ganhou os dois grupos novos, então as cenas novas
ficaram inacessíveis pela interface. A lista foi extraída para
`src/tab-groups.js` com os grupos Física · Termologia e
Física · Ondas e moderna, e um teste de regressão permanente garante
que todo grupo do manifesto tem aba (e nenhuma aba é vazia).

## v0.9.0 — 2026-12-13

Lote Física Termologia, Ondas e Física Moderna: 8 cenas novas
(60 no total), mirando temas recorrentes de ENEM, vestibulares,
concursos, vestibulinhos, SARESP, SAEB, OBMEP e PISA. Roteiro em
`docs/roteiro-lotes.md`. Constantes e hipóteses declaradas nas cenas:
TK = TC + 273 (aproximação escolar), α do aço como valor típico de
livro, c da água = 4.200 J/(kg·°C) de livro, gás ideal com T em
kelvin, v do som ≈ 340 m/s, h ≈ 4,14×10⁻¹⁵ eV·s e φ de metal-exemplo,
natureza estatística do decaimento. Escalas esquemáticas declaradas
(dilatação exagerada, frentes do Doppler, altura do êmbolo).

- Termologia/Escalas termométricas: três termômetros lado a lado,
  colunas na mesma altura; `TF = 1,8·TC + 32`, `TK = TC + 273`
  (25 °C = 77 °F = 298 K), pontos fixos gelo/vapor e zero absoluto
  com escala cortada declarada.
- Termologia/Dilatação linear: barra aquecendo sobre apoios;
  `ΔL = L0·α·ΔT` (10 m de aço, α = 12×10⁻⁶ /°C, ΔT = 50 °C → 6 mm),
  juntas de dilatação em trilhos e pontes.
- Termologia/Calorimetria: recipiente de água sobre fonte de calor;
  `Q = m·c·ΔT` (0,5 kg × 4.200 × 20 °C = 42 kJ), calor sensível ×
  latente com platô conceitual, sem quantificar L.
- Termologia/Gases e transformações: cilindro com êmbolo e
  partículas; isotérmica `P1·V1 = P2·V2` (2 atm × 3 L → 1 atm × 6 L),
  isobárica/isocórica qualitativas com T em kelvin.
- Ondas e moderna/Ondas: corda senoidal em painel frontal;
  `v = λ·f`, `T = 1/f` (λ = 2 m, f = 5 Hz → v = 10 m/s, T = 0,2 s),
  amplitude não altera v neste modelo, transversal × longitudinal.
- Ondas e moderna/Efeito Doppler: sirene e frentes circulares
  comprimidas à frente; observador parado, `f' = f·v/(v ∓ vf)`
  (306 Hz, v = 340 m/s, vf = 34 m/s → 340 Hz à frente, ≈ 278 Hz atrás).
- Ondas e moderna/Efeito fotoelétrico: placa metálica e fótons;
  `Ec,máx = h·f − φ` e corte `f0 = φ/h` (φ = 2,07 eV de metal-exemplo,
  f = 10×10¹⁴ Hz → Ec,máx = 2,07 eV); abaixo do corte, intensidade
  não ejeta elétron.
- Ondas e moderna/Decaimento e meia-vida: blocos da amostra sumindo
  pela metade; `N = N0·(1/2)^(t/T)` (80 g → 10 g após 3 meias-vidas),
  vale em média para muitos átomos.
- Navegação: novas subáreas Física · Termologia e
  Física · Ondas e moderna.
- Testes: 71/71 (8 novos, um por cena, com valores conferíveis à mão).

## v0.8.0 — 2026-12-13

Lote Matemática Estatística, Probabilidade e Financeira: 8 cenas novas
(52 no total), mirando temas recorrentes de ENEM, vestibulares,
concursos, vestibulinhos, SARESP, SAEB, OBMEP e PISA. Roteiro em
`docs/roteiro-lotes.md`. Valores monetários são exemplos didáticos
inventados para a aula — sem taxa real de mercado, sem promessa de
rendimento, sem impostos/inflação/aportes. Escalas esquemáticas
declaradas nas cenas de juros compostos, média/mediana (bloco = 1
unidade, vertical comprimida) e logaritmo (altura = expoente).

- Estatística e probabilidade/Média aritmética: torres de blocos
  niveladas; quatro valores ajustáveis (4, 6, 8, 10 → média 7).
- Estatística e probabilidade/Mediana, moda e amplitude: seis valores
  ordenados em torres; mediana com n par = média dos dois centrais,
  moda (inclusive amodal/multimodal) e amplitude máx − mín
  (2, 4, 4, 6, 8, 10 → mediana 5, moda 4, amplitude 8).
- Estatística e probabilidade/Probabilidade: urna isométrica;
  favoráveis/possíveis com fração simplificada, decimal, percentual e
  complementar 1 − P (3/6 = 50%), casos igualmente prováveis declarados.
- Estatística e probabilidade/Análise combinatória: pessoas-bloco e
  vagas; combinação sem ordem × arranjo com ordem, `C(n,p) = n!/(p!(n−p)!)`
  e `A(n,p) = n!/(n−p)!` (C(5,2) = 10, A(5,2) = 20).
- Financeira e funções/Juros simples: barras mês a mês com acréscimo
  constante; `J = C·i·t`, `M = C + J` (R$ 1.000 a 2%/mês × 6 meses →
  J = R$ 120, M = R$ 1.120).
- Financeira e funções/Juros compostos: fileiras composto × simples;
  `M = C(1+i)^t`, juro sobre juro (R$ 1.000 a 10% × 2 períodos →
  R$ 1.210 contra R$ 1.200 do simples).
- Financeira e funções/Função exponencial: painel frontal `y = a·b^x`;
  a, b e x ajustáveis; crescimento/decaimento/constante e assíntota
  y = 0 (2³ = 8), janela do painel declarada.
- Financeira e funções/Logaritmo: degraus de potências da base;
  `log_b(y) = x ⟺ b^x = y` (log₁₀1.000 = 3, log₂8 = 3), domínio
  y > 0, b > 0, b ≠ 1 declarado.
- Navegação: novas subáreas Matemática · Estatística e probabilidade
  e Matemática · Financeira e funções.
- Testes: 63/63 (8 novos, um por cena, com valores conferíveis à mão).
  Capturas desktop/mobile das 52 cenas conferidas, títulos livres;
  correções de etiquetas a partir da conferência (mediana/amplitude,
  probabilidade, combinatória, juros, exponencial, logaritmo).

## v0.7.0 — 2026-12-13

Lote Física Eletricidade: 8 cenas novas (44 no total), mirando temas
recorrentes de ENEM, vestibulares, concursos, vestibulinhos, SARESP,
SAEB, OBMEP e PISA. Roteiro em `docs/roteiro-lotes.md`. Constantes
declaradas em cada cena: k₀ = 9×10⁹ N·m²/C² (aproximação escolar) e
cargas em μC com conversão explícita (1 μC = 10⁻⁶ C). Consumo em kWh,
sem tarifa/preço de energia inventado.

- Eletricidade/Lei de Coulomb: duas cargas em trilho isométrico;
  q₁, q₂ e d ajustáveis; `F = k₀|q₁q₂|/d²` (3 e −2 μC a 0,3 m →
  0,6 N de atração), dobrar d divide F por 4.
- Eletricidade/Campo elétrico: linhas radiais e carga de prova;
  `E = k₀|Q|/d²`, `F = qE` (4 μC a 0,2 m → 9,0×10⁵ N/C, F = 0,9 N).
- Eletricidade/Potencial e DDP: equipotenciais com referencial
  V(∞) = 0; `V = k₀Q/d`, `τ = q(VA − VB)` (180 kV → 90 kV,
  τ = +0,09 J para q = 1 μC).
- Eletricidade/Lei de Ohm: circuito bateria–resistor–lâmpada;
  `i = U/R` (12 V / 6 Ω = 2 A), brilho qualitativo declarado.
- Eletricidade/Resistores: série/paralelo alternável (6 Ω e 3 Ω,
  U = 18 V → Req = 9 Ω em série, 2 Ω em paralelo).
- Eletricidade/Potência e consumo: aparelho genérico e medidor;
  `E = P·t` em kWh (100 W × 5 h/dia × 30 dias = 15 kWh), sem custo
  em reais por não haver tarifa declarada.
- Eletricidade/Capacitores: placas paralelas ±Q; `Q = C·U` e
  `E = C·U²/2` (10 μF, 12 V → 120 μC, 0,72 mJ).
- Eletricidade/Indução: ímã entrando/saindo da bobina e
  galvanômetro; `ε = ΔΦ/Δt` (50 mWb / 0,1 s = 0,5 V), sentido da
  corrente induzida pela lei de Lenz.
- Navegação: nova subárea Física · Eletricidade (8 cenas), sem mudar ids.
- Testes: 55/55 (8 novos, um por cena; manifesto com 44 cenas).
- Capturas de conferência das 44 cenas (inicial/final, desktop e
  mobile) com títulos livres; correções a partir da conferência:
  rótulo da bateria cortado na lei de Ohm, equação final larga no
  potencial, barras E(d)×E(2d) colidindo com o vetor E, geometria
  mobile do medidor de consumo e rótulos de Coulomb/capacitores/indução.

## v0.6.0 — 2026-12-13

Lote Física Óptica: 8 cenas novas (36 no total), mirando temas
recorrentes de ENEM, vestibulares, concursos, vestibulinhos, SARESP,
SAEB, OBMEP e PISA. Roteiro em `docs/roteiro-lotes.md`. Convenções de
sinais de Gauss e aproximações declaradas em cada cena (raios
paraxiais, n do ar = 1,0, n da água = 1,33 no valor inicial).

- Óptica/Espelho plano: objeto e imagem virtual simétrica; distância
  e ângulo ajustáveis; `i = r`, `p′ = p`, `A = +1`.
- Óptica/Espelhos esféricos: côncavo/convexo com tipo ajustável;
  Gauss `1/f = 1/p + 1/p′`, `A = −p′/p` (p = 2f → p′ = 2f, A = −1);
  p = f tratado como imagem no infinito.
- Óptica/Refração: lei de Snell ar→meio 2; θ₁ e n₂ ajustáveis
  (30° → θ₂ ≈ 22,1° na água); velocidade como razão `v = c/n` e
  ângulo limite água→ar ≈ 48,8°.
- Óptica/Lentes: convergente/divergente; Gauss e natureza da imagem
  (f = 10, p = 30 → p′ = 15 cm, A = −0,5); p = f sem imagem finita.
- Óptica/Olho humano: miopia (foco antes da retina, lente divergente)
  e hipermetropia (depois, convergente), qualitativo, sem dioptrias.
- Óptica/Dispersão: prisma abrindo a luz branca em espectro ordenado;
  violeta desvia mais, sem valores de n por cor inventados.
- Óptica/Sombra e penumbra: fonte extensa e anteparo; umbra e
  penumbra por semelhança de triângulos, eclipse como aplicação.
- Óptica/Câmara escura: caixa com orifício e imagem invertida;
  `i/o = p′/p` (razão 1/2 → i = 10 cm).
- Navegação: nova subárea Física · Óptica (8 cenas), sem mudar ids.
- Testes: 47/47 (8 novos, um por cena; manifesto com 36 cenas).
- Capturas de conferência das 36 cenas (inicial/final, desktop e
  mobile) com títulos livres; correções a partir da conferência:
  sinal da altura da imagem nas lentes (ponta abaixo do eixo quando
  invertida) e rótulos mobile de refração/espelho plano/sombra.

## v0.5.0 — 2026-12-13

Lote Física Mecânica: 8 cenas novas (28 no total), mirando temas
recorrentes de ENEM, vestibulares, concursos, vestibulinhos, SARESP,
SAEB, OBMEP e PISA. Roteiro em `docs/roteiro-lotes.md`. g = 9,8 m/s² e
hipóteses declaradas em cada cena.

- Mecânica/Vetores: painel frontal com ângulo verdadeiro; força e θ
  ajustáveis; `Fx = F·cosθ`, `Fy = F·senθ` (10 N a 60° → Fx = 5,0 N).
- Mecânica/Newton e atrito: bloco empurrado; massa, força e μ
  ajustáveis; parado se `F ≤ μN`, senão `a = (F − μN)/m`.
- Mecânica/Plano inclinado: cunha frontal com θ verdadeiro;
  decomposição do peso; sem atrito, `a = g·senθ` (30° → 4,9 m/s²).
- Mecânica/MUV e queda livre: torre com posições em tempos iguais
  espaçando; `v = v0 + at`, `Δs = v0·t + at²/2`; queda livre como
  caso a = g, sem resistência do ar.
- Mecânica/Lançamento oblíquo: parábola verdadeira em painel frontal;
  `v0` e θ ajustáveis; alcance `R = v0²·sen(2θ)/g`, altura máxima e
  tempo de voo, sem resistência do ar.
- Mecânica/Trabalho e potência: bloco empurrado com cota de
  deslocamento e cronômetro; `τ = F·d`, `P = τ/t` (50 N × 4 m = 200 J).
- Mecânica/Quantidade de movimento: dois carrinhos em colisão
  perfeitamente inelástica; `Q` conservado e velocidade final comum.
- Mecânica/Gravitação: planeta e satélite em anéis de distância;
  `F ∝ 1/r²` só em razões relativas declaradas (dobrar r → F/4),
  sem constantes inventadas.
- Navegação: Física ganha subáreas — Física · Mecânica (10 cenas) e
  Física · Fluidos e energia (4) — sem mudar os ids existentes.
- Testes: 39/39 (8 novos, um por cena; manifesto validado com 28 cenas).
- Capturas de conferência das 28 cenas (inicial/final, desktop e
  mobile) com títulos livres; correções de rótulos no mobile a partir
  da conferência (gravitação, lançamento, subtítulos e título longo).

## v0.4.0 — 2026-12-13

Lote Álgebra + Geometria: 8 cenas novas de Matemática (20 no total),
mirando temas recorrentes de ENEM, vestibulares, concursos,
vestibulinhos, SARESP, SAEB, OBMEP e PISA. Roteiro em
`docs/roteiro-lotes.md`.

- Álgebra/Equação do 1º grau: balança isométrica, `a`, `b`, `c`
  ajustáveis; retirar `b` dos dois lados, dividir por `a`, igualdade
  preservada (2x + 3 = 11 → x = 4).
- Álgebra/Função afim: plano com reta, coeficientes `m` e `b` e ponto
  `x` ajustáveis; `f(x) = mx + b`, intercepto, raiz e
  crescimento/decrescimento.
- Álgebra/Produtos notáveis: quadrado de lado `a+b` decomposto em
  áreas; `(a+b)² = a² + 2ab + b²` com os dois retângulos `ab` visíveis.
- Álgebra/Regra de três: proporção direta e inversa com contextos
  declarados; multiplicação cruzada e conferência.
- Geometria/Ângulos e paralelas: paralelas cortadas por transversal,
  ângulo ajustável; correspondentes, alternos internos, opostos pelo
  vértice e suplementares somando 180°.
- Geometria/Semelhança: dois triângulos retângulos, razão `k`
  ajustável; lados e perímetro ×k, área ×k².
- Geometria/Circunferência e círculo: disco isométrico, raio
  ajustável; `C = 2πr` e `A = πr²` com π ≈ 3,14 declarado.
- Geometria/Trigonometria: triângulo retângulo, ângulo e hipotenusa
  ajustáveis; seno, cosseno e tangente como razões (sen 30° = 0,5).
- Navegação para 20 cenas por subáreas: Matemática · Números,
  Matemática · Álgebra, Matemática · Geometria e Física (faixas
  roláveis no mobile).
- Testes: 31/31 (8 novos, um por cena; manifesto validado com 20 cenas).
- Capturas de conferência das cenas novas (inicial/final, desktop e
  mobile) com títulos livres de sobreposição.

## v0.3.0 — 2026-12-13

Lote de 8 cenas novas (12 no total), mirando temas recorrentes de ENEM,
vestibulares, concursos, vestibulinhos, SARESP, SAEB, OBMEP e PISA.
Roteiro completo em `docs/roteiro-lotes.md`.

- Matemática/Área e perímetro: placa quadriculada, comprimento/largura
  ajustáveis, `A = a·b` em u² contra `P = 2(a+b)` em u — área ≠ perímetro.
- Matemática/Pitágoras: quadrados sobre os lados do triângulo retângulo,
  catetos ajustáveis, `a² = b² + c²` (3-4-5 e hipotenusa não inteira).
- Matemática/Porcentagem: grade 10×10 de blocos, percentual e total
  ajustáveis, `p% = p/100 = decimal` aplicado ao total.
- Matemática/Potenciação: base/expoente ajustáveis, quadrado e cubo de
  cubinhos, multiplicação repetida explícita, expoente 0 = 1, expoente 4
  representado sem desenhar base⁴ cubos.
- Física/Densidade: massa/volume ajustáveis, `d = m/V` em g/cm³,
  flutua/afunda comparando com a água (1,0 g/cm³).
- Física/Empuxo: bloco mergulhando no tanque, volume deslocado e massa
  ajustáveis, `E = ρ·V·g`, peso aparente no dinamômetro (g = 9,8 m/s²).
- Física/Alavanca e torque: gangorra isométrica, massas/distâncias
  ajustáveis, equilíbrio `m₁d₁ = m₂d₂` e inclinação no desequilíbrio.
- Física/Velocidade média: pista com marcos, distância/tempo ajustáveis,
  `v = Δs/Δt` em m/s e km/h com a conversão ×3,6 explícita.
- Navegação para 12 cenas agrupadas por área (faixas roláveis no mobile).
- `docs/roteiro-lotes.md`: próximos lotes na ordem do Professor Alê
  (v0.4 Álgebra + Geometria; depois Física Mecânica, Óptica, Eletricidade),
  critério de entrada de cena e aprovação editorial.
- Testes: 23/23 (8 novos, um por cena; manifesto validado com 12 cenas).
- Capturas de conferência das 12 cenas (inicial/final, desktop e mobile)
  com títulos livres de sobreposição.

## v0.2.0 — 2026-12-13

Segunda dupla de cenas, sem reescrever o motor.

- Cena Matemática/Frações equivalentes: placa isométrica dividida em partes
  iguais, numerador/denominador/subdivisão ajustáveis (com normalização que
  mantém o numerador menor que o denominador), duas placas comparáveis
  mostrando `a/b = (a·k)/(b·k)` com a mesma área pintada.
- Cena Física/Energia na rampa: carrinho descendo rampa isométrica, massa e
  altura ajustáveis, medidores de Ep e Ec trocando durante a descida,
  `Ep = mgh`, `Ec = ½mv²`, `v = √(2gh)` (g = 9,8 m/s², sem atrito, parte do
  repouso — hipóteses declaradas na cena), valores em J e m/s em pt-BR.
- Navegação com as 4 cenas agrupadas por área (Matemática/Física).
- Notas de cena genéricas no painel de parâmetros (constantes/hipóteses).
- Testes: 14/14 (4 novos — equivalência e normalização de frações,
  conservação e velocidade na energia; manifesto validado com 4 cenas).
- Correção de renderização (defeito visto na v0.1.0 publicada): faixa segura
  reservada para o título do canvas, enquadramento por cena (`fit`) com
  escala/origem recalculadas, título desenhado por cima de toda a cena,
  etiquetas contidas na tela no mobile e legenda de camadas do Volume
  refletindo a altura escolhida. Verificado com capturas das 4 cenas
  (inicial/final, desktop e mobile).

## v0.1.0 — 2026-12-12

Fundação do MathLab IsoLab, a partir do piloto aprovado pelo Professor Alê
(volume + pressão).

- Motor isométrico próprio em Canvas 2D: projeção verdadeira a 30°, blocos de
  três tons, tabuleiro flutuante, etiquetas com linhas-guia, `devicePixelRatio`.
- Player acessível: reproduzir/pausar, 4 passos por cena, seek, teclado,
  `prefers-reduced-motion`, descrição acessível, exportação PNG, responsivo.
- Cena Matemática/Volume: cubos unitários, dimensões ajustáveis, `V = a × b × c`.
- Cena Física/Pressão: tanque em corte, profundidade ajustável,
  `p = p₀ + ρgh` (ρ = 1000 kg/m³, g = 9,8 m/s², p₀ = 101,3 kPa), pt-BR.
- Contrato declarativo de cenas `mathlab.iso/1` com JSON Schema, validador e
  guia de autoria para novos assuntos entrarem sem reescrever o motor.
- Identidade oficial MathLab (azul-marinho/dourado) com logos em `assets/brand/`.
- Testes automatizados com `node:test` e GitHub Actions em push/PR.
- Sem dependências, sem chamadas externas, sem API paga.
- Código MIT; marca e logos MathLab reservados.
