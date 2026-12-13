// Navegação por subáreas, em ordem fixa. Todo grupo presente no
// manifesto de cenas precisa estar aqui, senão as cenas dele somem
// da interface (bug da v0.9.0, corrigido na v0.9.1) — o teste
// "navegação: todo grupo do manifesto tem aba" garante isso.
export const TAB_GROUPS = [
  { area: "Matemática", group: "Números", label: "Matemática · Números" },
  { area: "Matemática", group: "Álgebra", label: "Matemática · Álgebra" },
  { area: "Matemática", group: "Geometria", label: "Matemática · Geometria" },
  { area: "Matemática", group: "Estatística e probabilidade", label: "Matemática · Estatística e probabilidade" },
  { area: "Matemática", group: "Financeira e funções", label: "Matemática · Financeira e funções" },
  { area: "Física", group: "Mecânica", label: "Física · Mecânica" },
  { area: "Física", group: "Fluidos e energia", label: "Física · Fluidos e energia" },
  { area: "Física", group: "Óptica", label: "Física · Óptica" },
  { area: "Física", group: "Eletricidade", label: "Física · Eletricidade" },
  { area: "Física", group: "Termologia", label: "Física · Termologia" },
  { area: "Física", group: "Ondas e moderna", label: "Física · Ondas e moderna" },
];
