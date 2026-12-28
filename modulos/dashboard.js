/* =========================================================
   MÓDULO DASHBOARD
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

  function atualizar(dados) {
    const container = document.getElementById("dashboardContainer");
    if (!container || !dados) return;

    const totalConcursos = Array.isArray(dados.concursos)
      ? dados.concursos.length
      : 0;
    const totalQuestoes = Array.isArray(dados.questoes)
      ? dados.questoes.length
      : 0;
    const respondidas = Number(dados.historico?.questoes) || 0;
    const acertos = Number(dados.historico?.acertos) || 0;
    const taxaAcerto =
      respondidas > 0 ? Math.round((acertos / respondidas) * 100) : 0;

    const atividadesPendentes = Array.isArray(dados.atividades)
      ? dados.atividades.filter(a => !a.concluida).length
      : 0;

    const totalSimulados = Array.isArray(dados.simulados)
      ? dados.simulados.length
      : 0;

    const totalFlashcards = Array.isArray(dados.flashcards)
      ? dados.flashcards.length
      : 0;

    const tempoEstudado = formatarTempo(dados.historico?.segundosEstudados);

    container.innerHTML = `
      <div class="section-header">
        <h2>Visão geral dos estudos</h2>
        <p>Acompanhe seus concursos, questões e ritmo de preparação.</p>
      </div>

      <div class="stats-grid">
        <article class="stat-card">
          <span class="stat-label">Concursos cadastrados</span>
          <strong class="stat-value">${totalConcursos}</strong>
        </article>

        <article class="stat-card">
          <span class="stat-label">Banco de questões</span>
          <strong class="stat-value">${totalQuestoes}</strong>
        </article>

        <article class="stat-card">
          <span class="stat-label">Questões respondidas</span>
          <strong class="stat-value">${respondidas}</strong>
        </article>

        <article class="stat-card">
          <span class="stat-label">Taxa de acerto</span>
          <strong class="stat-value">${taxaAcerto}%</strong>
        </article>

        <article class="stat-card">
          <span class="stat-label">Atividades pendentes</span>
          <strong class="stat-value">${atividadesPendentes}</strong>
        </article>

        <article class="stat-card">
          <span class="stat-label">Simulados criados</span>
          <strong class="stat-value">${totalSimulados}</strong>
        </article>

        <article class="stat-card">
          <span class="stat-label">Flashcards</span>
          <strong class="stat-value">${totalFlashcards}</strong>
        </article>

        <article class="stat-card">
          <span class="stat-label">Tempo estudado</span>
          <strong class="stat-value">${tempoEstudado}</strong>
        </article>
      </div>
    `;
  }

  return { atualizar };
})();
