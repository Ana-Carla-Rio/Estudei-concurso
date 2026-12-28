
/* =========================================================
   ESTUDEI CONCURSO
   MÓDULO: CRONOGRAMA DE ESTUDOS
========================================================= */

window.ModuloCronograma = (() => {
  "use strict";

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

  function obterContainer() {
    return document.getElementById("cronogramaContainer");
  }

  function formatarData(data) {
    if (!data) return "Data não definida";

    // Evita deslocamento de data causado pelo fuso horário.
    const partes = String(data).split("-");

    if (partes.length === 3) {
      return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    return escaparHTML(data);
  }

  function normalizarData(data) {
    if (!data) return "";

    const valor = String(data).trim();

    if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
      return valor;
    }

    const brasileira = valor.match(
      /^(\d{2})\/(\d{2})\/(\d{4})$/
    );

    if (brasileira) {
      return `${brasileira[3]}-${brasileira[2]}-${brasileira[1]}`;
    }

    return "";
  }

  function obterDataHoje() {
    const hoje = new Date();

    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
  }

  function compararAtividades(a, b) {
    const dataA = a.data || "9999-12-31";
    const dataB = b.data || "9999-12-31";

    if (dataA !== dataB) {
      return dataA.localeCompare(dataB);
    }

    return String(a.horario || "").localeCompare(
      String(b.horario || "")
    );
  }

  /* =========================================================
     RENDERIZAÇÃO
  ========================================================= */

  function renderizar(atividades = []) {
    const container = obterContainer();

    if (!container) return;

    const lista = Array.isArray(atividades)
      ? [...atividades].sort(compararAtividades)
      : [];

    const concluidas = lista.filter(
      atividade => atividade.concluida
    ).length;

    const pendentes = lista.length - concluidas;

    const percentual = lista.length
      ? Math.round((concluidas / lista.length) * 100)
      : 0;

    const hoje = obterDataHoje();

    const atividadesHtml = lista.length
      ? lista.map(atividade => {
          const id = escaparHTML(atividade.id);
          const titulo = escaparHTML(
            atividade.titulo || "Atividade sem título"
          );
          const disciplina = escaparHTML(
            atividade.disciplina || "Disciplina não informada"
          );
          const data = escaparHTML(
            formatarData(atividade.data)
          );
          const horario = escaparHTML(
            atividade.horario || "Horário não definido"
          );

          const concluida = Boolean(atividade.concluida);
          const atrasada =
            !concluida &&
            atividade.data &&
            atividade.data < hoje;

          const status = concluida
            ? "Concluída"
            : atrasada
              ? "Pendente — atrasada"
              : "Pendente";

          return `
            <article
              class="card cronograma-card ${concluida ? "atividade-concluida" : ""}"
              data-id="${id}"
            >

              <div class="cronograma-card-conteudo">

                <div class="cronograma-card-principal">

                  <span class="cronograma-disciplina">
                    ${disciplina}
                  </span>

                  <h3>${titulo}</h3>

                  <div class="cronograma-detalhes">
                    <span>
                      <strong>Data:</strong> ${data}
                    </span>

                    <span>
                      <strong>Horário:</strong> ${horario}
                    </span>
                  </div>

                  <span class="cronograma-status ${concluida ? "status-concluida" : atrasada ? "status-atrasada" : "status-pendente"}">
                    ${status}
                  </span>

                </div>

                <div class="cronograma-acoes">

                  <button
                    type="button"
                    class="btn-cronograma-concluir"
                    data-concluir-atividade="${id}"
                  >
                    ${concluida ? "Reabrir" : "Concluir"}
                  </button>

                  <button
                    type="button"
                    class="btn-cronograma-remover"
                    data-remover-atividade="${id}"
                  >
                    Remover
                  </button>

                </div>

              </div>

            </article>
          `;
        }).join("")
      : `
        <div class="cronograma-vazio">
          <h3>Nenhuma atividade cadastrada</h3>

          <p>
            Adicione suas tarefas para organizar
            sua rotina de estudos.
          </p>
        </div>
      `;

    container.innerHTML = `
      <section class="cronograma-pagina">

        <header class="cronograma-header">

          <div>
            <span class="cronograma-eyebrow">
              ORGANIZAÇÃO E ROTINA
            </span>

            <h2>Meu cronograma</h2>

            <p>
              Organize suas atividades e acompanhe
              o andamento dos seus estudos.
            </p>
          </div>

          <button
            type="button"
            class="btn-primary"
            id="addAtividade"
          >
            + Nova atividade
          </button>

        </header>

        <section class="cronograma-resumo">

          <article class="cronograma-indicador">
            <span>Total de atividades</span>
            <strong>${lista.length}</strong>
          </article>

          <article class="cronograma-indicador">
            <span>Pendentes</span>
            <strong>${pendentes}</strong>
          </article>

          <article class="cronograma-indicador">
            <span>Concluídas</span>
            <strong>${concluidas}</strong>
          </article>

          <article class="cronograma-indicador">
            <span>Conclusão</span>
            <strong>${percentual}%</strong>
          </article>

        </section>

        <section class="cronograma-progresso">

          <div class="cronograma-progresso-texto">
            <strong>Progresso das atividades</strong>
            <span>${concluidas} de ${lista.length} concluídas</span>
          </div>

          <div
            class="cronograma-barra"
            role="progressbar"
            aria-valuenow="${percentual}"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-label="Progresso das atividades"
          >
            <span style="width: ${percentual}%"></span>
          </div>

        </section>

        <section class="cronograma-lista">

          <div class="cronograma-lista-header">
            <h3>Atividades programadas</h3>
            <span>${lista.length} registros</span>
          </div>

          ${atividadesHtml}

        </section>

      </section>
    `;
  }

  /* =========================================================
     ADICIONAR ATIVIDADE
  ========================================================= */

  function adicionar(dados, novaAtividade) {
    if (!dados || !novaAtividade) return false;

    if (!Array.isArray(dados.atividades)) {
      dados.atividades = [];
    }

    const titulo = String(
      novaAtividade.titulo || ""
    ).trim();

    if (!titulo) return false;

    const id = novaAtividade.id || (
      `atividade-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}`
    );

    const existe = dados.atividades.some(
      atividade => String(atividade.id) === String(id)
    );

    if (existe) return false;

    const data = normalizarData(novaAtividade.data);

    if (novaAtividade.data && !data) {
      return false;
    }

    dados.atividades.push({
      ...novaAtividade,
      id,
      titulo,
      disciplina: String(
        novaAtividade.disciplina || ""
      ).trim(),
      data,
      horario: String(
        novaAtividade.horario || ""
      ).trim(),
      concluida: Boolean(novaAtividade.concluida)
    });

    return true;
  }

  /* =========================================================
     CONCLUIR OU REABRIR ATIVIDADE
  ========================================================= */

  function concluir(dados, id) {
    if (
      !dados ||
      !Array.isArray(dados.atividades) ||
      id === undefined
    ) {
      return false;
    }

    const atividade = dados.atividades.find(
      item => String(item.id) === String(id)
    );

    if (!atividade) return false;

    atividade.concluida = !atividade.concluida;

    return true;
  }

  /* =========================================================
     REMOVER ATIVIDADE
  ========================================================= */

  function remover(dados, id) {
    if (
      !dados ||
      !Array.isArray(dados.atividades) ||
      id === undefined
    ) {
      return false;
    }

    const tamanhoInicial = dados.atividades.length;

    dados.atividades = dados.atividades.filter(
      atividade => String(atividade.id) !== String(id)
    );

    return dados.atividades.length < tamanhoInicial;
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

