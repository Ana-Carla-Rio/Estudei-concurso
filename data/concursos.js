(function () {
  "use strict";

  const CONCURSOS_ALVO = [
    {
      id: "cetesb-tecnico-2026",
      nome: "CETESB",
      orgao: "Companhia Ambiental do Estado de São Paulo",
      cargo: "Técnico Administrativo",
      banca: "FCC",
      protocolo: "126880303",
      prioridade: "Alta",
      status: "Inscrição confirmada",
      dataProva: "2027-02-21",
      janelaProva: "21/02/2027",
      disciplinas: [],
      pesos: [],
      atribuicoes: [],
      detalhamentoDisciplinas: {}
    },
    {
      id: "cetesb-ti-2026",
      nome: "CETESB",
      orgao: "Companhia Ambiental do Estado de São Paulo",
      cargo: "Analista de TI - Sistemas",
      banca: "FCC",
      protocolo: "126836452",
      prioridade: "Alta",
      status: "Inscrição confirmada",
      dataProva: "2027-02-21",
      janelaProva: "21/02/2027",
      disciplinas: [],
      pesos: [],
      atribuicoes: [],
      detalhamentoDisciplinas: {}
    },
    {
      id: "trt4-ti-2026",
      nome: "TRT da 4ª Região",
      orgao: "Tribunal Regional do Trabalho da 4ª Região",
      cargo: "Técnico Judiciário - Apoio Especializado - TI",
      banca: "FCC",
      protocolo: "126835205",
      prioridade: "Alta",
      status: "Inscrição confirmada",
      dataProva: "2027-01-31",
      janelaProva: "31/01/2027",
      disciplinas: [],
      pesos: [],
      atribuicoes: [],
      detalhamentoDisciplinas: {}
    },
    {
      id: "sp-aguas-2026",
      nome: "SP Águas",
      orgao: "Agência de Águas do Estado de São Paulo",
      cargo: "Analista - Tecnologia da Informação e Ciência de Dados",
      banca: "FGV",
      protocolo: "260001273889",
      prioridade: "Alta",
      status: "Inscrição confirmada",
      dataProva: "2027-01-31",
      janelaProva: "31/01/2027",
      disciplinas: [
        "Direito Administrativo",
        "Legislação (LGPD)",
        "Legislação (Licitações)",
        "Raciocínio Lógico",
        "Governança de TI"
      ],
      pesos: [
        {
          disciplina: "Direito Administrativo",
          peso: 30
        },
        {
          disciplina: "Legislação (LGPD & Licitações)",
          peso: 25
        },
        {
          disciplina: "Raciocínio Lógico",
          peso: 20
        },
        {
          disciplina: "Governança de TI & Controles",
          peso: 25
        }
      ],
      atribuicoes: [],
      detalhamentoDisciplinas: {}
    },
    {
      id: "ms-fns-2026",
      nome: "FNS / Ministério da Saúde",
      orgao: "Ministério da Saúde",
      cargo: "Analista de Dados e Controle de Qualidade - Cargo 402",
      banca: "Instituto Avalia",
      protocolo: "3980046744",
      prioridade: "Alta",
      status: "Inscrição confirmada",
      dataProva: "2027-01-17",
      janelaProva: "17/01/2027",
      disciplinas: [
        "Língua Portuguesa",
        "Raciocínio Lógico",
        "Direito Administrativo",
        "Direito Constitucional",
        "Legislação do SUS"
      ],
      pesos: [],
      atribuicoes: [],
      detalhamentoDisciplinas: {}
    }
  ];

  // Valida os identificadores para evitar concursos duplicados.
  const ids = new Set();

  CONCURSOS_ALVO.forEach((concurso) => {
    if (!concurso.id || ids.has(concurso.id)) {
      throw new Error(
        "Identificador de concurso ausente ou duplicado: " + concurso.id
      );
    }

    ids.add(concurso.id);
  });

  // Disponibiliza os dados para os módulos do sistema.
  window.CONCURSOS_ALVO = CONCURSOS_ALVO;

  // Nome esperado pelo app.js.
  window.ConcursosIniciais = CONCURSOS_ALVO;
})();
