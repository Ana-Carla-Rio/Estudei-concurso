
/* =========================================================
   MÓDULO QUESTÕES
========================================================= */

window.ModuloQuestoes = (() => {
  "use strict";

  const LETRAS = ["A", "B", "C", "D", "E"];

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

  function obterIndiceCorreto(questao) {
    if (!questao) return -1;

    if (typeof questao.correta === "number") {
      return questao.correta;
    }

    const valor = String(questao.correta ?? "").trim();

    if (/^[0-9]+$/.test(valor)) {
      return Number(valor);
    }

    return LETRAS.indexOf(valor.toUpperCase());
  }

  function obterConcursoQuestao(questao) {
    return String(
      questao?.concurso ??
      questao?.concursoId ??
      questao?.edital ??
      ""
    ).trim();
  }

  /* =======================================================
     FILTROS
  ======================================================= */

  function filtrar(questoes = [], filtros = {}) {
    const concurso = String(filtros.concurso || "").trim();
    const disciplina = String(filtros.disciplina || "").trim();

    const lista = Array.isArray(questoes) ? questoes : [];

    return lista.filter(questao => {
      const concursoQuestao = obterConcursoQuestao(questao);

      const disciplinaQuestao = String(
        questao.disciplina || ""
      ).trim();

      return (
        (!concurso || concursoQuestao === concurso) &&
        (!disciplina || disciplinaQuestao === disciplina)
      );
    });
  }

  /* =======================================================
     RESPONDER
  ======================================================= */

  function responder(questao, alternativa) {
    if (
      !questao ||
      !Array.isArray(questao.alternativas) ||
      questao.respondida
    ) {
      return { valido: false, acertou: false };
    }

    const selecionada = Number(alternativa);
    const correta = obterIndiceCorreto(questao);

    if (
      !Number.isInteger(selecionada) ||
      selecionada < 0 ||
      selecionada >= questao.alternativas.length ||
      correta < 0 ||
      correta >= questao.alternativas.length
    ) {
      return { valido: false, acertou: false };
    }

    const acertou = selecionada === correta;

    questao.respondida = true;
    questao.respostaSelecionada = selecionada;

    return {
      valido: true,
      acertou,
      correta,
      selecionada,
      explicacao:
        questao.explicacao ||
        questao.comentario ||
        ""
    };
  }

  /* =======================================================
     ALTERNATIVAS
  ======================================================= */

  function renderizarAlternativas(questao, id) {
    const alternativas = Array.isArray(questao.alternativas)
      ? questao.alternativas
      : [];

    const correta = obterIndiceCorreto(questao);

    const selecionada =
      questao.respostaSelecionada !== null &&
      questao.respostaSelecionada !== undefined
        ? Number(questao.respostaSelecionada)
        : -1;

    const respondida = Boolean(questao.respondida);

    return alternativas.map((alternativa, indice) => {
      let classe = "";

      if (respondida) {
        if (indice === correta) {
          classe = "opcao-correta";
        } else if (indice === selecionada) {
          classe = "opcao-incorreta";
        }
      }

      return `
        <button
          type="button"
          class="alternativa-btn ${classe}"
          data-action="responder-questao"
          data-questao-id="${id}"
          data-alternativa="${indice}"
          ${respondida ? "disabled" : ""}
          aria-pressed="${respondida && indice === selecionada}"
        >
          <span class="alternativa-letra">
            ${LETRAS[indice] || indice + 1}
          </span>

          <span class="alternativa-texto">
            ${escaparHtml(alternativa)}
          </span>

          ${
            respondida && indice === correta
              ? '<span class="alternativa-status">Correta</span>'
              : ""
          }

          ${
            respondida && indice === selecionada && indice !== correta
              ? '<span class="alternativa-status">Sua resposta</span>'
              : ""
          }
        </button>
      `;
    }).join("");
  }

  /* =======================================================
     FEEDBACK
  ======================================================= */

  function renderizarFeedback(questao, id) {
    if (!questao.respondida) {
      return `
        <div
          id="resultado-${id}"
          class="questao-feedback"
          aria-live="polite"
        ></div>
      `;
    }

    const correta = obterIndiceCorreto(questao);

    const selecionada =
      questao.respostaSelecionada !== null &&
      questao.respostaSelecionada !== undefined
        ? Number(questao.respostaSelecionada)
        : -1;

    const acertou = selecionada === correta;

    const explicacao = escaparHtml(
      questao.explicacao ||
      questao.comentario ||
      ""
    );

    return `
      <div
        id="resultado-${id}"
        class="questao-feedback ${acertou ? "correto" : "incorreto"}"
        aria-live="polite"
      >
        <strong>
          ${acertou ? "Resposta correta!" : "Resposta incorreta."}
        </strong>

        ${
          explicacao
            ? `<p>${explicacao}</p>`
            : ""
        }
      </div>
    `;
  }

  /* =======================================================
     RENDERIZAR QUESTÕES
  ======================================================= */

  function renderizar(questoes = [], filtros = {}) {
    const container = document.getElementById(
      "questoesContainer"
    );

    if (!container) return;

    const lista = filtrar(questoes, filtros);

    const respondidas = lista.filter(
      questao => questao.respondida
    ).length;

    const acertos = lista.filter(questao => {
      return (
        questao.respondida &&
        Number(questao.respostaSelecionada) ===
          obterIndiceCorreto(questao)
      );
    }).length;

    const percentual = respondidas
      ? Math.round((acertos / respondidas) * 100)
      : 0;

    const questoesHtml = lista.length
      ? lista.map((questao, indice) => {
          const id = escaparHtml(questao.id);

          const enunciado = escaparHtml(
            questao.enunciado ||
            questao.pergunta ||
            "Questão sem enunciado"
          );

          const disciplina = escaparHtml(
            questao.disciplina || "Geral"
          );

          const numero = String(indice + 1).padStart(2, "0");

          return `
            <article
              class="card questao-card"
              data-questao-id="${id}"
            >
              <div class="questao-card-header">

                <span class="questao-numero">
                  Questão ${numero}
                </span>

                <span class="questao-disciplina">
                  ${disciplina}
                </span>

                ${
                  questao.respondida
                    ? '<span class="questao-respondida">Respondida</span>'
                    : ""
                }

              </div>

              <div class="questao-conteudo">

                <p class="questao-enunciado">
                  ${enunciado}
                </p>

                <div class="alternativas-lista">
                  ${renderizarAlternativas(questao, id)}
                </div>

                ${renderizarFeedback(questao, id)}

              </div>
            </article>
          `;
        }).join("")
      : `
        <div class="questoes-vazio">
          <h3>Nenhuma questão encontrada</h3>
          <p>
            Experimente alterar os filtros para visualizar outras questões.
          </p>
        </div>
      `;

    container.innerHTML = `
      <div class="questoes-pagina">

        <header class="questoes-header">
          <div>
            <span class="questoes-eyebrow">ÁREA DE PRÁTICA</span>
            <h2>Banco de questões</h2>
            <p>
              Resolva questões, revise os conteúdos e acompanhe
              seu desempenho.
            </p>
          </div>
        </header>

        <section class="questoes-resumo">

          <div class="questao-indicador">
            <span>Disponíveis</span>
            <strong>${lista.length}</strong>
          </div>

          <div class="questao-indicador">
            <span>Respondidas</span>
            <strong>${respondidas}</strong>
          </div>

          <div class="questao-indicador">
            <span>Acertos</span>
            <strong>${acertos}</strong>
          </div>

          <div class="questao-indicador">
            <span>Taxa de acerto</span>
            <strong>${percentual}%</strong>
          </div>

        </section>

        <section class="questoes-filtros">

          <div class="questoes-filtro">
            <label for="filtroConcursoQuestoes">
              Concurso
            </label>

            <select
              id="filtroConcursoQuestoes"
              aria-label="Filtrar por concurso"
            >
              <option value="">Todos os concursos</option>
            </select>
          </div>

          <div class="questoes-filtro">
            <label for="filtroDisciplina">
              Disciplina
            </label>

            <select
              id="filtroDisciplina"
              aria-label="Filtrar por disciplina"
            >
              <option value="">Todas as disciplinas</option>
            </select>
          </div>

        </section>

        <section class="questoes-lista">
          ${questoesHtml}
        </section>

      </div>
    `;
  }

  /* =======================================================
     API PÚBLICA
  ======================================================= */

  return {
    renderizar,
    responder,
    filtrar,
    obterIndiceCorreto
  };

})();
