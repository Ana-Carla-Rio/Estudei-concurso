
/* =========================================================
   ESTUDEI CONCURSO
   APLICAÇÃO PRINCIPAL
========================================================= */

(() => {
  "use strict";

  const CHAVE_DADOS = "estudei_concurso_v1";

  let dados = {};
  let timerInicializado = false;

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

  function obterRotuloConcurso(concurso) {
    const nome = concurso.nome || concurso.orgao || concurso.id;
    const cargo = concurso.cargo || "";

    return cargo ? `${nome} — ${cargo}` : nome;
  }

  function normalizarArray(valor) {
    return Array.isArray(valor) ? valor : [];
  }

  /* =========================================================
     ARMAZENAMENTO
  ========================================================= */

  function carregarDados() {
    let dadosCarregados = null;

    try {
      if (window.StorageService?.carregar) {
        dadosCarregados = window.StorageService.carregar();
      }
    } catch (erro) {
      console.warn(
        "Erro no StorageService. Tentando localStorage:",
        erro
      );
    }

    if (
      !dadosCarregados ||
      typeof dadosCarregados !== "object" ||
      Array.isArray(dadosCarregados)
    ) {
      try {
        const salvo = localStorage.getItem(CHAVE_DADOS);
        dadosCarregados = salvo ? JSON.parse(salvo) : {};
      } catch (erro) {
        console.error("Erro ao carregar dados:", erro);
        dadosCarregados = {};
      }
    }

    dados = dadosCarregados;

    dados.concursos = normalizarArray(dados.concursos);
    dados.questoes = normalizarArray(dados.questoes);
    dados.atividades = normalizarArray(dados.atividades);
    dados.flashcards = normalizarArray(dados.flashcards);
    dados.simulados = normalizarArray(dados.simulados);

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

  function salvarDados() {
    const conteudo = JSON.stringify(dados);

    try {
      if (window.StorageService?.salvar) {
        const resultado = window.StorageService.salvar(dados);

        if (resultado !== false) {
          return true;
        }
      }
    } catch (erro) {
      console.warn(
        "StorageService falhou. Tentando localStorage:",
        erro
      );
    }

    try {
      localStorage.setItem(CHAVE_DADOS, conteudo);
      return true;
    } catch (erro) {
      console.error("Erro ao salvar os dados:", erro);

      alert(
        "Não foi possível salvar os dados neste dispositivo. " +
        "Verifique o armazenamento do navegador."
      );

      return false;
    }
  }

  function carregarConcursosIniciais() {
    const iniciais = Array.isArray(window.ConcursosIniciais)
      ? window.ConcursosIniciais
      : normalizarArray(window.CONCURSOS_ALVO);

    iniciais.forEach(item => {
      const existe = dados.concursos.some(
        concurso => String(concurso.id) === String(item.id)
      );

      if (!existe) {
        dados.concursos.push({ ...item });
      }
    });
  }

  function carregarFlashcardsIniciais() {
    normalizarArray(window.FLASHCARDS_INICIAIS).forEach(item => {
      const existe = dados.flashcards.some(
        card => String(card.id) === String(item.id)
      );

      if (!existe) {
        dados.flashcards.push({ ...item });
      }
    });
  }

  function obterIndiceCorreto(questao) {
    if (window.ModuloQuestoes?.obterIndiceCorreto) {
      return window.ModuloQuestoes.obterIndiceCorreto(questao);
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
    const banco = normalizarArray(window.BANCO_QUESTOES);

    banco.forEach(original => {
      const existe = dados.questoes.some(
        questao => String(questao.id) === String(original.id)
      );

      if (existe) return;

      const alternativas = Array.isArray(original.alternativas)
        ? original.alternativas
        : normalizarArray(original.opcoes);

      const preparada = {
        ...original,
        alternativas
      };

      const indiceCorreto = obterIndiceCorreto(preparada);

      if (
        !Number.isInteger(indiceCorreto) ||
        indiceCorreto < 0 ||
        indiceCorreto >= alternativas.length
      ) {
        console.error(
          "Questão ignorada por gabarito inválido:",
          original.id
        );
        return;
      }

      dados.questoes.push({
        ...preparada,
        correta: indiceCorreto,
        respondida: false,
        respostaSelecionada: null
      });
    });
  }

  /* =========================================================
     NAVEGAÇÃO
  ========================================================= */

  function configurarNavegacao() {
    document.querySelectorAll("[data-section]").forEach(botao => {
      botao.addEventListener("click", evento => {
        evento.preventDefault();
        abrirSecao(botao.dataset.section);
      });
    });

    const menuToggle = elemento("menuToggle");

    const sidebar =
      elemento("sidebar") || elemento("gmailSidebar");

    menuToggle?.addEventListener("click", evento => {
      evento.preventDefault();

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
      elemento("sidebar") || elemento("gmailSidebar");

    sidebar?.classList.remove("open");

    elemento("menuToggle")?.setAttribute(
      "aria-expanded",
      "false"
    );

    atualizarSecao(id);
  }

  function atualizarSecao(id) {
    const acoes = {
      dashboard: atualizarDashboard,
      concursos: renderizarConcursos,
      questoes: renderizarQuestoes,
      simulados: renderizarSimulados,
      cronograma: renderizarCronograma,
      flashcards: renderizarFlashcards,
      progresso: atualizarProgresso,
      pomodoro: configurarPomodoro
    };

    acoes[id]?.();
  }

  /* =========================================================
     DATA E RENDERIZAÇÃO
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
    window.ModuloDashboard?.atualizar?.(dados);
  }

  function renderizarConcursos(lista = dados.concursos) {
    window.ModuloConcursos?.renderizar?.(lista);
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
    window.ModuloSimulados?.renderizar?.(dados.simulados);
  }

  function renderizarCronograma() {
    window.ModuloCronograma?.renderizar?.(dados.atividades);
  }

  function renderizarFlashcards() {
    window.ModuloFlashcards?.renderizar?.(dados.flashcards);
  }

  function atualizarProgresso() {
    window.ModuloProgresso?.atualizar?.(dados);
  }

  /* =========================================================
     CONCURSOS
  ========================================================= */

  function configurarConcursos() {
    elemento("addConcurso")?.addEventListener(
      "click",
      evento => {
        evento.preventDefault();
        adicionarConcurso();
      }
    );

    elemento("acaoPrincipal")?.addEventListener(
      "click",
      evento => {
        evento.preventDefault();
        adicionarConcurso();
      }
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

        evento.preventDefault();

        const id =
          botao.dataset.removerConcurso || botao.dataset.id;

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

    const informada = prompt(
      "Prioridade: Alta, Média ou Baixa",
      "Média"
    );

    const prioridade = ["Alta", "Média", "Baixa"].includes(informada)
      ? informada
      : "Média";

    const novo = {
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

    if (window.ModuloConcursos?.adicionar) {
      const adicionado = ModuloConcursos.adicionar(dados, novo);

      if (!adicionado) {
        alert("Este concurso já está cadastrado.");
        return;
      }
    } else {
      dados.concursos.push(novo);
    }

    if (salvarDados()) {
      atualizarAplicacao();
    }
  }

  function removerConcurso(id) {
    if (!confirm("Deseja realmente remover este concurso?")) {
      return;
    }

    const anteriores = [...dados.concursos];

    if (window.ModuloConcursos?.remover) {
      ModuloConcursos.remover(dados, id);
    } else {
      dados.concursos = dados.concursos.filter(
        item => String(item.id) !== String(id)
      );
    }

    if (!salvarDados()) {
      dados.concursos = anteriores;
    }

    atualizarAplicacao();
  }

  function filtrarConcursos() {
    const busca = (
      elemento("buscaConcurso")?.value || ""
    ).toLowerCase();

    const prioridade =
      elemento("filtroPrioridade")?.value || "";

    const filtrados = dados.concursos.filter(concurso => {
      const texto = [
        concurso.nome,
        concurso.orgao,
        concurso.cargo,
        concurso.banca
      ].join(" ").toLowerCase();

      return texto.includes(busca) &&
        (!prioridade || concurso.prioridade === prioridade);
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
        if (evento.target.id === "filtroConcursoQuestoes") {
          filtrosQuestoesAtivos.concurso = evento.target.value;
          renderizarQuestoes();
        }

        if (evento.target.id === "filtroDisciplina") {
          filtrosQuestoesAtivos.disciplina = evento.target.value;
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
    const filtroConcurso = elemento("filtroConcursoQuestoes");
    const filtroDisciplina = elemento("filtroDisciplina");

    if (!filtroConcurso || !filtroDisciplina) return;

    filtroConcurso.innerHTML =
      '<option value="">Todos os concursos</option>';

    dados.concursos.forEach(concurso => {
      const option = document.createElement("option");

      option.value = concurso.id;
      option.textContent = obterRotuloConcurso(concurso);

      filtroConcurso.appendChild(option);
    });

    filtroConcurso.value = filtrosQuestoesAtivos.concurso;

    if (filtroConcurso.value !== filtrosQuestoesAtivos.concurso) {
      filtrosQuestoesAtivos.concurso = "";
      filtroConcurso.value = "";
    }

    const disciplinas = [
      ...new Set(
        dados.questoes.map(q => q.disciplina).filter(Boolean)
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

    filtroDisciplina.value = filtrosQuestoesAtivos.disciplina;

    if (filtroDisciplina.value !== filtrosQuestoesAtivos.disciplina) {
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

    const informada =
      botao.dataset.alternativa ?? botao.dataset.resposta;

    if (id === undefined || informada === undefined) return;

    const questao = dados.questoes.find(
      item => String(item.id) === String(id)
    );

    if (!questao || questao.respondida) return;

    const alternativa = Number(informada);

    if (
      !Number.isInteger(alternativa) ||
      alternativa < 0 ||
      alternativa >= questao.alternativas.length
    ) {
      return;
    }

    if (!window.ModuloQuestoes?.responder) return;

    const resultado = ModuloQuestoes.responder(
      questao,
      alternativa
    );

    if (!resultado?.valido) return;

    const estadoAnterior = {
      respondida: questao.respondida,
      respostaSelecionada: questao.respostaSelecionada,
      historico: { ...dados.historico },
      resposta: dados.respostas[questao.id]
    };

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

    if (!salvarDados()) {
      questao.respondida = estadoAnterior.respondida;
      questao.respostaSelecionada =
        estadoAnterior.respostaSelecionada;

      dados.historico = estadoAnterior.historico;

      if (estadoAnterior.resposta) {
        dados.respostas[questao.id] = estadoAnterior.resposta;
      } else {
        delete dados.respostas[questao.id];
      }
    }

    atualizarAplicacao();
  }

  /* =========================================================
     SIMULADOS
  ========================================================= */

  function configurarSimulados() {
    elemento("simuladosContainer")?.addEventListener(
      "click",
      evento => {
        const botao = evento.target.closest("#novoSimulado");

        if (!botao) return;

        evento.preventDefault();
        adicionarSimulado();
      }
    );
  }

  function adicionarSimulado() {
    const nome = prompt("Nome do simulado:");

    if (!nome?.trim()) return;

    const informada = prompt("Quantidade de questões:", "20");

    if (informada === null) return;

    const quantidade = Number(informada);

    if (!Number.isInteger(quantidade) || quantidade < 1) {
      alert("Informe uma quantidade válida de questões.");
      return;
    }

    const novo = {
      id: gerarId("simulado"),
      nome: nome.trim(),
      quantidade,
      dataCriacao: new Date().toISOString()
    };

    if (window.ModuloSimulados?.adicionar) {
      ModuloSimulados.adicionar(dados, novo);
    } else {
      dados.simulados.push(novo);
    }

    if (salvarDados()) {
      atualizarAplicacao();
    }
  }

  /* =========================================================
     CRONOGRAMA
  ========================================================= */

  function configurarCronograma() {
    const container = elemento("cronogramaContainer");

    if (!container || container.dataset.cronogramaIntegrado === "1") {
      return;
    }

    container.dataset.cronogramaIntegrado = "1";

    // Atualizar semana.
    container.addEventListener("cronograma:refresh", () => {
      renderizarCronograma();
    });

    // Salvar ou editar atividade.
    container.addEventListener("cronograma:save", evento => {
      const formulario = evento.detail || {};

      const titulo = String(formulario.titulo || "").trim();
      const data = String(formulario.data || "").trim();

      if (!titulo || !data) {
        alert("Preencha o título e a data da atividade.");
        return;
      }

      const id = formulario.id || gerarId("atividade");

      const indice = dados.atividades.findIndex(
        atividade => String(atividade.id) === String(id)
      );

      const atividadeAnterior =
        indice >= 0
          ? { ...dados.atividades[indice] }
          : null;

      const atividade = {
        id,
        titulo,
        concurso: String(formulario.concurso || "").trim(),
        disciplina: String(formulario.disciplina || "").trim(),
        data,
        horario: String(formulario.horario || ""),
        duracao: Number(formulario.duracao) || 0,
        observacoes: String(formulario.observacoes || "").trim(),
        concluida: atividadeAnterior
          ? Boolean(atividadeAnterior.concluida)
          : false,
        criadaEm: atividadeAnterior?.criadaEm ||
          new Date().toISOString()
      };

      if (indice >= 0) {
        dados.atividades[indice] = atividade;
      } else {
        dados.atividades.push(atividade);
      }

      const salvou = salvarDados();

      if (!salvou) {
        if (indice >= 0) {
          dados.atividades[indice] = atividadeAnterior;
        } else {
          dados.atividades = dados.atividades.filter(
            item => String(item.id) !== String(id)
          );
        }

        renderizarCronograma();
        return;
      }

      renderizarCronograma();
    });

    // Concluir ou reabrir atividade.
    container.addEventListener("cronograma:toggle", evento => {
      const id = evento.detail?.id;

      if (id === undefined) return;

      const atividade = dados.atividades.find(
        item => String(item.id) === String(id)
      );

      if (!atividade) return;

      const estadoAnterior = atividade.concluida;

      atividade.concluida = !atividade.concluida;

      if (!salvarDados()) {
        atividade.concluida = estadoAnterior;
      }

      renderizarCronograma();
    });

    // Excluir atividade.
    container.addEventListener("cronograma:delete", evento => {
      const id = evento.detail?.id;

      if (id === undefined) return;

      if (!confirm("Deseja excluir esta atividade?")) return;

      const atividadesAnteriores = [...dados.atividades];

      dados.atividades = dados.atividades.filter(
        atividade => String(atividade.id) !== String(id)
      );

      if (!salvarDados()) {
        dados.atividades = atividadesAnteriores;
      }

      renderizarCronograma();
    });
  }

  /* =========================================================
     FLASHCARDS
  ========================================================= */

  function configurarFlashcards() {
    const container = elemento("flashcardsContainer");

    if (!container) return;

    container.addEventListener("click", evento => {
      if (evento.target.closest("#addFlashcard")) {
        evento.preventDefault();
        adicionarFlashcard();
        return;
      }

      if (evento.target.closest("#virarFlashcard")) {
        evento.preventDefault();
        window.ModuloFlashcards?.virar?.(dados.flashcards);
        return;
      }

      if (evento.target.closest("#flashcardAnterior")) {
        evento.preventDefault();
        window.ModuloFlashcards?.navegar?.(-1, dados.flashcards);
        return;
      }

      if (evento.target.closest("#flashcardProximo")) {
        evento.preventDefault();
        window.ModuloFlashcards?.navegar?.(1, dados.flashcards);
      }
    });
  }

  function adicionarFlashcard() {
    const pergunta = prompt("Digite a pergunta:");

    if (!pergunta?.trim()) return;

    const resposta = prompt("Digite a resposta:");

    if (!resposta?.trim()) return;

    const disciplina = prompt("Disciplina (opcional):") || "";

    const novo = {
      id: gerarId("flashcard"),
      disciplina: disciplina.trim() || "Revisão geral",
      pergunta: pergunta.trim(),
      resposta: resposta.trim()
    };

    if (window.ModuloFlashcards?.adicionar) {
      ModuloFlashcards.adicionar(dados, novo);
    } else {
      dados.flashcards.push(novo);
    }

    if (salvarDados()) {
      renderizarFlashcards();
    }
  }

  /* =========================================================
     POMODORO
  ========================================================= */

  function configurarPomodoro() {
    if (timerInicializado) return;

    if (window.ModuloPomodoro?.iniciarModulo) {
      ModuloPomodoro.iniciarModulo();
      timerInicializado = true;
    }

    document.addEventListener("pomodoro:concluido", evento => {
      const segundos = Number(evento.detail?.segundos) || 0;
      const modo = evento.detail?.modo;

      if (modo !== "estudo" || segundos <= 0) return;

      dados.historico.segundosEstudados =
        (Number(dados.historico.segundosEstudados) || 0) +
        segundos;

      if (salvarDados()) {
        atualizarDashboard();
        atualizarProgresso();
      }
    });
  }

  /* =========================================================
     IMPORTAÇÃO E EXPORTAÇÃO
  ========================================================= */

  function configurarImportacaoExportacao() {
    elemento("btn-export-data")?.addEventListener(
      "click",
      evento => {
        evento.preventDefault();
        exportarDados();
      }
    );

    elemento("input-import-data")?.addEventListener(
      "change",
      importarDados
    );
  }

  function exportarDados() {
    const conteudo = JSON.stringify(dados, null, 2);

    const arquivo = new Blob(
      [conteudo],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(arquivo);
    const link = document.createElement("a");

    link.href = url;

    link.download = `estudei-concurso-backup-${new Date()
      .toISOString().slice(0, 10)}.json`;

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
          throw new Error("Estrutura inválida.");
        }

        const confirmado = confirm(
          "A importação substituirá os dados atuais. Deseja continuar?"
        );

        if (!confirmado) return;

        const dadosAnteriores = dados;

        dados = {
          concursos: normalizarArray(importado.concursos),
          questoes: normalizarArray(importado.questoes),
          atividades: normalizarArray(importado.atividades),
          flashcards: normalizarArray(importado.flashcards),
          simulados: normalizarArray(importado.simulados),
          respostas: importado.respostas || {},
          historico: {
            questoes: 0,
            acertos: 0,
            segundosEstudados: 0,
            ...(importado.historico || {})
          }
        };

        if (salvarDados()) {
          atualizarAplicacao();
          alert("Dados importados com sucesso.");
        } else {
          dados = dadosAnteriores;
          atualizarAplicacao();
        }
      } catch (erro) {
        console.error("Erro na importação:", erro);

        alert(
          "Não foi possível importar o arquivo. Verifique o JSON."
        );
      } finally {
        evento.target.value = "";
      }
    };

    leitor.readAsText(arquivo);
  }

  /* =========================================================
     INICIALIZAÇÃO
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
    configurarPomodoro();
    configurarImportacaoExportacao();

    atualizarAplicacao();

    const secaoInicial =
      document.querySelector(".page-section.active")?.id ||
      "dashboard";

    abrirSecao(secaoInicial);

    console.log("Estudei Concurso iniciado.");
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
