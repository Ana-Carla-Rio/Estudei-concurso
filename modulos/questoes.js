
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

  function obterConcursoQuestao(questao) {
    return String(
      questao?.concurso ??
      questao?.concursoId ??
      questao?.edital ??
      ""
    ).trim();
  }

  function obterIndiceCorreto(questao) {
    if (!questao) return -1;

    if (typeof questao.correta === "number") {
      return questao.correta;
    }

    const bruto = String(questao.correta ?? "").trim();

    if (/^[0-9]+$/.test(bruto)) {
      return Number(bruto);
    }

    return LETRAS.indexOf(bruto.toUpperCase());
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

      const correspondeConcurso =
        !concurso || concursoQuestao === concurso;

      const correspondeDisciplina =
        !disciplina || disciplinaQuestao === disciplina;

      return correspondeConcurso && correspondeDisciplina;
    });
  }

  /* =======================================================
     RESPONDER QUESTÃO
  ======================================================= */

  function responder(questao, alternativa) {
    if (
      !questao ||
      !Array.isArray(questao.alternativas) ||
      questao.respondida
    ) {
      return {
        valido: false,
        acertou: false
      };
    }

    const selecionada = Number(alternativa);

    if (
      !Number.isInteger(selecionada) ||
      selecionada < 0 ||
      selecionada >= questao.alternativas.length
    ) {
      return {
        valido: false,
        acertou: false
      };
    }

    const correta = obterIndiceCorreto(questao);

    if (
      correta < 0 ||
      correta >= questao.alternativas.length
    ) {
      return {
        valido: false,
        acertou: false
      };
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
     RENDERIZAR QUESTÕES
  ======================================================= */

  function renderizar(questoes = [], filtros = {}) {
    const container = document.getElementById(
      "questoesContainer"
    );

    if (!container) return;

    const lista = filtrar(questoes, filtros);

    const itensHtml = lista.length
      ? lista
          .map((questao, i) => {
            const id = escaparHtml(questao.id);

            const enunciado = escaparHtml(
              questao.enunciado ||
              questao.pergunta ||
              "Questão sem enunciado"
            );

            const disciplina = escaparHtml(
              questao.disciplina || "Geral"
            );

            const alternativas = Array.isArray(
              questao.alternativas
            )
              ? questao.alternativas
              : [];

            const correta = obterIndiceCorreto(questao);

            const selecionada =
              questao.respostaSelecionada !== undefined &&
              questao.respostaSelecionada !== null
                ? Number(questao.respostaSelecionada)
                : -1;

            const respondida = Boolean(questao.respondida);

            const opcoesHtml = alternativas
              .map((alternativa, idx) => {
                const letra = LETRAS[idx] || String(idx + 1);

                let classeEstado = "";

                if (respondida) {
                  if (idx === correta) {
                    classeEstado = "opcao-correta";
                  } else if (idx === selecionada) {
                    classeEstado = "opcao-incorreta";
                  }
                }

                return `
                  <button
                    type="button"
                    class="alternativa-btn ${classeEstado}"
                    data-action="responder-questao"
                    data-questao-id="${id}"
                    data-alternativa="${idx}"
                    ${respondida ? "disabled" : ""}
                  >
                    <strong>${escaparHtml(letra)})</strong>
                    ${escaparHtml(alternativa)}
                  </button>
                `;
              })
              .join("");

            let feedbackInicial = "";
            let classeFeedback = "";

            if (respondida) {
              const acertou = selecionada === correta;

              classeFeedback = acertou
                ? "correto"
                : "incorreto";

              feedbackInicial = acertou
                ? "Resposta correta!"
                : "Resposta incorreta.";

              const explicacao = questao.explicacao ||
                questao.comentario ||
                "";

              if (explicacao) {
                feedbackInicial +=
                  " " + escaparHtml(explicacao);
              }
            }

            return `
              <article
                class="card questao-card"
                data-questao-id="${id}"
              >
                <div class="questao-meta">
                  <span>Questão ${i + 1}</span>
                  <span>${disciplina}</span>
                </div>

                <p class="questao-enunciado">
                  ${enunciado}
                </p>

                <div class="alternativas-lista">
                  ${opcoesHtml}
                </div>

                <div
                  id="resultado-${id}"
                  class="questao-feedback ${classeFeedback}"
                  aria-live="polite"
                >
                  ${feedbackInicial}
                </div>
              </article>
            `;
          })
          .join("")
      : `
        <p class="empty-state">
          Nenhuma questão encontrada para os filtros selecionados.
        </p>
      `;

    container.innerHTML = `
      <div class="questoes-toolbar">
        <select
          id="filtroConcursoQuestoes"
          aria-label="Filtrar por concurso"
        >
          <option value="">Todos os concursos</option>
        </select>

        <select
          id="filtroDisciplina"
          aria-label="Filtrar por disciplina"
        >
          <option value="">Todas as disciplinas</option>
        </select>
      </div>

      <div class="questoes-lista">
        ${itensHtml}
      </div>
    `;
  }

  /* =======================================================
     API PÚBLICA DO MÓDULO
  ======================================================= */

  return {
    renderizar,
    responder,
    filtrar,
    obterIndiceCorreto
  };

})();
