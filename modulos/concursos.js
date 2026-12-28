/* =========================================================
   MÓDULO CONCURSOS
========================================================= */

window.ModuloConcursos = (() => {
  "use strict";

  function escaparHtml(texto) {
    return String(texto ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizarPrioridade(prioridade) {
    const valor = String(prioridade || "Média").trim();
    const chave = valor
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    if (chave === "alta") return { rotulo: "Alta", classe: "alta" };
    if (chave === "baixa") return { rotulo: "Baixa", classe: "baixa" };
    return { rotulo: "Média", classe: "media" };
  }

  function obterJanelaProva(concurso) {
    return (
      concurso?.janelaProva ||
      concurso?.data ||
      concurso?.dataProva ||
      "A definir"
    );
  }

  function renderizar(lista = []) {
    const container = document.getElementById("concursosContainer");
    if (!container) return;

    const itens = Array.isArray(lista) ? lista : [];

    const cardsHtml = itens.length
      ? itens
          .map(concurso => {
            const id = escaparHtml(concurso.id);
            const nome = escaparHtml(
              concurso.nome || concurso.orgao || "Concurso sem título"
            );
            const orgao = escaparHtml(concurso.orgao || "Não informado");
            const cargo = escaparHtml(concurso.cargo || "Não informado");
            const banca = escaparHtml(concurso.banca || "Não informada");
            const janelaProva = escaparHtml(obterJanelaProva(concurso));
            const status = escaparHtml(concurso.status || "Em preparação");
            const prioridade = normalizarPrioridade(concurso.prioridade);

            const focoHtml = concurso.foco
              ? `<p><strong>Foco:</strong> ${escaparHtml(concurso.foco)}</p>`
              : "";

            const pesoHtml =
              concurso.peso !== undefined && concurso.peso !== null
                ? `<p><strong>Peso:</strong> ${escaparHtml(concurso.peso)}</p>`
                : "";

            return `
              <article class="card concurso-card" data-id="${id}">
                <div class="card-header">
                  <div>
                    <h3 class="card-title">${nome}</h3>
                    <span class="badge prioridade-${prioridade.classe}">
                      Prioridade: ${escaparHtml(prioridade.rotulo)}
                    </span>
                  </div>

                  <button
                    type="button"
                    class="btn-remover"
                    data-remover-concurso="${id}"
                    aria-label="Remover concurso ${nome}"
                  >
                    Remover
                  </button>
                </div>

                <div class="card-body">
                  <p><strong>Órgão:</strong> ${orgao}</p>
                  <p><strong>Cargo:</strong> ${cargo}</p>
                  <p><strong>Banca:</strong> ${banca}</p>
                  <p><strong>Janela da prova:</strong> ${janelaProva}</p>
                  ${focoHtml}
                  ${pesoHtml}
                  <p><strong>Status:</strong> ${status}</p>
                </div>
              </article>
            `;
          })
          .join("")
      : `<p class="empty-state">Nenhum concurso encontrado.</p>`;

    container.innerHTML = `
      <div class="section-header">
        <h2>Meus concursos</h2>
        <p>Gerencie editais, prioridades e janelas de prova.</p>
      </div>

      <div id="listaConcursos" class="cards-grid">
        ${cardsHtml}
      </div>
    `;
  }

  function adicionar(dados, novoConcurso) {
    if (!dados || !novoConcurso) return false;

    if (!Array.isArray(dados.concursos)) {
      dados.concursos = [];
    }

    const jaExiste = dados.concursos.some(
      item => String(item.id) === String(novoConcurso.id)
    );

    if (jaExiste) return false;

    dados.concursos.push({
      ...novoConcurso,
      janelaProva: obterJanelaProva(novoConcurso),
      status: novoConcurso.status || "Em preparação"
    });

    return true;
  }

  function remover(dados, id) {
    if (!dados || !Array.isArray(dados.concursos) || id === undefined) {
      return false;
    }

    const tamanhoInicial = dados.concursos.length;

    dados.concursos = dados.concursos.filter(
      concurso => String(concurso.id) !== String(id)
    );

    return dados.concursos.length < tamanhoInicial;
  }

  return {
    renderizar,
    adicionar,
    remover
  };
})();
