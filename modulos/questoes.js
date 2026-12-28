/* =====================================================
   ESTUDEI CONCURSO
   Módulo de Questões
===================================================== */

(() => {
  "use strict";

  const LETRAS = ["A", "B", "C", "D", "E"];

  /* =====================================================
     SEGURANÇA E FORMATAÇÃO
  ===================================================== */

  function escapar(valor) {
    return String(valor ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function obterIndiceCorreto(questao) {
    if (typeof questao.correta === "number") {
      return questao.correta;
    }

    return LETRAS.indexOf(
      String(questao.correta || "").toUpperCase()
    );
  }

  function obterAlternativas(questao) {
    return Array.isArray(questao.alternativas)
      ? questao.alternativas
      : [];
  }

  /* =====================================================
     FILTRAGEM
  ===================================================== */

  function filtrar(questoes, filtros = {}) {
    const concurso = String(filtros.concurso || "");
    const disciplina = String(filtros.disciplina || "");

    return questoes.filter(questao => {
      const correspondeConcurso =
        !concurso ||
        String(questao.concurso || "") === concurso;

      const correspondeDisciplina =
        !disciplina ||
        questao.disciplina === disciplina;

      return correspondeConcurso && correspondeDisciplina;
    });
  }

  /* =====================================================
     RENDERIZAÇÃO
  ===================================================== */

  function renderizar(questoes, filtros = {}) {
    const container = document.getElementById(
      "questoesContainer"
    );

    if (!container) return;

    const lista = Array.isArray(questoes)
      ? questoes
      : [];

    const filtradas = filtrar(lista, filtros);

    if (!filtradas.length) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>Nenhuma questão encontrada</h3>
          <p>
            Não existem questões para os filtros selecionados.
            Experimente selecionar outro concurso ou disciplina.
          </p>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="questoes-lista">
        <div class="questoes-resumo">
          <span>
            ${filtradas.length}
            ${filtradas.length === 1 ? "questão encontrada" : "questões encontradas"}
          </span>
        </div>

        ${filtradas.map(renderizarQuestao).join("")}
      </div>
    `;
  }

  /* =====================================================
     CARTÃO DE QUESTÃO
  ===================================================== */

  function renderizarQuestao(questao, indice) {
    const alternativas = obterAlternativas(questao);
    const correta = obterIndiceCorreto(questao);

    const respondida =
      questao.respondida === true ||
      questao.respostaSelecionada !== undefined &&
      questao.respostaSelecionada !== null;

    const selecionada = Number(
      questao.respostaSelecionada
    );

    const acertou = respondida && selecionada === correta;

    const opcoesHTML = alternativas.map((alternativa, i) => {
      const letra = LETRAS[i];

      const foiSelecionada =
        respondida && selecionada === i;

      const ehCorreta =
        respondida && correta === i;

      let classe = "questao-alternativa";

      if (foiSelecionada) {
        classe += acertou
          ? " alternativa-correta"
          : " alternativa-incorreta";
      }

      if (ehCorreta && !acertou) {
        classe += " alternativa-gabarito";
      }

      return `
        <button
          type="button"
          class="${classe}"
          data-responder-questao="${escapar(questao.id)}"
          data-alternativa="${i}"
          ${respondida ? "disabled" : ""}
        >
          <span class="alternativa-letra">
            ${letra}
          </span>

          <span class="alternativa-texto">
            ${escapar(alternativa)}
          </span>

          ${
            ehCorreta
              ? '<span class="alternativa-status">Correta</span>'
              : ""
          }
        </button>
      `;
    }).join("");

    const resultadoHTML = respondida
      ? `
        <div
          id="resultado-${escapar(questao.id)}"
          class="questao-resultado ${acertou ? "correto" : "incorreto"}"
        >
          <strong>
            ${acertou ? "Resposta correta!" : "Resposta incorreta."}
          </strong>

          <p>
            Gabarito: ${LETRAS[correta] || "Não informado"}
          </p>

          ${
            questao.explicacao
              ? `<p>${escapar(questao.explicacao)}</p>`
              : ""
          }
        </div>
      `
      : `
        <div
          id="resultado-${escapar(questao.id)}"
          class="questao-resultado"
          aria-live="polite"
        ></div>
      `;

    return `
      <article
        class="questao-card"
        data-questao-id="${escapar(questao.id)}"
      >
        <div class="questao-cabecalho">

          <div class="questao-identificacao">
            <span class="questao-numero">
              Questão ${indice + 1}
            </span>

            <span class="questao-disciplina">
              ${escapar(questao.disciplina)}
            </span>
          </div>

          <div class="questao-origem">
            ${escapar(questao.banca || "Autoral")}
            ${questao.ano ? " • " + escapar(questao.ano) : ""}
          </div>

        </div>

        <div class="questao-enunciado">
          ${escapar(questao.enunciado)}
        </div>

        <div class="questao-alternativas">
          ${opcoesHTML}
        </div>

        ${resultadoHTML}

      </article>
    `;
  }

  /* =====================================================
     CORREÇÃO DA RESPOSTA
  ===================================================== */

  function responder(questao, alternativa) {
    if (!questao || questao.respondida) {
      return {
        valido: false,
        acertou: false,
        explicacao: ""
      };
    }

    const alternativas = obterAlternativas(questao);
    const correta = obterIndiceCorreto(questao);

    const indice = Number(alternativa);

    if (
      !Number.isInteger(indice) ||
      indice < 0 ||
      indice >= alternativas.length ||
      correta < 0
    ) {
      return {
        valido: false,
        acertou: false,
        explicacao: ""
      };
    }

    const acertou = indice === correta;

    questao.respondida = true;
    questao.respostaSelecionada = indice;

    return {
      valido: true,
      acertou,
      correta,
      selecionada: indice,
      explicacao: questao.explicacao || ""
    };
  }

  /* =====================================================
     API PÚBLICA DO MÓDULO
  ===================================================== */

  window.ModuloQuestoes = {
    renderizar,
    responder,
    filtrar
  };

})();
