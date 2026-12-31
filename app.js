/* =========================================================
   ESTUDEI CONCURSO
   Hub por concurso -> disciplinas -> materiais e questões
   - Preserva estudei_concurso_v1 sem perda de dados
   - Diferencia abas da CETESB pelo cargo
   - Cores pastéis específicas por concurso
   - Origem de outras provas (DATAPREV / Avalia) isolada
   - Histórico fiel ao total real
   - Contagem regressiva de prova e alerta de mesma data
   - Indicador de tempo estudado em tempo real
   - Aba dedicada para Aulas em grade (plataforma de cursos)
   - Na aba Aulas do FNS/SUS, exibe direto Legislação do SUS (Aulas 01 a 05)
   - Leitura individual de aula com botão voltar
   - Flashcards interativos (clicar para virar frente/verso)
   - Cronograma em grade com progresso por disciplina
   - Integração de MATERIAIS_FNS_CARGO_402 em dados.materiais
========================================================= */

(() => {
  "use strict";

  const CHAVE_DADOS = "estudei_concurso_v1";

  const CORES_POR_CONCURSO = {
    "cetesb-tecnico-2026": "#dceeff", // azul bebê pastel
    "cetesb-tec-adm-2026": "#dceeff", // fallback azul bebê pastel
    "cetesb-ti-2026": "#fce4ec",      // rosa bebê pastel
    "trt4-ti-2026": "#ffe8d6",        // laranja pastel
    "sp-aguas-2026": "#f5e6b8",       // amarelo queimado pastel
    "ms-fns-2026": "#dff3e4"          // verde pastel
  };

  const PALETA_PASTEL = [
    "#dceeff",
    "#fce4ec",
    "#ffe8d6",
    "#f5e6b8",
    "#dff3e4"
  ];

  const PALETA_AULAS_PASTEL = [
    "#dff3e4", // verde pastel
    "#dceeff", // azul bebê pastel
    "#fce4ec", // rosa bebê pastel
    "#ffe8d6", // laranja pastel
    "#f5e6b8"  // amarelo queimado pastel
  ];

  const ALIASES_DISCIPLINA = {
    "direito administrativo": "direito_administrativo",
    "nocoes de direito administrativo": "direito_administrativo",
    "legislacao direito administrativo": "direito_administrativo",
    "direito constitucional": "direito_constitucional",
    "lingua portuguesa": "lingua_portuguesa",
    "portugues": "lingua_portuguesa",
    "raciocinio logico": "matematica_raciocinio_logico",
    "raciocinio logico matematico": "matematica_raciocinio_logico",
    "matematica e raciocinio logico": "matematica_raciocinio_logico",
    "informatica": "informatica",
    "nocoes de administracao publica": "nocoes_administracao_publica",
    "administracao publica": "nocoes_administracao_publica",
    "administracao geral": "administracao_geral",
    "gestao estrategica": "gestao_estrategica",
    "comportamento organizacional": "comportamento_organizacional",
    "administracao de materiais e logistica": "administracao_materiais_logistica",
    "gestao e fiscalizacao de contratos": "gestao_fiscalizacao_contratos",
    "etica no servico publico": "etica_servico_publico",
    "governanca de ti": "governanca_ti",
    "governanca de ti e controles": "governanca_ti",
    "legislacao lgpd": "legislacao_lgpd_licitacoes",
    "legislacao licitacoes": "legislacao_lgpd_licitacoes",
    "legislacao lgpd e licitacoes": "legislacao_lgpd_licitacoes",
    "legislacao do sus": "legislacao_sus",
    "legislacao federal do sus": "legislacao_sus",
    "sus": "legislacao_sus",
    "banco de dados e sql": "banco_dados_sql",
    "banco de dados": "banco_dados_sql",
    "seguranca da informacao": "seguranca_informacao",
    "engenharia de software": "engenharia_software",
    "cloud e arquitetura": "cloud_arquitetura",
    "apis e integracao": "apis_integracao",
    "gestao de pessoas": "gestao_pessoas",
    "gestao de projetos": "gestao_projetos",
    "gestao de processos": "gestao_processos",
    "comunicacao organizacional": "comunicacao_organizacional",
    "redacao oficial": "redacao_oficial",
    "legislacao previdenciaria": "legislacao_previdenciaria",
    "pratica do cargo 402": "pratica_cargo_402"
  };

  const GRADE_CETESB_TECNICO = [
    {
      nome: "Língua Portuguesa",
      bloco: "Conhecimentos básicos · 10 questões · peso 1",
      questoesEdital: 10,
      resumo: "Interpretação, gramática, relações de sentido e reescrita de estruturas.",
      topicos: [
        "Ortografia, acentuação e crase",
        "Compreensão e interpretação de textos",
        "Morfossintaxe, concordância e regência",
        "Pontuação, conectivos e reescrita"
      ]
    },
    {
      nome: "Matemática e Raciocínio Lógico",
      bloco: "Conhecimentos básicos · 10 questões · peso 1",
      questoesEdital: 10,
      resumo: "Operações, proporcionalidade, equações, medidas e raciocínio lógico.",
      topicos: [
        "Números racionais, porcentagem e juros",
        "Razão, proporção e regra de três",
        "Equações e interpretação de gráficos",
        "Estruturas e diagramas lógicos"
      ]
    },
    {
      nome: "Informática",
      bloco: "Conhecimentos básicos · 5 questões · peso 1",
      questoesEdital: 5,
      resumo: "Windows 11, Microsoft 365, Google Workspace, segurança, LGPD e IA.",
      topicos: [
        "Windows 11, Word, Excel e PowerPoint",
        "OneDrive, Google Drive, Teams e Meet",
        "Segurança da informação e LGPD",
        "Noções e uso responsável de IA"
      ]
    },
    {
      nome: "Noções de Administração Pública",
      bloco: "Conhecimentos básicos · 5 questões · peso 1",
      questoesEdital: 5,
      resumo: "Organizações modernas, gestão pública, princípios e processos.",
      topicos: [
        "Estruturas organizacionais e departamentalização",
        "Princípios da Administração Pública e gestão de resultados",
        "Gestão por processos, projetos e contratos",
        "Desempenho, motivação e liderança"
      ]
    },
    {
      nome: "Noções de Direito Administrativo",
      bloco: "Conhecimentos específicos · peso 2",
      questoesEdital: null,
      resumo: "Organização administrativa, atos, agentes, princípios e poderes.",
      topicos: [
        "Administração direta e indireta",
        "Ato administrativo: requisitos e atributos",
        "Agentes públicos e poderes administrativos"
      ]
    },
    {
      nome: "Administração Geral",
      bloco: "Conhecimentos específicos · peso 2",
      questoesEdital: null,
      resumo: "Teoria Geral da Administração e funções administrativas.",
      topicos: [
        "Abordagens da Administração",
        "Tipos de organizações e funções administrativas"
      ]
    },
    {
      nome: "Gestão Estratégica",
      bloco: "Conhecimentos específicos · peso 2",
      questoesEdital: null,
      resumo: "Planejamento estratégico e formulação da estratégia.",
      topicos: [
        "Fundamentos do planejamento estratégico",
        "Abordagens e escolas da estratégia"
      ]
    },
    {
      nome: "Gestão de Pessoas",
      bloco: "Conhecimentos específicos · peso 2",
      questoesEdital: null,
      resumo: "Sistemas de gestão de pessoas, recrutamento, capacitação e remuneração.",
      topicos: [
        "Recrutamento, seleção e treinamento",
        "Cargos, salários e qualidade de vida no trabalho"
      ]
    },
    {
      nome: "Comportamento Organizacional",
      bloco: "Conhecimentos específicos · peso 2",
      questoesEdital: null,
      resumo: "Cultura, clima, atitudes, diversidade e tomada de decisão.",
      topicos: [
        "Cultura e clima organizacional",
        "Percepção, valores e tomada de decisão"
      ]
    },
    {
      nome: "Administração de Materiais e Logística",
      bloco: "Conhecimentos específicos · peso 2",
      questoesEdital: null,
      resumo: "Estoques, almoxarifado, compras, fornecedores e transportes.",
      topicos: [
        "Controle de estoques e Curva ABC",
        "Operações de almoxarifado e inventário",
        "Compras, fornecedores e transportes"
      ]
    },
    {
      nome: "Gestão e Fiscalização de Contratos",
      bloco: "Conhecimentos específicos · peso 2",
      questoesEdital: null,
      resumo: "Fiscalização de contratos e Lei das Estatais (Lei nº 13.303/2016).",
      topicos: [
        "Gestão e fiscalização de contratos",
        "Lei nº 13.303/2016 (arts. 28 a 90)"
      ]
    },
    {
      nome: "Ética no Serviço Público",
      bloco: "Conhecimentos específicos · peso 2",
      questoesEdital: null,
      resumo: "Princípios éticos aplicados ao serviço público.",
      topicos: ["Ética no serviço público"]
    }
  ];

  const GRADE_PADRAO_POR_CONCURSO = {
    "cetesb-tecnico-2026": GRADE_CETESB_TECNICO,
    "cetesb-tec-adm-2026": GRADE_CETESB_TECNICO,
    "cetesb-ti-2026": [
      "Governança de TI",
      "Banco de Dados & SQL",
      "Engenharia de Software",
      "Segurança da Informação",
      "Cloud & Arquitetura",
      "APIs & Integração"
    ],
    "trt4-ti-2026": [
      "Governança de TI",
      "Banco de Dados & SQL",
      "Engenharia de Software",
      "Segurança da Informação",
      "Cloud & Arquitetura",
      "APIs & Integração"
    ]
  };

  const concursosSeed = Array.isArray(window.ConcursosIniciais)
    ? window.ConcursosIniciais
    : Array.isArray(window.CONCURSOS_ALVO)
      ? window.CONCURSOS_ALVO
      : [];

  const questoesSeed = Array.isArray(window.BANCO_QUESTOES)
    ? window.BANCO_QUESTOES
    : [];

  const materiaisSeedGlobal = [].concat(
    Array.isArray(window.MATERIAIS_FNS_CARGO_402) ? window.MATERIAIS_FNS_CARGO_402 : [],
    Array.isArray(window.MATERIAIS_CETESB_TECNICO) ? window.MATERIAIS_CETESB_TECNICO : [],
    Array.isArray(window.MATERIAIS_LP_AULA_01) ? window.MATERIAIS_LP_AULA_01 : [],
    Array.isArray(window.MATERIAIS_MS_402_SUS) ? window.MATERIAIS_MS_402_SUS : []
  );

  let dados = {
    concursos: [],
    questoes: [],
    atividades: [],
    flashcards: [],
    simulados: [],
    materiais: [],
    respostas: {},
    historico: { questoes: 0, acertos: 0, segundosEstudados: 0 },
    historicoLegado: { questoes: 0, acertos: 0 },
    concursoAtivo: "",
    disciplinaAtiva: "",
    aulaAtiva: "",
    secaoAtiva: "hub",
    escopoQuestoes: "vinculadas",
    busca: ""
  };

  let timerSessao = null;

  function $(id) {
    return document.getElementById(id);
  }

  function esc(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, ch => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    }[ch]));
  }

  function ehObjetoPlano(v) {
    return Boolean(v) && typeof v === "object" && !Array.isArray(v);
  }

  function normalizarArray(v) {
    return Array.isArray(v) ? v : [];
  }

  function formatarDuracao(segundos) {
    const total = Math.max(0, Number(segundos) || 0);
    const horas = Math.floor(total / 3600);
    const minutos = Math.floor((total % 3600) / 60);
    if (horas > 0) return `${horas}h ${String(minutos).padStart(2, "0")}min`;
    return `${minutos} min`;
  }

  function calcularDiasRestantes(dataIso) {
    if (!dataIso || !/^\d{4}-\d{2}-\d{2}$/.test(String(dataIso))) return null;
    const [ano, mes, dia] = String(dataIso).split("-").map(Number);
    const hoje = new Date();
    const inicioHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    const alvo = new Date(ano, mes - 1, dia);
    return Math.round((alvo - inicioHoje) / 86400000);
  }

  function textoContagemProva(concurso) {
    const rotuloData = concurso?.janelaProva || concurso?.dataProva || concurso?.data || "A definir";
    const dias = calcularDiasRestantes(concurso?.dataProva);
    if (dias === null) return rotuloData;
    if (dias > 1) return `${rotuloData} (faltam ${dias} dias)`;
    if (dias === 1) return `${rotuloData} (amanhã)`;
    if (dias === 0) return `${rotuloData} (é hoje!)`;
    return `${rotuloData} (encerrada há ${Math.abs(dias)} dias)`;
  }

  function obterConflitosMesmaData(concurso, todosConcursos) {
    if (!concurso?.dataProva) return [];
    return normalizarArray(todosConcursos).filter(
      c => String(c.id) !== String(concurso.id) && c.dataProva === concurso.dataProva
    );
  }

  function limparTextoDisciplina(nome) {
    return String(nome || "Geral")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/&/g, " e ")
      .replace(/[()[\]/.,:-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function chaveDisciplinaFlexivel(nome) {
    const limpo = limparTextoDisciplina(nome);
    if (!limpo) return "geral";
    if (ALIASES_DISCIPLINA[limpo]) return ALIASES_DISCIPLINA[limpo];
    const semRuido = limpo
      .replace(/\b(de|da|do|das|dos|e|em|para|no|na|nos|nas)\b/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return ALIASES_DISCIPLINA[semRuido] || semRuido || limpo;
  }

  function combinarDisciplinaComMapa(mapa, nome, materiais = [], meta = null) {
    const rotulo = String(nome || "Geral").trim() || "Geral";
    const chave = chaveDisciplinaFlexivel(rotulo);
    let alvo = mapa.get(chave);
    if (!alvo) {
      alvo = {
        nome: rotulo,
        chave,
        bloco: meta?.bloco || "",
        questoesEdital: meta?.questoesEdital ?? null,
        resumoPadrao: meta?.resumo || "",
        topicosPadrao: normalizarArray(meta?.topicos),
        materiais: [],
        vinculadas: [],
        gerais: [],
        externas: []
      };
      mapa.set(chave, alvo);
    } else if (meta) {
      if (!alvo.bloco && meta.bloco) alvo.bloco = meta.bloco;
      if (alvo.questoesEdital == null && meta.questoesEdital != null) {
        alvo.questoesEdital = meta.questoesEdital;
      }
      if (!alvo.resumoPadrao && meta.resumo) alvo.resumoPadrao = meta.resumo;
      if (!alvo.topicosPadrao.length && normalizarArray(meta.topicos).length) {
        alvo.topicosPadrao = normalizarArray(meta.topicos);
      }
    }
    if (Array.isArray(materiais) && materiais.length) {
      alvo.materiais.push(...materiais);
    }
    return alvo;
  }

  function indiceCorreto(questao) {
    const correta = questao?.correta;
    if (typeof correta === "number" && Number.isInteger(correta)) return correta;
    const texto = String(correta ?? "").trim().toUpperCase();
    if (/^[0-9]+$/.test(texto)) return Number(texto);
    return ["A", "B", "C", "D", "E"].indexOf(texto);
  }

  function obterAlternativas(questao) {
    if (Array.isArray(questao?.alternativas)) return questao.alternativas;
    if (Array.isArray(questao?.opcoes)) return questao.opcoes;
    return [];
  }

  function refConcursoQuestao(questao) {
    return String(questao?.concurso ?? questao?.concursoId ?? questao?.edital ?? "").trim();
  }

  function ehOrigemExterna(questao) {
    if (refConcursoQuestao(questao)) return false;
    const origem = String(questao?.concursoOrigem || "").trim().toLowerCase();
    return Boolean(origem) && origem !== "banco geral";
  }

  function rotuloAbaConcurso(concurso, todosConcursos) {
    const nomeBase = String(concurso.nome || concurso.orgao || concurso.id).trim();
    const mesmosNomes = todosConcursos.filter(
      c => String(c.nome || c.orgao || c.id).trim().toLowerCase() === nomeBase.toLowerCase()
    );
    if (mesmosNomes.length > 1 && concurso.cargo) {
      const cargoCurto = String(concurso.cargo).split(" - ")[0].trim();
      return `${nomeBase} — ${cargoCurto}`;
    }
    return nomeBase;
  }

  function mostrarToast(mensagem) {
    const toast = $("toast");
    if (!toast) return;
    toast.textContent = mensagem;
    toast.hidden = false;
    clearTimeout(mostrarToast._timer);
    mostrarToast._timer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  function mesclarPorId(listaAtual, listaNova) {
    const mapa = new Map();
    normalizarArray(listaAtual).forEach(item => {
      if (ehObjetoPlano(item) && item.id !== undefined) mapa.set(String(item.id), { ...item });
    });
    normalizarArray(listaNova).forEach(item => {
      if (!ehObjetoPlano(item) || item.id === undefined) return;
      const chave = String(item.id);
      const existente = mapa.get(chave);
      mapa.set(
        chave,
        existente
          ? {
              ...item,
              ...existente,
              concurso: item.concurso || existente.concurso,
              concursoOrigem: item.concursoOrigem || existente.concursoOrigem
            }
          : { ...item }
      );
    });
    return [...mapa.values()];
  }

  function resolverConcursos(baseConcursos, seedConcursos) {
    if (normalizarArray(seedConcursos).length) {
      const mapaSeed = new Map();
      normalizarArray(baseConcursos).forEach(item => {
        if (ehObjetoPlano(item) && item.id !== undefined) mapaSeed.set(String(item.id), item);
      });
      return normalizarArray(seedConcursos).map(item => {
        const existente = mapaSeed.get(String(item.id));
        return existente
          ? {
              ...item,
              ...existente,
              id: item.id,
              nome: item.nome,
              cargo: item.cargo,
              banca: item.banca || existente.banca || "",
              dataProva: item.dataProva || existente.dataProva || "",
              janelaProva: item.janelaProva || existente.janelaProva || ""
            }
          : { ...item };
      });
    }
    return mesclarPorId(baseConcursos, []);
  }

  function normalizarRespostas(respostasBrutas, questoesLista) {
    const saida = {};
    if (!ehObjetoPlano(respostasBrutas)) return saida;
    Object.entries(respostasBrutas).forEach(([qid, val]) => {
      const questao = questoesLista.find(q => String(q.id) === String(qid));
      const gabarito = questao ? indiceCorreto(questao) : -1;
      if (ehObjetoPlano(val) && val.selecionada !== undefined) {
        const idx = Number(val.selecionada);
        if (Number.isInteger(idx) && idx >= 0) {
          saida[qid] = {
            selecionada: idx,
            correta: typeof val.correta === "boolean" ? val.correta : gabarito >= 0 ? idx === gabarito : false,
            data: String(val.data || "")
          };
        }
        return;
      }
      if (typeof val === "number" && Number.isInteger(val) && val >= 0) {
        saida[qid] = { selecionada: val, correta: gabarito >= 0 ? val === gabarito : false, data: "" };
        return;
      }
      if (typeof val === "string" && val.trim() !== "") {
        const upper = val.trim().toUpperCase();
        const idx = /^[0-9]+$/.test(upper) ? Number(upper) : ["A", "B", "C", "D", "E"].indexOf(upper);
        if (idx >= 0) {
          saida[qid] = { selecionada: idx, correta: gabarito >= 0 ? idx === gabarito : false, data: "" };
        }
      }
    });
    return saida;
  }

  function recalcularHistorico() {
    const entradas = Object.values(dados.respostas || {});
    const totalReal = entradas.length;
    const acertosReal = entradas.filter(item => Boolean(item?.correta)).length;
    const segundosEstudados = Number(dados.historico?.segundosEstudados) || 0;
    if (totalReal > 0) {
      dados.historico = { ...(dados.historico || {}), questoes: totalReal, acertos: acertosReal, segundosEstudados };
      return;
    }
    const legadoQ = Number(dados.historicoLegado?.questoes) || 0;
    const legadoA = Number(dados.historicoLegado?.acertos) || 0;
    dados.historico = {
      ...(dados.historico || {}),
      questoes: legadoQ,
      acertos: Math.min(legadoA, legadoQ || legadoA),
      segundosEstudados
    };
  }

  function carregarDados() {
    let salvo = null;
    try {
      const bruto = localStorage.getItem(CHAVE_DADOS);
      if (bruto) {
        const parsed = JSON.parse(bruto);
        if (ehObjetoPlano(parsed)) salvo = parsed;
      }
    } catch (erro) {
      console.error("Erro ao ler estudei_concurso_v1:", erro);
    }

    const base = salvo || {};
    const concursosResolvidos = resolverConcursos(base.concursos, concursosSeed);
    const questoesMescladas = mesclarPorId(base.questoes, questoesSeed).map(q => {
      const alternativas = obterAlternativas(q);
      const gabarito = indiceCorreto(q);
      return { ...q, alternativas, correta: gabarito >= 0 ? gabarito : q.correta };
    });
    const materiaisMesclados = mesclarPorId(base.materiais, materiaisSeedGlobal);
    const respostasNormalizadas = normalizarRespostas(base.respostas, questoesMescladas);
    const legadoSalvo = ehObjetoPlano(base.historicoLegado)
      ? base.historicoLegado
      : {
          questoes: Object.keys(respostasNormalizadas).length === 0 ? (Number(base.historico?.questoes) || 0) : 0,
          acertos: Object.keys(respostasNormalizadas).length === 0 ? (Number(base.historico?.acertos) || 0) : 0
        };

    const escopoSalvo = String(base.escopoQuestoes || "vinculadas");
    const escopoValido = ["vinculadas", "geral", "outras", "todos"].includes(escopoSalvo) ? escopoSalvo : "vinculadas";
    const secaoSalva = String(base.secaoAtiva || "hub");
    const secaoValida = ["hub", "aulas", "simulados", "flashcards", "cronograma"].includes(secaoSalva) ? secaoSalva : "hub";

    dados = {
      ...base,
      concursos: concursosResolvidos,
      questoes: questoesMescladas,
      atividades: normalizarArray(base.atividades),
      flashcards: normalizarArray(base.flashcards),
      simulados: normalizarArray(base.simulados),
      materiais: materiaisMesclados,
      respostas: respostasNormalizadas,
      historicoLegado: { questoes: Number(legadoSalvo.questoes) || 0, acertos: Number(legadoSalvo.acertos) || 0 },
      historico: {
        questoes: Number(base.historico?.questoes) || 0,
        acertos: Number(base.historico?.acertos) || 0,
        segundosEstudados: Number(base.historico?.segundosEstudados) || 0
      },
      concursoAtivo: String(base.concursoAtivo || ""),
      disciplinaAtiva: String(base.disciplinaAtiva || ""),
      aulaAtiva: String(base.aulaAtiva || ""),
      secaoAtiva: secaoValida,
      escopoQuestoes: escopoValido,
      busca: String(base.busca || "")
    };

    if (!dados.concursos.some(c => String(c.id) === String(dados.concursoAtivo))) {
      dados.concursoAtivo = dados.concursos[0] ? String(dados.concursos[0].id) : "";
    }
    recalcularHistorico();
    salvarDados();
  }

  function salvarDados() {
    try {
      localStorage.setItem(CHAVE_DADOS, JSON.stringify(dados));
      return true;
    } catch (erro) {
      console.error("Erro ao salvar estudei_concurso_v1:", erro);
      mostrarToast("Não foi possível salvar no navegador.");
      return false;
    }
  }

  function concursoAtual() {
    return dados.concursos.find(c => String(c.id) === String(dados.concursoAtivo)) || dados.concursos[0] || null;
  }

  function obterGradePadraoConcurso(concurso) {
    const id = String(concurso?.id || "");
    if (GRADE_PADRAO_POR_CONCURSO[id]) return GRADE_PADRAO_POR_CONCURSO[id];
    if (id.startsWith("cetesb-") && id.includes("tec")) return GRADE_CETESB_TECNICO;
    return [];
  }

  function questoesVinculadasAoConcurso(concurso) {
    if (!concurso) return [];
    const id = String(concurso.id).toLowerCase();
    const sigla = String(concurso.sigla || concurso.codigo || "").toLowerCase();
    return dados.questoes.filter(q => {
      const ref = refConcursoQuestao(q).toLowerCase();
      return ref && (ref === id || (sigla && ref === sigla));
    });
  }

  function questoesBancoGeralNeutro() {
    return dados.questoes.filter(q => !refConcursoQuestao(q) && !ehOrigemExterna(q));
  }

  function questoesOutrasProvas() {
    return dados.questoes.filter(q => ehOrigemExterna(q));
  }

  function disciplinasDoConcurso(concurso, vinculadas, gerais, externas) {
    const mapa = new Map();
    const gradeDeclarada = normalizarArray(concurso?.disciplinas);
    const pesosDeclarados = normalizarArray(concurso?.pesos);
    const gradeEfetiva = gradeDeclarada.length ? gradeDeclarada : obterGradePadraoConcurso(concurso);

    gradeEfetiva.forEach(d => {
      if (typeof d === "string") combinarDisciplinaComMapa(mapa, d);
      else if (ehObjetoPlano(d)) {
        const mats = normalizarArray(d.materiais).concat(normalizarArray(d.materiaisExtras));
        combinarDisciplinaComMapa(mapa, d.nome || d.titulo || "Geral", mats, d);
      }
    });

    pesosDeclarados.forEach(p => {
      if (ehObjetoPlano(p) && p.disciplina) combinarDisciplinaComMapa(mapa, p.disciplina);
    });

    const materiaisGlobais = dados.materiais.filter(m => {
      const ref = String(m?.concurso ?? m?.concursoId ?? "").toLowerCase();
      return !ref || ref === String(concurso?.id || "").toLowerCase();
    });

    normalizarArray(concurso?.materiais).concat(materiaisGlobais).forEach(m => {
      const disc = m?.disciplina || concurso?.foco || "Material do edital";
      combinarDisciplinaComMapa(mapa, disc, [m]);
    });

    vinculadas.forEach(q => combinarDisciplinaComMapa(mapa, q.disciplina || "Geral").vinculadas.push(q));

    const chavesDoConcurso = new Set([...mapa.keys()]);
    gerais.forEach(q => {
      const chave = chaveDisciplinaFlexivel(q.disciplina || "Geral");
      if (chavesDoConcurso.has(chave)) mapa.get(chave).gerais.push(q);
    });
    externas.forEach(q => {
      const chave = chaveDisciplinaFlexivel(q.disciplina || "Geral");
      if (chavesDoConcurso.has(chave)) mapa.get(chave).externas.push(q);
    });

    if (!mapa.size) combinarDisciplinaComMapa(mapa, "Conteúdo pendente");
    return [...mapa.values()];
  }

  function configurarData() {
    const el = $("currentDate");
    if (!el) return;
    el.textContent = new Intl.DateTimeFormat("pt-BR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric"
    }).format(new Date());
  }

  function renderAbasConcursos() {
    const nav = $("abasConcursos");
    if (!nav) return;
    if (!dados.concursos.length) {
      nav.innerHTML = `<p class="empty-state">Nenhum concurso encontrado.</p>`;
      return;
    }
    nav.innerHTML = dados.concursos
      .map((concurso, i) => {
        const id = String(concurso.id);
        const ativa = id === String(dados.concursoAtivo);
        const cor = CORES_POR_CONCURSO[id] || PALETA_PASTEL[i % PALETA_PASTEL.length];
        const rotulo = rotuloAbaConcurso(concurso, dados.concursos);
        return `
          <button
            type="button"
            class="gmail-tab ${ativa ? "active" : ""}"
            data-concurso-id="${esc(id)}"
            title="${esc(`${concurso.nome || ""} - ${concurso.cargo || ""}`)}"
            style="--tab-pastel: ${cor}; background-color: ${cor};"
            ${ativa ? 'aria-current="page"' : ""}
          >
            <span class="tab-label">${esc(rotulo)}</span>
          </button>
        `;
      })
      .join("");
  }

  function renderListaDetalhada(valores) {
    const lista = normalizarArray(valores);
    if (!lista.length) return "";
    return `<ul>${lista
      .map(valor => {
        if (ehObjetoPlano(valor)) {
          const pergunta = valor.enunciado || valor.pergunta || valor.titulo || "";
          const resposta = valor.resposta || valor.comentario || valor.explicacao || "";
          return `<li>${pergunta ? `<strong>${esc(pergunta)}</strong>` : ""}${resposta ? `<p>${esc(resposta)}</p>` : ""}</li>`;
        }
        return `<li>${esc(valor)}</li>`;
      })
      .join("")}</ul>`;
  }

  function renderMateriais(disciplinaObj, concurso) {
    const materiais = normalizarArray(disciplinaObj.materiais);
    const detalhesMap = concurso?.detalhamentoDisciplinas || {};
    const detalhe =
      detalhesMap[disciplinaObj.nome] ||
      Object.entries(detalhesMap).find(
        ([k]) => chaveDisciplinaFlexivel(k) === disciplinaObj.chave
      )?.[1];

    const itens = [];
    if (detalhe) {
      itens.push({
        titulo: `Conteúdo programático — ${disciplinaObj.nome}`,
        bloco: disciplinaObj.bloco || "",
        questoesEdital: disciplinaObj.questoesEdital ?? null,
        resumo: typeof detalhe === "string" ? detalhe : detalhe.resumo || "",
        pontos: Array.isArray(detalhe?.topicos) ? detalhe.topicos : []
      });
    } else if (disciplinaObj.resumoPadrao || disciplinaObj.topicosPadrao?.length) {
      itens.push({
        titulo: `Conteúdo programático — ${disciplinaObj.nome}`,
        bloco: disciplinaObj.bloco || "",
        questoesEdital: disciplinaObj.questoesEdital ?? null,
        resumo: disciplinaObj.resumoPadrao || "",
        pontos: disciplinaObj.topicosPadrao || []
      });
    }
    itens.push(...materiais);

    if (!itens.length) {
      const resumo = concurso?.foco || concurso?.descricao || "";
      return `
        <article class="card material-card material-compacto">
          <h3>${esc(disciplinaObj.nome)}</h3>
          <p>${esc(resumo || "Resumo do edital ainda não cadastrado para esta disciplina.")}</p>
        </article>
      `;
    }

    return itens
      .map((item, idx) => {
        if (typeof item === "string") {
          return `
            <article class="card material-card">
              <h3>Tópico ${idx + 1}</h3>
              <p>${esc(item)}</p>
            </article>
          `;
        }
        const titulo = item.titulo || item.nome || `Material ${idx + 1}`;
        const resumo = item.resumo || item.descricao || "";
        const conteudo = item.conteudo || "";
        const exemplos = normalizarArray(item.exemplos);
        const exercicios = normalizarArray(
          item.exerciciosComentados ?? item.exercicosComentados ?? item.exercicios
        );
        const pontos = normalizarArray(item.pontos);
        const temContagemNoBloco = String(item.bloco || "").includes("questões");
        const metaExtra = [
          item.bloco ? esc(item.bloco) : "",
          !temContagemNoBloco && item.questoesEdital != null
            ? `${esc(item.questoesEdital)} questões no edital`
            : ""
        ]
          .filter(Boolean)
          .join(" · ");

        return `
          <article class="card material-card">
            <h3>${esc(titulo)}</h3>
            ${metaExtra ? `<p class="concurso-meta">${metaExtra}</p>` : ""}
            ${resumo ? `<p class="material-resumo">${esc(resumo)}</p>` : ""}
            ${conteudo ? `<div class="material-conteudo">${esc(conteudo)}</div>` : ""}
            ${exemplos.length ? `<section class="material-sub bloco-exemplos"><strong>Exemplos práticos</strong>${renderListaDetalhada(exemplos)}</section>` : ""}
            ${exercicios.length ? `<section class="material-sub bloco-exercicios"><strong>Exercícios comentados</strong>${renderListaDetalhada(exercicios)}</section>` : ""}
            ${pontos.length ? `<section class="material-sub bloco-pontos"><strong>Pontos para revisar</strong>${renderListaDetalhada(pontos)}</section>` : ""}
          </article>
        `;
      })
      .join("");
  }

  function separarTituloAula(tituloBruto, idx) {
    const texto = String(tituloBruto || `Aula ${idx + 1}`).trim();
    const match = texto.match(/^(Aula\s*\d+)\s*[—–-]\s*(.+)$/i);
    if (!match) {
      return {
        selo: `Aula ${String(idx + 1).padStart(2, "0")}`,
        titulo: texto
      };
    }
    const numero = match[1].replace(/\s+/g, " ");
    const partes = match[2].split(":").map(p => p.trim()).filter(Boolean);
    return {
      selo: numero,
      titulo: partes[0] || match[2],
      subtituloExtra: partes.slice(1).join(": ")
    };
  }

  function renderAulasCurso(disciplinaObj) {
    const lista = normalizarArray(disciplinaObj.materiais);
    if (!lista.length) {
      return `<article class="card empty-state"><p>Nenhuma aula cadastrada para ${esc(disciplinaObj.nome)} ainda.</p></article>`;
    }

    if (dados.aulaAtiva) {
      const idxSel = lista.findIndex((item, i) => String(item.id || `aula-${i}`) === String(dados.aulaAtiva));
      if (idxSel >= 0) {
        const item = lista[idxSel];
        const exemplos = normalizarArray(item.exemplos);
        const exercicios = normalizarArray(
          item.exerciciosComentados ?? item.exercicosComentados ?? item.exercicios
        );
        const pontos = normalizarArray(item.pontos);
        const cor = PALETA_AULAS_PASTEL[idxSel % PALETA_AULAS_PASTEL.length];

        return `
          <div class="aula-leitura-wrap">
            <button type="button" class="btn-voltar-aulas" data-voltar-aulas>← Voltar para ${esc(disciplinaObj.nome)}</button>
            <article class="card material-card aula-leitura-card" style="border-top: 5px solid ${cor};">
              <h3>${esc(item.titulo || `Aula ${idxSel + 1}`)}</h3>
              ${item.resumo ? `<p class="material-resumo">${esc(item.resumo)}</p>` : ""}
              ${item.conteudo ? `<div class="material-conteudo">${esc(item.conteudo)}</div>` : ""}
              ${exemplos.length ? `<section class="material-sub bloco-exemplos"><strong>Exemplos práticos</strong>${renderListaDetalhada(exemplos)}</section>` : ""}
              ${exercicios.length ? `<section class="material-sub bloco-exercicios"><strong>Exercícios comentados</strong>${renderListaDetalhada(exercicios)}</section>` : ""}
              ${pontos.length ? `<section class="material-sub bloco-pontos"><strong>Pontos para revisar</strong>${renderListaDetalhada(pontos)}</section>` : ""}
            </article>
          </div>
        `;
      }
    }

    const cardsHtml = lista
      .map((item, idx) => {
        const idAula = String(item.id || `aula-${idx}`);
        const cor = PALETA_AULAS_PASTEL[idx % PALETA_AULAS_PASTEL.length];
        const info = separarTituloAula(item.titulo, idx);
        const subtitulo = info.subtituloExtra || item.resumo || "Abrir conteúdo completo";

        return `
          <button
            type="button"
            class="aula-card"
            data-aula-id="${esc(idAula)}"
            style="--aula-pastel: ${cor}; background-color: ${cor};"
          >
            <div>
              <span class="aula-card-num">${esc(info.selo)}</span>
              <span class="aula-card-titulo">${esc(info.titulo)}</span>
              <span class="aula-card-sub">${esc(subtitulo)}</span>
            </div>
            <span class="aula-card-acao">Ver aula →</span>
          </button>
        `;
      })
      .join("");

    return `
      <div class="aulas-topo">
        <h3 class="bloco-titulo" style="margin-bottom:0;">${esc(disciplinaObj.nome)}</h3>
        <span class="badge">${lista.length} ${lista.length === 1 ? "aula" : "aulas"}</span>
      </div>
      <div class="aulas-grid">${cardsHtml}</div>
    `;
  }

  function obterMetaOrigemQuestao(questao) {
    if (refConcursoQuestao(questao)) {
      return { tipo: "edital", rotulo: "Vinculada ao edital", cardClasse: "origem-edital", badgeClasse: "" };
    }
    if (ehOrigemExterna(questao)) {
      return {
        tipo: "complementar",
        rotulo: `Complementar (${questao.concursoOrigem})`,
        cardClasse: "origem-complementar",
        badgeClasse: "complementar"
      };
    }
    return { tipo: "geral", rotulo: "Banco geral", cardClasse: "origem-geral", badgeClasse: "geral" };
  }

  function renderQuestoesDisciplina(listaQuestoes) {
    if (!listaQuestoes.length) {
      return `<article class="card empty-state"><p>Nenhuma questão neste recorte para esta disciplina.</p></article>`;
    }
    return listaQuestoes
      .map((q, idx) => {
        const qid = String(q.id);
        const registro = dados.respostas[qid];
        const respondida = Boolean(registro);
        const gabarito = indiceCorreto(q);
        const alternativas = obterAlternativas(q);
        const metaOrigem = obterMetaOrigemQuestao(q);

        const altsHtml = alternativas
          .map((alt, i) => {
            let extraClass = "btn-secondary";
            if (respondida) {
              if (i === gabarito) extraClass = "btn-primary";
              else if (i === Number(registro.selecionada)) extraClass = "btn-remover";
            }
            return `
              <button
                type="button"
                class="opcao-btn ${extraClass}"
                data-qid="${esc(qid)}"
                data-alt="${i}"
                ${respondida ? "disabled" : ""}
              >
                <strong>${String.fromCharCode(65 + i)})</strong> ${esc(alt)}
              </button>
            `;
          })
          .join("");

        const comentario = q.explicacao || q.comentario || "";
        const feedbackHtml = respondida
          ? `
            <p class="feedback ${registro.correta ? "ok" : "err"}">
              ${registro.correta ? "Resposta correta." : `Incorreta. Gabarito: ${gabarito >= 0 ? String.fromCharCode(65 + gabarito) : "não informado"}.`}
              ${comentario ? ` ${esc(comentario)}` : ""}
            </p>
          `
          : "";

        return `
          <article class="card questao-card ${metaOrigem.cardClasse}">
            <div class="questao-topo">
              <span><strong>Questão ${idx + 1}</strong> · <span class="badge-origem ${metaOrigem.badgeClasse}">${esc(metaOrigem.rotulo)}</span></span>
              ${q.banca ? `<span class="badge">${esc(q.banca)}${q.ano ? ` ${esc(q.ano)}` : ""}</span>` : ""}
            </div>
            <p class="enunciado">${esc(q.enunciado || q.pergunta || "")}</p>
            <div class="alternativas-lista">${altsHtml}</div>
            ${feedbackHtml}
          </article>
        `;
      })
      .join("");
  }

  function renderSecaoComplementar(concurso, todasDisciplinas) {
    if (dados.secaoAtiva === "simulados") {
      const simulados = dados.simulados.filter(s => !s.concurso || s.concurso === concurso.id);
      return `
        <section class="cards-stack">
          <article class="card">
            <h3>Simulados registrados (${simulados.length})</h3>
            <p class="concurso-meta">Histórico local de simulados para ${esc(concurso.nome || concurso.id)}.</p>
            ${simulados.length ? `<ul>${simulados.map(s => `<li><strong>${esc(s.titulo || "Simulado")}</strong> — ${esc(s.resultado || "Em andamento")}</li>`).join("")}</ul>` : `<p>Nenhum simulado salvo ainda. Use o banco de questões do edital para treinar.</p>`}
          </article>
        </section>
      `;
    }

    if (dados.secaoAtiva === "flashcards") {
      const cards = dados.flashcards.filter(f => !f.concurso || f.concurso === concurso.id);
      return `
        <section class="cards-stack">
          <div class="bloco-titulo">Flashcards (${cards.length})</div>
          ${cards.length
            ? `<div class="flashcards-grid">
                ${cards.map((f, idx) => `
                  <button type="button" class="flashcard-item" data-flashcard-toggle aria-pressed="false">
                    <span class="flashcard-topo">Card ${idx + 1} · Clique para virar</span>
                    <span class="flashcard-face flashcard-frente">${esc(f.frente || f.pergunta || "")}</span>
                    <span class="flashcard-face flashcard-verso" hidden>${esc(f.verso || f.resposta || "")}</span>
                  </button>
                `).join("")}
              </div>`
            : `<article class="card empty-state"><p>Nenhum flashcard cadastrado para este concurso ainda.</p></article>`
          }
        </section>
      `;
    }

    const atividades = dados.atividades.filter(a => !a.concurso || a.concurso === concurso.id);
    const diasRestantes = calcularDiasRestantes(concurso?.dataProva);
    const textoDias =
      diasRestantes === null
        ? concurso?.janelaProva || "A definir"
        : diasRestantes > 1
          ? `Faltam ${diasRestantes} dias`
          : diasRestantes === 1
            ? "É amanhã"
            : diasRestantes === 0
              ? "É hoje!"
              : `Encerrada há ${Math.abs(diasRestantes)} dias`;

    const conflitos = obterConflitosMesmaData(concurso, dados.concursos);
    const avisoConflito = conflitos.length
      ? `<span class="badge-origem complementar">Mesma data: ${conflitos.map(c => esc(rotuloAbaConcurso(c, dados.concursos))).join(", ")}</span>`
      : "";

    const totalQuestoesVinc = todasDisciplinas.reduce((acc, d) => acc + d.vinculadas.length, 0);

    const cardsDisciplinas = todasDisciplinas
      .map(d => {
        const respondidasDisc = d.vinculadas.filter(q => Boolean(dados.respostas[String(q.id)])).length;
        const pct = d.vinculadas.length > 0 ? Math.round((respondidasDisc / d.vinculadas.length) * 100) : 0;
        const qtdMateriais = normalizarArray(d.materiais).length;
        return `
          <div class="cronograma-disc-card">
            <div class="cronograma-disc-topo">
              <strong>${esc(d.nome)}</strong>
              <span class="badge">${d.vinculadas.length} questões</span>
            </div>
            <p class="concurso-meta">${qtdMateriais} aula(s)/material(is) · ${respondidasDisc} respondida(s)</p>
            <div class="cronograma-barra">
              <div class="cronograma-barra-fill" style="width: ${pct}%;"></div>
            </div>
          </div>
        `;
      })
      .join("");

    const atividadesHtml = atividades.length
      ? `<div class="cronograma-atividades">
          ${atividades
            .map(
              a => `
              <div class="cronograma-atv-item">
                <strong>${esc(a.titulo || a.disciplina || "Atividade")}</strong>
                ${a.data ? `<span class="badge">${esc(a.data)}</span>` : ""}
              </div>`
            )
            .join("")}
        </div>`
      : "";

    return `
      <section class="cronograma-wrap">
        <div class="cronograma-resumo-grid">
          <article class="card cronograma-stat">
            <span class="cronograma-label">Data da prova</span>
            <strong class="cronograma-valor">${esc(concurso.janelaProva || concurso.dataProva || "A definir")}</strong>
            <span class="cronograma-sub">${esc(textoDias)}</span>
            ${avisoConflito}
          </article>
          <article class="card cronograma-stat">
            <span class="cronograma-label">Tempo acumulado</span>
            <strong class="cronograma-valor">${esc(formatarDuracao(dados.historico?.segundosEstudados))}</strong>
            <span class="cronograma-sub">Contagem ativa na sessão</span>
          </article>
          <article class="card cronograma-stat">
            <span class="cronograma-label">Disciplinas / Questões</span>
            <strong class="cronograma-valor">${todasDisciplinas.length} matérias</strong>
            <span class="cronograma-sub">${totalQuestoesVinc} questões do edital</span>
          </article>
        </div>

        <article class="card">
          <h3 class="bloco-titulo">Plano por disciplina</h3>
          <div class="cronograma-grid">${cardsDisciplinas}</div>
        </article>

        ${atividades.length ? `<article class="card"><h3 class="bloco-titulo">Atividades agendadas</h3>${atividadesHtml}</article>` : ""}
      </section>
    `;
  }

  function renderConteudoConcurso() {
    const container = $("conteudoConcurso");
    if (!container) return;
    const concurso = concursoAtual();
    if (!concurso) {
      container.innerHTML = `<p class="empty-state">Nenhum concurso encontrado.</p>`;
      return;
    }

    const vinculadas = questoesVinculadasAoConcurso(concurso);
    const gerais = questoesBancoGeralNeutro();
    const externas = questoesOutrasProvas();
    const todasDisciplinas = disciplinasDoConcurso(concurso, vinculadas, gerais, externas);
    const termoBusca = dados.busca.trim().toLowerCase();

    const disciplinasFiltradas = termoBusca
      ? todasDisciplinas.filter(d => {
          const pool = d.vinculadas.concat(d.gerais, d.externas);
          return (
            d.nome.toLowerCase().includes(termoBusca) ||
            JSON.stringify(d.materiais).toLowerCase().includes(termoBusca) ||
            pool.some(q => `${q.enunciado || ""} ${q.pergunta || ""} ${q.disciplina || ""}`.toLowerCase().includes(termoBusca))
          );
        })
      : todasDisciplinas;

    if (!disciplinasFiltradas.length) {
      container.innerHTML = `
        <header class="concurso-header">
          <h2>${esc(concurso.nome || concurso.orgao || concurso.id)}</h2>
          <p class="empty-state">Nenhum conteúdo ou questão encontrada para este filtro.</p>
        </header>
      `;
      return;
    }

    const disciplinaAtivaObj =
      disciplinasFiltradas.find(d => d.chave === dados.disciplinaAtiva) || disciplinasFiltradas[0];
    dados.disciplinaAtiva = disciplinaAtivaObj.chave;

    // Na aba Aulas, se o concurso tiver Legislação do SUS, abre sempre direto nela (Aulas 01 a 05)
    const discAulasPadrao =
      todasDisciplinas.find(d => d.chave === "legislacao_sus") || disciplinaAtivaObj;

    const qtdVinc = disciplinaAtivaObj.vinculadas.length;
    const qtdGeral = disciplinaAtivaObj.gerais.length;
    const qtdOutras = disciplinaAtivaObj.externas.length;

    const escopoAtivo = ["vinculadas", "geral", "outras", "todos"].includes(dados.escopoQuestoes)
      ? dados.escopoQuestoes
      : "vinculadas";

    let questoesBaseDisc = [];
    if (escopoAtivo === "geral") questoesBaseDisc = disciplinaAtivaObj.gerais;
    else if (escopoAtivo === "outras") questoesBaseDisc = disciplinaAtivaObj.externas;
    else if (escopoAtivo === "todos") {
      questoesBaseDisc = disciplinaAtivaObj.vinculadas.concat(disciplinaAtivaObj.gerais, disciplinaAtivaObj.externas);
    } else questoesBaseDisc = disciplinaAtivaObj.vinculadas;

    const questoesExibidas = termoBusca
      ? questoesBaseDisc.filter(q =>
          `${q.enunciado || ""} ${q.pergunta || ""} ${q.disciplina || ""} ${q.banca || ""}`.toLowerCase().includes(termoBusca) ||
          disciplinaAtivaObj.nome.toLowerCase().includes(termoBusca)
        )
      : questoesBaseDisc;

    const totalHistorico = Number(dados.historico?.questoes) || 0;
    const acertosHistorico = Number(dados.historico?.acertos) || 0;
    const aproveitamento = totalHistorico > 0 ? Math.round((acertosHistorico / totalHistorico) * 100) : 0;
    const tempoEstudado = formatarDuracao(dados.historico?.segundosEstudados);

    const conflitos = obterConflitosMesmaData(concurso, dados.concursos);
    const avisoConflito = conflitos.length
      ? ` <span class="badge-origem complementar">Mesma data: ${conflitos.map(c => esc(rotuloAbaConcurso(c, dados.concursos))).join(", ")}</span>`
      : "";

    const pesosHtml = normalizarArray(concurso.pesos).length
      ? `<p class="concurso-pesos"><strong>Pesos:</strong> ${normalizarArray(concurso.pesos)
          .map(p => `${esc(p.disciplina)} (${esc(p.peso)}%)`)
          .join(" · ")}</p>`
      : "";

    const abasDisciplinasHtml = disciplinasFiltradas
      .map(d => {
        const ativa = d.chave === disciplinaAtivaObj.chave;
        return `
          <button type="button" class="disciplina-tab ${ativa ? "active" : ""}" data-disciplina-chave="${esc(d.chave)}">
            ${esc(d.nome)}
            <span class="contador">${d.vinculadas.length}</span>
          </button>
        `;
      })
      .join("");

    const corpoHtml =
      dados.secaoAtiva === "aulas"
        ? `
          <section class="disciplina-conteudo">
            <div class="bloco-materiais">
              ${renderAulasCurso(discAulasPadrao)}
            </div>
          </section>
        `
        : dados.secaoAtiva === "hub"
          ? `
            <div class="escopo-questoes-bar">
              <button type="button" class="btn-secondary ${escopoAtivo === "vinculadas" ? "active" : ""}" data-escopo="vinculadas">Edital (${qtdVinc})</button>
              <button type="button" class="btn-secondary ${escopoAtivo === "geral" ? "active" : ""}" data-escopo="geral">Banco geral (${qtdGeral})</button>
              <button type="button" class="btn-secondary ${escopoAtivo === "outras" ? "active" : ""}" data-escopo="outras">Outras provas (${qtdOutras})</button>
              <button type="button" class="btn-secondary ${escopoAtivo === "todos" ? "active" : ""}" data-escopo="todos">Tudo (${qtdVinc + qtdGeral + qtdOutras})</button>
            </div>

            <section class="disciplina-conteudo">
              <div class="bloco-materiais">
                <h3 class="bloco-titulo">Materiais e resumos</h3>
                <div class="cards-stack">${renderMateriais(disciplinaAtivaObj, concurso)}</div>
              </div>
              <div class="bloco-questoes">
                <h3 class="bloco-titulo">Questões (${questoesExibidas.length})</h3>
                <div class="cards-stack">${renderQuestoesDisciplina(questoesExibidas)}</div>
              </div>
            </section>
          `
          : renderSecaoComplementar(concurso, todasDisciplinas);

    container.innerHTML = `
      <header class="concurso-header">
        <div>
          <h2>${esc(concurso.nome || concurso.orgao || concurso.id)}</h2>
          <p class="concurso-meta">
            ${concurso.cargo ? `<strong>Cargo:</strong> ${esc(concurso.cargo)} · ` : ""}
            ${concurso.banca ? `<strong>Banca:</strong> ${esc(concurso.banca)} · ` : ""}
            <strong>Prova:</strong> ${esc(textoContagemProva(concurso))}${avisoConflito}
            ${concurso.status ? ` · <strong>Status:</strong> ${esc(concurso.status)}` : ""}
          </p>
          ${pesosHtml}
        </div>
        <div class="concurso-resumo">
          <span><strong>${totalHistorico}</strong> respondidas</span>
          <span><strong>${acertosHistorico}</strong> acertos (${aproveitamento}%)</span>
          <span data-tempo-estudo><strong>${esc(tempoEstudado)}</strong></span>
        </div>
      </header>

      <nav class="disciplinas-bar" aria-label="Disciplinas do concurso">${abasDisciplinasHtml}</nav>

      <div class="escopo-questoes-bar" aria-label="Modos de estudo">
        <button type="button" class="btn-secondary ${dados.secaoAtiva === "hub" ? "active" : ""}" data-secao="hub">Hub e questões</button>
        <button type="button" class="btn-secondary ${dados.secaoAtiva === "aulas" ? "active" : ""}" data-secao="aulas">Aulas</button>
        <button type="button" class="btn-secondary ${dados.secaoAtiva === "simulados" ? "active" : ""}" data-secao="simulados">Simulados</button>
        <button type="button" class="btn-secondary ${dados.secaoAtiva === "flashcards" ? "active" : ""}" data-secao="flashcards">Flashcards</button>
        <button type="button" class="btn-secondary ${dados.secaoAtiva === "cronograma" ? "active" : ""}" data-secao="cronograma">Cronograma</button>
      </div>

      ${corpoHtml}
    `;
  }

  function atualizarIndicadorTempo() {
    const el = document.querySelector("#conteudoConcurso [data-tempo-estudo] strong");
    if (!el) return;
    el.textContent = formatarDuracao(dados.historico?.segundosEstudados);
  }

  function iniciarContadorSessao() {
    clearInterval(timerSessao);
    timerSessao = setInterval(() => {
      if (document.hidden) return;
      dados.historico.segundosEstudados = (Number(dados.historico?.segundosEstudados) || 0) + 15;
      salvarDados();
      atualizarIndicadorTempo();
    }, 15000);
  }

  function configurarEventos() {
    $("abasConcursos")?.addEventListener("click", evento => {
      const btn = evento.target.closest("[data-concurso-id]");
      if (!btn) return;
      dados.concursoAtivo = btn.dataset.concursoId;
      dados.disciplinaAtiva = "";
      dados.aulaAtiva = "";
      salvarDados();
      renderAbasConcursos();
      renderConteudoConcurso();
      $("gmailSidebar")?.classList.remove("open");
    });

    $("conteudoConcurso")?.addEventListener("click", evento => {
      const tabDisc = evento.target.closest("[data-disciplina-chave]");
      if (tabDisc) {
        dados.disciplinaAtiva = tabDisc.dataset.disciplinaChave;
        dados.aulaAtiva = "";
        if (dados.secaoAtiva !== "aulas") dados.secaoAtiva = "hub";
        salvarDados();
        renderConteudoConcurso();
        return;
      }

      const btnSecao = evento.target.closest("[data-secao]");
      if (btnSecao) {
        dados.secaoAtiva = btnSecao.dataset.secao;
        dados.aulaAtiva = "";
        salvarDados();
        renderConteudoConcurso();
        return;
      }

      const btnAula = evento.target.closest("[data-aula-id]");
      if (btnAula) {
        dados.aulaAtiva = btnAula.dataset.aulaId;
        salvarDados();
        renderConteudoConcurso();
        return;
      }

      const btnVoltar = evento.target.closest("[data-voltar-aulas]");
      if (btnVoltar) {
        dados.aulaAtiva = "";
        salvarDados();
        renderConteudoConcurso();
        return;
      }

      const btnEscopo = evento.target.closest("[data-escopo]");
      if (btnEscopo) {
        dados.escopoQuestoes = btnEscopo.dataset.escopo;
        salvarDados();
        renderConteudoConcurso();
        return;
      }

      const btnCard = evento.target.closest("[data-flashcard-toggle]");
      if (btnCard) {
        const frente = btnCard.querySelector(".flashcard-frente");
        const verso = btnCard.querySelector(".flashcard-verso");
        const virado = btnCard.classList.toggle("virado");
        btnCard.setAttribute("aria-pressed", String(virado));
        if (frente && verso) {
          frente.hidden = virado;
          verso.hidden = !virado;
        }
        return;
      }

      const btnAlt = evento.target.closest("[data-qid][data-alt]");
      if (!btnAlt) return;
      const qid = String(btnAlt.dataset.qid);
      if (dados.respostas[qid]) return;
      const questao = dados.questoes.find(item => String(item.id) === qid);
      if (!questao) return;
      const alternativa = Number(btnAlt.dataset.alt);
      const gabarito = indiceCorreto(questao);
      const alternativas = obterAlternativas(questao);
      if (!Number.isInteger(alternativa) || alternativa < 0 || alternativa >= alternativas.length) return;

      dados.respostas[qid] = {
        selecionada: alternativa,
        correta: alternativa === gabarito,
        data: new Date().toISOString()
      };
      recalcularHistorico();
      salvarDados();
      renderConteudoConcurso();
    });

    $("buscaGlobal")?.addEventListener("input", evento => {
      dados.busca = evento.target.value || "";
      dados.aulaAtiva = "";
      renderConteudoConcurso();
    });

    const menuToggle = $("menuToggle");
    const sidebar = $("gmailSidebar") || $("sidebar");
    menuToggle?.addEventListener("click", () => {
      sidebar?.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(Boolean(sidebar?.classList.contains("open"))));
    });
  }

  function iniciar() {
    carregarDados();
    configurarData();
    configurarEventos();
    renderAbasConcursos();
    renderConteudoConcurso();
    iniciarContadorSessao();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();