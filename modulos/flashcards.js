
/* =========================================================
   ESTUDEI CONCURSO
   MÓDULO DE FLASHCARDS
========================================================= */

window.ModuloFlashcards = (() => {
  "use strict";

  let indiceAtual = 0;
  let respostaVisivel = false;

  /* =========================================================
     UTILITÁRIOS
  ========================================================= */

  function elemento(id) {
    return document.getElementById(id);
  }

  function escaparHTML(valor) {
    return String(valor ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function obterContainer() {
    return elemento("flashcardsContainer");
  }

  function normalizarTexto(valor) {
    return String(valor ?? "").trim();
  }

  /* =========================================================
     RENDERIZAÇÃO
  ========================================================= */

  function renderizar(flashcards = []) {
    const container = obterContainer();

    if (!container) return;

    if (!Array.isArray(flashcards)) {
      flashcards = [];
    }

    if (flashcards.length === 0) {
      indiceAtual = 0;
      respostaVisivel = false;

      renderizarVazio(container);
      return;
    }

    if (indiceAtual >= flashcards.length) {
      indiceAtual = flashcards.length - 1;
    }

    if (indiceAtual < 0) {
      indiceAtual = 0;
    }

    const flashcard = flashcards[indiceAtual];

    container.innerHTML = `
      <div class="flashcards-header">
        <div>
          <span class="section-eyebrow">
            REVISÃO E MEMORIZAÇÃO
          </span>

          <h2>Flashcards</h2>

          <p>
            Teste seus conhecimentos e revise os conteúdos
            dos seus concursos.
          </p>
        </div>

        <button
          type="button"
          class="btn-primary"
          id="addFlashcard"
        >
          <span aria-hidden="true">+</span>
          Novo flashcard
        </button>
      </div>

      <div class="flashcards-summary">
        <div class="flashcards-summary-item">
          <span class="summary-label">Total de cartões</span>
          <strong>${flashcards.length}</strong>
        </div>

        <div class="flashcards-summary-item">
          <span class="summary-label">Cartão atual</span>
          <strong>${indiceAtual + 1} de ${flashcards.length}</strong>
        </div>
      </div>

      <div class="flashcards-progress">
        <div
          class="flashcards-progress-bar"
          style="width: ${((indiceAtual + 1) / flashcards.length) * 100}%"
        ></div>
      </div>

      <div class="flashcard-area">

        <div class="flashcard-category">
          ${escaparHTML(
            flashcard.disciplina || "Revisão geral"
          )}
        </div>

        <div
          class="flashcard ${respostaVisivel ? "is-flipped" : ""}"
          id="flashcardPrincipal"
        >

          <div class="flashcard-content">

            <span class="flashcard-label">
              ${respostaVisivel ? "RESPOSTA" : "PERGUNTA"}
            </span>

            <div
              class="flashcard-text"
              aria-live="polite"
            >
              ${
                respostaVisivel
                  ? escaparHTML(flashcard.resposta)
                  : escaparHTML(flashcard.pergunta)
              }
            </div>

            <span class="flashcard-hint">
              ${
                respostaVisivel
                  ? "Confira o conteúdo e avance para o próximo cartão."
                  : "Tente responder mentalmente antes de revelar."
              }
            </span>

          </div>

        </div>

        <button
          type="button"
          class="btn-secondary flashcard-flip-button"
          id="virarFlashcard"
        >
          ${respostaVisivel ? "Ver pergunta" : "Revelar resposta"}
        </button>

        <div class="flashcard-navigation">

          <button
            type="button"
            class="btn-secondary"
            id="flashcardAnterior"
            ${indiceAtual === 0 ? "disabled" : ""}
          >
            ← Anterior
          </button>

          <span class="flashcard-counter">
            ${indiceAtual + 1} / ${flashcards.length}
          </span>

          <button
            type="button"
            class="btn-secondary"
            id="flashcardProximo"
            ${indiceAtual === flashcards.length - 1 ? "disabled" : ""}
          >
            Próximo →
          </button>

        </div>

      </div>
    `;

    aplicarEstilos();
  }

  /* =========================================================
     ESTADO VAZIO
  ========================================================= */

  function renderizarVazio(container) {
    container.innerHTML = `
      <div class="flashcards-header">
        <div>
          <span class="section-eyebrow">
            REVISÃO E MEMORIZAÇÃO
          </span>

          <h2>Flashcards</h2>

          <p>
            Crie cartões para revisar os conteúdos estudados.
          </p>
        </div>

        <button
          type="button"
          class="btn-primary"
          id="addFlashcard"
        >
          + Novo flashcard
        </button>
      </div>

      <div class="flashcards-empty">

        <div class="flashcards-empty-icon">
          <span aria-hidden="true">▤</span>
        </div>

        <h3>Nenhum flashcard cadastrado</h3>

        <p>
          Adicione sua primeira pergunta e resposta
          para começar a estudar.
        </p>

        <button
          type="button"
          class="btn-primary"
          id="addFlashcard"
        >
          Criar primeiro flashcard
        </button>

      </div>
    `;

    aplicarEstilos();
  }

  /* =========================================================
     VIRAR CARTÃO
  ========================================================= */

  function virar(flashcards = []) {
    if (!Array.isArray(flashcards) || flashcards.length === 0) {
      return;
    }

    respostaVisivel = !respostaVisivel;

    renderizar(flashcards);
  }

  /* =========================================================
     NAVEGAÇÃO
  ========================================================= */

  function navegar(direcao, flashcards = []) {
    if (!Array.isArray(flashcards) || flashcards.length === 0) {
      return;
    }

    const proximoIndice = indiceAtual + Number(direcao);

    if (
      !Number.isInteger(proximoIndice) ||
      proximoIndice < 0 ||
      proximoIndice >= flashcards.length
    ) {
      return;
    }

    indiceAtual = proximoIndice;
    respostaVisivel = false;

    renderizar(flashcards);
  }

  /* =========================================================
     ADICIONAR FLASHCARD
  ========================================================= */

  function adicionar(dados, novoFlashcard) {
    if (!dados || !novoFlashcard) {
      return false;
    }

    if (!Array.isArray(dados.flashcards)) {
      dados.flashcards = [];
    }

    const pergunta = normalizarTexto(
      novoFlashcard.pergunta
    );

    const resposta = normalizarTexto(
      novoFlashcard.resposta
    );

    const disciplina = normalizarTexto(
      novoFlashcard.disciplina
    );

    if (!pergunta || !resposta) {
      alert("Preencha a pergunta e a resposta.");
      return false;
    }

    const existe = dados.flashcards.some(flashcard =>
      normalizarTexto(flashcard.pergunta).toLowerCase() ===
        pergunta.toLowerCase() &&
      normalizarTexto(flashcard.resposta).toLowerCase() ===
        resposta.toLowerCase()
    );

    if (existe) {
      alert("Este flashcard já está cadastrado.");
      return false;
    }

    const flashcard = {
      id: novoFlashcard.id ||
        `flashcard-${Date.now()}`,

      disciplina: disciplina || "Revisão geral",

      pergunta,
      resposta,

      criadoEm: new Date().toISOString()
    };

    dados.flashcards.push(flashcard);

    indiceAtual = dados.flashcards.length - 1;
    respostaVisivel = false;

    return true;
  }

  /* =========================================================
     ESTILIZAÇÃO COMPLEMENTAR
  ========================================================= */

  function aplicarEstilos() {
    if (elemento("estilosFlashcards")) return;

    const estilos = document.createElement("style");

    estilos.id = "estilosFlashcards";

    estilos.textContent = `
      .flashcards-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 20px;
        margin-bottom: 28px;
        flex-wrap: wrap;
      }

      .flashcards-header h2 {
        margin: 8px 0;
        color: var(--text, #343434);
        font-size: 1.7rem;
      }

      .flashcards-header p {
        color: var(--muted, #777777);
        margin: 0;
      }

      .flashcards-summary {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
        margin-bottom: 16px;
      }

      .flashcards-summary-item {
        background: var(--surface, #ffffff);
        border: 1px solid var(--border, #eeeeea);
        border-radius: var(--radius, 16px);
        padding: 18px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .flashcards-summary-item strong {
        font-size: 1.5rem;
        color: var(--text, #343434);
      }

      .summary-label {
        color: var(--muted, #777777);
        font-size: 0.85rem;
      }

      .flashcards-progress {
        height: 7px;
        background: var(--border, #eeeeea);
        border-radius: 20px;
        overflow: hidden;
        margin-bottom: 30px;
      }

      .flashcards-progress-bar {
        height: 100%;
        background: var(--flashcards-fg, #a36f48);
        border-radius: inherit;
        transition: width 0.25s ease;
      }

      .flashcard-area {
        max-width: 760px;
        margin: 0 auto;
        text-align: center;
      }

      .flashcard-category {
        display: inline-flex;
        padding: 8px 16px;
        border-radius: 30px;
        background: var(--flashcards-bg, #f8eadd);
        color: var(--flashcards-fg, #a36f48);
        font-size: 0.85rem;
        font-weight: 600;
        margin-bottom: 16px;
      }

      .flashcard {
        min-height: 300px;
        padding: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--surface, #ffffff);
        border: 1px solid var(--border, #eeeeea);
        border-radius: 20px;
        box-shadow: 0 5px 20px rgba(0, 0, 0, 0.04);
        transition: background 0.2s ease;
      }

      .flashcard.is-flipped {
        background: var(--flashcards-bg, #f8eadd);
      }

      .flashcard-content {
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 22px;
      }

      .flashcard-label {
        color: var(--flashcards-fg, #a36f48);
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 1.5px;
      }

      .flashcard-text {
        color: var(--text, #343434);
        font-size: 1.25rem;
        line-height: 1.7;
        font-weight: 500;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }

      .flashcard-hint {
        color: var(--muted, #777777);
        font-size: 0.85rem;
      }

      .flashcard-flip-button {
        margin: 20px auto;
      }

      .flashcard-navigation {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 20px;
        margin-top: 12px;
      }

      .flashcard-counter {
        color: var(--muted, #777777);
        font-size: 0.9rem;
        min-width: 65px;
      }

      .flashcard-navigation button:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }

      .flashcards-empty {
        background: var(--surface, #ffffff);
        border: 1px solid var(--border, #eeeeea);
        border-radius: var(--radius, 16px);
        padding: 55px 24px;
        text-align: center;
      }

      .flashcards-empty-icon {
        width: 60px;
        height: 60px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 18px;
        border-radius: 18px;
        background: var(--flashcards-bg, #f8eadd);
        color: var(--flashcards-fg, #a36f48);
        font-size: 1.8rem;
      }

      .flashcards-empty h3 {
        color: var(--text, #343434);
        margin-bottom: 8px;
      }

      .flashcards-empty p {
        color: var(--muted, #777777);
        margin-bottom: 22px;
      }

      @media (max-width: 600px) {
        .flashcards-header {
          align-items: flex-start;
        }

        .flashcards-header > button {
          width: 100%;
        }

        .flashcards-summary {
          gap: 10px;
        }

        .flashcard {
          min-height: 260px;
          padding: 24px 18px;
        }

        .flashcard-text {
          font-size: 1.05rem;
        }

        .flashcard-navigation {
          gap: 10px;
        }
      }
    `;

    document.head.appendChild(estilos);
  }

  /* =========================================================
     API PÚBLICA
  ========================================================= */

  return {
    renderizar,
    virar,
    navegar,
    adicionar
  };

})();

