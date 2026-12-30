/* =========================================================
   ESTUDEI CONCURSO
   MATERIAIS — FNS / MINISTÉRIO DA SAÚDE (CARGO 402)
   9 aulas (5 disciplinas oficiais) + Resumo Prática do Cargo 402
========================================================= */

window.MATERIAIS_FNS_CARGO_402 = [
  // =======================================================
  // 1. LÍNGUA PORTUGUESA (2 aulas)
  // =======================================================
  {
    id: "fns-402-lp-01",
    concurso: "ms-fns-2026",
    disciplina: "Língua Portuguesa",
    titulo: "Aula 1 — Compreensão e Interpretação de Textos",
    resumo: "Diferença entre compreensão (o que está explícito no texto) e interpretação (o que se infere com base no contexto), além de coesão e coerência.",
    conteudo: "Na banca Instituto Avalia, a maior parte dos erros ocorre por extrapolação (supor algo que não está no texto), redução (restringir uma ideia ampla) ou contradição. Sempre volte ao parágrafo citado antes de marcar a alternativa.",
    exemplos: [
      {
        titulo: "Compreensão x Interpretação",
        resposta: "Se o texto diz 'o sistema reduziu atrasos em 30%', afirmar 'o sistema eliminou atrasos' é erro (extrapolação). Afirmar 'houve melhora no cumprimento de prazos' é inferência válida."
      },
      {
        titulo: "Coesão referencial",
        resposta: "Pronomes como 'esse', 'este', 'seu' e 'cujo' retomam termos anteriores; identifique exatamente o antecedente antes de julgar o sentido."
      }
    ],
    exerciciosComentados: [
      {
        pergunta: "Quando uma questão pede 'segundo o texto', o que deve ser priorizado?",
        resposta: "A informação literal ou parafraseada diretamente do texto, sem trazer opiniões externas."
      }
    ],
    pontos: [
      "Cuidado com palavras absolutas nas alternativas: 'sempre', 'nunca', 'exclusivamente', 'apenas'",
      "Observe o valor semântico de conectivos: 'embora' (concessão), 'portanto' (conclusão), 'pois' (explicação/conclusão)",
      "Identifique a tese central no primeiro ou último parágrafo"
    ]
  },
  {
    id: "fns-402-lp-02",
    concurso: "ms-fns-2026",
    disciplina: "Língua Portuguesa",
    titulo: "Aula 2 — Concordância, Regência, Crase e Pontuação",
    resumo: "Regras mais cobradas em provas objetivas de nível superior sobre concordância verbal/nominal, regência e uso do sinal indicativo de crase.",
    conteudo: "A crase resulta da fusão da preposição 'a' com o artigo definido feminino 'a'. Se substituir o termo feminino por um masculino equivalente e surgir 'ao', ocorre crase.",
    exemplos: [
      {
        titulo: "Teste prático de crase",
        resposta: "Refiro-me à diretora → Refiro-me ao diretor (crase obrigatória). Entregou a relatório? Não: Entregou a planilha → Entregou o relatório (sem crase)."
      },
      {
        titulo: "Concordância de sujeito posposto",
        resposta: "Em 'Existem vários critérios' ou 'Faltam dados', o verbo concorda com o núcleo do sujeito no plural."
      }
    ],
    pontos: [
      "Não se separa sujeito de verbo com vírgula",
      "Não ocorre crase antes de verbo, palavra masculina ou pronome de tratamento em geral",
      "Verbos 'haver' (sentido de existir) e 'fazer' (tempo decorrido) são impessoais e ficam no singular"
    ]
  },

  // =======================================================
  // 2. RACIOCÍNIO LÓGICO (2 aulas)
  // =======================================================
  {
    id: "fns-402-rlm-01",
    concurso: "ms-fns-2026",
    disciplina: "Raciocínio Lógico",
    titulo: "Aula 1 — Proposições, Conectivos e Tabela-Verdade",
    resumo: "Conceito de proposição lógica, conectivos fundamentais (E, OU, OU...OU, SE...ENTÃO, SE E SOMENTE SE) e condições de falsidade.",
    conteudo: "Proposição é uma frase declarativa que pode ser julgada como Verdadeira (V) ou Falsa (F). Perguntas, exclamações, ordens e sentenças abertas (ex.: 'x + 2 = 5') não são proposições.",
    exemplos: [
      {
        titulo: "Regra do 'SE... ENTÃO' (condicional P → Q)",
        resposta: "Só é falsa quando a primeira é Verdadeira e a segunda é Falsa (V → F = F)."
      },
      {
        titulo: "Conjunção (E) e Disjunção (OU)",
        resposta: "P ∧ Q (E) só é V se ambas forem V. P ∨ Q (OU) só é F se ambas forem F."
      }
    ],
    pontos: [
      "Memorize o caso único de falsidade da condicional: Vera Fischer é Falsa (V → F = F)",
      "Na bicondicional (↔), é V quando ambas têm o mesmo valor lógico",
      "Na disjunção exclusiva (ou...ou), é V quando as partes têm valores diferentes"
    ]
  },
  {
    id: "fns-402-rlm-02",
    concurso: "ms-fns-2026",
    disciplina: "Raciocínio Lógico",
    titulo: "Aula 2 — Equivalências, Negações e Porcentagem",
    resumo: "Negações de De Morgan, equivalências da condicional e cálculos rápidos de porcentagem, razão e proporção.",
    conteudo: "Negar uma proposição composta exige trocar o conectivo e aplicar a regra correta. Na matemática básica, porcentagem é a razão de base 100 muito aplicada em indicadores financeiros.",
    exemplos: [
      {
        titulo: "Negação da condicional (MANÉ)",
        resposta: "¬(P → Q) ≡ P ∧ ¬Q (MAntém a primeira E NEga a segunda)."
      },
      {
        titulo: "Equivalência contrapositiva",
        resposta: "P → Q ≡ ¬Q → ¬P (inverte e nega as duas partes)."
      }
    ],
    pontos: [
      "Leis de De Morgan: ¬(P ∧ Q) ≡ ¬P ∨ ¬Q; ¬(P ∨ Q) ≡ ¬P ∧ ¬Q",
      "Para achar a negação de 'Todo A é B', use 'Algum A não é B' (nunca 'Nenhum')",
      "Variação percentual = (Valor final − Valor inicial) ÷ Valor inicial × 100"
    ]
  },

  // =======================================================
  // 3. DIREITO ADMINISTRATIVO (2 aulas)
  // =======================================================
  {
    id: "fns-402-da-01",
    concurso: "ms-fns-2026",
    disciplina: "Direito Administrativo",
    titulo: "Aula 1 — Princípios (LIMPE) e Organização Administrativa",
    resumo: "Princípios constitucionais expressos e implícitos da Administração Pública, além da diferença entre Administração Direta e Indireta.",
    conteudo: "Os princípios expressos no art. 37 da CF/88 formam o mnemônico LIMPE: Legalidade, Impessoalidade, Moralidade, Publicidade e Eficiência. Já a organização divide-se em desconcentração (órgãos) e descentralização (entidades).",
    exemplos: [
      {
        titulo: "Desconcentração x Descentralização",
        resposta: "Desconcentração cria órgãos sem personalidade jurídica própria (subordinação hierárquica). Descentralização transfere atividades a outra pessoa jurídica (vinculação/controle finalístico)."
      }
    ],
    pontos: [
      "Administração Indireta: Autarquias, Fundações Públicas, Empresas Públicas e Sociedades de Economia Mista",
      "Princípio da autotutela: anula atos ilegais e revoga atos inconvenientes ou inoportunos",
      "Princípio da supremacia do interesse público sobre o privado"
    ]
  },
  {
    id: "fns-402-da-02",
    concurso: "ms-fns-2026",
    disciplina: "Direito Administrativo",
    titulo: "Aula 2 — Atos Administrativos e Poderes",
    resumo: "Requisitos (CO-FI-FO-MO-OB), atributos (P-A-T-I) e extinção dos atos administrativos (anulação, revogação e cassação).",
    conteudo: "Todo ato administrativo válido possui cinco elementos: Competência, Finalidade, Forma, Motivo e Objeto. A anulação corrige ilegalidade (efeito ex tunc) e a revogação encerra ato válido por conveniência e oportunidade (efeito ex nunc).",
    exemplos: [
      {
        titulo: "Anulação x Revogação",
        resposta: "Anulação: vício de legalidade, feita pela Administração ou Judiciário. Revogação: mérito administrativo, feita apenas pela própria Administração."
      }
    ],
    pontos: [
      "Atributos: Presunção de legitimidade/veracidade, Autoexecutoriedade, Tipicidade e Imperatividade",
      "Poder de polícia: restringe direitos individuais em favor do interesse coletivo",
      "Poder disciplinar: pune infrações funcionais de servidores e particulares com vínculo específico"
    ]
  },

  // =======================================================
  // 4. DIREITO CONSTITUCIONAL (1 aula)
  // =======================================================
  {
    id: "fns-402-dc-01",
    concurso: "ms-fns-2026",
    disciplina: "Direito Constitucional",
    titulo: "Aula 1 — Direitos Fundamentais e Administração Pública (CF/88)",
    resumo: "Direitos e deveres individuais e coletivos (art. 5º), remédios constitucionais e regras de acesso a cargos públicos (art. 37).",
    conteudo: "O art. 5º assegura igualdade, legalidade, devido processo legal e proteção à privacidade. No art. 37, a Constituição define concurso público, acumulação excepcional de cargos e responsabilidade objetiva do Estado.",
    exemplos: [
      {
        titulo: "Remédios constitucionais",
        resposta: "Habeas Corpus (locomoção), Habeas Data (acesso/retificação de dados pessoais), Mandado de Segurança (direito líquido e certo), Mandado de Injunção (falta de norma regulamentadora)."
      }
    ],
    pontos: [
      "Em regra, é vedada a acumulação remunerada de cargos públicos, salvo compatibilidade de horários nas exceções constitucionais",
      "Prazo de validade do concurso público: até 2 anos, prorrogável uma vez por igual período",
      "A casa é asilo inviolável, salvo flagrante delito, desastre, socorro ou ordem judicial durante o dia"
    ]
  },

  // =======================================================
  // 5. LEGISLAÇÃO DO SUS (2 aulas)
  // =======================================================
  {
    id: "fns-402-sus-01",
    concurso: "ms-fns-2026",
    disciplina: "Legislação do SUS",
    titulo: "Aula 1 — Lei nº 8.080/1990: Princípios e Diretrizes do SUS",
    resumo: "Fundamentos do Sistema Único de Saúde: princípios doutrinários, diretrizes organizativas, direção única e participação complementar da iniciativa privada.",
    conteudo: "A Lei nº 8.080/1990 regula as ações e serviços de saúde no Brasil. Os princípios doutrinários são Universalidade, Integralidade e Equidade. As diretrizes organizativas incluem Descentralização com direção única em cada esfera de governo, Regionalização, Hierarquização e Participação da comunidade.",
    exemplos: [
      {
        titulo: "Participação complementar do setor privado",
        resposta: "Quando as disponibilidades do SUS forem insuficientes, pode recorrer ao setor privado mediante contrato ou convênio, com preferência para entidades filantrópicas e sem fins lucrativos."
      }
    ],
    pontos: [
      "Universalidade: acesso garantido a todos, sem discriminação",
      "Integralidade: conjunto articulado e contínuo de ações preventivas e curativas",
      "Equidade: tratar desigualmente os desiguais conforme a necessidade de saúde",
      "Direção única em cada esfera: Ministério da Saúde (União), Secretarias Estaduais (Estados/DF) e Secretarias Municipais (Municípios)"
    ]
  },
  {
    id: "fns-402-sus-02",
    concurso: "ms-fns-2026",
    disciplina: "Legislação do SUS",
    titulo: "Aula 2 — Lei nº 8.142/1990 e Controle Social",
    resumo: "Participação da comunidade na gestão do SUS por meio das Conferências de Saúde e dos Conselhos de Saúde, além das transferências intergovernamentais.",
    conteudo: "A Lei nº 8.142/1990 estabelece duas instâncias colegiadas: a Conferência de Saúde (reúne-se a cada 4 anos para avaliar e propor diretrizes) e o Conselho de Saúde (órgão permanente e deliberativo). Em ambos, a representação dos usuários é paritária em relação ao conjunto dos demais segmentos (50%).",
    exemplos: [
      {
        titulo: "Composição paritária",
        resposta: "50% usuários, 25% trabalhadores da saúde e 25% gestores/prestadores de serviço."
      }
    ],
    pontos: [
      "Conferência de Saúde: a cada 4 anos, caráter avaliativo e propositivo",
      "Conselho de Saúde: permanente e deliberativo, atua na formulação de estratégias e controle da execução da política de saúde",
      "Transferências de recursos fundo a fundo exigem Fundo de Saúde, Conselho de Saúde, Plano de Saúde e relatórios de gestão"
    ]
  },

  // =======================================================
  // 6. PRÁTICA DO CARGO 402 (Resumo)
  // =======================================================
  {
    id: "fns-402-pratica-resumo",
    concurso: "ms-fns-2026",
    disciplina: "Prática do Cargo 402",
    titulo: "Resumo — Prática do Cargo 402 (Execução e Controle de Qualidade)",
    resumo: "Conceitos práticos aplicados à análise de dados, controle de qualidade, indicadores e execução físico-financeira de instrumentos e repasses no FNS.",
    conteudo: "Na rotina de Analista de Dados e Controle de Qualidade do FNS (Cargo 402), o foco é cruzar informações financeiras e operacionais para garantir consistência nos repasses, rastreabilidade dos registros e aderência às metas pactuadas.",
    exemplos: [
      {
        titulo: "Taxa de execução financeira",
        resposta: "Fórmula: (Valor executado ÷ Valor previsto) × 100. Ex.: previsto R$ 500 mil e executado R$ 350 mil → 350 ÷ 500 = 0,70 → 70%."
      },
      {
        titulo: "Consistência entre meta física e financeira",
        resposta: "Execução financeira muito alta (ex.: 90%) com baixa entrega física (ex.: 30%) sinaliza risco de ineficiência, atraso ou erro de lançamento e exige verificação."
      }
    ],
    pontos: [
      "Conferência de completude, exatidão, consistência e tempestividade das bases de dados",
      "Acompanhamento de indicadores de execução físico-financeira (previsto x executado)",
      "Rastreabilidade de registros, trilhas de auditoria e validação de inconsistências antes da prestação de contas",
      "Apoio à tomada de decisão com relatórios claros e comparáveis por instrumento ou período"
    ]
  }
];
