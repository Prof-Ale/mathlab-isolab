# Changelog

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
