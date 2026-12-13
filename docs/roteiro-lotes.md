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

## Próximos lotes (ordem do Alê)

### Matemática — temas restantes candidatos
Para lotes futuros de Matemática (seleção final do Alê):
- Álgebra: sistemas de equações; função quadrática (parábola, vértice,
  raízes); sequências (PA e PG); juros simples e compostos.
- Geometria: triângulos (área); setores circulares; polígonos (diagonais,
  ângulos internos); sólidos (prismas, cilindro, cone, esfera: área e
  volume); planificações; coordenadas cartesianas e distância entre pontos.

### Física Mecânica — temas restantes candidatos
- Lançamento horizontal; colisões elásticas; centro de massa;
  gravitação (órbitas e leis de Kepler em maquete); movimento circular.

### Depois — Física: Eletricidade
Temas recorrentes candidatos:
- Carga elétrica e lei de Coulomb; campo elétrico; potencial e diferença
  de potencial; corrente, tensão e lei de Ohm; resistores em série e em
  paralelo; potência elétrica e consumo (kWh); capacitores (placas
  paralelas); magnetismo e força magnética; indução eletromagnética.

Lotes seguintes podem revisitar Matemática (estatística e probabilidade,
matemática financeira, funções exponencial/logarítmica) e Física
(termologia, ondas e acústica, física moderna) conforme a prioridade do
Alê — sempre em lotes, sem misturar integração com outros projetos.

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

- Integração com o MathLab Aulas Visuais (só por contrato, em branch
  própria e desligável, quando o Alê autorizar).
- Qualquer dependência de API paga ou cobrança automática.
