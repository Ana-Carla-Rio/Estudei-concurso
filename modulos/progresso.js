
/* =========================================================
   ESTUDEI CONCURSO
   MÓDULO: PROGRESSO E DESEMPENHO
========================================================= */

window.ModuloProgresso = (() => {
  "use strict";

  /* =========================================================
     UTILITÁRIOS
  ========================================================= */

  function elemento(id) {
    return document.getElementById(id);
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

  function formatarTempo(segundosTotais) {
    const total = Math.max(0, Number(segundosTotais) || 0);

    const horas = Math.floor(total / 3600);
    const minutos = Math.floor((total % 3600) / 60);

    if (horas > 0) {
      return `${horas}h ${minutos}min`;
    }

    return `${minutos}min`;
  }

  function percentual(parte, total) {
    if (!total) return 0;

    return Math.round((parte / total) * 100);
  }

  function obterIndiceCorreto(questao) {
    if (window.ModuloQuestoes?.obterIndiceCorreto) {
      return ModuloQuestoes.obterIndiceCorreto(questao);
    }

    const valor = questao?.correta;

    if (typeof valor === "number") {
      return valor;
    }

    const texto = String(valor ?? "").trim();

    if (/^[0-9]+$/.test(texto)) {
      return Number(texto);
    }

    return ["A", "B", "C", "D", "E"].indexOf(
      texto.toUpperCase()
    );
  }

  function obterConcursoQuestao(questao) {
    return String(
      questao?.concurso ??
      questao?.concursoId ??
      questao?.edital ??
      ""
    ).trim();
  }

  function obterNomeConcurso(concurso) {
    const nome =
      concurso.nome ||
      concurso.orgao ||
      "Concurso sem nome";

    return concurso.cargo
      ? `${nome} — ${concurso.cargo}`
      : nome;
  }

  function obterResultadoQuestao(questao) {
    if (!questao.respondida) {
      return null;
    }

    const selecionada = Number(
      questao.respostaSelecionada
    );

    const correta = obterIndiceCorreto(questao);

    if (
      !Number.isInteger(selecionada) ||
      selecionada < 0 ||
      correta < 0
    ) {
      return null;
    }

    return selecionada === correta;
  }

  /* =========================================================
     CÁLCULO DOS INDICADORES
  ========================================================= */

  function calcularIndicadores(dados) {
    const questoes = Array.isArray(dados.questoes)
      ? dados.questoes
      : [];

    const concursos = Array.isArray(dados.concursos)
      ? dados.concursos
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

    const respondidas = questoes.filter(
      questao => questao.respondida
    );

    const resultadosValidos = respondidas
      .map(questao => obterResultadoQuestao(questao))
      .filter(resultado => resultado !== null);

    const acertos = resultadosValidos.filter(
      resultado => resultado
    ).length;

    const erros = resultadosValidos.filter(
      resultado => !resultado
    ).length;

    const historico = dados.historico || {};

    const totalRespondidas = Math.max(
      respondidas.length,
      Number(historico.questoes) || 0
    );

    const totalAcertos = Math.max(
      acertos,
      Number(historico.acertos) || 0
    );

    const totalErros = Math.max(
      0,
      totalRespondidas - totalAcertos
    );

    const taxaAcerto = percentual(
      totalAcertos,
      totalRespondidas
    );

    const atividadesConcluidas = atividades.filter(
      atividade => atividade.concluida
    ).length;

    const atividadesPendentes = atividades.length -
      atividadesConcluidas;

    return {
      concursos,
      questoes,
      atividades,
      simulados,
      flashcards,

      totalRespondidas,
      totalAcertos,
      totalErros,

      taxaAcerto,

      atividadesConcluidas,
      atividadesPendentes,

      tempoEstudado:
        Number(historico.segundosEstudados) || 0,

      questoesDisponiveis: questoes.length
    };
  }

  /* =========================================================
     DESEMPENHO POR DISCIPLINA
  ========================================================= */

  function calcularDesempenhoDisciplinas(questoes) {
    const disciplinas = {};

    questoes.forEach(questao => {
      const nome = String(
        questao.disciplina || "Não identificada"
      ).trim();

      if (!disciplinas[nome]) {
        disciplinas[nome] = {
          nome,
          respondidas: 0,
          acertos: 0,
          erros: 0
        };
      }

      if (!questao.respondida) return;

      const resultado = obterResultadoQuestao(questao);

      if (resultado === null) return;

      disciplinas[nome].respondidas++;

      if (resultado) {
        disciplinas[nome].acertos++;
      } else {
        disciplinas[nome].erros++;
      }
    });

    return Object.values(disciplinas)
      .map(disciplina => ({
        ...disciplina,
        taxa: percentual(
          disciplina.acertos,
          disciplina.respondidas
        )
      }))
      .sort((a, b) => {
        return b.respondidas - a.respondidas;
      });
  }

  /* =========================================================
     DESEMPENHO POR CONCURSO
  ========================================================= */

  function calcularDesempenhoConcursos(
    concursos,
    questoes
  ) {
    return concursos.map(concurso => {
      const relacionadas = questoes.filter(questao => {
        return obterConcursoQuestao(questao) ===
          String(concurso.id);
      });

      const respondidas = relacionadas.filter(
        questao => questao.respondida
      );

      const resultados = respondidas
        .map(questao => obterResultadoQuestao(questao))
        .filter(resultado => resultado !== null);

      const acertos = resultados.filter(
        resultado => resultado
      ).length;

      const erros = resultados.length - acertos;

      return {
        id: concurso.id,
        nome: obterNomeConcurso(concurso),
        total: relacionadas.length,
        respondidas: respondidas.length,
        acertos,
        erros,
        taxa: percentual(acertos, resultados.length),
        prioridade: concurso.prioridade || "Média",
        status: concurso.status || "Em preparação"
      };
    });
  }

  /* =========================================================
     RENDERIZAÇÃO DOS INDICADORES
  ========================================================= */

  function renderizarIndicadores(indicadores) {
    const itens = [
      {
        classe: "progresso-questoes",
        titulo: "Questões respondidas",
        valor: indicadores.totalRespondidas,
        descricao: `De ${indicadores.questoesDisponiveis} disponíveis`
      },
      {
        classe: "progresso-acertos",
        titulo: "Acertos",
        valor: indicadores.totalAcertos,
        descricao: "Respostas corretas"
      },
      {
        classe: "progresso-erros",
        titulo: "Erros",
        valor: indicadores.totalErros,
        descricao: "Respostas incorretas"
      },
      {
        classe: "progresso-taxa",
        titulo: "Aproveitamento",
        valor: `${indicadores.taxaAcerto}%`,
        descricao: "Taxa geral de acerto"
      },
      {
        classe: "progresso-tempo",
        titulo: "Tempo estudado",
        valor: formatarTempo(indicadores.tempoEstudado),
        descricao: "Tempo registrado no Pomodoro"
      },
      {
        classe: "progresso-atividades",
        titulo: "Atividades concluídas",
        valor: indicadores.atividadesConcluidas,
        descricao: `${indicadores.atividadesPendentes} pendentes`
      }
    ];

    return itens.map(item => `
      <article class="progresso-stat-card ${item.classe}">

        <span class="progresso-stat-label">
          ${escaparHTML(item.titulo)}
        </span>

        <strong class="progresso-stat-value">
          ${escaparHTML(item.valor)}
        </strong>

        <span class="progresso-stat-description">
          ${escaparHTML(item.descricao)}
        </span>

      </article>
    `).join("");
  }

  /* =========================================================
     RENDERIZAÇÃO POR DISCIPLINA
  ========================================================= */

  function renderizarDisciplinas(disciplinas) {
    if (!disciplinas.length) {
      return `
        <div class="progresso-empty">
          <p>
            Ainda não existem respostas suficientes
            para calcular o desempenho por disciplina.
          </p>
        </div>
      `;
    }

    return disciplinas.map(disciplina => `
      <article class="progresso-disciplina-item">

        <div class="progresso-disciplina-header">

          <div>
            <strong>
              ${escaparHTML(disciplina.nome)}
            </strong>

            <span>
              ${disciplina.respondidas} questões respondidas
            </span>
          </div>

          <strong class="progresso-disciplina-percentual">
            ${disciplina.taxa}%
          </strong>

        </div>

        <div class="progresso-barra">
          <span
            style="width: ${disciplina.taxa}%"
            role="progressbar"
            aria-valuenow="${disciplina.taxa}"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-label="Aproveitamento em ${escaparHTML(disciplina.nome)}"
          ></span>
        </div>

        <div class="progresso-disciplina-detalhes">
          <span>${disciplina.acertos} acertos</span>
          <span>${disciplina.erros} erros</span>
        </div>

      </article>
    `).join("");
  }

  /* =========================================================
     RENDERIZAÇÃO POR CONCURSO
  ========================================================= */

  function renderizarConcursos(concursos) {
    if (!concursos.length) {
      return `
        <div class="progresso-empty">
          <p>
            Nenhum concurso cadastrado.
          </p>
        </div>
      `;
    }

    return concursos.map(concurso => `
      <article class="progresso-concurso-item">

        <div class="progresso-concurso-header">

          <div>
            <strong>
              ${escaparHTML(concurso.nome)}
            </strong>

            <span>
              ${concurso.respondidas} de ${concurso.total}
              questões respondidas
            </span>
          </div>

          <span class="progresso-concurso-status">
            ${escaparHTML(concurso.status)}
          </span>

        </div>

        <div class="progresso-barra">
          <span
            style="width: ${
              percentual(concurso.respondidas, concurso.total)
            }%"
          ></span>
        </div>

        <div class="progresso-concurso-detalhes">
          <span>
            ${concurso.acertos} acertos
          </span>

          <span>
            ${concurso.erros} erros
          </span>

          <span>
            ${concurso.taxa}% de aproveitamento
          </span>
        </div>

      </article>
    `).join("");
  }

  /* =========================================================
     RESUMO GERAL
  ========================================================= */

  function renderizarResumo(indicadores) {
    const total = indicadores.totalRespondidas;

    if (total === 0) {
      return `
        <div class="progresso-resumo-vazio">
          <strong>Sua jornada está começando.</strong>

          <p>
            Responda questões e utilize o Pomodoro
            para acompanhar sua evolução nesta área.
          </p>
        </div>
      `;
    }

    let mensagem = "";

    if (indicadores.taxaAcerto >= 80) {
      mensagem = "Seu aproveitamento está em um nível elevado.";
    } else if (indicadores.taxaAcerto >= 60) {
      mensagem = "Continue revisando os conteúdos para melhorar seu aproveitamento.";
    } else {
      mensagem = "Priorize a revisão dos assuntos em que encontrou dificuldades.";
    }

    return `
      <div class="progresso-resumo">

        <div>
          <span class="progresso-resumo-label">
            DESEMPENHO GERAL
          </span>

          <strong>
            ${indicadores.taxaAcerto}% de aproveitamento
          </strong>

          <p>
            ${escaparHTML(mensagem)}
          </p>
        </div>

        <div class="progresso-resumo-circulo">
          <span>${indicadores.taxaAcerto}%</span>
        </div>

      </div>
    `;
  }

  /* =========================================================
     RENDERIZAÇÃO PRINCIPAL
  ========================================================= */

  function atualizar(dados) {
    const container = elemento("progressoContainer");

    if (!container || !dados) return;

    const indicadores = calcularIndicadores(dados);

    const disciplinas = calcularDesempenhoDisciplinas(
      indicadores.questoes
    );

    const concursos = calcularDesempenhoConcursos(
      indicadores.concursos,
      indicadores.questoes
    );

    container.innerHTML = `
      <section class="progresso-pagina">

        <header class="progresso-header">

          <div>
            <span class="progresso-eyebrow">
              ACOMPANHAMENTO DE DESEMPENHO
            </span>

            <h2>Meu progresso</h2>

            <p>
              Acompanhe seus resultados, seu tempo de estudo
              e sua evolução na preparação.
            </p>
          </div>

        </header>

        <section class="progresso-section">

          <div class="progresso-section-heading">
            <h3>Resumo geral</h3>
          </div>

          <div class="progresso-stats">
            ${renderizarIndicadores(indicadores)}
          </div>

        </section>

        <section class="progresso-section">

          <div class="progresso-section-heading">
            <h3>Seu desempenho</h3>
            <span>Resultado das questões respondidas</span>
          </div>

          ${renderizarResumo(indicadores)}

        </section>

        <section class="progresso-section">

          <div class="progresso-section-heading">
            <h3>Desempenho por disciplina</h3>
            <span>Comparativo de acertos e erros</span>
          </div>

          <div class="progresso-lista">
            ${renderizarDisciplinas(disciplinas)}
          </div>

        </section>

        <section class="progresso-section">

          <div class="progresso-section-heading">
            <h3>Progresso por concurso</h3>
            <span>Questões vinculadas a cada concurso</span>
          </div>

          <div class="progresso-lista">
            ${renderizarConcursos(concursos)}
          </div>

        </section>

        <section class="progresso-section">

          <div class="progresso-section-heading">
            <h3>Atividades de preparação</h3>
          </div>

          <div class="progresso-atividades-resumo">

            <div>
              <span>Atividades concluídas</span>
              <strong>${indicadores.atividadesConcluidas}</strong>
            </div>

            <div>
              <span>Atividades pendentes</span>
              <strong>${indicadores.atividadesPendentes}</strong>
            </div>

            <div>
              <span>Simulados cadastrados</span>
              <strong>${indicadores.simulados.length}</strong>
            </div>

            <div>
              <span>Flashcards disponíveis</span>
              <strong>${indicadores.flashcards.length}</strong>
            </div>

          </div>

        </section>

      </section>
    `;

    aplicarEstilos();
  }

  /* =========================================================
     ESTILIZAÇÃO
  ========================================================= */

  function aplicarEstilos() {
    if (elemento("estilosProgresso")) return;

    const estilos = document.createElement("style");

    estilos.id = "estilosProgresso";

    estilos.textContent = `
      .progresso-pagina {
        width: 100%;
      }

      .progresso-header {
        margin-bottom: 30px;
      }

      .progresso-eyebrow {
        color: var(--progresso-fg, #56817c);
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 1.2px;
      }

      .progresso-header h2 {
        margin: 8px 0;
        color: var(--text, #343434);
        font-size: 1.7rem;
      }

      .progresso-header p {
        color: var(--muted, #777777);
        margin: 0;
        line-height: 1.6;
      }

      .progresso-section {
        margin-bottom: 30px;
      }

      .progresso-section-heading {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px;
        margin-bottom: 16px;
      }

      .progresso-section-heading h3 {
        margin: 0;
        color: var(--text, #343434);
        font-size: 1.1rem;
      }

      .progresso-section-heading > span {
        color: var(--muted, #777777);
        font-size: 0.85rem;
      }

      .progresso-stats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 16px;
      }

      .progresso-stat-card {
        background: var(--surface, #ffffff);
        border: 1px solid var(--border, #eeeeea);
        border-radius: var(--radius, 16px);
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 9px;
        min-width: 0;
      }

      .progresso-stat-label {
        color: var(--muted, #777777);
        font-size: 0.85rem;
      }

      .progresso-stat-value {
        color: var(--text, #343434);
        font-size: 1.8rem;
        font-weight: 700;
        overflow-wrap: anywhere;
      }

      .progresso-stat-description {
        color: var(--muted, #777777);
        font-size: 0.78rem;
      }

      .progresso-resumo {
        background: var(--progresso-bg, #e3f0ef);
        border-radius: var(--radius, 16px);
        padding: 24px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
      }

      .progresso-resumo-label {
        color: var(--progresso-fg, #56817c);
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 1px;
      }

      .progresso-resumo strong {
        display: block;
        color: var(--text, #343434);
        font-size: 1.4rem;
        margin-top: 8px;
      }

      .progresso-resumo p {
        color: var(--muted, #777777);
        margin: 8px 0 0;
        line-height: 1.5;
      }

      .progresso-resumo-circulo {
        width: 100px;
        height: 100px;
        flex: 0 0 100px;
        border-radius: 50%;
        border: 8px solid var(--progresso-fg, #56817c);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--progresso-fg, #56817c);
        font-weight: 700;
        font-size: 1.1rem;
        background: var(--surface, #ffffff);
      }

      .progresso-lista {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .progresso-disciplina-item,
      .progresso-concurso-item {
        background: var(--surface, #ffffff);
        border: 1px solid var(--border, #eeeeea);
        border-radius: var(--radius, 16px);
        padding: 18px;
      }

      .progresso-disciplina-header,
      .progresso-concurso-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 15px;
      }

      .progresso-disciplina-header > div,
      .progresso-concurso-header > div {
        display: flex;
        flex-direction: column;
        gap: 5px;
        min-width: 0;
      }

           .progresso-disciplina-header strong,
      .progresso-concurso-header strong {
        color: var(--text, #343434);
        font-size: 0.95rem;
      }

      .progresso-disciplina-header span,
      .progresso-concurso-header span {
        color: var(--muted, #777777);
        font-size: 0.82rem;
      }

      .progresso-disciplina-percentual {
        white-space: nowrap;
        color: var(--progresso-fg, #56817c) !important;
      }

      .progresso-barra {
        width: 100%;
        height: 9px;
        margin: 14px 0 10px;
        overflow: hidden;
        background: var(--bg-soft, #eeeeea);
        border-radius: 20px;
      }

      .progresso-barra span {
        display: block;
        height: 100%;
        background: var(--progresso-fg, #56817c);
        border-radius: inherit;
        transition: width 0.3s ease;
      }

      .progresso-disciplina-detalhes,
      .progresso-concurso-detalhes {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        color: var(--muted, #777777);
        font-size: 0.8rem;
      }

      .progresso-concurso-status {
        padding: 5px 10px;
        border-radius: 20px;
        background: var(--progresso-bg, #e3f0ef);
        color: var(--progresso-fg, #56817c) !important;
        font-size: 0.75rem !important;
        white-space: nowrap;
      }

      .progresso-empty,
      .progresso-resumo-vazio {
        padding: 24px;
        text-align: center;
        background: var(--surface, #ffffff);
        border: 1px solid var(--border, #eeeeea);
        border-radius: var(--radius, 16px);
        color: var(--muted, #777777);
      }

      .progresso-resumo-vazio strong {
        display: block;
        color: var(--text, #343434);
        margin-bottom: 8px;
      }

      .progresso-resumo-vazio p {
        margin: 0;
        line-height: 1.5;
      }

      .progresso-atividades-resumo {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 14px;
      }

      .progresso-atividades-resumo > div {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 18px;
        background: var(--surface, #ffffff);
        border: 1px solid var(--border, #eeeeea);
        border-radius: var(--radius, 16px);
      }

      .progresso-atividades-resumo span {
        color: var(--muted, #777777);
        font-size: 0.82rem;
      }

      .progresso-atividades-resumo strong {
        color: var(--text, #343434);
        font-size: 1.5rem;
      }

      @media (max-width: 900px) {
        .progresso-stats {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .progresso-atividades-resumo {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (max-width: 600px) {
        .progresso-stats {
          grid-template-columns: 1fr;
        }

        .progresso-atividades-resumo {
          grid-template-columns: 1fr 1fr;
        }

        .progresso-resumo {
          padding: 18px;
          gap: 12px;
        }

        .progresso-resumo-circulo {
          width: 76px;
          height: 76px;
          flex-basis: 76px;
          border-width: 6px;
          font-size: 0.95rem;
        }

        .progresso-disciplina-item,
        .progresso-concurso-item {
          padding: 14px;
        }

        .progresso-concurso-header {
          flex-direction: column;
        }
      }

      @media (max-width: 380px) {
        .progresso-atividades-resumo {
          grid-template-columns: 1fr;
        }
      }
    `;

    document.head.appendChild(estilos);
  }

  /* =========================================================
     API PÚBLICA DO MÓDULO
  ========================================================= */

  return {
    atualizar,
    renderizar: atualizar,
    calcularIndicadores,
    calcularDesempenhoDisciplinas,
    calcularDesempenhoConcursos
  };

})();
