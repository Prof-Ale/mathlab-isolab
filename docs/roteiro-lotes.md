# Roteiro de lotes — MathLab IsoLab

O IsoLab cresce **em lotes de cenas**, na ordem definida pelo Professor Alê,
mirando os temas recorrentes em concursos públicos, vestibulares, ENEM,
vestibulinhos, SARESP, SAEB, OBMEP e PISA. "Recorrente" aqui é uma
classificação editorial qualitativa — **sem estatísticas de incidência**:
não afirmamos percentuais nem rankings de prova sem fonte verificada.
Quando um lote for planejado, a seleção final de temas é do Alê.

## Lotes entregues

### v0.1.0 — Fundação
- Matemática: Volume com cubos unitários.
- Física: Pressão hidrostática no tanque.

### v0.2.0 — Segunda dupla + correção de renderização
- Matemática: Frações equivalentes.
- Física: Energia potencial/cinética na rampa.
- Faixa segura de título e enquadramento por cena (nenhum desenho sobre o
  título), verificado com capturas desktop e mobile.

### v0.3.0 — Lote de 8 cenas (Matemática + Física)
- Matemática: Área e perímetro · Teorema de Pitágoras · Porcentagem ·
  Potenciação.
- Física: Densidade · Empuxo · Alavanca e torque · Velocidade média.

### v0.4.0 — Álgebra + Geometria (8 cenas, 20 no total)
- Álgebra: Equação do 1º grau como balança · Função afim · Produtos
  notáveis como áreas · Regra de três (direta e inversa).
- Geometria: Ângulos e retas paralelas · Semelhança de triângulos ·
  Circunferência e círculo · Trigonometria no triângulo retângulo.
- Navegação por subáreas: Matemática · Números, Matemática · Álgebra,
  Matemática · Geometria e Física.

### v0.5.0 — Física Mecânica (8 cenas, 28 no total)
- Mecânica: Vetores e decomposição · Leis de Newton e atrito · Plano
  inclinado · MUV e queda livre · Lançamento oblíquo · Trabalho e
  potência · Quantidade de movimento e colisão inelástica · Gravitação
  (razões relativas, `F ∝ 1/r²`).
- Navegação: Física · Mecânica e Física · Fluidos e energia.

### v0.6.0 — Física Óptica (8 cenas, 36 no total)
- Óptica: Espelho plano · Espelhos esféricos (Gauss) · Refração e lei
  de Snell · Lentes convergente/divergente · Olho humano e defeitos da
  visão · Dispersão da luz no prisma · Sombra, penumbra e eclipses ·
  Câmara escura.
- Navegação: nova subárea Física · Óptica.

### v0.7.0 — Física Eletricidade (8 cenas, 44 no total)
- Eletricidade: Lei de Coulomb · Campo elétrico · Potencial e DDP ·
  Lei de Ohm · Resistores em série e paralelo · Potência elétrica e
  consumo (kWh, sem tarifa inventada) · Capacitores · Indução
  eletromagnética (Faraday–Lenz).
- Navegação: nova subárea Física · Eletricidade.
- Constantes declaradas: k₀ = 9×10⁹ N·m²/C² (aproximação escolar),
  cargas em μC com conversão explícita.

### v0.8.0 — Matemática Estatística, Probabilidade e Financeira (8 cenas, 52 no total)
- Estatística e probabilidade: Média aritmética · Mediana, moda e
  amplitude · Probabilidade (urna, complementar) · Análise
  combinatória (combinação × arranjo).
- Financeira e funções: Juros simples · Juros compostos (valores
  monetários são exemplos didáticos, sem taxa real nem promessa de
  rendimento) · Função exponencial · Logaritmo.
- Navegação: novas subáreas Matemática · Estatística e probabilidade
  e Matemática · Financeira e funções.

### v0.9.0 — Física Termologia, Ondas e Física Moderna (8 cenas, 60 no total)
- Termologia: Escalas termométricas (°C/°F/K, zero absoluto) ·
  Dilatação linear · Calorimetria (sensível × latente) · Gases e
  transformações (isotérmica, gás ideal).
- Ondas e moderna: Ondas (`v = λ·f`) · Efeito Doppler (observador
  parado) · Efeito fotoelétrico (corte `f0 = φ/h`) · Decaimento e
  meia-vida (estatístico).
- Navegação: novas subáreas Física · Termologia e
  Física · Ondas e moderna.
- Constantes declaradas: TK = TC + 273 (aprox. escolar), α do aço e
  c da água como valores de livro, v do som ≈ 340 m/s,
  h ≈ 4,14×10⁻¹⁵ eV·s com φ de metal-exemplo.

## Próximos lotes (ordem do Alê)

### Matemática — temas restantes candidatos
Para lotes futuros de Matemática (seleção final do Alê):
- Álgebra: sistemas de equações; função quadrática (parábola, vértice,
  raízes); sequências (PA e PG).
- Geometria: triângulos (área); setores circulares; polígonos (diagonais,
  ângulos internos); sólidos (prismas, cilindro, cone, esfera: área e
  volume); planificações; coordenadas cartesianas e distância entre pontos.

### Física Mecânica — temas restantes candidatos
- Lançamento horizontal; colisões elásticas; centro de massa;
  gravitação (órbitas e leis de Kepler em maquete); movimento circular.

### Física Eletricidade — temas restantes candidatos
- Magnetismo e força magnética; geradores e receptores; leis de
  Kirchhoff; associação de capacitores; campo magnético de fio e
  solenoide.

### Próximos lotes propostos (aguardando prioridade do Alê)
- Em aberto: o próximo lote aguarda a prioridade do Alê (candidatos
  de Matemática e Física listados acima).

Sempre em lotes, sem misturar integração com outros projetos.

## Critério de entrada de uma cena

Uma cena só entra num lote se cumprir todos os itens:

1. **Tema recorrente** nas provas-alvo (ENEM, vestibulares, concursos,
   vestibulinhos, SARESP, SAEB, OBMEP, PISA) ou pedido direto do Alê —
   sem estatística inventada.
2. **Ideia visual isométrica clara**: a maquete mostra a relação, não só
   ilustra o texto (blocos contáveis, tanque, gangorra, pista, circuito…).
3. **Contrato `mathlab.iso/1`**: 4 passos, parâmetros ajustáveis com
   unidade, fórmula ao vivo em pt-BR, legenda e descrição acessível.
4. **Fórmula testada**: função de cálculo pura com teste automatizado de
   valores conferíveis à mão; constantes e hipóteses declaradas na cena
   (ex.: g = 9,8 m/s², sem atrito).
5. **Renderização verificada**: capturas desktop (1366×768) e mobile
   (390×844) do passo final, título livre de sobreposição e etiquetas
   dentro da tela.
6. **Aprovação editorial do Alê** antes de a cena ser considerada material
   didático pronto — publicação técnica não substitui a revisão dele.
7. Sem chamadas externas, sem API paga, sem dados pessoais e sem texto
   protegido; crédito à inspiração visual (Lemomo) preservado.

## Fora de escopo até nova autorização

- Integração com o MathLab Aulas Visuais além da Fase 0 (deep-link +
  `catalogo.json` no IsoLab, entregue na v0.10.0 com autorização do
  Alê em 2026-12-13): as fases no Aulas Visuais só por contrato, em
  branch própria e desligável, quando o Alê autorizar.
- Qualquer dependência de API paga ou cobrança automática.
