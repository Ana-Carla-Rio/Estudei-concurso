/* =========================================================
   ESTUDEI CONCURSO
   MATERIAIS — FNS / MINISTÉRIO DA SAÚDE (CARGO 402)
   12 aulas (5 disciplinas oficiais) + Resumo Prática do Cargo 402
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
  // 5. LEGISLAÇÃO DO SUS (5 aulas completas)
  // =======================================================
  {
    id: "fns-402-sus-01",
    concurso: "ms-fns-2026",
    disciplina: "Legislação do SUS",
    titulo: "Aula 01 — Lei nº 8.080/1990: Princípios e diretrizes",
    resumo: "Estrutura básica do SUS: conceito ampliado de saúde, princípios doutrinários, diretrizes organizativas e atuação complementar da iniciativa privada.",
    conteudo: "A Lei nº 8.080/1990 regula, em todo o território nacional, as ações e serviços de saúde executados isolada ou conjuntamente, em caráter permanente ou eventual, por pessoas naturais ou jurídicas de direito público ou privado. A saúde é direito fundamental do ser humano, devendo o Estado prover as condições indispensáveis ao seu pleno exercício. O dever do Estado não exclui o das pessoas, da família, das empresas e da sociedade. Entre os fatores determinantes e condicionantes da saúde estão alimentação, moradia, saneamento básico, meio ambiente, trabalho, renda, educação, transporte, lazer e acesso aos bens e serviços essenciais. Os princípios doutrinários são Universalidade, Integralidade e Equidade. As diretrizes organizativas incluem Descentralização (com direção única em cada esfera de governo), Regionalização, Hierarquização e Participação da comunidade. A iniciativa privada pode participar do SUS em caráter complementar, formalizado por contrato ou convênio, com preferência às entidades filantrópicas e sem fins lucrativos.",
    exemplos: [
      {
        titulo: "Universalidade x Integralidade x Equidade",
        resposta: "Universalidade: acesso a todos, sem discriminação. Integralidade: cuidado contínuo (prevenção + cura + reabilitação). Equidade: tratar desigualmente os desiguais conforme a necessidade clínica e social."
      },
      {
        titulo: "Participação complementar do setor privado",
        resposta: "Quando a rede pública não dá conta da demanda (ex.: leitos de UTI ou exames de imagem), o SUS contrata rede privada, dando preferência a entidades filantrópicas e sem fins lucrativos."
      }
    ],
    exerciciosComentados: [
      {
        pergunta: "Segundo a Lei nº 8.080/1990, o dever do Estado em garantir a saúde exclui o dever das empresas e da sociedade?",
        resposta: "Não. O art. 2º, § 2º estabelece expressamente que o dever do Estado não exclui o das pessoas, da família, das empresas e da sociedade."
      },
      {
        pergunta: "Qual é a direção única do SUS em cada esfera de governo?",
        resposta: "No âmbito da União: Ministério da Saúde. Nos Estados e DF: Secretarias Estaduais de Saúde (ou órgão equivalente). Nos Municípios: Secretarias Municipais de Saúde (ou órgão equivalente)."
      }
    ],
    pontos: [
      "Saúde é direito de todos e dever do Estado (não exclui família, empresas e sociedade)",
      "Determinantes da saúde: alimentação, moradia, saneamento, meio ambiente, trabalho, renda, educação, transporte, lazer",
      "Princípios doutrinários: Universalidade, Integralidade e Equidade",
      "Diretrizes organizativas: Descentralização com direção única, Regionalização, Hierarquização e Participação da comunidade",
      "Iniciativa privada: participação complementar, com preferência para filantrópicas e sem fins lucrativos"
    ]
  },
  {
    id: "fns-402-sus-02",
    concurso: "ms-fns-2026",
    disciplina: "Legislação do SUS",
    titulo: "Aula 02 — Lei nº 8.142/1990: Controle social",
    resumo: "Participação da comunidade por meio das Conferências e Conselhos de Saúde, regra da paridade (50% usuários) e os 6 requisitos para repasses intergovernamentais.",
    conteudo: "A Lei nº 8.142/1990 complementa a Lei nº 8.080/1990 em dois eixos centrais: a participação da comunidade na gestão do SUS e as transferências intergovernamentais de recursos financeiros. Existem duas instâncias colegiadas: (1) Conferência de Saúde: reúne-se a cada 4 anos com a representação dos vários segmentos sociais, para avaliar a situação de saúde e propor as diretrizes para a formulação da política de saúde nos níveis correspondentes, convocada pelo Poder Executivo ou, extraordinariamente, por esta ou pelo Conselho de Saúde; (2) Conselho de Saúde: órgão em caráter permanente e deliberativo, composto por representantes do governo, prestadores de serviço, profissionais de saúde e usuários, atuando na formulação de estratégias e no controle da execução da política de saúde, inclusive nos aspectos econômicos e financeiros. Em ambas as instâncias, a representação dos usuários é paritária em relação ao conjunto dos demais segmentos (50% usuários, 25% trabalhadores da saúde, 25% gestores/prestadores).",
    exemplos: [
      {
        titulo: "Composição paritária na prática",
        resposta: "Em um Conselho Municipal com 20 membros: 10 vagas são obrigatoriamente de usuários (50%), 5 de trabalhadores da saúde (25%) e 5 de gestores/prestadores de serviço (25%)."
      },
      {
        titulo: "Diferença rápida de prova",
        resposta: "Conferência = a cada 4 anos, avalia e propõe diretrizes. Conselho = permanente e deliberativo, controla a execução (inclusive financeira)."
      }
    ],
    exerciciosComentados: [
      {
        pergunta: "Quais são os 6 requisitos do art. 4º da Lei nº 8.142/1990 para Estados, DF e Municípios receberem recursos fundo a fundo?",
        resposta: "1) Fundo de Saúde; 2) Conselho de Saúde com composição paritária; 3) Plano de Saúde; 4) Relatórios de gestão; 5) Contrapartida de recursos para a saúde no orçamento; 6) Comissão de elaboração do Plano de Carreira, Cargos e Salários (PCCS)."
      },
      {
        pergunta: "As decisões do Conselho de Saúde são apenas opinativas?",
        resposta: "Não. O Conselho tem caráter permanente e deliberativo; suas decisões são homologadas pelo chefe do poder legalmente constituído em cada esfera de governo."
      }
    ],
    pontos: [
      "Conferência de Saúde: a cada 4 anos; avalia a situação e propõe diretrizes",
      "Conselho de Saúde: permanente e deliberativo; formula estratégias e controla execução e finanças",
      "Paridade: 50% usuários, 25% trabalhadores, 25% gestores/prestadores",
      "Art. 4º (6 requisitos fundo a fundo): Fundo, Conselho, Plano, Relatórios de gestão, Contrapartida e PCCS",
      "O Conass e o Conasems têm representação no Conselho Nacional de Saúde (CNS)"
    ]
  },
  {
    id: "fns-402-sus-03",
    concurso: "ms-fns-2026",
    disciplina: "Legislação do SUS",
    titulo: "Aula 03 — Decreto nº 7.508/2011: Organização do SUS",
    resumo: "Regulamentação da Lei nº 8.080/1990 para organizar o SUS: Regiões de Saúde, RENASES, RENAME, Portas de Entrada e Contrato Organizativo da Ação Pública (COAP).",
    conteudo: "O Decreto nº 7.508/2011 regulamenta a Lei nº 8.080/1990 para dispor sobre a organização do SUS, o planejamento da saúde, a assistência à saúde e a articulação interfederativa. Região de Saúde é o espaço geográfico contínuo constituído por agrupamentos de Municípios limítrofes, delimitado a partir de identidades culturais, econômicas e sociais e de redes de comunicação e infraestrutura de transportes compartilhados. Para ser instituída, a Região de Saúde deve conter, no mínimo, ações e serviços de: atenção primária; urgência e emergência; atenção psicossocial; atenção ambulatorial especializada e hospitalar; e vigilância em saúde. As Portas de Entrada às ações e aos serviços de saúde nas Redes de Atenção à Saúde são: atenção primária; atenção de urgência e emergência; atenção psicossocial; e serviços especiais de acesso aberto.",
    exemplos: [
      {
        titulo: "RENASES x RENAME",
        resposta: "RENASES = Relação Nacional de Ações e Serviços de Saúde (tudo o que o SUS oferece). RENAME = Relação Nacional de Medicamentos Essenciais (lista de remédios disponibilizados pelo SUS)."
      },
      {
        titulo: "O que é o COAP?",
        resposta: "Contrato Organizativo da Ação Pública da Saúde: acordo de colaboração firmado entre entes federativos para organizar e integrar as ações e serviços de saúde na rede regionalizada e hierarquizada."
      }
    ],
    exerciciosComentados: [
      {
        pergunta: "Quais são os 5 serviços mínimos exigidos para instituir uma Região de Saúde?",
        resposta: "Atenção primária, urgência e emergência, atenção psicossocial, atenção ambulatorial especializada e hospitalar, e vigilância em saúde."
      },
      {
        pergunta: "Um serviço hospitalar eletivo (ex.: cirurgia agendada) é considerado Porta de Entrada do SUS segundo o Decreto nº 7.508/2011?",
        resposta: "Não. As 4 Portas de Entrada são: atenção primária, urgência e emergência, atenção psicossocial e serviços especiais de acesso aberto. O atendimento especializado/hospitalar eletivo ocorre por referenciamento."
      }
    ],
    pontos: [
      "Região de Saúde: municípios limítrofes em espaço geográfico contínuo",
      "5 mínimos da Região de Saúde: Atenção Primária, Urgência/Emergência, Atenção Psicossocial, Ambulatorial Especializada/Hospitalar e Vigilância em Saúde",
      "4 Portas de Entrada: Atenção Primária, Urgência/Emergência, Atenção Psicossocial e Serviços Especiais de Acesso Aberto",
      "Mapa da Saúde: descrição geográfica da distribuição de recursos humanos e de ações/serviços públicos e privados",
      "Planejamento em saúde é obrigatório para os entes públicos e indutor de políticas para a iniciativa privada"
    ]
  },
  {
    id: "fns-402-sus-04",
    concurso: "ms-fns-2026",
    disciplina: "Legislação do SUS",
    titulo: "Aula 04 — Financiamento do SUS: LC nº 141/2012",
    resumo: "Regras de gasto mínimo em Ações e Serviços Públicos de Saúde (ASPS) para União, Estados, DF e Municípios, e regras de movimentação no Fundo de Saúde.",
    conteudo: "A Lei Complementar nº 141/2012 regulamenta o § 3º do art. 198 da Constituição Federal para dispor sobre os valores mínimos a serem aplicados anualmente pela União, Estados, Distrito Federal e Municípios em Ações e Serviços Públicos de Saúde (ASPS). Os percentuais mínimos obrigatórios são: Estados: 12% da arrecadação dos impostos estaduais; Municípios: 15% da arrecadação dos impostos municipais; Distrito Federal: 12% ou 15% conforme a base (impostos estaduais/municipais); União: valor mínimo definido na CF/88 (regra constitucional atualizada). Os recursos do SUS devem ser depositados e movimentados em conta específica do Fundo de Saúde, sob fiscalização do respectivo Conselho de Saúde. A lei também define com rigor o que PODE e o que NÃO PODE ser contabilizado como gasto em saúde (ASPS).",
    exemplos: [
      {
        titulo: "O que NÃO conta como ASPS (pegadinha clássica)",
        resposta: "Pagamento de aposentadorias e pensões (inativos), merenda escolar, saneamento básico amplo sem vínculo estrito previsto na lei, assistência social que não configure ação de saúde, obras de infraestrutura urbana e limpeza de ruas."
      },
      {
        titulo: "O que CONTA como ASPS",
        resposta: "Vigilância em saúde (epidemiológica e sanitária), atenção básica e hospitalar, aquisição de medicamentos do SUS, capacitação de pessoal de saúde do SUS e manejo de resíduos diretamente ligados aos serviços de saúde."
      }
    ],
    exerciciosComentados: [
      {
        pergunta: "Qual é o percentual mínimo obrigatório de aplicação em ASPS para Estados e Municípios segundo a LC nº 141/2012?",
        resposta: "Estados: mínimo de 12%. Municípios: mínimo de 15%."
      },
      {
        pergunta: "O gestor estadual pode utilizar recursos do Fundo de Saúde para pagar aposentadoria de ex-servidores da Secretaria de Saúde e contabilizar como gasto mínimo?",
        resposta: "Não. O art. 4º da LC nº 141/2012 proíbe expressamente contabilizar pagamento de aposentadorias e pensões (inclusive de servidores da saúde) como ASPS."
      }
    ],
    pontos: [
      "Percentuais mínimos (LC 141/2012): Estados = 12% | Municípios = 15%",
      "Recursos do SUS: conta específica do Fundo de Saúde, acompanhada e fiscalizada pelo Conselho de Saúde",
      "NÃO é ASPS: aposentadorias/pensões, merenda escolar, limpeza urbana, obras urbanas gerais e assistência social",
      "Relatório de Gestão (RAG): instrumento anual de prestação de contas submetido ao Conselho de Saúde",
      "Transferências do FNS para estados/municípios exigem transparência, rastreabilidade e aderência às ASPS"
    ]
  },
  {
    id: "fns-402-sus-05",
    concurso: "ms-fns-2026",
    disciplina: "Legislação do SUS",
    titulo: "Aula 05 — Fundo Nacional de Saúde: Repasses, blocos de financiamento e controle",
    resumo: "Papel do Fundo Nacional de Saúde (FNS) como gestor financeiro do Ministério da Saúde, blocos de financiamento (Custeio e Investimento) e prestação de contas.",
    conteudo: "O Fundo Nacional de Saúde (FNS) é a unidade gestora dos recursos do Ministério da Saúde destinados ao financiamento do SUS. Sua missão é assegurar que as transferências financeiras cheguem de forma regular, automática e transparente aos Estados, DF, Municípios e entidades conveniadas. Nas transferências fundo a fundo, os recursos federais passaram a ser organizados em dois grandes blocos de financiamento (Portaria de Consolidação nº 6/2017): (1) Bloco de Manutenção das Ações e Serviços Públicos de Saúde (Custeio) — para despesas correntes e funcionamento contínuo dos serviços; e (2) Bloco de Estruturação da Rede de Serviços Públicos de Saúde (Investimento) — para obras, reformas, ampliações e aquisição de equipamentos permanentes. Para um Analista de Dados e Controle de Qualidade (Cargo 402), o foco é acompanhar a execução físico-financeira, auditar a consistência das bases de repasses e apoiar a rastreabilidade até a prestação de contas no Relatório Anual de Gestão (RAG).",
    exemplos: [
      {
        titulo: "Custeio (Manutenção) x Investimento (Estruturação)",
        resposta: "Compra de medicamentos e pagamento de equipes = Bloco de Manutenção (Custeio). Construção de uma UBS ou compra de tomógrafo = Bloco de Estruturação (Investimento)."
      },
      {
        titulo: "Análise de qualidade de dados no FNS",
        resposta: "Verificar se o valor repassado em um instrumento bate com o valor empenhado/executado e se a conta bancária vinculada pertence ao Fundo de Saúde correto."
      }
    ],
    exerciciosComentados: [
      {
        pergunta: "Quais são os dois grandes blocos de financiamento das transferências fundo a fundo do SUS?",
        resposta: "1) Bloco de Manutenção das Ações e Serviços Públicos de Saúde (Custeio); 2) Bloco de Estruturação da Rede de Serviços Públicos de Saúde (Investimento)."
      },
      {
        pergunta: "A construção de uma nova unidade de saúde e a compra de ambulâncias entram em qual bloco?",
        resposta: "No Bloco de Estruturação da Rede de Serviços Públicos de Saúde (Investimento)."
      }
    ],
    pontos: [
      "FNS: gestor financeiro dos recursos do Ministério da Saúde",
      "Dois blocos atuais de repasse fundo a fundo: Manutenção (Custeio) e Estruturação (Investimento)",
      "Modalidades de transferência: fundo a fundo (regular e automática), convênios/contratos de repasse e pagamento direto",
      "Rastreabilidade: toda movimentação deve vincular fonte, bloco, conta específica do Fundo de Saúde e relatório de gestão",
      "Foco do Cargo 402: consistência de dados, indicadores de execução (previsto x executado) e controle de qualidade"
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
