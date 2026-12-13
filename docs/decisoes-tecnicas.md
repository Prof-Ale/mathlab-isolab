# Decisões técnicas

## v0.1.0 — fundação (12/12/2026)

- **Motor próprio, inspiração creditada.** A gramática visual (isometria a
  30°, três tons por face, tabuleiro, etiquetas com linhas-guia, números
  construídos) é inspirada no Isometric Infographic de Lemomo (LemoLab),
  CC-BY-NC-4.0. Nenhum código ou arquivo do original foi copiado ou
  instalado; motor, paleta e cenas são do MathLab.
- **Canvas 2D sem dependências.** Projeção verdadeira a 30°
  (`sx = (x−y)·cos30°·k`, `sy = ((x+y)/2 − z)·k`), desenho em pixels CSS com
  `devicePixelRatio`, ordem de pintura por construção da cena.
- **Cenas declarativas.** Contrato `mathlab.iso/1`: assunto novo = módulo de
  cena + entrada no manifesto. Motor e player genéricos.
- **Custo zero.** Site estático, nenhuma chamada externa, nenhuma API paga.
  Testes com `node:test`, sem instalar pacotes.
- **Acessibilidade.** Descrição textual da cena, teclado (setas e espaço),
  foco visível, `prefers-reduced-motion`, região viva para o passo atual.
- **Identidade.** Azul-marinho e dourado do MathLab Educação; logos oficiais
  em `assets/brand/` (SVG com imagem otimizada embutida, sem deformação).
  Marca e logos reservados; código sob MIT.
- **Sem integração ainda.** O IsoLab é projeto separado do MathLab Aulas
  Visuais. Integração futura só por contrato, em branch própria, com
  autorização específica do Alê.
