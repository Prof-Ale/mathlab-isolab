# Guia de autoria — como pedir e criar um assunto novo

Sim: dá para pedir mais assuntos e o motor cria a cena nova sem ser
reescrito. Cada assunto vira **um módulo de cena** seguindo o contrato
[`mathlab.iso/1`](contrato-mathlab-iso-1.md).

## Como pedir um assunto novo (para o Professor Alê)

Um pedido completo tem cinco itens:

1. **Assunto e área** — ex.: "Frações em blocos, Matemática, 6º ano".
2. **A ideia visual** — o que a maquete mostra (blocos, tanque, rampa, circuito…).
3. **Os 4 passos** — a ordem da explicação: pergunta → construção → relação → fórmula/resultado.
4. **Parâmetros ajustáveis** — o que o aluno pode mudar (dimensões, profundidade, massa…) com faixa e unidade.
5. **Fórmula e constantes** — com unidades e arredondamento desejado.

Exemplo de pedido pronto (foi assim que a cena de Energia da v0.2 nasceu):

> Nova cena IsoLab: Energia potencial e cinética numa rampa, Física.
> Carrinho desce a rampa; passos: no topo (só potencial), descendo
> (conversão), embaixo (só cinética), conservação da energia.
> Parâmetros: altura 1–8 m, massa 0,5–5 kg. g = 9,8 m/s², energia em joules.

## Como a cena é criada (para quem programa)

1. Criar `src/scenes/<area>/<assunto>.js` exportando a definição da cena
   (use `src/scenes/matematica/volume.js` como molde).
2. Exportar a função de cálculo pura (ex.: `computeVolume`) separada do desenho.
3. Registrar a cena em `src/scenes/manifest.js` (import + entrada em `SCENES`).
   Se o grupo for novo, registrar também em `src/tab-groups.js` (o teste
   de navegação cobra os dois lados).
4. Escolher o `id` com cuidado: kebab-case com prefixo de área
   (`matematica-…`/`fisica-…`) e **imutável depois de publicado** — o
   deep-link `#<id>` e o catálogo do consumidor apontam para ele.
   Renomear uma cena publicada exige id novo **e** alias antigo→novo
   em `SCENE_ID_ALIASES` (`src/deep-link.js`), para links antigos
   continuarem resolvendo; nunca reutilizar id aposentado.
5. Escrever testes da fórmula e dos valores de referência em `tests/`.
6. Regenerar o catálogo com `npm run catalogo` (o teste de
   sincronização falha se o `catalogo.json` divergir das fontes:
   manifesto, `src/didatica.json` e `fallback/*.svg`). A cena nova
   entra com `didatica` pendente e `fallbackVisual` nulo — faseamento
   de preenchimento, não redução de escopo: os módulos do IsoLab
   estão definidos e não diminuem.
7. Rodar `npm test` — inclui validação do contrato de todas as cenas.

Nada em `src/iso-engine.js`, `src/player.js` ou `src/app.js` precisa mudar
para uma cena comum. Se um assunto exigir uma primitiva nova (ex.: prisma,
cilindro, seta curva), ela entra no motor como capacidade genérica, com teste
de projeção, e fica disponível para todas as cenas.

## Critérios de validação antes de publicar a cena

- [ ] Fórmula e valores conferidos por teste automatizado **e** revisão do Alê.
- [ ] Unidades visíveis; constantes e arredondamento declarados na cena.
- [ ] 4 passos com textos curtos; fórmula em destaque a cada passo.
- [ ] Descrição acessível equivalente à animação.
- [ ] Legível em mobile e desktop (incl. 1366×768); quadro final funciona parado.
- [ ] Sem chamadas externas, sem dados pessoais, sem texto protegido.
- [ ] `npm test` verde, incluindo o validador do contrato.

## Roteiro de assuntos

O crescimento é em lotes, na ordem do Professor Alê — veja
[roteiro-lotes.md](roteiro-lotes.md) para os lotes entregues, os próximos
(próximos lotes propostos) e
o critério de entrada de uma cena.

- Já publicadas (v0.9.0, 60 cenas): Volume, Frações equivalentes, Área e
  perímetro, Pitágoras, Porcentagem, Potenciação, Equação do 1º grau,
  Função afim, Produtos notáveis, Regra de três, Ângulos e paralelas,
  Semelhança, Circunferência e círculo, Trigonometria, Média aritmética,
  Mediana/moda/amplitude, Probabilidade, Análise combinatória, Juros
  simples, Juros compostos, Função exponencial, Logaritmo (Matemática);
  Velocidade média, Vetores, Newton e atrito, Plano inclinado, MUV e
  queda livre, Lançamento oblíquo, Trabalho e potência, Quantidade de
  movimento, Gravitação, Alavanca (Física · Mecânica); Pressão, Energia
  na rampa, Densidade, Empuxo (Física · Fluidos e energia); Espelho
  plano, Espelhos esféricos, Refração (Snell), Lentes, Olho humano,
  Dispersão, Sombra e penumbra, Câmara escura (Física · Óptica); Lei de
  Coulomb, Campo elétrico, Potencial e DDP, Lei de Ohm, Resistores,
  Potência e consumo, Capacitores, Indução (Física · Eletricidade);
  Escalas termométricas, Dilatação linear, Calorimetria, Gases e
  transformações (Física · Termologia); Ondas, Efeito Doppler, Efeito
  fotoelétrico, Decaimento e meia-vida (Física · Ondas e moderna).
