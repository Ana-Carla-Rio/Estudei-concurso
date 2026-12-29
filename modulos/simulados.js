/* =========================================================
   MÓDULO SIMULADOS
========================================================= */

window.ModuloSimulados = (() => {
  "use strict";

  function escaparHtml(texto) {
    return String(texto ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatarData(iso) {
    if (!iso) return "Data não informada";
    const data = new Date(iso);
    if (Number.isNaN(data.getTime())) return String(iso);
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    }).format(data);
  }

  function renderizar(simulados = []) {
    const container = document.getElementById("simuladosContainer");
    if (!container) return;

    const lista = Array.isArray(simulados) ? simulados : [];

    const cardsHtml = lista.length
      ? lista
          .map((simulado, idx) => {
            const nome = escaparHtml(simulado.nome || `Simulado ${idx + 1}`);
            const qtd = Number(simulado.quantidade) || 0;
            const criadaEm = escaparHtml(formatarData(simulado.dataCriacao));
            const status = escaparHtml(simulado.status || "Planejado");

            return `
              <article class="card simulado-card" data-id="${escaparHtml(simulado.id)}">
                <div class="card-header">
                  <h3>${nome}</h3>
                  <span class="badge">${status}</span>
                </div>
                <div class="card-body">
                  <p><strong>Questões:</strong> ${qtd}</p>
                  <p><strong>Criado em:</strong> ${criadaEm}</p>
                </div>
              </article>
            `;
          })
          .join("")
      : `<p class="empty-state">Nenhum simulado criado ainda. Clique em "Novo simulado" para começar.</p>`;

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2>Simulados</h2>
          <p>Crie cadernos de prova e acompanhe seu histórico.</p>
        </div>
        <button type="button" id="novoSimulado" class="btn-primary">
          + Novo simulado
        </button>
      </div>

      <div id="listaSimulados" class="cards-grid">
        ${cardsHtml}
      </div>
    `;
  }

  function adicionar(dados, novoSimulado) {
    if (!dados || !novoSimulado) return false;
    if (!Array.isArray(dados.simulados)) {
      dados.simulados = [];
    }

    const existe = dados.simulados.some(
      item => String(item.id) === String(novoSimulado.id)
    );
    if (existe) return false;

    dados.simulados.push({
      status: "Planejado",
      ...novoSimulado
    });
    return true;
  }

  return { renderizar, adicionar };
})();
