
/* =========================================================
   ESTUDEI CONCURSO
   MÓDULO: PLANEJADOR SEMANAL
========================================================= */

window.ModuloCronograma = (() => {
  "use strict";

  let semanaAtual = inicioDaSemana(new Date());
  let containerAtual = null;

  const DIAS = [
    "Segunda", "Terça", "Quarta", "Quinta",
    "Sexta", "Sábado", "Domingo"
  ];

  const MESES = [
    "janeiro", "fevereiro", "março", "abril",
    "maio", "junho", "julho", "agosto",
    "setembro", "outubro", "novembro", "dezembro"
  ];

  /* =========================================================
     UTILITÁRIOS
  ========================================================= */

  function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[caractere]);
  }

  // Interpreta datas ISO como datas locais, sem deslocamento de fuso.
  function dataLocal(valor) {
    if (valor instanceof Date) {
      return new Date(
        valor.getFullYear(),
        valor.getMonth(),
        valor.getDate()
      );
    }

    const texto = String(valor ?? "").trim();

    const iso = texto.match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (iso) {
      return new Date(
        Number(iso[1]),
        Number(iso[2]) - 1,
        Number(iso[3])
      );
    }

    const data = new Date(valor);

    if (Number.isNaN(data.getTime())) {
      return new Date(NaN);
    }

    return new Date(
      data.getFullYear(),
      data.getMonth(),
      data.getDate()
    );
  }

  function dataISO(valor) {
    const data = dataLocal(valor);

    if (Number.isNaN(data.getTime())) return "";

    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, "0");
    const dia = String(data.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
  }

  function inicioDaSemana(valor) {
    const data = dataLocal(valor);
    const dia = data.getDay();

    data.setDate(data.getDate() + (dia === 0 ? -6 : 1 - dia));

    return data;
  }

  function somarDias(data, quantidade) {
    const novaData = new Date(data);
    novaData.setDate(novaData.getDate() + quantidade);
    return novaData;
  }

  function formatarData(valor, opcoes = {}) {
    const data = dataLocal(valor);

    if (Number.isNaN(data.getTime())) return "";

    return new Intl.DateTimeFormat("pt-BR", opcoes).format(data);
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

  function obterIntervaloSemana() {
    const inicio = semanaAtual;
    const fim = somarDias(inicio, 6);

    if (inicio.getMonth() === fim.getMonth()) {
      return `${inicio.getDate()} a ${fim.getDate()} de ${MESES[fim.getMonth()]} de ${fim.getFullYear()}`;
    }

    return `${formatarData(inicio, {
      day: "2-digit",
      month: "short"
    })} a ${formatarData(fim, {
      day: "2-digit",
      month: "short",
      year: "numeric"
    })}`;
  }

  function obterAtividadePorId(id) {
    return (window.__cronogramaAtividades || []).find(
      atividade => String(atividade.id) === String(id)
    );
  }

  /* =========================================================
     RENDERIZAÇÃO
  ========================================================= */

  function renderizar(atividades = []) {
    const container = document.getElementById("cronogramaContainer");

    if (!container) return;

    containerAtual = container;

    const lista = Array.isArray(atividades) ? atividades : [];

    window.__cronogramaAtividades = lista;

    const inicio = dataISO(semanaAtual);
    const fim = dataISO(somarDias(semanaAtual, 6));
    const hoje = dataISO(new Date());

    const atividadesSemana = lista.filter(atividade => {
      const data = dataISO(atividade.data);

      return data && data >= inicio && data <= fim;
    });

    const concluidas = atividadesSemana.filter(
      atividade => atividade.concluida
    ).length;

    const pendentes = atividadesSemana.length - concluidas;

    const minutos = atividadesSemana.reduce(
      (total, atividade) =>
        total + (Number(atividade.duracao) || 0),
      0
    );

    const percentual = atividadesSemana.length
      ? Math.round((concluidas / atividadesSemana.length) * 100)
      : 0;

    const concursos = [...new Set(
      lista.map(a => a.concurso).filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, "pt-BR"));

    const disciplinas = [...new Set(
      lista.map(a => a.disciplina).filter(Boolean)
    )].sort((a, b) => a.localeCompare(b, "pt-BR"));

    const diasHTML = DIAS.map((nome, indice) => {
      const data = dataISO(somarDias(semanaAtual, indice));

      const tarefas = atividadesSemana
        .filter(atividade => dataISO(atividade.data) === data)
        .sort((a, b) =>
          String(a.horario || "").localeCompare(
            String(b.horario || "")
          )
        );

      const cards = tarefas.length
        ? tarefas.map(atividade => {
            const id = escaparHTML(atividade.id);
            const concluida = Boolean(atividade.concluida);
            const atrasada = !concluida && data < hoje;

            const status = concluida
              ? "concluida"
              : atrasada
                ? "atrasada"
                : "pendente";

            const textoStatus = concluida
              ? "Concluída"
              : atrasada
                ? "Atrasada"
                : "Pendente";

            return `
              <article
                class="plan-card ${concluida ? "is-done" : ""}"
                data-atividade-id="${id}"
              >
                <div class="plan-card-top">
                  <span class="plan-time">
                    ${escaparHTML(atividade.horario || "Sem horário")}
                  </span>

                  <span class="plan-status ${status}">
                    ${textoStatus}
                  </span>
                </div>

                <h4>${escaparHTML(atividade.titulo || "Estudo")}</h4>

                <p class="plan-subject">
                  ${escaparHTML(atividade.disciplina || "Sem disciplina")}
                </p>

                ${atividade.concurso ? `
                  <p class="plan-contest">
                    ${escaparHTML(atividade.concurso)}
                  </p>
                ` : ""}

                ${atividade.duracao ? `
                  <span class="plan-duration">
                    ${Number(atividade.duracao)} minutos
                  </span>
                ` : ""}

                ${atividade.observacoes ? `
                  <p class="plan-observations">
                    ${escaparHTML(atividade.observacoes)}
                  </p>
                ` : ""}

                <div class="plan-card-actions">
                  <button
                    type="button"
                    data-plan-action="toggle"
                    data-id="${id}"
                  >
                    ${concluida ? "Reabrir" : "Concluir"}
                  </button>

                  <button
                    type="button"
                    data-plan-action="edit"
                    data-id="${id}"
                  >
                    Editar
                  </button>

                  <button
                    type="button"
                    data-plan-action="delete"
                    data-id="${id}"
                  >
                    Excluir
                  </button>
                </div>
              </article>
            `;
          }).join("")
        : `<div class="plan-empty-day">Sem atividades</div>`;

      return `
        <section class="plan-day ${data === hoje ? "is-today" : ""}">
          <header class="plan-day-header">
            <span>${nome}</span>
            <strong>${formatarData(data, {
              day: "2-digit"
            })}</strong>
          </header>

          <div class="plan-day-content">
            ${cards}
          </div>

          <button
            type="button"
            class="plan-add-day"
            data-plan-action="new"
            data-date="${data}"
          >
            + Adicionar
          </button>
        </section>
      `;
    }).join("");

    container.innerHTML = `
      <section class="cronograma-pagina">

        <header class="plan-header">
          <div>
            <span class="plan-eyebrow">ORGANIZAÇÃO E ROTINA</span>
            <h2>Meu cronograma</h2>
            <p>
              Planeje sua semana, distribua as matérias
              e acompanhe seu ritmo de estudos.
            </p>
          </div>

          <button
            type="button"
            class="plan-primary"
            data-plan-action="new"
          >
            + Nova atividade
          </button>
        </header>

        <section class="plan-summary">
          <article class="plan-stat">
            <span>Atividades da semana</span>
            <strong>${atividadesSemana.length}</strong>
          </article>

          <article class="plan-stat">
            <span>Concluídas</span>
            <strong>${concluidas}</strong>
          </article>

          <article class="plan-stat">
            <span>Pendentes</span>
            <strong>${pendentes}</strong>
          </article>

          <article class="plan-stat">
            <span>Tempo planejado</span>
            <strong>
              ${Math.floor(minutos / 60)}h${String(minutos % 60).padStart(2, "0")}
            </strong>
          </article>
        </section>

        <section class="plan-progress">
          <div class="plan-progress-info">
            <strong>Progresso semanal</strong>
            <span>
              ${percentual}% concluído ·
              ${concluidas} de ${atividadesSemana.length} atividades
            </span>
          </div>

          <div
            class="plan-progress-track"
            role="progressbar"
            aria-valuenow="${percentual}"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-label="Progresso semanal"
          >
            <span style="width: ${percentual}%"></span>
          </div>
        </section>

        <section class="plan-calendar">

          <div class="plan-calendar-toolbar">
            <div class="plan-week-title">
              <h3>${obterIntervaloSemana()}</h3>
              <span>Visão semanal</span>
            </div>

            <div class="plan-week-actions">
              <button
                type="button"
                data-plan-action="previous"
                aria-label="Semana anterior"
              >‹</button>

              <button
                type="button"
                data-plan-action="today"
              >Hoje</button>

              <button
                type="button"
                data-plan-action="next"
                aria-label="Próxima semana"
              >›</button>
            </div>
          </div>

          <div class="plan-filters">
            <label>
              Concurso
              <select id="planFilterContest">
                <option value="">Todos os concursos</option>
                ${concursos.map(concurso => `
                  <option value="${escaparHTML(concurso)}">
                    ${escaparHTML(concurso)}
                  </option>
                `).join("")}
              </select>
            </label>

            <label>
              Disciplina
              <select id="planFilterSubject">
                <option value="">Todas as disciplinas</option>
                ${disciplinas.map(disciplina => `
                  <option value="${escaparHTML(disciplina)}">
                    ${escaparHTML(disciplina)}
                  </option>
                `).join("")}
              </select>
            </label>
          </div>

          <div class="plan-week-grid">
            ${diasHTML}
          </div>

        </section>

        <div class="plan-modal" id="planModal" hidden>
          <div
            class="plan-modal-backdrop"
            data-plan-action="close"
          ></div>

          <section
            class="plan-modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="planModalTitle"
          >
            <header>
              <div>
                <span class="plan-eyebrow">PLANEJAMENTO</span>
                <h3 id="planModalTitle">Nova atividade</h3>
              </div>

              <button
                type="button"
                data-plan-action="close"
                aria-label="Fechar"
              >×</button>
            </header>

            <form id="planActivityForm">
              <input type="hidden" name="id">

              <label class="plan-field">
                O que você vai estudar?
                <input
                  name="titulo"
                  required
                  maxlength="120"
                  placeholder="Ex.: Revisar atos administrativos"
                >
              </label>

              <div class="plan-form-row">
                <label class="plan-field">
                  Concurso
                  <input
                    name="concurso"
                    list="planContestOptions"
                    placeholder="Selecione ou digite"
                  >
                </label>

                <datalist id="planContestOptions">
                  ${concursos.map(c => `
                    <option value="${escaparHTML(c)}"></option>
                  `).join("")}
                </datalist>

                <label class="plan-field">
                  Disciplina
                  <input
                    name="disciplina"
                    list="planSubjectOptions"
                    placeholder="Ex.: Direito Administrativo"
                  >
                </label>

                <datalist id="planSubjectOptions">
                  ${disciplinas.map(d => `
                    <option value="${escaparHTML(d)}"></option>
                  `).join("")}
                </datalist>
              </div>

              <div class="plan-form-row plan-form-row-three">
                <label class="plan-field">
                  Data
                  <input
                    name="data"
                    type="date"
                    required
                    value="${hoje}"
                  >
                </label>

                <label class="plan-field">
                  Horário
                  <input name="horario" type="time">
                </label>

                <label class="plan-field">
                  Duração (min)
                  <input
                    name="duracao"
                    type="number"
                    min="5"
                    step="5"
                    placeholder="60"
                  >
                </label>
              </div>

              <label class="plan-field">
                Observações
                <textarea
                  name="observacoes"
                  rows="3"
                  maxlength="500"
                  placeholder="Tópicos, páginas ou metas desta sessão..."
                ></textarea>
              </label>

              <footer>
                <button
                  type="button"
                  class="plan-secondary"
                  data-plan-action="close"
                >
                  Cancelar
                </button>

                <button type="submit" class="plan-primary">
                  Salvar atividade
                </button>
              </footer>
            </form>
          </section>
        </div>

      </section>
    `;

    configurarEventos(container);
    aplicarFiltros();
  }

  /* =========================================================
     EVENTOS
  ========================================================= */

  function configurarEventos(container) {
    if (container.dataset.planEvents === "1") return;

    container.dataset.planEvents = "1";

    container.addEventListener("click", evento => {
      const botao = evento.target.closest("[data-plan-action]");
      if (!botao || !container.contains(botao)) return;

      const acao = botao.dataset.planAction;
      const id = botao.dataset.id;

      if (acao === "previous") {
        semanaAtual = somarDias(semanaAtual, -7);
        emitirEvento("refresh");
      }

      if (acao === "next") {
        semanaAtual = somarDias(semanaAtual, 7);
        emitirEvento("refresh");
      }

      if (acao === "today") {
        semanaAtual = inicioDaSemana(new Date());
        emitirEvento("refresh");
      }

      if (acao === "new") {
        abrirFormulario(botao.dataset.date || "");
      }

      if (acao === "close") {
        fecharFormulario();
      }

      if (acao === "toggle") {
        emitirEvento("toggle", { id });
      }

      if (acao === "edit") {
        const atividade = obterAtividadePorId(id);

        if (atividade) {
          abrirFormulario("", atividade);
        }
      }

      if (acao === "delete") {
        emitirEvento("delete", { id });
      }
    });

    container.addEventListener("submit", evento => {
      if (evento.target.id !== "planActivityForm") return;

      evento.preventDefault();

      const formulario = evento.target;

      if (!formulario.reportValidity()) return;

      const formularioDados = Object.fromEntries(
        new FormData(formulario).entries()
      );

      formularioDados.titulo = String(
        formularioDados.titulo || ""
      ).trim();

      formularioDados.duracao = Math.max(
        0,
        Number(formularioDados.duracao) || 0
      );

      formularioDados.concurso = String(
        formularioDados.concurso || ""
      ).trim();

      formularioDados.disciplina = String(
        formularioDados.disciplina || ""
      ).trim();

      formularioDados.observacoes = String(
        formularioDados.observacoes || ""
      ).trim();

      emitirEvento("save", formularioDados);
    });

    container.addEventListener("change", evento => {
      if (
        evento.target.id === "planFilterContest" ||
        evento.target.id === "planFilterSubject"
      ) {
        aplicarFiltros();
      }
    });

    // Fecha o modal ao pressionar ESC.
    container.addEventListener("keydown", evento => {
      if (evento.key === "Escape") {
        fecharFormulario();
      }
    });
  }

  /* =========================================================
     FORMULÁRIO
  ========================================================= */

  function abrirFormulario(data = "", atividade = null) {
    const modal = containerAtual?.querySelector("#planModal");
    const formulario = containerAtual?.querySelector("#planActivityForm");

    if (!modal || !formulario) return;

    formulario.reset();

    formulario.elements.id.value = atividade?.id || "";
    formulario.elements.titulo.value = atividade?.titulo || "";
    formulario.elements.concurso.value = atividade?.concurso || "";
    formulario.elements.disciplina.value = atividade?.disciplina || "";

    formulario.elements.data.value =
      atividade?.data
        ? dataISO(atividade.data)
        : data || dataISO(new Date());

    formulario.elements.horario.value = atividade?.horario || "";
    formulario.elements.duracao.value = atividade?.duracao || "";
    formulario.elements.observacoes.value =
      atividade?.observacoes || "";

    containerAtual.querySelector("#planModalTitle").textContent =
      atividade ? "Editar atividade" : "Nova atividade";

    modal.hidden = false;

    formulario.elements.titulo.focus();
  }

  function fecharFormulario() {
    const modal = containerAtual?.querySelector("#planModal");

    if (modal) {
      modal.hidden = true;
    }
  }

  /* =========================================================
     FILTROS
  ========================================================= */

  function aplicarFiltros() {
    if (!containerAtual) return;

    const concurso =
      containerAtual.querySelector("#planFilterContest")?.value || "";

    const disciplina =
      containerAtual.querySelector("#planFilterSubject")?.value || "";

    containerAtual.querySelectorAll(".plan-card").forEach(card => {
      const atividade = obterAtividadePorId(
        card.dataset.atividadeId
      );

      const visivel = Boolean(
        atividade &&
        (!concurso || atividade.concurso === concurso) &&
        (!disciplina || atividade.disciplina === disciplina)
      );

      card.hidden = !visivel;
    });

    containerAtual.querySelectorAll(".plan-day").forEach(dia => {
      const cardsVisiveis = [
        ...dia.querySelectorAll(".plan-card")
      ].some(card => !card.hidden);

      const possuiCards = dia.querySelector(".plan-card");

      const vazio = dia.querySelector(".plan-empty-day");

      if (vazio) {
        vazio.hidden = Boolean(possuiCards && !cardsVisiveis);
      }
    });
  }

  /* =========================================================
     CRUD
  ========================================================= */

  function adicionar(dados, novaAtividade) {
    if (!dados || !novaAtividade) return false;

    if (!Array.isArray(dados.atividades)) {
      dados.atividades = [];
    }

    const titulo = String(
      novaAtividade.titulo || ""
    ).trim();

    const data = dataISO(novaAtividade.data);

    if (!titulo || !data) return false;

    const id = novaAtividade.id ||
      `atividade-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const existe = dados.atividades.some(
      atividade => String(atividade.id) === String(id)
    );

    if (existe) return false;

    dados.atividades.push({
      ...novaAtividade,
      id,
      titulo,
      concurso: String(novaAtividade.concurso || "").trim(),
      disciplina: String(novaAtividade.disciplina || "").trim(),
      data,
      horario: String(novaAtividade.horario || ""),
      duracao: Number(novaAtividade.duracao) || 0,
      observacoes: String(novaAtividade.observacoes || "").trim(),
      concluida: Boolean(novaAtividade.concluida),
      criadaEm: novaAtividade.criadaEm || new Date().toISOString()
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
      atividade => String(atividade.id) !== String(id)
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
