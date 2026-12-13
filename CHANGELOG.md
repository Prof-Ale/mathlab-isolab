# Changelog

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
