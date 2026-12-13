# Changelog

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
