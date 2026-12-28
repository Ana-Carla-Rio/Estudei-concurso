
/* =========================================================
   ESTUDEI CONCURSO
   Aplicação principal
========================================================= */

(() => {
  "use strict";

  const CHAVE_DADOS = "estudei_concurso_v1";

  let dados = {};
  let timerInicializado = false;

  // Mantém os filtros mesmo quando o módulo recria o HTML.
  const filtrosQuestoesAtivos = {
    concurso: "",
    disciplina: ""
  };

  /* =========================================================
     UTILITÁRIOS
  ========================================================= */

  function elemento(id) {
    return document.getElementById(id);
  }

  function moduloDisponivel(nome) {
    return Boolean(window[nome]);
  }

  function gerarId(prefixo) {
    return `${prefixo}-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}`;
  }

  function escaparTexto(texto) {
    return String(texto ?? "").trim();
  }

  // Identifica o concurso pelo nome e pelo cargo.
  function obterRotuloConcurso(concurso) {
    const nome =
      concurso.nome ||
      concurso.orgao ||
      concurso.id;

    const cargo = concurso.cargo || "";

    return cargo
      ? `${nome} — ${cargo}`
      : nome;
  }

  /* =========================================================
     INICIALIZAÇÃO E ARMAZENAMENTO
  ========================================================= */

  function carregarDados() {
    try {
      if (window.StorageService?.carregar) {
        dados = StorageService.carregar() || {};
      } else {
        dados = JSON.parse(
          localStorage.getItem(CHAVE_DADOS) || "{}"
        );
      }
    } catch (erro) {
      console.error("Erro ao carregar os dados:", erro);
      dados = {};
    }

    dados.concursos = Array.isArray(dados.concursos)
      ? dados.concursos
      : [];

    dados.questoes = Array.isArray(dados.questoes)
      ? dados.questoes
      : [];

    dados.atividades = Array.isArray(dados.atividades)
      ? dados.atividades
      : [];

    dados.flashcards = Array.isArray(dados.flashcards)
      ? dados.flashcards
      : [];

    dados.simulados = Array.isArray(dados.simulados)
      ? dados.simulados
      : [];

    dados.respostas =
      dados.respostas && typeof dados.respostas === "object"
        ? dados.respostas
        : {};

    dados.historico = {
      questoes: 0,
      acertos: 0,
      segundosEstudados: 0,
      ...(dados.historico || {})
    };

    carregarConcursosIniciais();
    carregarBancoQuestoes();
    carregarFlashcardsIniciais();

    salvarDados();
  }

  function carregarConcursosIniciais() {
    const concursosIniciais = Array.isArray(
      window.ConcursosIniciais
    )
      ? window.ConcursosIniciais
      : Array.isArray(window.CONCURSOS_ALVO)
        ? window.CONCURSOS_ALVO
        : [];

    concursosIniciais.forEach(concursoInicial => {
      const existe = dados.concursos.some(concurso =>
        String(concurso.id) === String(concursoInicial.id)
      );

      if (!existe) {
        dados.concursos.push({ ...concursoInicial });
      }
    });
  }

  function carregarFlashcardsIniciais() {
    const flashcardsIniciais = Array.isArray(
      window.FLASHCARDS_INICIAIS
    )
      ? window.FLASHCARDS_INICIAIS
      : [];

    flashcardsIniciais.forEach(flashcardInicial => {
      const existe = dados.flashcards.some(flashcard =>
        String(flashcard.id) === String(flashcardInicial.id)
      );

      if (!existe) {
        dados.flashcards.push({ ...flashcardInicial });
      }
    });
  }

  function obterIndiceCorreto(questao) {
    if (window.ModuloQuestoes?.obterIndiceCorreto) {
      return ModuloQuestoes.obterIndiceCorreto(questao);
    }

    const correta = questao?.correta;

    if (typeof correta === "number") {
      return correta;
    }

    const valor = String(correta ?? "").trim();

    if (/^[0-9]+$/.test(valor)) {
      return Number(valor);
    }

    return ["A", "B", "C", "D", "E"].indexOf(
      valor.toUpperCase()
    );
  }

  function carregarBancoQuestoes() {
    const banco = Array.isArray(window.BANCO_QUESTOES)
      ? window.BANCO_QUESTOES
      : [];

    banco.forEach(questaoOriginal => {
      const existe = dados.questoes.some(questao =>
        String(questao.id) === String(questaoOriginal.id)
      );

      if (existe) return;

      const alternativas = Array.isArray(
        questaoOriginal.alternativas
      )
        ? questaoOriginal.alternativas
        : Array.isArray(questaoOriginal.opcoes)
          ? questaoOriginal.opcoes
          : [];

      const questaoPreparada = {
        ...questaoOriginal,
        alternativas
      };

      const indiceCorreto = obterIndiceCorreto(
        questaoPreparada
      );

      if (
        !Number.isInteger(indiceCorreto) ||
        indiceCorreto < 0 ||
        indiceCorreto >= alternativas.length
      ) {
        console.error(
          "Questão ignorada por gabarito inválido:",
          questaoOriginal.id
        );
        return;
      }

      dados.questoes.push({
        ...questaoPreparada,
        correta: indiceCorreto,
        respondida: false,
        respostaSelecionada: null
      });
    });

    console.log(
      `Banco de questões carregado: ${banco.length} questões disponíveis.`
    );
  }

  function salvarDados() {
    try {
      if (window.StorageService?.salvar) {
        const sucesso = StorageService.salvar(dados);

        if (!sucesso) {
          console.error("Não foi possível salvar os dados.");
        }

        return Boolean(sucesso);
      }

      localStorage.setItem(
        CHAVE_DADOS,
        JSON.stringify(dados)
      );

      return true;
    } catch (erro) {
      console.error("Erro ao salvar os dados:", erro);
      return false;
    }
  }

  /* =========================================================
     NAVEGAÇÃO
  ========================================================= */

  function configurarNavegacao() {
    document.querySelectorAll("[data-section]").forEach(botao => {
      botao.addEventListener("click", () => {
        abrirSecao(botao.dataset.section);
      });
    });

    const menuToggle = elemento("menuToggle");
    const sidebar =
      elemento("sidebar") ||
      elemento("gmailSidebar");

    menuToggle?.addEventListener("click", () => {
      sidebar?.classList.toggle("open");

      menuToggle.setAttribute(
        "aria-expanded",
        String(Boolean(sidebar?.classList.contains("open")))
      );
    });

    document.addEventListener("click", evento => {
      if (
        sidebar &&
        menuToggle &&
        sidebar.classList.contains("open") &&
        !sidebar.contains(evento.target) &&
        !menuToggle.contains(evento.target)
      ) {
        sidebar.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  function abrirSecao(id) {
    document.querySelectorAll(".page-section").forEach(secao => {
      secao.classList.toggle("active", secao.id === id);
    });

    document.querySelectorAll(".nav-item, .gmail-tab").forEach(botao => {
      const ativo = botao.dataset.section === id;

      botao.classList.toggle("active", ativo);

      if (ativo) {
        botao.setAttribute("aria-current", "page");
      } else {
        botao.removeAttribute("aria-current");
      }
    });

    const botaoAtivo = document.querySelector(
      `[data-section="${id}"]`
    );

    const titulo = elemento("pageTitle");

    if (titulo && botaoAtivo) {
      titulo.textContent = botaoAtivo.textContent.trim();
    }

    const sidebar =
      elemento("sidebar") ||
      elemento("gmailSidebar");

    sidebar?.classList.remove("open");

    elemento("menuToggle")?.setAttribute(
      "aria-expanded",
      "false"
    );

    atualizarSecao(id);
  }

  function atualizarSecao(id) {
    switch (id) {
      case "dashboard":
        atualizarDashboard();
        break;

      case "concursos":
        renderizarConcursos();
        break;

      case "questoes":
        renderizarQuestoes();
        break;

      case "simulados":
        renderizarSimulados();
        break;

      case "cronograma":
        renderizarCronograma();
        break;

      case "flashcards":
        renderizarFlashcards();
        break;

      case "progresso":
        atualizarProgresso();
        break;

      case "pomodoro":
        configurarPomodoro();
        break;
    }
  }

  /* =========================================================
     DATA ATUAL
  ========================================================= */

  function configurarData() {
    const campo = elemento("currentDate");

    if (!campo) return;

    campo.textContent = new Intl.DateTimeFormat("pt-BR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric"
    }).format(new Date());
  }

  /* =========================================================
     ATUALIZAÇÃO GERAL
  ========================================================= */

  function atualizarAplicacao() {
    atualizarDashboard();
    renderizarConcursos();
    renderizarQuestoes();
    renderizarSimulados();
    renderizarCronograma();
    renderizarFlashcards();
    atualizarProgresso();
  }

  function atualizarDashboard() {
    if (moduloDisponivel("ModuloDashboard")) {
      ModuloDashboard.atualizar?.(dados);
    }
  }

  function renderizarConcursos(lista = dados.concursos) {
    if (moduloDisponivel("ModuloConcursos")) {
      ModuloConcursos.renderizar?.(lista);
    }
  }

  function renderizarQuestoes() {
    if (!moduloDisponivel("ModuloQuestoes")) return;

    ModuloQuestoes.renderizar?.(
      dados.questoes,
      { ...filtrosQuestoesAtivos }
    );

    atualizarFiltrosQuestoes();
  }

  function renderizarSimulados() {
    if (moduloDisponivel("ModuloSimulados")) {
      ModuloSimulados.renderizar?.(dados.simulados);
    }
  }

  function renderizarCronograma() {
    if (moduloDisponivel("ModuloCronograma")) {
      ModuloCronograma.renderizar?.(dados.atividades);
    }
  }

  function renderizarFlashcards() {
    if (moduloDisponivel("ModuloFlashcards")) {
      ModuloFlashcards.renderizar?.(dados.flashcards);
    }
  }

  function atualizarProgresso() {
    if (moduloDisponivel("ModuloProgresso")) {
      ModuloProgresso.atualizar?.(dados);
    }
  }

  /* =========================================================
     CONCURSOS
  ========================================================= */

  function configurarConcursos() {
    elemento("addConcurso")?.addEventListener(
      "click",
      adicionarConcurso
    );

    elemento("acaoPrincipal")?.addEventListener(
      "click",
      adicionarConcurso
    );

    elemento("buscaConcurso")?.addEventListener(
      "input",
      filtrarConcursos
    );

    elemento("filtroPrioridade")?.addEventListener(
      "change",
      filtrarConcursos
    );

    elemento("concursosContainer")?.addEventListener(
      "click",
      evento => {
        const botao = evento.target.closest(
          "[data-remover-concurso], [data-action='remover-concurso']"
        );

        if (!botao) return;

        const id =
          botao.dataset.removerConcurso ||
          botao.dataset.id;

        if (id !== undefined) {
          removerConcurso(id);
        }
      }
    );
  }

  function adicionarConcurso() {
    const nome = prompt("Nome do concurso:");

    if (!nome?.trim()) return;

    const orgao = prompt("Órgão responsável:") || "";
    const cargo = prompt("Cargo pretendido:") || "";
    const banca = prompt("Banca organizadora:") || "";
    const data = prompt("Data da prova (opcional):") || "";

    const prioridadeInformada = prompt(
      "Prioridade: Alta, Média ou Baixa",
      "Média"
    );

    const prioridades = ["Alta", "Média", "Baixa"];

    const prioridade = prioridades.includes(
      prioridadeInformada
    )
      ? prioridadeInformada
      : "Média";

    const novoConcurso = {
      id: gerarId("concurso"),
      nome: nome.trim(),
      orgao: escaparTexto(orgao),
      cargo: escaparTexto(cargo),
      banca: escaparTexto(banca),
      data: escaparTexto(data),
      janelaProva: escaparTexto(data) || "A definir",
      prioridade,
      status: "Em preparação"
    };

    if (moduloDisponivel("ModuloConcursos")) {
      const adicionado = ModuloConcursos.adicionar?.(
        dados,
        novoConcurso
      );

      if (adicionado === false) return;
    } else {
      dados.concursos.push(novoConcurso);
    }

    salvarDados();
    atualizarAplicacao();
  }

  function removerConcurso(id) {
    if (!confirm("Deseja realmente remover este concurso?")) {
      return;
    }

    if (moduloDisponivel("ModuloConcursos")) {
      ModuloConcursos.remover?.(dados, id);
    } else {
      dados.concursos = dados.concursos.filter(
        concurso => String(concurso.id) !== String(id)
      );
    }

    salvarDados();
    atualizarAplicacao();
  }

  function filtrarConcursos() {
    const busca = (
      elemento("buscaConcurso")?.value || ""
    ).toLowerCase();

    const prioridade =
      elemento("filtroPrioridade")?.value || "";

    const filtrados = dados.concursos.filter(concurso => {
      const correspondeBusca = [
        concurso.nome,
        concurso.orgao,
        concurso.cargo,
        concurso.banca
      ]
        .join(" ")
        .toLowerCase()
        .includes(busca);

      const correspondePrioridade =
        !prioridade ||
        concurso.prioridade === prioridade;

      return correspondeBusca && correspondePrioridade;
    });

    renderizarConcursos(filtrados);
  }

  /* =========================================================
     QUESTÕES
  ========================================================= */

  function configurarQuestoes() {
    elemento("questoesContainer")?.addEventListener(
      "change",
      evento => {
        if (
          evento.target.id === "filtroConcursoQuestoes"
        ) {
          filtrosQuestoesAtivos.concurso =
            evento.target.value;

          renderizarQuestoes();
        }

        if (
          evento.target.id === "filtroDisciplina"
        ) {
          filtrosQuestoesAtivos.disciplina =
            evento.target.value;

          renderizarQuestoes();
        }
      }
    );

    elemento("questoesContainer")?.addEventListener(
      "click",
      responderQuestao
    );
  }

  function atualizarFiltrosQuestoes() {
    const filtroConcurso = elemento(
      "filtroConcursoQuestoes"
    );

    const filtroDisciplina = elemento(
      "filtroDisciplina"
    );

    if (!filtroConcurso || !filtroDisciplina) return;

    filtroConcurso.innerHTML =
      '<option value="">Todos os concursos</option>';

    dados.concursos.forEach(concurso => {
      const option = document.createElement("option");

      option.value = concurso.id;

      // Mostra nome e cargo para diferenciar concursos homônimos.
      option.textContent = obterRotuloConcurso(concurso);

      filtroConcurso.appendChild(option);
    });

    filtroConcurso.value = filtrosQuestoesAtivos.concurso;

    if (
      filtroConcurso.value !== filtrosQuestoesAtivos.concurso
    ) {
      filtrosQuestoesAtivos.concurso = "";
      filtroConcurso.value = "";
    }

    const disciplinas = [
      ...new Set(
        dados.questoes
          .map(questao => questao.disciplina)
          .filter(Boolean)
      )
    ].sort((a, b) => a.localeCompare(b, "pt-BR"));

    filtroDisciplina.innerHTML =
      '<option value="">Todas as disciplinas</option>';

    disciplinas.forEach(disciplina => {
      const option = document.createElement("option");

      option.value = disciplina;
      option.textContent = disciplina;

      filtroDisciplina.appendChild(option);
    });

    filtroDisciplina.value =
      filtrosQuestoesAtivos.disciplina;

    if (
      filtroDisciplina.value !== filtrosQuestoesAtivos.disciplina
    ) {
      filtrosQuestoesAtivos.disciplina = "";
      filtroDisciplina.value = "";
    }
  }

  function responderQuestao(evento) {
    const botao = evento.target.closest(
      "[data-responder-questao], [data-action='responder-questao']"
    );

    if (!botao) return;

    const id =
      botao.dataset.responderQuestao ||
      botao.dataset.questaoId ||
      botao.dataset.id;

    const alternativaInformada =
      botao.dataset.alternativa ??
      botao.dataset.resposta;

    if (
      id === undefined ||
      alternativaInformada === undefined
    ) {
      return;
    }

    const questao = dados.questoes.find(
      item => String(item.id) === String(id)
    );

    if (!questao || questao.respondida) return;

    const alternativa = Number(alternativaInformada);

    if (
      !Number.isInteger(alternativa) ||
      alternativa < 0 ||
      alternativa >= questao.alternativas.length
    ) {
      return;
    }

    if (!moduloDisponivel("ModuloQuestoes")) return;

    const resultado = ModuloQuestoes.responder?.(
      questao,
      alternativa
    );

    if (!resultado?.valido) return;

    questao.respondida = true;
    questao.respostaSelecionada = alternativa;

    dados.respostas[questao.id] = {
      selecionada: alternativa,
      correta: resultado.acertou,
      data: new Date().toISOString()
    };

    dados.historico.questoes =
      (Number(dados.historico.questoes) || 0) + 1;

    if (resultado.acertou) {
      dados.historico.acertos =
        (Number(dados.historico.acertos) || 0) + 1;
    }

    salvarDados();
    atualizarAplicacao();
  }

  /* =========================================================
     SIMULADOS
  ========================================================= */

  function configurarSimulados() {
    // Delegação: o botão é criado pelo módulo durante a renderização.
    elemento("simuladosContainer")?.addEventListener(
      "click",
      evento => {
        const botao = evento.target.closest("#novoSimulado");

        if (!botao) return;

        adicionarSimulado();
      }
    );
  }

  function adicionarSimulado() {
    const nome = prompt("Nome do simulado:");

    if (!nome?.trim()) return;

    const quantidadeInformada = prompt(
      "Quantidade de questões:",
      "20"
    );

    if (quantidadeInformada === null) return;

    const quantidade = Number(quantidadeInformada);

    if (
      !Number.isInteger(quantidade) ||
      quantidade < 1
    ) {
      alert("Informe uma quantidade válida de questões.");
      return;
    }

    const novoSimulado = {
      id: gerarId("simulado"),
      nome: nome.trim(),
      quantidade,
      dataCriacao: new Date().toISOString()
    };

    if (moduloDisponivel("ModuloSimulados")) {
      ModuloSimulados.adicionar?.(dados, novoSimulado);
    } else {
      dados.simulados.push(novoSimulado);
    }

    salvarDados();
    atualizarAplicacao();
  }

  /* =========================================================
     CRONOGRAMA
  ========================================================= */

  function configurarCronograma() {
    elemento("addAtividade")?.addEventListener(
      "click",
      adicionarAtividade
    );

    elemento("cronogramaContainer")?.addEventListener(
      "click",
      evento => {
        const concluir = evento.target.closest(
          "[data-concluir-atividade], [data-action='concluir-atividade']"
        );

        const remover = evento.target.closest(
          "[data-remover-atividade], [data-action='remover-atividade']"
        );

        if (concluir) {
          const id =
            concluir.dataset.concluirAtividade ||
            concluir.dataset.id;

          if (moduloDisponivel("ModuloCronograma")) {
            ModuloCronograma.concluir?.(dados, id);
          } else {
            const atividade = dados.atividades.find(
              item => String(item.id) === String(id)
            );

            if (atividade) {
              atividade.concluida = !atividade.concluida;
            }
          }

          salvarDados();
          atualizarAplicacao();
          return;
        }

        if (remover) {
          const id =
            remover.dataset.removerAtividade ||
            remover.dataset.id;

          if (!confirm("Deseja remover esta atividade?")) {
            return;
          }

          if (moduloDisponivel("ModuloCronograma")) {
            ModuloCronograma.remover?.(dados, id);
          } else {
            dados.atividades = dados.atividades.filter(
              item => String(item.id) !== String(id)
            );
          }

          salvarDados();
          atualizarAplicacao();
        }
      }
    );
  }

  function adicionarAtividade() {
    const titulo = prompt("Qual atividade deseja estudar?");

    if (!titulo?.trim()) return;

    const disciplina = prompt("Disciplina:") || "";
    const data = prompt("Data (AAAA-MM-DD):") || "";
    const horario = prompt("Horário (opcional):") || "";

    const novaAtividade = {
      id: gerarId("atividade"),
      titulo: titulo.trim(),
      disciplina: disciplina.trim(),
      data: data.trim(),
      horario: horario.trim(),
      concluida: false
    };

    if (moduloDisponivel("ModuloCronograma")) {
      ModuloCronograma.adicionar?.(dados, novaAtividade);
    } else {
      dados.atividades.push(novaAtividade);
    }

    salvarDados();
    atualizarAplicacao();
  }

  /* =========================================================
     FLASHCARDS
  ========================================================= */

  function configurarFlashcards() {
    // Delegação para o botão criado dinamicamente pelo módulo.
    elemento("flashcardsContainer")?.addEventListener(
      "click",
      evento => {
        const adicionar = evento.target.closest("#addFlashcard");

        if (adicionar) {
          adicionarFlashcard();
          return;
        }

        if (!moduloDisponivel("ModuloFlashcards")) return;

        if (evento.target.closest("#virarFlashcard")) {
          ModuloFlashcards.virar?.(dados.flashcards);
        }

        if (evento.target.closest("#flashcardAnterior")) {
          ModuloFlashcards.navegar?.(
            -1,
            dados.flashcards
          );
        }

        if (evento.target.closest("#flashcardProximo")) {
          ModuloFlashcards.navegar?.(
            1,
            dados.flashcards
          );
        }

        salvarDados();
      }
    );
  }

  function adicionarFlashcard() {
    const pergunta = prompt("Digite a pergunta:");

    if (!pergunta?.trim()) return;

    const resposta = prompt("Digite a resposta:");

    if (!resposta?.trim()) return;

    const novoFlashcard = {
      id: gerarId("flashcard"),
      pergunta: pergunta.trim(),
      resposta: resposta.trim()
    };

    if (moduloDisponivel("ModuloFlashcards")) {
      ModuloFlashcards.adicionar?.(dados, novoFlashcard);
    } else {
      dados.flashcards.push(novoFlashcard);
    }

    salvarDados();
    atualizarAplicacao();
  }

  /* =========================================================
     POMODORO
  ========================================================= */

  function configurarPomodoro() {
    if (timerInicializado) return;

    if (!moduloDisponivel("ModuloPomodoro")) return;

    if (
      typeof ModuloPomodoro.iniciarModulo !== "function"
    ) {
      console.warn(
        "O método iniciarModulo não foi encontrado no Pomodoro."
      );
      return;
    }

    document.addEventListener(
      "pomodoro:concluido",
      evento => {
        const segundos = Number(
          evento.detail?.segundos
        ) || 0;

        dados.historico.segundosEstudados =
          (Number(dados.historico.segundosEstudados) || 0) +
          segundos;

        salvarDados();
        atualizarAplicacao();
      }
    );

    ModuloPomodoro.iniciarModulo();

    timerInicializado = true;
  }

  /* =========================================================
     EXPORTAÇÃO E IMPORTAÇÃO
  ========================================================= */

  function configurarImportacaoExportacao() {
    elemento("btn-export-data")?.addEventListener(
      "click",
      exportarDados
    );

    elemento("input-import-data")?.addEventListener(
      "change",
      importarDados
    );
  }

  function exportarDados() {
    const arquivo = new Blob(
      [JSON.stringify(dados, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(arquivo);
    const link = document.createElement("a");

    link.href = url;
    link.download = `estudei-concurso-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  function importarDados(evento) {
    const arquivo = evento.target.files?.[0];

    if (!arquivo) return;

    const leitor = new FileReader();

    leitor.onload = () => {
      try {
        const importado = JSON.parse(leitor.result);

        if (
          !importado ||
          typeof importado !== "object" ||
          Array.isArray(importado)
        ) {
          throw new Error("Arquivo inválido.");
        }

        if (!confirm(
          "A importação substituirá os dados atuais. Deseja continuar?"
        )) {
          evento.target.value = "";
          return;
        }

        dados = {
          ...dados,
          ...importado,

          concursos: Array.isArray(importado.concursos)
            ? importado.concursos
            : dados.concursos,

          questoes: Array.isArray(importado.questoes)
            ? importado.questoes
            : dados.questoes,

          atividades: Array.isArray(importado.atividades)
            ? importado.atividades
            : dados.atividades,

          flashcards: Array.isArray(importado.flashcards)
            ? importado.flashcards
            : dados.flashcards,

          simulados: Array.isArray(importado.simulados)
            ? importado.simulados
            : dados.simulados,

          respostas:
            importado.respostas &&
            typeof importado.respostas === "object"
              ? importado.respostas
              : {},

          historico: {
            questoes: 0,
            acertos: 0,
            segundosEstudados: 0,
            ...(importado.historico || {})
          }
        };

        filtrosQuestoesAtivos.concurso = "";
        filtrosQuestoesAtivos.disciplina = "";

        salvarDados();
        atualizarAplicacao();

        alert("Dados importados com sucesso.");
      } catch (erro) {
        console.error("Erro na importação:", erro);
        alert("Não foi possível importar esse arquivo.");
      }

      evento.target.value = "";
    };

    leitor.onerror = () => {
      alert("Erro ao ler o arquivo.");
      evento.target.value = "";
    };

    leitor.readAsText(arquivo);
  }

  /* =========================================================
     INICIALIZAÇÃO GERAL
  ========================================================= */

  function iniciarAplicacao() {
    carregarDados();

    configurarData();
    configurarNavegacao();

    configurarConcursos();
    configurarQuestoes();
    configurarSimulados();
    configurarCronograma();
    configurarFlashcards();
    configurarImportacaoExportacao();

    atualizarAplicacao();

    console.log(
      "Estudei Concurso iniciado.",
      {
        concursos: dados.concursos.length,
        questoes: dados.questoes.length,
        simulados: dados.simulados.length,
        atividades: dados.atividades.length,
        flashcards: dados.flashcards.length
      }
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      iniciarAplicacao
    );
  } else {
    iniciarAplicacao();
  }

})();
