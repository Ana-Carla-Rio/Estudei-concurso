
/* =========================================================
   ESTUDEI CONCURSO
   MÓDULO: VISÃO GERAL DOS ESTUDOS
========================================================= */

window.ModuloDashboard = (() => {
  "use strict";

  function formatarTempo(segundosTotais) {
    const total = Number(segundosTotais) || 0;
    const horas = Math.floor(total / 3600);
    const minutos = Math.floor((total % 3600) / 60);

    if (horas > 0) {
      return `${horas}h ${minutos}min`;
    }

    return `${minutos}min`;
  }

  function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[caractere]);
  }

  function atualizar(dados) {
    const container = document.getElementById("dashboardContainer");

    if (!container || !dados) return;

    const concursos = Array.isArray(dados.concursos)
      ? dados.concursos
      : [];

    const questoes = Array.isArray(dados.questoes)
      ? dados.questoes
      : [];

    const atividades = Array.isArray(dados.atividades)
      ? dados.atividades
      : [];

    const simulados = Array.isArray(dados.simulados)
      ? dados.simulados
      : [];

    const flashcards = Array.isArray(dados.flashcards)
      ? dados.flashcards
      : [];

    const respondidas = Number(dados.historico?.questoes) || 0;
    const acertos = Number(dados.historico?.acertos) || 0;

    const taxaAcerto = respondidas > 0
      ? Math.round((acertos / respondidas) * 100)
      : 0;

    const atividadesPendentes = atividades.filter(
      atividade => !atividade.concluida
    ).length;

    const tempoEstudado = formatarTempo(
      dados.historico?.segundosEstudados
    );

    const indicadores = [
      {
        classe: "dashboard-card-concursos",
        simbolo: "C",
        titulo: "Concursos cadastrados",
        valor: concursos.length,
        descricao: "Seus processos seletivos"
      },
      {
        classe: "dashboard-card-questoes",
        simbolo: "Q",
        titulo: "Banco de questões",
        valor: questoes.length,
        descricao: "Questões disponíveis"
      },
      {
        classe: "dashboard-card-respondidas",
        simbolo: "R",
        titulo: "Questões respondidas",
        valor: respondidas,
        descricao: "Questões já resolvidas"
      },
      {
        classe: "dashboard-card-acertos",
        simbolo: "%",
        titulo: "Taxa de acerto",
        valor: `${taxaAcerto}%`,
        descricao: `${acertos} acertos em ${respondidas} respostas`,
        progresso: taxaAcerto
      },
      {
        classe: "dashboard-card-atividades",
        simbolo: "A",
        titulo: "Atividades pendentes",
        valor: atividadesPendentes,
        descricao: "Tarefas para concluir"
      },
      {
        classe: "dashboard-card-simulados",
        simbolo: "S",
        titulo: "Simulados criados",
        valor: simulados.length,
        descricao: "Seus simulados"
      },
      {
        classe: "dashboard-card-flashcards",
        simbolo: "F",
        titulo: "Flashcards",
        valor: flashcards.length,
        descricao: "Cartões de revisão"
      },
      {
        classe: "dashboard-card-tempo",
        simbolo: "T",
        titulo: "Tempo estudado",
        valor: escaparHTML(tempoEstudado),
        descricao: "Tempo total registrado"
      }
    ];

    container.innerHTML = `
      <section class="dashboard-pagina">

        <header class="dashboard-header">
          <div>
            <span class="dashboard-eyebrow">
              PAINEL DE ESTUDOS
            </span>

            <h2>Visão geral dos estudos</h2>

            <p>
              Acompanhe sua preparação, seus resultados
              e sua evolução.
            </p>
          </div>
        </header>

        <div class="dashboard-section-title">
          <h3>Resumo da preparação</h3>
          <span>${concursos.length} concursos ativos no painel</span>
        </div>

        <div class="dashboard-stats">
          ${indicadores.map(indicador => `
            <article class="dashboard-stat-card ${indicador.classe}">

              <div class="dashboard-card-top">
                <span class="dashboard-card-icon">
                  ${indicador.simbolo}
                </span>

                <span class="dashboard-card-label">
                  ${indicador.titulo}
                </span>
              </div>

              <strong class="dashboard-card-value">
                ${indicador.valor}
              </strong>

              <span class="dashboard-card-description">
                ${indicador.descricao}
              </span>

              ${
                indicador.progresso !== undefined
                  ? `
                    <div
                      class="dashboard-progress"
                      role="progressbar"
                      aria-valuenow="${indicador.progresso}"
                      aria-valuemin="0"
                      aria-valuemax="100"
                      aria-label="Taxa de acerto"
                    >
                      <span style="width: ${indicador.progresso}%"></span>
                    </div>
                  `
                  : ""
              }

            </article>
          `).join("")}
        </div>

        <section class="dashboard-note">
          <div class="dashboard-note-mark"></div>

          <div>
            <strong>Continue acompanhando sua evolução</strong>
            <p>
              Seus indicadores são atualizados conforme você
              responde questões, conclui atividades e registra
              seu tempo de estudo.
            </p>
          </div>
        </section>

      </section>
    `;
  }

  return { atualizar };
})();
