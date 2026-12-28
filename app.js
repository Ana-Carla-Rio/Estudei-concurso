/* =====================================================
   ESTUDEI CONCURSO
   Aplicação principal
===================================================== */

(() => {
  "use strict";

  const CHAVE_DADOS = "estudei_concurso_v1";

  let dados;
  let timerInicializado = false;

  /* =====================================================
     INICIALIZAÇÃO E ARMAZENAMENTO
  ===================================================== */

  function carregarDados() {
    dados = StorageService.carregar();

    dados.concursos ||= [];
    dados.questoes ||= [];
    dados.atividades ||= [];
    dados.flashcards ||= [];
    dados.simulados ||= [];

    dados.historico ||= {
      questoes: 0,
      acertos: 0,
      segundosEstudados: 0
    };

    // Completa a lista com os concursos iniciais.
    // Não remove concursos personalizados.
    ConcursosIniciais.forEach(concursoInicial => {
      const jaExiste = dados.concursos.some(concurso =>
        String(concurso.id) === String(concursoInicial.id)
      );

      if (!jaExiste) {
        dados.concursos.push({ ...concursoInicial });
      }
    });

    // Acrescenta questões iniciais sem duplicar.
    QuestoesIniciais.forEach(questaoInicial => {
      const jaExiste = dados.questoes.some(questao =>
        String(questao.id) === String(questaoInicial.id)
      );

      if (!jaExiste) {
        dados.questoes.push({ ...questaoInicial });
      }
    });

    // Importa o banco completo de questões.
    const banco = Array.isArray(window.BANCO_QUESTOES)
      ? window.BANCO_QUESTOES
      : [];

    const idsExistentes = new Set(
      dados.questoes.map(questao => String(questao.id))
    );

    let novasQuestoes = 0;

    banco.forEach(questao => {
      if (!questao.id) return;

      const id = String(questao.id);

      if (idsExistentes.has(id)) return;

      dados.questoes.push({ ...questao });

      idsExistentes.add(id);
      novasQuestoes++;
    });

    console.log("Banco de questões carregado:", {
      totalNoBanco: banco.length,
      novasQuestoes,
      totalNaAplicacao: dados.questoes.length
    });

    salvarDados();
  }

  function salvarDados() {
    const sucesso = StorageService.salvar(dados);

    if (!sucesso) {
      console.error("Não foi possível salvar os dados.");
    }

    return sucesso;
  }

  /* =====================================================
     NAVEGAÇÃO
  ===================================================== */

  function configurarNavegacao() {
    const botoes = document.querySelectorAll("[data-section]");

    botoes.forEach(botao => {
      botao.addEventListener("click", () => {
        const destino = botao.dataset.section;
        abrirSecao(destino);
      });
    });

    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");

    menuToggle?.addEventListener("click", () => {
      sidebar?.classList.toggle("open");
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
      }
    });
  }

  function abrirSecao(id) {
    const secoes = document.querySelectorAll(".page-section");
    const botoes = document.querySelectorAll(".nav-item");

    secoes.forEach(secao => {
      secao.classList.toggle("active", secao.id === id);
    });

    botoes.forEach(botao => {
      botao.classList.toggle(
        "active",
        botao.dataset.section === id
      );
    });

    const botaoAtivo = document.querySelector(
      `.nav-item[data-section="${id}"]`
    );

    const titulo = document.getElementById("pageTitle");

    if (titulo && botaoAtivo) {
      titulo.textContent = botaoAtivo.textContent.trim();
    }

    document.getElementById("sidebar")?.classList.remove("open");
  }

  /* =====================================================
     DATA ATUAL
  ===================================================== */

  function configurarData() {
    const elemento = document.getElementById("currentDate");

    if (!elemento) return;

    elemento.textContent = new Intl.DateTimeFormat("pt-BR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric"
    }).format(new Date());
  }

  /* =====================================================
     ATUALIZAÇÃO GERAL
  ===================================================== */

  function atualizarAplicacao() {
    ModuloDashboard.atualizar(dados);

    ModuloConcursos.renderizar(dados.concursos);

    atualizarFiltrosQuestoes();

    ModuloQuestoes.renderizar(
      dados.questoes,
      obterFiltrosQuestoes()
    );

    ModuloSimulados.renderizar(dados.simulados);

    ModuloCronograma.renderizar(dados.atividades);

    ModuloFlashcards.renderizar(dados.flashcards);

    ModuloProgresso.atualizar(dados);
  }

  /* =====================================================
     CONCURSOS
  ===================================================== */

  function configurarConcursos() {
    const botaoAdicionar = document.getElementById("addConcurso");

    botaoAdicionar?.addEventListener("click", adicionarConcurso);

    document.getElementById("buscaConcurso")?.addEventListener(
      "input",
      filtrarConcursos
    );

    document.getElementById("filtroPrioridade")?.addEventListener(
      "change",
      filtrarConcursos
    );

    document.getElementById("listaConcursos")?.addEventListener(
      "click",
      evento => {
        const botao = evento.target.closest(
          "[data-remover-concurso], [data-action='remover-concurso']"
        );

        if (!botao) return;

        const id =
          botao.dataset.removerConcurso ||
          botao.dataset.id;

        if (id === undefined) return;

        removerConcurso(id);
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

    const prioridade = prioridades.includes(prioridadeInformada)
      ? prioridadeInformada
      : "Média";

    ModuloConcursos.adicionar(dados, {
      nome: nome.trim(),
      orgao,
      cargo,
      banca,
      data,
      prioridade,
      status: "Em preparação"
    });

    salvarDados();
    atualizarAplicacao();
  }

  function removerConcurso(id) {
    const confirmar = confirm(
      "Deseja realmente remover este concurso?"
    );

    if (!confirmar) return;

    dados.concursos = dados.concursos.filter(
      concurso => String(concurso.id) !== String(id)
    );

    salvarDados();
    atualizarAplicacao();
  }

  function filtrarConcursos() {
    const busca = (
      document.getElementById("buscaConcurso")?.value || ""
    ).toLowerCase();

    const prioridade =
      document.getElementById("filtroPrioridade")?.value || "";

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
        !prioridade || concurso.prioridade === prioridade;

      return correspondeBusca && correspondePrioridade;
    });

    ModuloConcursos.renderizar(filtrados);
  }

  /* =====================================================
     QUESTÕES
  ===================================================== */

  function configurarQuestoes() {
    document.getElementById("filtroConcursoQuestoes")
      ?.addEventListener("change", () => {
        ModuloQuestoes.renderizar(
          dados.questoes,
          obterFiltrosQuestoes()
        );
      });

    document.getElementById("filtroDisciplina")
      ?.addEventListener("change", () => {
        ModuloQuestoes.renderizar(
          dados.questoes,
          obterFiltrosQuestoes()
        );
      });

    document.getElementById("questoesContainer")
      ?.addEventListener("click", responderQuestao);
  }

  function obterFiltrosQuestoes() {
    return {
      concurso:
        document.getElementById("filtroConcursoQuestoes")?.value || "",

      disciplina:
        document.getElementById("filtroDisciplina")?.value || ""
    };
  }

  function atualizarFiltrosQuestoes() {
    const filtroConcurso = document.getElementById(
      "filtroConcursoQuestoes"
    );

    const filtroDisciplina = document.getElementById(
      "filtroDisciplina"
    );

    if (!filtroConcurso || !filtroDisciplina) return;

    const concursoSelecionado = filtroConcurso.value;
    const disciplinaSelecionada = filtroDisciplina.value;

    filtroConcurso.innerHTML =
      '<option value="">Todos os concursos</option>';

    dados.concursos.forEach(concurso => {
      const option = document.createElement("option");

      option.value = concurso.id;
      option.textContent = concurso.nome;

      filtroConcurso.appendChild(option);
    });

    filtroConcurso.value = concursoSelecionado;

    const disciplinas = [
      ...new Set(
        dados.questoes
          .map(questao => questao.disciplina)
          .filter(Boolean)
      )
    ];

    filtroDisciplina.innerHTML =
      '<option value="">Todas as disciplinas</option>';

    disciplinas.forEach(disciplina => {
      const option = document.createElement("option");

      option.value = disciplina;
      option.textContent = disciplina;

      filtroDisciplina.appendChild(option);
    });

    filtroDisciplina.value = disciplinaSelecionada;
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

    if (id === undefined || alternativaInformada === undefined) {
      return;
    }

    const questao = dados.questoes.find(
      item => String(item.id) === String(id)
    );

    if (!questao || questao.respondida) return;

    const alternativa = Number(alternativaInformada);

    const resultado = ModuloQuestoes.responder(
      questao,
      alternativa
    );

    if (!resultado.valido) return;

    questao.respostaSelecionada = alternativa;

    dados.historico.questoes =
      (dados.historico.questoes || 0) + 1;

    if (resultado.acertou) {
      dados.historico.acertos =
        (dados.historico.acertos || 0) + 1;
    }

    salvarDados();

    const resultadoElemento = document.getElementById(
      `resultado-${questao.id}`
    );

    if (resultadoElemento) {
      resultadoElemento.textContent = resultado.acertou
        ? "Resposta correta! " + (resultado.explicacao || "")
        : "Resposta incorreta. " + (resultado.explicacao || "");

      resultadoElemento.classList.add(
        resultado.acertou ? "correto" : "incorreto"
      );
    }

    atualizarAplicacao();
  }

  /* =====================================================
     SIMULADOS
  ===================================================== */

  function configurarSimulados() {
    document.getElementById("novoSimulado")
      ?.addEventListener("click", adicionarSimulado);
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

    if (!Number.isInteger(quantidade) || quantidade < 1) {
      alert("Informe uma quantidade válida de questões.");
      return;
    }

    ModuloSimulados.adicionar(dados, {
      nome: nome.trim(),
      quantidade
    });

    salvarDados();
    atualizarAplicacao();
  }

  /* =====================================================
     CRONOGRAMA
  ===================================================== */

  function configurarCronograma() {
    document.getElementById("addAtividade")
      ?.addEventListener("click", adicionarAtividade);

    document.getElementById("cronogramaContainer")
      ?.addEventListener("click", evento => {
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

          ModuloCronograma.concluir(dados, id);

          salvarDados();
          atualizarAplicacao();
        }

        if (remover) {
          const id =
            remover.dataset.removerAtividade ||
            remover.dataset.id;

          const confirmar = confirm(
            "Deseja remover esta atividade?"
          );

          if (!confirmar) return;

          ModuloCronograma.remover(dados, id);

          salvarDados();
          atualizarAplicacao();
        }
      });
  }

  function adicionarAtividade() {
    const titulo = prompt("Qual atividade deseja estudar?");

    if (!titulo?.trim()) return;

    const disciplina = prompt("Disciplina:") || "";
    const data = prompt("Data (AAAA-MM-DD):") || "";
    const horario = prompt("Horário (opcional):") || "";

    ModuloCronograma.adicionar(dados, {
      titulo: titulo.trim(),
      disciplina,
      data,
      horario
    });

    salvarDados();
    atualizarAplicacao();
  }

  /* =====================================================
     FLASHCARDS
  ===================================================== */

  function configurarFlashcards() {
    document.getElementById("addFlashcard")
      ?.addEventListener("click", adicionarFlashcard);

    document.getElementById("flashcardsContainer")
      ?.addEventListener("click", evento => {
        if (evento.target.closest("#virarFlashcard")) {
          ModuloFlashcards.virar(dados.flashcards);
        }

        if (evento.target.closest("#flashcardAnterior")) {
          ModuloFlashcards.navegar(
            -1,
            dados.flashcards
          );
        }

        if (evento.target.closest("#flashcardProximo")) {
          ModuloFlashcards.navegar(
            1,
            dados.flashcards
          );
        }
      });
  }

  function adicionarFlashcard() {
    const pergunta = prompt("Digite a pergunta:");

    if (!pergunta?.trim()) return;

    const resposta = prompt("Digite a resposta:");

    if (!resposta?.trim()) return;

    ModuloFlashcards.adicionar(dados, {
      pergunta: pergunta.trim(),
      resposta: resposta.trim()
    });

    salvarDados();
    atualizarAplicacao();
  }

  /* =====================================================
     POMODORO
  ===================================================== */

  function configurarPomodoro() {
    if (timerInicializado) return;

    ModuloPomodoro.iniciarModulo();

    timerInicializado = true;

    document.addEventListener(
      "pomodoro:concluido",
      evento => {
        const segundos = Number(evento.detail?.segundos) || 0;

        dados.historico.segundosEstudados =
          (dados.historico.segundosEstudados || 0) + segundos;

        salvarDados();
        atualizarAplicacao();
      }
    );
  }

  /* =====================================================
     INICIALIZAÇÃO GERAL
  ===================================================== */

  function iniciarAplicacao() {
    carregarDados();

    configurarData();
    configurarNavegacao();

    configurarConcursos();
    configurarQuestoes();
    configurarSimulados();
    configurarCronograma();
    configurarFlashcards();
    configurarPomodoro();

    atualizarAplicacao();

    console.log("Estudei Concurso iniciado com sucesso.");
  }

  iniciarAplicacao();

})();
