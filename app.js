
/* =========================================================
   ESTUDEI CONCURSO
   MÓDULO DE FLASHCARDS
========================================================= */

window.ModuloFlashcards = (() => {
  "use strict";

  let indiceAtual = 0;
  let respostaVisivel = false;

  /* =======================================================
     UTILITÁRIOS
  ======================================================= */

  function escaparHtml(texto) {
    return String(texto ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function obterContainer() {
    return document.getElementById("flashcardsContainer");
  }

  function obterLista(flashcards) {
    return Array.isArray(flashcards) ? flashcards : [];
  }

  /* =======================================================
     RENDERIZAÇÃO
  ======================================================= */

  function renderizar(flashcards = []) {
    const container = obterContainer();

    if (!container) return;

    const lista = obterLista(flashcards);

    if (!lista.length) {
      indiceAtual = 0;
      respostaVisivel = false;

      container.innerHTML = `
        <div class="flashcards-pagina">

          <header class="flashcards-header">
            <span class="flashcards-eyebrow">
              REVISÃO INTELIGENTE
            </span>

            <h2>Flashcards</h2>

            <p>
              Revise conceitos importantes e fortaleça
              sua memorização.
            </p>
          </header>

          <div class="flashcards-vazio">
            <h3>Nenhum flashcard cadastrado</h3>

            <p>
              Cadastre seu primeiro cartão para começar
              a estudar.
            </p>

            <button
              type="button"
              class="btn-primary"
              id="addFlashcard"
            >
              + Criar flashcard
            </button>
          </div>

        </div>
      `;

      return;
    }

    if (indiceAtual >= lista.length) {
      indiceAtual = lista.length - 1;
    }

    if (indiceAtual < 0) {
      indiceAtual = 0;
    }

    const atual = lista[indiceAtual];

    const pergunta = escaparHtml(atual.pergunta);
    const resposta = escaparHtml(atual.resposta);
    const disciplina = escaparHtml(
      atual.disciplina || "Geral"
    );

    container.innerHTML = `
      <div class="flashcards-pagina">

        <header class="flashcards-header">

          <div>
            <span class="flashcards-eyebrow">
              REVISÃO INTELIGENTE
            </span>

            <h2>Flashcards</h2>

            <p>
              Teste sua memória e revise os conteúdos
              dos concursos.
            </p>
          </div>

          <button
            type="button"
            class="btn-primary"
            id="addFlashcard"
          >
            + Novo flashcard
          </button>

        </header>

        <section class="flashcards-resumo">

          <div class="flashcard-indicador">
            <span>Total de cartões</span>
            <strong>${lista.length}</strong>
          </div>

          <div class="flashcard-indicador">
            <span>Cartão atual</span>
            <strong>${indiceAtual + 1}</strong>
          </div>

        </section>

        <section class="flashcard-estudo">

          <div class="flashcard-topo">

            <span class="flashcard-disciplina">
              ${disciplina}
            </span>

            <span class="flashcard-posicao">
              ${indiceAtual + 1} de ${lista.length}
            </span>

          </div>

          <div
            class="flashcard-cartao ${respostaVisivel ? "virado" : ""}"
            aria-live="polite"
          >

            <span class="flashcard-legenda">
              ${respostaVisivel ? "RESPOSTA" : "PERGUNTA"}
            </span>

            <div class="flashcard-texto">
              ${respostaVisivel ? resposta : pergunta}
            </div>

            <p class="flashcard-instrucao">
              ${
                respostaVisivel
                  ? "Revise o conteúdo e avance para o próximo cartão."
                  : "Tente responder mentalmente antes de revelar."
              }
            </p>

          </div>

          <div class="flashcard-acoes">

            <button
              type="button"
              class="btn-primary"
              id="virarFlashcard"
            >
              ${respostaVisivel ? "Ver pergunta" : "Revelar resposta"}
            </button>

          </div>

          <div class="flashcard-navegacao">

            <button
              type="button"
              class="btn-secondary"
              id="flashcardAnterior"
              ${indiceAtual === 0 ? "disabled" : ""}
            >
              ← Anterior
            </button>

            <button
              type="button"
              class="btn-secondary"
              id="flashcardProximo"
              ${indiceAtual === lista.length - 1 ? "disabled" : ""}
            >
              Próximo →
            </button>

          </div>

          <div class="flashcard-progresso">

            <div class="flashcard-progresso-trilho">
              <span
                style="width: ${((indiceAtual + 1) / lista.length) * 100}%"
              ></span>
            </div>

            <p>
              Cartão ${indiceAtual + 1} de ${lista.length}
            </p>

          </div>

        </section>

      </div>
    `;
  }

  /* =======================================================
     VIRAR CARTÃO
  ======================================================= */

  function virar(flashcards = []) {
    const lista = obterLista(flashcards);

    if (!lista.length) return;

    respostaVisivel = !respostaVisivel;

    renderizar(lista);
  }

  /* =======================================================
     NAVEGAR ENTRE CARTÕES
  ======================================================= */

  function navegar(direcao, flashcards = []) {
    const lista = obterLista(flashcards);

    if (!lista.length) return;

    const proximoIndice = indiceAtual + Number(direcao);

    if (
      !Number.isInteger(proximoIndice) ||
      proximoIndice < 0 ||
      proximoIndice >= lista.length
    ) {
      return;
    }

    indiceAtual = proximoIndice;
    respostaVisivel = false;

    renderizar(lista);
  }

  /* =======================================================
     ADICIONAR FLASHCARD
  ======================================================= */

  function adicionar(dados, novoFlashcard) {
    if (!dados || !novoFlashcard) return false;

    if (!Array.isArray(dados.flashcards)) {
      dados.flashcards = [];
    }

    const pergunta = String(
      novoFlashcard.pergunta || ""
    ).trim();

    const resposta = String(
      novoFlashcard.resposta || ""
    ).trim();

    if (!pergunta || !resposta) {
      return false;
    }

    dados.flashcards.push({
      ...novoFlashcard,
      pergunta,
      resposta,
      disciplina: String(
        novoFlashcard.disciplina || "Geral"
      ).trim()
    });

    indiceAtual = dados.flashcards.length - 1;
    respostaVisivel = false;

    return true;
  }

  /* =======================================================
     API PÚBLICA
  ======================================================= */

  return {
    renderizar,
    virar,
    navegar,
    adicionar
  };

})();
