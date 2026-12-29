/* =========================================================
   ESTUDEI CONCURSO
   Hub por concurso -> disciplinas -> materiais e questões
   - Preserva estudei_concurso_v1 sem perda de dados
   - Diferencia abas da CETESB pelo cargo
   - Paleta pastel sem azul/lavanda
   - Origem de outras provas (DATAPREV / Avalia) isolada
   - Histórico fiel ao total real (legado apenas quando sem respostas)
   - Grade própria por concurso (sem misturar editais)
========================================================= */

(() => {
  "use strict";

  const CHAVE_DADOS = "estudei_concurso_v1";

  const PALETA_PASTEL = [
    "#fce8e6",
    "#e6f4ea",
    "#fef7e0",
    "#f5ebe0",
    "#eef0ea"
  ];

  const ALIASES_DISCIPLINA = {
    "direito administrativo": "direito_administrativo",
    "legislacao direito administrativo": "direito_administrativo",
    "direito constitucional": "direito_constitucional",
    "lingua portuguesa": "lingua_portuguesa",
    "portugues": "lingua_portuguesa",
    "raciocinio logico": "raciocinio_logico",
    "raciocinio logico matematico": "raciocinio_logico",
    "matematica e raciocinio logico": "raciocinio_logico",
    "governanca de ti": "governanca_ti",
    "governanca de ti e controles": "governanca_ti",
    "legislacao lgpd": "legislacao_lgpd_licitacoes",
    "legislacao licitacoes": "legislacao_lgpd_licitacoes",
    "legislacao lgpd e licitacoes": "legislacao_lgpd_licitacoes",
    "legislacao do sus": "legislacao_sus",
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

  const GRADE_PADRAO_POR_CONCURSO = {
    "cetesb-tecnico-2026": [
      "Língua Portuguesa",
      "Raciocínio Lógico",
      "Direito Administrativo",
      "Direito Constitucional"
    ],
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

  let dados = {
    concursos: [],
    questoes: [],
    atividades: [],
    flashcards: [],
    simulados: [],
    materiais: [],
    respostas: {},
    historico: {
      questoes: 0,
      acertos: 0,
      segundosEstudados: 0
    },
    historicoLegado: {
      questoes: 0,
      acertos: 0
    },
    concursoAtivo: "",
    disciplinaAtiva: "",
    escopoQuestoes: "vinculadas",
    busca: ""
  };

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

  function combinarDisciplinaComMapa(mapa, nome, materiais = []) {
    const rotulo = String(nome || "Geral").trim() || "Geral";
    const chave = chaveDisciplinaFlexivel(rotulo);

    let alvo = mapa.get(chave);
    if (!alvo) {
      alvo = {
        nome: rotulo,
        chave,
        materiais: [],
        vinculadas: [],
        gerais: [],
        externas: []
      };
      mapa.set(chave, alvo);
    }

    if (Array.isArray(materiais) && materiais.length) {
      alvo.materiais.push(...materiais);
    }

    return alvo;
  }

  function indiceCorreto(questao) {
    const correta = questao?.correta;
    if (typeof correta === "number" && Number.isInteger(correta)) {
      return correta;
    }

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
    return String(
      questao?.concurso ?? questao?.concursoId ?? questao?.edital ?? ""
    ).trim();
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
      if (ehObjetoPlano(item) && item.id !== undefined) {
        mapa.set(String(item.id), { ...item });
      }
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
        if (ehObjetoPlano(item) && item.id !== undefined) {
          mapaSeed.set(String(item.id), item);
        }
      });

      return normalizarArray(seedConcursos).map(item => {
        const existente = mapaSeed.get(String(item.id));
        return existente ? { ...item, ...existente, id: item.id, nome: item.nome, cargo: item.cargo } : { ...item };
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
            correta:
              typeof val.correta === "boolean"
                ? val.correta
                : gabarito >= 0
                  ? idx === gabarito
                  : false,
            data: String(val.data || "")
          };
        }
        return;
      }

      if (typeof val === "number" && Number.isInteger(val) && val >= 0) {
        saida[qid] = {
          selecionada: val,
          correta: gabarito >= 0 ? val === gabarito : false,
          data: ""
        };
        return;
      }

      if (typeof val === "string" && val.trim() !== "") {
        const upper = val.trim().toUpperCase();
        const idx = /^[0-9]+$/.test(upper)
          ? Number(upper)
          : ["A", "B", "C", "D", "E"].indexOf(upper);
        if (idx >= 0) {
          saida[qid] = {
            selecionada: idx,
            correta: gabarito >= 0 ? idx === gabarito : false,
            data: ""
          };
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
      dados.historico = {
        ...(dados.historico || {}),
        questoes: totalReal,
        acertos: acertosReal,
        segundosEstudados
      };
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
      return {
        ...q,
        alternativas,
        correta: gabarito >= 0 ? gabarito : q.correta
      };
    });

    const respostasNormalizadas = normalizarRespostas(base.respostas, questoesMescladas);
    const legadoSalvo = ehObjetoPlano(base.historicoLegado)
      ? base.historicoLegado
      : {
          questoes: Object.keys(respostasNormalizadas).length === 0 ? (Number(base.historico?.questoes) || 0) : 0,
          acertos: Object.keys(respostasNormalizadas).length === 0 ? (Number(base.historico?.acertos) || 0) : 0
        };

    const escopoSalvo = String(base.escopoQuestoes || "vinculadas");
    const escopoValido = ["vinculadas", "geral", "outras", "todos"].includes(escopoSalvo)
      ? escopoSalvo
      : "vinculadas";

    dados = {
      ...base,
      concursos: concursosResolvidos,
      questoes: questoesMescladas,
      atividades: normalizarArray(base.atividades),
      flashcards: normalizarArray(base.flashcards),
      simulados: normalizarArray(base.simulados),
      materiais: normalizarArray(base.materiais),
      respostas: respostasNormalizadas,
      historicoLegado: {
        questoes: Number(legadoSalvo.questoes) || 0,
        acertos: Number(legadoSalvo.acertos) || 0
      },
      historico: {
        questoes: Number(base.historico?.questoes) || 0,
        acertos: Number(base.historico?.acertos) || 0,
        segundosEstudados: Number(base.historico?.segundosEstudados) || 0
      },
      concursoAtivo: String(base.concursoAtivo || ""),
      disciplinaAtiva: String(base.disciplinaAtiva || ""),
      escopoQuestoes: escopoValido,
      busca: String(base.busca || "")
    };

    const existeConcurso = dados.concursos.some(
      c => String(c.id) === String(dados.concursoAtivo)
    );
    if (!existeConcurso) {
      dados.concursoAtivo = dados.concursos[0]
        ? String(dados.concursos[0].id)
        : "";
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
    return (
      dados.concursos.find(c => String(c.id) === String(dados.concursoAtivo)) ||
      dados.concursos[0] ||
      null
    );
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
    const gradeEfetiva = gradeDeclarada.length
      ? gradeDeclarada
      : (GRADE_PADRAO_POR_CONCURSO[String(concurso?.id || "")] || []);

    gradeEfetiva.forEach(d => {
      if (typeof d === "string") {
        combinarDisciplinaComMapa(mapa, d);
      } else if (ehObjetoPlano(d)) {
        const mats = normalizarArray(d.materiais).concat(normalizarArray(d.topicos));
        combinarDisciplinaComMapa(mapa, d.nome || d.titulo || "Geral", mats);
      }
    });

    pesosDeclarados.forEach(p => {
      if (ehObjetoPlano(p) && p.disciplina) {
        combinarDisciplinaComMapa(mapa, p.disciplina);
      }
    });

    const materiaisGlobais = dados.materiais.filter(m => {
      const ref = String(m?.concurso ?? m?.concursoId ?? "").toLowerCase();
      return !ref || ref === String(concurso?.id || "").toLowerCase();
    });

    normalizarArray(concurso?.materiais)
      .concat(materiaisGlobais)
      .forEach(m => {
        const disc = m?.disciplina || concurso?.foco || "Material do edital";
        combinarDisciplinaComMapa(mapa, disc, [m]);
      });

    vinculadas.forEach(q => {
      combinarDisciplinaComMapa(mapa, q.disciplina || "Geral").vinculadas.push(q);
    });

    const chavesDoConcurso = new Set([...mapa.keys()]);

    gerais.forEach(q => {
      const chave = chaveDisciplinaFlexivel(q.disciplina || "Geral");
      if (chavesDoConcurso.has(chave)) {
        mapa.get(chave).gerais.push(q);
      }
    });

    externas.forEach(q => {
      const chave = chaveDisciplinaFlexivel(q.disciplina || "Geral");
      if (chavesDoConcurso.has(chave)) {
        mapa.get(chave).externas.push(q);
      }
    });

    if (!mapa.size) {
      combinarDisciplinaComMapa(mapa, "Conteúdo pendente");
    }

    return [...mapa.values()];
  }

  function configurarData() {
    const el = $("currentDate");
    if (!el) return;
    el.textContent = new Intl.DateTimeFormat("pt-PT", {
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
        const cor = PALETA_PASTEL[i % PALETA_PASTEL.length];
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

  function renderMateriais(disciplinaObj, concurso) {
    const materiais = disciplinaObj.materiais || [];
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
        resumo: typeof detalhe === "string" ? detalhe : detalhe.resumo || "",
        pontos: Array.isArray(detalhe?.topicos) ? detalhe.topicos : []
      });
    }
    itens.push(...materiais);

    if (!itens.length) {
      const resumo = concurso?.foco || concurso?.descricao || "";
      return `
        <article class="card material-card">
          <h3>Material de estudo — ${esc(disciplinaObj.nome)}</h3>
          <p>${esc(
            resumo ||
            "Conteúdo programático pendente de cadastro para esta disciplina."
          )}</p>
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
        const texto = item.resumo || item.conteudo || item.descricao || "";
        const pontos = normalizarArray(item.pontos);

        return `
          <article class="card material-card">
            <h3>${esc(titulo)}</h3>
            ${texto ? `<p>${esc(texto)}</p>` : ""}
            ${
              pontos.length
                ? `<ul>${pontos.map(p => `<li>${esc(p)}</li>`).join("")}</ul>`
                : ""
            }
          </article>
        `;
      })
      .join("");
  }

  function renderQuestoesDisciplina(listaQuestoes) {
    if (!listaQuestoes.length) {
      return `
        <article class="card empty-state">
          <p>Nenhuma questão neste recorte para esta disciplina.</p>
        </article>
      `;
    }

    return listaQuestoes
      .map((q, idx) => {
        const qid = String(q.id);
        const registro = dados.respostas[qid];
        const respondida = Boolean(registro);
        const gabarito = indiceCorreto(q);
        const alternativas = obterAlternativas(q);
        const origem = refConcursoQuestao(q)
          ? "Vinculada ao edital"
          : ehOrigemExterna(q)
            ? `Complementar (${q.concursoOrigem})`
            : "Banco geral";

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
              ${
                registro.correta
                  ? "Resposta correta."
                  : `Incorreta. Gabarito: ${gabarito >= 0 ? String.fromCharCode(65 + gabarito) : "não informado"}.`
              }
              ${comentario ? ` ${esc(comentario)}` : ""}
            </p>
          `
          : "";

        return `
          <article class="card questao-card">
            <div class="questao-topo">
              <span><strong>Questão ${idx + 1}</strong> · ${esc(origem)}</span>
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
            pool.some(q =>
              `${q.enunciado || ""} ${q.pergunta || ""} ${q.disciplina || ""}`
                .toLowerCase()
                .includes(termoBusca)
            )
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
      disciplinasFiltradas.find(d => d.chave === dados.disciplinaAtiva) ||
      disciplinasFiltradas[0];

    dados.disciplinaAtiva = disciplinaAtivaObj.chave;

    let questoesBaseDisc = [];
    if (dados.escopoQuestoes === "geral") {
      questoesBaseDisc = disciplinaAtivaObj.gerais;
    } else if (dados.escopoQuestoes === "outras") {
      questoesBaseDisc = disciplinaAtivaObj.externas;
    } else if (dados.escopoQuestoes === "todos") {
      questoesBaseDisc = disciplinaAtivaObj.vinculadas.concat(
        disciplinaAtivaObj.gerais,
        disciplinaAtivaObj.externas
      );
    } else {
      questoesBaseDisc = disciplinaAtivaObj.vinculadas;
    }

    const questoesExibidas = termoBusca
      ? questoesBaseDisc.filter(q =>
          `${q.enunciado || ""} ${q.pergunta || ""} ${q.disciplina || ""} ${q.banca || ""}`
            .toLowerCase()
            .includes(termoBusca) ||
          disciplinaAtivaObj.nome.toLowerCase().includes(termoBusca)
        )
      : questoesBaseDisc;

    const totalHistorico = Number(dados.historico?.questoes) || 0;
    const acertosHistorico = Number(dados.historico?.acertos) || 0;

    const pesosHtml = normalizarArray(concurso.pesos).length
      ? `<p class="concurso-pesos"><strong>Pesos:</strong> ${normalizarArray(concurso.pesos)
          .map(p => `${esc(p.disciplina)} (${esc(p.peso)}%)`)
          .join(" · ")}</p>`
      : "";

    const abasDisciplinasHtml = disciplinasFiltradas
      .map(d => {
        const ativa = d.chave === disciplinaAtivaObj.chave;
        const totalDisc = d.vinculadas.length;
        return `
          <button
            type="button"
            class="disciplina-tab ${ativa ? "active" : ""}"
            data-disciplina-chave="${esc(d.chave)}"
          >
            ${esc(d.nome)}
            <span class="contador">${totalDisc}</span>
          </button>
        `;
      })
      .join("");

    container.innerHTML = `
      <header class="concurso-header">
        <div>
          <h2>${esc(concurso.nome || concurso.orgao || concurso.id)}</h2>
          <p class="concurso-meta">
            ${concurso.cargo ? `<strong>Cargo:</strong> ${esc(concurso.cargo)} · ` : ""}
            ${concurso.banca ? `<strong>Banca:</strong> ${esc(concurso.banca)} · ` : ""}
            <strong>Prova:</strong> ${esc(concurso.janelaProva || concurso.data || "A definir")}
            ${concurso.status ? ` · <strong>Status:</strong> ${esc(concurso.status)}` : ""}
          </p>
          ${pesosHtml}
        </div>

        <div class="concurso-resumo">
          <span><strong>${totalHistorico}</strong> respondidas</span>
          <span><strong>${acertosHistorico}</strong> acertos</span>
        </div>
      </header>

      <nav class="disciplinas-bar" aria-label="Disciplinas do concurso">
        ${abasDisciplinasHtml}
      </nav>

      <div class="escopo-questoes-bar">
        <button type="button" class="btn-secondary ${dados.escopoQuestoes === "vinculadas" ? "active" : ""}" data-escopo="vinculadas">
          Edital (${disciplinaAtivaObj.vinculadas.length})
        </button>
        <button type="button" class="btn-secondary ${dados.escopoQuestoes === "geral" ? "active" : ""}" data-escopo="geral">
          Banco geral (${disciplinaAtivaObj.gerais.length})
        </button>
        <button type="button" class="btn-secondary ${dados.escopoQuestoes === "outras" ? "active" : ""}" data-escopo="outras">
          Outras provas (${disciplinaAtivaObj.externas.length})
        </button>
        <button type="button" class="btn-secondary ${dados.escopoQuestoes === "todos" ? "active" : ""}" data-escopo="todos">
          Tudo (${disciplinaAtivaObj.vinculadas.length + disciplinaAtivaObj.gerais.length + disciplinaAtivaObj.externas.length})
        </button>
      </div>

      <section class="disciplina-conteudo">
        <div class="bloco-materiais">
          <h3 class="bloco-titulo">Materiais e resumos</h3>
          <div class="cards-stack">
            ${renderMateriais(disciplinaAtivaObj, concurso)}
          </div>
        </div>

        <div class="bloco-questoes">
          <h3 class="bloco-titulo">Questões (${questoesExibidas.length})</h3>
          <div class="cards-stack">
            ${renderQuestoesDisciplina(questoesExibidas)}
          </div>
        </div>
      </section>
    `;
  }

  function configurarEventos() {
    $("abasConcursos")?.addEventListener("click", evento => {
      const btn = evento.target.closest("[data-concurso-id]");
      if (!btn) return;
      dados.concursoAtivo = btn.dataset.concursoId;
      dados.disciplinaAtiva = "";
      salvarDados();
      renderAbasConcursos();
      renderConteudoConcurso();
      $("gmailSidebar")?.classList.remove("open");
    });

    $("conteudoConcurso")?.addEventListener("click", evento => {
      const tabDisc = evento.target.closest("[data-disciplina-chave]");
      if (tabDisc) {
        dados.disciplinaAtiva = tabDisc.dataset.disciplinaChave;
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

      const btnAlt = evento.target.closest("[data-qid][data-alt]");
      if (!btnAlt) return;

      const qid = String(btnAlt.dataset.qid);
      if (dados.respostas[qid]) return;

      const questao = dados.questoes.find(item => String(item.id) === qid);
      if (!questao) return;

      const alternativa = Number(btnAlt.dataset.alt);
      const gabarito = indiceCorreto(questao);
      const alternativas = obterAlternativas(questao);

      if (
        !Number.isInteger(alternativa) ||
        alternativa < 0 ||
        alternativa >= alternativas.length
      ) {
        return;
      }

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
      renderConteudoConcurso();
    });

    const menuToggle = $("menuToggle");
    const sidebar = $("gmailSidebar") || $("sidebar");

    menuToggle?.addEventListener("click", () => {
      sidebar?.classList.toggle("open");
      menuToggle.setAttribute(
        "aria-expanded",
        String(Boolean(sidebar?.classList.contains("open")))
      );
    });

    $("btn-export-data")?.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(dados, null, 2)], {
        type: "application/json"
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `estudei-concurso-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      mostrarToast("Backup exportado.");
    });

    $("input-import-data")?.addEventListener("change", evento => {
      const arquivo = evento.target.files?.[0];
      if (!arquivo) return;

      const leitor = new FileReader();
      leitor.onload = () => {
        try {
          const importado = JSON.parse(leitor.result);
          if (!ehObjetoPlano(importado)) throw new Error("JSON inválido.");

          if (!confirm("Substituir os dados atuais pelo backup?")) {
            return;
          }

          const respostasImportadas = normalizarRespostas(
            importado.respostas,
            normalizarArray(importado.questoes).length
              ? normalizarArray(importado.questoes)
              : dados.questoes
          );

          dados = {
            ...dados,
            ...importado,
            concursos: resolverConcursos(importado.concursos, concursosSeed),
            questoes: normalizarArray(importado.questoes).length
              ? normalizarArray(importado.questoes)
              : dados.questoes,
            atividades: normalizarArray(importado.atividades),
            flashcards: normalizarArray(importado.flashcards),
            simulados: normalizarArray(importado.simulados),
            materiais: normalizarArray(importado.materiais),
            respostas: respostasImportadas,
            historicoLegado: {
              questoes:
                Object.keys(respostasImportadas).length === 0
                  ? Number(importado.historico?.questoes) || 0
                  : 0,
              acertos:
                Object.keys(respostasImportadas).length === 0
                  ? Number(importado.historico?.acertos) || 0
                  : 0
            },
            historico: {
              questoes: 0,
              acertos: 0,
              segundosEstudados: 0,
              ...(ehObjetoPlano(importado.historico) ? importado.historico : {})
            },
            busca: ""
          };

          recalcularHistorico();
          salvarDados();

          if ($("buscaGlobal")) $("buscaGlobal").value = "";
          renderAbasConcursos();
          renderConteudoConcurso();
          mostrarToast("Backup importado.");
        } catch (erro) {
          console.error(erro);
          mostrarToast("Arquivo JSON inválido.");
        } finally {
          evento.target.value = "";
        }
      };
      leitor.readAsText(arquivo);
    });
  }

  function iniciar() {
    carregarDados();
    configurarData();
    configurarEventos();
    renderAbasConcursos();
    renderConteudoConcurso();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
