
/* =========================================================
   ESTUDEI CONCURSO
   MÓDULO DE SIMULADOS
========================================================= */

window.ModuloSimulados = (() => {
  "use strict";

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

  function obterData(data) {
    if (!data) return "Data não informada";

    const dataConvertida = new Date(data);

    if (Number.isNaN(dataConvertida.getTime())) {
      return "Data não informada";
    }

    return dataConvertida.toLocaleDateString("pt-BR");
  }

  function obterContainer() {
    return document.getElementById("simuladosContainer");
  }

  /* =======================================================
     RENDERIZAÇÃO
  ======================================================= */

  function renderizar(simulados = []) {
    const container = obterContainer();

    if (!container) return;

    const lista = Array.isArray(simulados)
      ? simulados
      : [];

    const totalQuestoes = lista.reduce((total, simulado) => {
      return total + (Number(simulado.quantidade) || 0);
    }, 0);

    const totalRealizados = lista.filter(simulado => {
      return simulado.status === "Concluído";
    }).length;

    const simuladosHtml = lista.length
      ? lista.map((simulado, indice) => {
          const nome = escaparHtml(
            simulado.nome || `Simulado ${indice + 1}`
          );

          const quantidade = Number(simulado.quantidade) || 0;

          const data = obterData(
            simulado.dataCriacao || simulado.data
          );

          const status = escaparHtml(
            simulado.status || "Cadastrado"
          );

          return `
            <article class="card simulado-card">

              <div class="simulado-card-topo">

                <div>
                  <span class="simulado-numero">
                    SIMULADO ${String(indice + 1).padStart(2, "0")}
                  </span>

                  <h3>${nome}</h3>
                </div>

                <span class="simulado-status">
                  ${status}
                </span>

              </div>

              <div class="simulado-detalhes">

                <div>
                  <span>Questões planejadas</span>
                  <strong>${quantidade}</strong>
                </div>

                <div>
                  <span>Criado em</span>
                  <strong>${data}</strong>
                </div>

              </div>

            </article>
          `;
        }).join("")
      : `
        <div class="simulados-vazio">

          <h3>Nenhum simulado cadastrado</h3>

          <p>
            Crie seu primeiro simulado para organizar
            sua preparação.
          </p>

          <button
            type="button"
            class="btn-primary"
            id="novoSimulado"
          >
            + Criar primeiro simulado
          </button>

        </div>
      `;

    container.innerHTML = `
      <div class="simulados-pagina">

        <header class="simulados-header">

          <div>
            <span class="simulados-eyebrow">
              TREINAMENTO E REVISÃO
            </span>

            <h2>Meus simulados</h2>

            <p>
              Organize seus simulados e acompanhe
              sua preparação para os concursos.
            </p>
          </div>

          ${
            lista.length
              ? `
                <button
                  type="button"
                  class="btn-primary"
                  id="novoSimulado"
                >
                  + Novo simulado
                </button>
              `
              : ""
          }

        </header>

        <section class="simulados-resumo">

          <div class="simulado-indicador">
            <span>Simulados cadastrados</span>
            <strong>${lista.length}</strong>
          </div>

          <div class="simulado-indicador">
            <span>Questões planejadas</span>
            <strong>${totalQuestoes}</strong>
          </div>

          <div class="simulado-indicador">
            <span>Concluídos</span>
            <strong>${totalRealizados}</strong>
          </div>

        </section>

        <section class="simulados-lista">
          ${simuladosHtml}
        </section>

      </div>
    `;
  }

  /* =======================================================
     ADICIONAR SIMULADO
  ======================================================= */

  function adicionar(dados, novoSimulado) {
    if (!dados || !novoSimulado) return false;

    if (!Array.isArray(dados.simulados)) {
      dados.simulados = [];
    }

    const nome = String(
      novoSimulado.nome || ""
    ).trim();

    const quantidade = Number(
      novoSimulado.quantidade
    );

    if (
      !nome ||
      !Number.isInteger(quantidade) ||
      quantidade < 1
    ) {
      return false;
    }

    dados.simulados.push({
      ...novoSimulado,
      nome,
      quantidade,
      status: novoSimulado.status || "Cadastrado"
    });

    return true;
  }

  /* =======================================================
     API PÚBLICA
  ======================================================= */

  return {
    renderizar,
    adicionar
  };

})();

