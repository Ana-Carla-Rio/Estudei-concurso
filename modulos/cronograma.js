
/* =========================================================
   ESTUDEI CONCURSO
   MÓDULO CRONOGRAMA
========================================================= */

window.ModuloCronograma = (() => {
  "use strict";

  let containerAtual = null;
  let atividadesAtuais = [];

  /* =========================================================
     UTILITÁRIOS
  ========================================================= */

  function escaparHtml(texto) {
    return String(texto ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function dataLocal(valor) {
    if (!valor) return null;

    const texto = String(valor);

    const iso = texto.match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (iso) {
      return new Date(
        Number(iso[1]),
        Number(iso[2]) - 1,
        Number(iso[3])
      );
    }

    const data = new Date(valor);

    if (Number.isNaN(data.getTime())) return null;

    return new Date(
      data.getFullYear(),
      data.getMonth(),
      data.getDate()
    );
  }

  function formatarData(valor) {
    const data = dataLocal(valor);

    if (!data) return "Data não informada";

    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    }).format(data);
  }

  function emitirEvento(nome, detalhe = {}) {
    if (!containerAtual) return;

    containerAtual.dispatchEvent(
      new CustomEvent(`cronograma:${nome}`, {
        bubbles: true,
        detail: detalhe
      })
    );
  }

  function obterAtividade(id) {
    return atividadesAtuais.find(
      item => String(item.id) === String(id)
    );
  }

  /* =========================================================
     RENDERIZAÇÃO
  ========================================================= */

  function renderizar(atividades = []) {
    const container = document.getElementById(
      "cronogramaContainer"
    );

    if (!container) return;

    containerAtual = container;

    atividadesAtuais = Array.isArray(atividades)
      ? atividades
      : [];

    const itensHtml = atividadesAtuais.length
      ? atividadesAtuais
          .map(atividade => {
            const id = escaparHtml(atividade.id);
            const titulo = escaparHtml(
              atividade.titulo || "Atividade"
            );
            const disciplina = escaparHtml(
              atividade.disciplina || "Geral"
            );
            const concurso = escaparHtml(
              atividade.concurso || ""
            );
            const data = escaparHtml(
              formatarData(atividade.data)
            );
            const horario = escaparHtml(
              atividade.horario || ""
            );
            const duracao = Number(atividade.duracao) || 0;
            const observacoes = escaparHtml(
              atividade.observacoes || ""
            );

            const concluida = Boolean(atividade.concluida);

            return `
              <article
                class="card atividade-card ${concluida ? "concluida" : ""}"
                data-id="${id}"
              >
                <div class="card-header">
                  <div>
                    <h3>${titulo}</h3>
                    <span class="badge">${disciplina}</span>
                  </div>

                  <span class="status-tag">
                    ${concluida ? "Concluída" : "Pendente"}
                  </span>
                </div>

                <div class="card-body">
                  ${concurso ? `
                    <p><strong>Concurso:</strong> ${concurso}</p>
                  ` : ""}

                  <p>
                    <strong>Data:</strong> ${data}
                    ${horario ? ` • ${horario}` : ""}
                  </p>

                  ${duracao ? `
                    <p><strong>Duração:</strong> ${duracao} minutos</p>
                  ` : ""}

                  ${observacoes ? `
                    <p><strong>Observações:</strong> ${observacoes}</p>
                  ` : ""}
                </div>

                <div class="card-actions">
                  <button
                    type="button"
                    class="btn-secondary"
                    data-plan-action="toggle"
                    data-id="${id}"
                  >
                    ${concluida ? "Reabrir" : "Concluir"}
                  </button>

                  <button
                    type="button"
                    class="btn-secondary"
                    data-plan-action="edit"
                    data-id="${id}"
                  >
                    Editar
                  </button>

                  <button
                    type="button"
                    class="btn-remover"
                    data-plan-action="delete"
                    data-id="${id}"
                  >
                    Remover
                  </button>
                </div>
              </article>
            `;
          })
          .join("")
      : `
        <p class="empty-state">
          Nenhuma atividade cadastrada no cronograma.
          Clique em "Nova atividade" para começar.
        </p>
      `;

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h2>Cronograma</h2>
          <p>
            Organize revisões, editais e blocos de estudo.
          </p>
        </div>

        <button
          type="button"
          id="addAtividade"
          class="btn-primary"
          data-plan-action="new"
        >
          + Nova atividade
        </button>
      </div>

      <div id="listaCronograma" class="cards-grid">
        ${itensHtml}
      </div>

      <div class="cronograma-modal" id="cronogramaModal" hidden>
        <div
          class="cronograma-modal-backdrop"
          data-plan-action="close"
        ></div>

        <section
          class="cronograma-modal-content"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cronogramaModalTitulo"
        >
          <header>
            <h3 id="cronogramaModalTitulo">
              Nova atividade
            </h3>

            <button
              type="button"
              data-plan-action="close"
              aria-label="Fechar"
            >
              ×
            </button>
          </header>

          <form id="cronogramaForm">
            <input type="hidden" name="id">

            <label>
              O que você vai estudar?
              <input
                type="text"
                name="titulo"
                maxlength="120"
                placeholder="Ex.: Revisar atos administrativos"
                required
              >
            </label>

            <label>
              Concurso
              <input
                type="text"
                name="concurso"
                placeholder="Ex.: SP Águas"
              >
            </label>

            <label>
              Disciplina
              <input
                type="text"
                name="disciplina"
                placeholder="Ex.: Direito Administrativo"
              >
            </label>

            <div class="cronograma-form-row">
              <label>
                Data
                <input
                  type="date"
                  name="data"
                  required
                >
              </label>

              <label>
                Horário
                <input
                  type="time"
                  name="horario"
                >
              </label>
            </div>

            <label>
              Duração em minutos
              <input
                type="number"
                name="duracao"
                min="0"
                step="5"
                placeholder="60"
              >
            </label>

            <label>
              Observações
              <textarea
                name="observacoes"
                rows="3"
                maxlength="500"
                placeholder="Anotações sobre esta atividade..."
              ></textarea>
            </label>

            <div class="cronograma-form-actions">
              <button
                type="button"
                class="btn-secondary"
                data-plan-action="close"
              >
                Cancelar
              </button>

              <button
                type="submit"
                class="btn-primary"
              >
                Salvar atividade
              </button>
            </div>
          </form>
        </section>
      </div>
    `;

    configurarEventos(container);
  }

  /* =========================================================
     EVENTOS
  ========================================================= */

  function configurarEventos(container) {
    if (container.dataset.cronogramaEventos === "1") {
      return;
    }

    container.dataset.cronogramaEventos = "1";

    container.addEventListener("click", evento => {
      const botao = evento.target.closest(
        "[data-plan-action]"
      );

      if (!botao || !container.contains(botao)) return;

      const acao = botao.dataset.planAction;
      const id = botao.dataset.id;

      if (acao === "new") {
        abrirFormulario();
      }

      if (acao === "edit") {
        const atividade = obterAtividade(id);

        if (atividade) {
          abrirFormulario(atividade);
        }
      }

      if (acao === "close") {
        fecharFormulario();
      }

      if (acao === "toggle") {
        emitirEvento("toggle", { id });
      }

      if (acao === "delete") {
        emitirEvento("delete", { id });
      }
    });

    container.addEventListener("submit", evento => {
      if (evento.target.id !== "cronogramaForm") return;

      // Impede a navegação e o recarregamento da página.
      evento.preventDefault();
      evento.stopPropagation();

      const formulario = evento.target;

      if (!formulario.reportValidity()) return;

      const dadosFormulario = Object.fromEntries(
        new FormData(formulario).entries()
      );

      dadosFormulario.titulo = String(
        dadosFormulario.titulo || ""
      ).trim();

      dadosFormulario.concurso = String(
        dadosFormulario.concurso || ""
      ).trim();

      dadosFormulario.disciplina = String(
        dadosFormulario.disciplina || ""
      ).trim();

      dadosFormulario.observacoes = String(
        dadosFormulario.observacoes || ""
      ).trim();

      dadosFormulario.duracao = Math.max(
        0,
        Number(dadosFormulario.duracao) || 0
      );

      if (!dadosFormulario.titulo || !dadosFormulario.data) {
        alert("Preencha o título e a data da atividade.");
        return;
      }

      // O app.js recebe os dados e executa o salvamento.
      emitirEvento("save", dadosFormulario);
    });
  }

  /* =========================================================
     FORMULÁRIO
  ========================================================= */

  function abrirFormulario(atividade = null) {
    const modal = containerAtual?.querySelector(
      "#cronogramaModal"
    );

    const formulario = containerAtual?.querySelector(
      "#cronogramaForm"
    );

    if (!modal || !formulario) return;

    formulario.reset();

    formulario.elements.id.value =
      atividade?.id || "";

    formulario.elements.titulo.value =
      atividade?.titulo || "";

    formulario.elements.concurso.value =
      atividade?.concurso || "";

    formulario.elements.disciplina.value =
      atividade?.disciplina || "";

    formulario.elements.data.value =
      atividade?.data || dataHoje();

    formulario.elements.horario.value =
      atividade?.horario || "";

    formulario.elements.duracao.value =
      atividade?.duracao || "";

    formulario.elements.observacoes.value =
      atividade?.observacoes || "";

    containerAtual.querySelector(
      "#cronogramaModalTitulo"
    ).textContent = atividade
      ? "Editar atividade"
      : "Nova atividade";

    modal.hidden = false;

    formulario.elements.titulo.focus();
  }

  function dataHoje() {
    const hoje = new Date();

    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
  }

  function fecharFormulario() {
    const modal = containerAtual?.querySelector(
      "#cronogramaModal"
    );

    if (modal) modal.hidden = true;
  }

  /* =========================================================
     OPERAÇÕES DE DADOS
  ========================================================= */

  function adicionar(dados, novaAtividade) {
    if (!dados || !novaAtividade) return false;

    if (!Array.isArray(dados.atividades)) {
      dados.atividades = [];
    }

    const titulo = String(
      novaAtividade.titulo || ""
    ).trim();

    if (!titulo || !dataLocal(novaAtividade.data)) {
      return false;
    }

    const id = novaAtividade.id ||
      `atividade-${Date.now()}-${Math.random()
        .toString(36).slice(2, 8)}`;

    const existe = dados.atividades.some(
      item => String(item.id) === String(id)
    );

    if (existe) return false;

    dados.atividades.push({
      ...novaAtividade,
      id,
      titulo,
      concurso: String(novaAtividade.concurso || "").trim(),
      disciplina: String(novaAtividade.disciplina || "").trim(),
      data: novaAtividade.data,
      horario: novaAtividade.horario || "",
      duracao: Number(novaAtividade.duracao) || 0,
      observacoes: String(novaAtividade.observacoes || "").trim(),
      concluida: false,
      criadaEm: new Date().toISOString()
    });

    return true;
  }

  function concluir(dados, id) {
    const atividade = dados?.atividades?.find(
      item => String(item.id) === String(id)
    );

    if (!atividade) return false;

    atividade.concluida = !atividade.concluida;

    return true;
  }

  function remover(dados, id) {
    if (!Array.isArray(dados?.atividades)) return false;

    const quantidadeInicial = dados.atividades.length;

    dados.atividades = dados.atividades.filter(
      item => String(item.id) !== String(id)
    );

    return dados.atividades.length < quantidadeInicial;
  }

  /* =========================================================
     API PÚBLICA
  ========================================================= */

  return {
    renderizar,
    adicionar,
    concluir,
    remover
  };

})();
