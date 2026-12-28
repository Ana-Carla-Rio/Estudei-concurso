
(() => {
  "use strict";

  const STORAGE_KEY = "estudei_concurso_v1";

  const META_ABAS = {
    dashboard: { titulo: "Visão geral", acao: "+ Novo concurso" },
    concursos: { titulo: "Meus concursos", acao: "+ Novo concurso" },
    questoes: { titulo: "Questões", acao: "+ Nova questão" },
    simulados: { titulo: "Simulados", acao: "+ Novo simulado" },
    cronograma: { titulo: "Cronograma", acao: "+ Nova atividade" },
    flashcards: { titulo: "Flashcards", acao: "+ Novo cartão" },
    pomodoro: { titulo: "Pomodoro", acao: "+ Registrar foco" },
    progresso: { titulo: "Meu progresso", acao: "+ Novo concurso" }
  };

  const CONCURSOS_INSCRITOS = [
    {
      id: "cetesb-tecnico-2026",
      nome: "CETESB",
      orgao: "Companhia Ambiental do Estado de São Paulo",
      cargo: "Técnico Administrativo",
      banca: "FCC",
      protocolo: "126880303",
      prioridade: "Alta",
      status: "Inscrição confirmada"
    },
    {
      id: "cetesb-ti-2026",
      nome: "CETESB",
      orgao: "Companhia Ambiental do Estado de São Paulo",
      cargo: "Analista de TI - Sistemas",
      banca: "FCC",
      protocolo: "126836452",
      prioridade: "Alta",
      status: "Inscrição confirmada"
    },
    {
      id: "trt4-ti-2026",
      nome: "TRT da 4ª Região",
      orgao: "Tribunal Regional do Trabalho da 4ª Região",
      cargo: "Técnico Judiciário - Apoio Especializado - TI",
      banca: "FCC",
      protocolo: "126835205",
      prioridade: "Alta",
      status: "Inscrição confirmada"
    },
    {
      id: "sp-aguas-2026",
      nome: "SP Águas",
      orgao: "Agência de Águas do Estado de São Paulo",
      cargo: "Analista - Tecnologia da Informação e Ciência de Dados",
      banca: "A confirmar",
      protocolo: "260001273889",
      prioridade: "Alta",
      status: "Inscrição confirmada"
    },
    {
      id: "ms-fns-2026",
      nome: "FNS / Ministério da Saúde",
      orgao: "Ministério da Saúde",
      cargo: "Analista de Dados e Controle de Qualidade - Cargo 402",
      banca: "Instituto Avalia",
      protocolo: "3980046744",
      prioridade: "Alta",
      status: "Inscrição confirmada"
    }
  ];

  let state = {
    secaoAtiva: "dashboard",
    busca: "",
    concursos: [],
    questoes: [],
    respostas: {},
    simulados: [],
    atividades: [],
    flashcards: [],
    fcIdx: 0,
    fcVerso: false,
    historico: {
      questoes: 0,
      acertos: 0,
      segundosEstudados: 0
    }
  };

  let timerBase = 25 * 60;
  let timerSeg = 25 * 60;
  let timerRef = null;

  function esc(valor) {
    return String(valor ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function toast(mensagem) {
    const el = document.getElementById("toast");
    if (!el) return;

    el.textContent = mensagem;
    el.hidden = false;

    clearTimeout(el._t);

    el._t = setTimeout(() => {
      el.hidden = true;
    }, 2600);
  }

  function salvar() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (erro) {
      console.error("Não foi possível salvar os dados:", erro);
      toast("Não foi possível salvar os dados.");
    }
  }

  function atualizarConcursosInscritos() {
    const idsInscritos = new Set(
      CONCURSOS_INSCRITOS.map((concurso) => concurso.id)
    );

    const concursosAtualizados = CONCURSOS_INSCRITOS.map((novo) => {
      const existente = state.concursos.find(
        (concurso) => concurso.id === novo.id
      );

      return {
        ...existente,
        ...novo
      };
    });

    const concursosAdicionais = state.concursos.filter(
      (concurso) =>
        !idsInscritos.has(concurso.id) &&
        concurso.id !== "ms-fns-2026"
    );

    state.concursos = [
      ...concursosAtualizados,
      ...concursosAdicionais
    ];
  }

  function carregar() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);

      if (raw) {
        const parsed = JSON.parse(raw);

        state = {
          ...state,
          ...parsed,
          historico: {
            ...state.historico,
            ...(parsed.historico || {})
          },
          respostas: {
            ...(parsed.respostas || {})
          }
        };
      }
    } catch (erro) {
      console.error("Erro ao carregar os dados:", erro);
    }

    if (!Array.isArray(state.concursos)) {
      state.concursos = [];
    }

    if (!Array.isArray(state.questoes)) {
      state.questoes = [];
    }

    if (!Array.isArray(state.simulados)) {
      state.simulados = [];
    }

    if (!Array.isArray(state.atividades)) {
      state.atividades = [];
    }

    if (!Array.isArray(state.flashcards)) {
      state.flashcards = [];
    }

    atualizarConcursosInscritos();

    if (!state.questoes.length) {
      state.questoes = [
        {
          id: "q-1",
          concurso: "sp-aguas-2026",
          disciplina: "Direito Administrativo",
          enunciado:
            "A anulação de ato administrativo ilegal produz, em regra, quais efeitos?",
          alternativas: [
            "Ex nunc",
            "Ex tunc",
            "Apenas prospectivos",
            "Sem efeitos"
          ],
          correta: "B",
          explicacao:
            "A anulação retroage (ex tunc), ressalvadas situações protegidas pelo ordenamento jurídico."
        },
        {
          id: "q-2",
          concurso: "ms-fns-2026",
          disciplina: "Dados e Governança",
          enunciado:
            "Qual cláusula SQL filtra grupos após o GROUP BY?",
          alternativas: [
            "WHERE",
            "SELECT",
            "HAVING",
            "ORDER BY"
          ],
          correta: "C",
          explicacao:
            "HAVING é utilizada para filtrar resultados agrupados."
        }
      ];
    }

    salvar();
  }

  function atualizarBotaoPrincipal() {
    const meta = META_ABAS[state.secaoAtiva] || META_ABAS.dashboard;
    const btn = document.getElementById("acaoPrincipal");

    if (!btn) return;

    const partes = meta.acao.split(" ");
    const sinal = partes.shift() || "+";

    btn.innerHTML = `${esc(sinal)} <span class="compose-label">${esc(partes.join(" "))}</span>`;
  }

  function abrirSecao(id) {
    const alvo = META_ABAS[id] ? id : "dashboard";

    state.secaoAtiva = alvo;
    salvar();

    document.querySelectorAll(".page-section").forEach((secao) => {
      secao.classList.toggle("active", secao.id === alvo);
    });

    document.querySelectorAll(".gmail-tab[data-section]").forEach((tab) => {
      const ativa = tab.dataset.section === alvo;

      tab.classList.toggle("active", ativa);

      if (ativa) {
        tab.setAttribute("aria-current", "page");
      } else {
        tab.removeAttribute("aria-current");
      }
    });

    atualizarBotaoPrincipal();

    document
      .getElementById("gmailSidebar")
      ?.classList.remove("open");

    render(alvo);
  }

  function bateBusca(textos) {
    const termo = state.busca.trim().toLowerCase();

    if (!termo) return true;

    return textos
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(termo);
  }

  function renderDashboard() {
    const el = document.getElementById("dashboardContainer");
    if (!el) return;

    const h = state.historico;

    const taxa = h.questoes
      ? Math.round((h.acertos / h.questoes) * 100)
      : 0;

    const horas = (h.segundosEstudados / 3600).toFixed(1);

    const concursosPrioritarios = state.concursos.filter(
      (concurso) => concurso.prioridade === "Alta"
    ).length;

    el.innerHTML = `
      <div class="card">
        <strong>Resumo dos estudos</strong>

        <p style="margin-top:8px;color:var(--muted);">
          Concursos inscritos:
          <strong>${state.concursos.length}</strong>
          · Questões:
          <strong>${state.questoes.length}</strong>
          · Aproveitamento:
          <strong>${taxa}%</strong>
          · Horas de foco:
          <strong>${horas}h</strong>
        </p>
      </div>

      <div class="card">
        <strong>Prioridades</strong>
        <p style="margin-top:8px;color:var(--muted);">
          ${concursosPrioritarios} concursos com prioridade alta.
        </p>
      </div>

      <div class="card acoes-linha">
        <button type="button" class="btn-primary" data-go="concursos">
          Meus concursos
        </button>

        <button type="button" class="btn-secondary" data-go="questoes">
          Resolver questões
        </button>

        <button type="button" class="btn-secondary" data-go="pomodoro">
          Iniciar Pomodoro
        </button>
      </div>
    `;
  }

  function renderConcursos() {
    const el = document.getElementById("concursosContainer");
    if (!el) return;

    const lista = state.concursos.filter((c) =>
      bateBusca([
        c.nome,
        c.orgao,
        c.cargo,
        c.banca,
        c.protocolo,
        c.prioridade,
        c.status
      ])
    );

    el.innerHTML = lista.length
      ? lista.map((c) => `
          <div class="card concurso-card">
            <div class="concurso-header">
              <strong>${esc(c.nome)}</strong>
              <span class="concurso-status">
                ${esc(c.status || "Em acompanhamento")}
              </span>
            </div>

            <p style="color:var(--muted);font-size:13px;margin:8px 0;">
              ${esc(c.orgao || "")}
            </p>

            <p style="margin:6px 0;">
              <strong>Cargo:</strong>
              ${esc(c.cargo || "Não informado")}
            </p>

            <p style="margin:6px 0;">
              <strong>Banca:</strong>
              ${esc(c.banca || "A confirmar")}
            </p>

            <p style="margin:6px 0;">
              <strong>Protocolo:</strong>
              ${esc(c.protocolo || "Não informado")}
            </p>

            <p style="margin:6px 0 12px;">
              <strong>Prioridade:</strong>
              ${esc(c.prioridade || "Média")}
            </p>

            <div class="acoes-linha">
              <button
                type="button"
                class="btn-secondary"
                data-remover-concurso="${esc(c.id)}"
              >
                Remover
              </button>
            </div>
          </div>
        `).join("")
      : `<div class="card">Nenhum concurso encontrado.</div>`;
  }

  function renderQuestoes() {
    const el = document.getElementById("questoesContainer");
    if (!el) return;

    const lista = state.questoes.filter((q) =>
      bateBusca([
        q.disciplina,
        q.enunciado,
        q.concurso
      ])
    );

    el.innerHTML = lista.length
      ? lista.map((q) => {
          const resp = state.respostas[q.id];

          const concurso = state.concursos.find(
            (c) => c.id === q.concurso
          );

          return `
            <div class="card">
              <small style="color:var(--muted);">
                ${esc(q.disciplina)}
                ${concurso ? " · " + esc(concurso.nome) : ""}
              </small>

              <p style="margin:8px 0 12px;">
                ${esc(q.enunciado)}
              </p>

              <div class="acoes-linha">
                ${(q.alternativas || []).map((alt, i) => {
                  const letra = String.fromCharCode(65 + i);

                  return `
                    <button
                      type="button"
                      class="btn-secondary"
                      data-responder-qid="${esc(q.id)}"
                      data-letra="${letra}"
                      ${resp ? "disabled" : ""}
                    >
                      ${letra}) ${esc(alt)}
                    </button>
                  `;
                }).join("")}
              </div>

              ${
                resp
                  ? `
                    <p style="margin-top:12px;font-size:13px;">
                      Gabarito:
                      <strong>${esc(q.correta)}</strong>
                      · Sua resposta:
                      <strong>${esc(resp)}</strong>
                    </p>

                    <p style="font-size:13px;color:var(--muted);">
                      ${esc(q.explicacao || "")}
                    </p>
                  `
                  : ""
              }
            </div>
          `;
        }).join("")
      : `<div class="card">Nenhuma questão cadastrada.</div>`;
  }

  function renderSimulados() {
    const el = document.getElementById("simuladosContainer");
    if (!el) return;

    const lista = state.simulados.filter((s) =>
      bateBusca([s.nome])
    );

    el.innerHTML = lista.length
      ? lista.map((s) => `
          <div class="card">
            <strong>${esc(s.nome)}</strong>
            <p style="margin-top:8px;">
              ${s.acertos}/${s.total} acertos
              (${s.percentual}%)
            </p>
          </div>
        `).join("")
      : `<div class="card">Nenhum simulado registrado.</div>`;
  }

  function renderCronograma() {
    const el = document.getElementById("cronogramaContainer");
    if (!el) return;

    const lista = state.atividades.filter((a) =>
      bateBusca([a.titulo, a.disciplina])
    );

    el.innerHTML = lista.length
      ? lista.map((a) => `
          <div class="card acoes-linha" style="justify-content:space-between;">
            <div>
              <strong style="${a.feita ? "text-decoration:line-through;opacity:.6;" : ""}">
                ${esc(a.titulo)}
              </strong>

              <p style="font-size:12px;color:var(--muted);">
                ${esc(a.disciplina || "")}
              </p>
            </div>

            <button
              type="button"
              class="btn-secondary"
              data-toggle-ativ="${esc(a.id)}"
            >
              ${a.feita ? "Reabrir" : "Concluir"}
            </button>
          </div>
        `).join("")
      : `<div class="card">Nenhuma atividade cadastrada.</div>`;
  }

  function renderFlashcards() {
    const el = document.getElementById("flashcardsContainer");
    if (!el) return;

    if (!state.flashcards.length) {
      el.innerHTML = `<div class="card">Nenhum flashcard criado.</div>`;
      return;
    }

    const idx =
      ((state.fcIdx % state.flashcards.length) +
        state.flashcards.length) %
      state.flashcards.length;

    const card = state.flashcards[idx];

    el.innerHTML = `
      <div class="card">
        <small style="color:var(--muted);">
          Cartão ${idx + 1} de ${state.flashcards.length}
        </small>

        <p style="margin:16px 0;">
          <strong>
            ${esc(state.fcVerso ? card.resposta : card.pergunta)}
          </strong>
        </p>

        <div class="acoes-linha">
          <button type="button" class="btn-primary" id="fcVirar">
            Virar cartão
          </button>

          <button type="button" class="btn-secondary" id="fcPrev">
            Anterior
          </button>

          <button type="button" class="btn-secondary" id="fcNext">
            Próximo
          </button>
        </div>
      </div>
    `;
  }

  function renderPomodoro() {
    const el = document.getElementById("pomodoroContainer");
    if (!el) return;

    const m = String(Math.floor(timerSeg / 60)).padStart(2, "0");
    const s = String(timerSeg % 60).padStart(2, "0");

    el.innerHTML = `
      <div class="card" style="text-align:center;">
        <div class="acoes-linha" style="justify-content:center;">
          <button type="button" class="btn-secondary" data-pomo="25">
            25 min
          </button>

          <button type="button" class="btn-secondary" data-pomo="5">
            5 min
          </button>

          <button type="button" class="btn-secondary" data-pomo="15">
            15 min
          </button>
        </div>

        <div style="font-size:44px;font-weight:800;margin:16px 0;">
          ${m}:${s}
        </div>

        <div class="acoes-linha" style="justify-content:center;">
          <button type="button" class="btn-primary" id="pomoToggle">
            ${timerRef ? "Pausar" : "Iniciar"}
          </button>

          <button type="button" class="btn-secondary" id="pomoReset">
            Reiniciar
          </button>
        </div>
      </div>
    `;
  }

  function renderProgresso() {
    const el = document.getElementById("progressoContainer");
    if (!el) return;

    const h = state.historico;

    const taxa = h.questoes
      ? Math.round((h.acertos / h.questoes) * 100)
      : 0;

    const horas = (h.segundosEstudados / 3600).toFixed(1);

    el.innerHTML = `
      <div class="card">
        <p>Questões respondidas: <strong>${h.questoes}</strong></p>
        <p>Acertos: <strong>${h.acertos}</strong></p>
        <p>Aproveitamento: <strong>${taxa}%</strong></p>
        <p>Horas estudadas: <strong>${horas}h</strong></p>
        <p>Simulados realizados: <strong>${state.simulados.length}</strong></p>
        <p>Concursos acompanhados: <strong>${state.concursos.length}</strong></p>
      </div>
    `;
  }

  function render(id) {
    if (id === "dashboard") renderDashboard();
    if (id === "concursos") renderConcursos();
    if (id === "questoes") renderQuestoes();
    if (id === "simulados") renderSimulados();
    if (id === "cronograma") renderCronograma();
    if (id === "flashcards") renderFlashcards();
    if (id === "pomodoro") renderPomodoro();
    if (id === "progresso") renderProgresso();
  }

  function cadastrarConcurso() {
    const nome = prompt("Nome do concurso:");
    if (!nome?.trim()) return;

    const orgao = prompt("Órgão:");
    const cargo = prompt("Cargo:");
    const banca = prompt("Banca:");
    const prioridade =
      prompt("Prioridade (Alta, Média ou Baixa):", "Média") || "Média";

    state.concursos.unshift({
      id: "c-" + Date.now(),
      nome: nome.trim(),
      orgao: orgao || "",
      cargo: cargo || "",
      banca: banca || "",
      protocolo: "",
      prioridade,
      status: "Em acompanhamento"
    });

    salvar();
    abrirSecao("concursos");
    toast("Concurso cadastrado.");
  }

  function cadastrarQuestao() {
    const disciplina = prompt("Disciplina:");
    if (!disciplina?.trim()) return;

    const enunciado = prompt("Enunciado da questão:");
    if (!enunciado?.trim()) return;

    const concursoEscolhido = prompt(
      "ID do concurso (opcional):\n" +
      state.concursos.map((c) => `${c.id} - ${c.nome}`).join("\n")
    );

    const alternativas = [];

    for (let i = 0; i < 4; i++) {
      const letra = String.fromCharCode(65 + i);
      const alternativa = prompt(`Alternativa ${letra}:`);

      if (!alternativa?.trim()) {
        toast("Preencha as quatro alternativas.");
        return;
      }

      alternativas.push(alternativa.trim());
    }

    const correta = (
      prompt("Gabarito (A, B, C ou D):", "A") || "A"
    ).trim().toUpperCase();

    const explicacao = prompt("Comentário ou explicação:");

    state.questoes.unshift({
      id: "q-" + Date.now(),
      concurso: state.concursos.some(
        (c) => c.id === concursoEscolhido
      )
        ? concursoEscolhido
        : "",
      disciplina: disciplina.trim(),
      enunciado: enunciado.trim(),
      alternativas,
      correta: ["A", "B", "C", "D"].includes(correta)
        ? correta
        : "A",
      explicacao: explicacao || ""
    });

    salvar();
    renderQuestoes();
    toast("Questão adicionada.");
  }

  function criarSimulado() {
    const base = state.questoes.slice(0, 5);

    if (!base.length) {
      toast("Cadastre questões antes de criar um simulado.");
      return;
    }

    let acertos = 0;

    base.forEach((q, i) => {
      const resp = prompt(
        `Questão ${i + 1} de ${base.length}\n\n` +
        `${q.enunciado}\n\nDigite A, B, C ou D:`
      );

      if (
        resp &&
        resp.trim().toUpperCase() === q.correta
      ) {
        acertos += 1;
      }
    });

    const pct = Math.round((acertos / base.length) * 100);

    state.simulados.unshift({
      nome: "Simulado " + (state.simulados.length + 1),
      acertos,
      total: base.length,
      percentual: pct
    });

    state.historico.questoes += base.length;
    state.historico.acertos += acertos;

    salvar();
    renderSimulados();
    toast(`Simulado: ${acertos}/${base.length} (${pct}%)`);
  }

  function cadastrarAtividade() {
    const titulo = prompt("Atividade de estudo:");
    if (!titulo?.trim()) return;

    const disciplina = prompt("Disciplina:") || "";

    state.atividades.unshift({
      id: "a-" + Date.now(),
      titulo: titulo.trim(),
      disciplina,
      feita: false
    });

    salvar();
    renderCronograma();
    toast("Atividade adicionada.");
  }

  function cadastrarFlashcard() {
    const pergunta = prompt("Pergunta:");
    if (!pergunta?.trim()) return;

    const resposta = prompt("Resposta:");
    if (!resposta?.trim()) return;

    state.flashcards.push({
      pergunta: pergunta.trim(),
      resposta: resposta.trim()
    });

    state.fcIdx = state.flashcards.length - 1;
    state.fcVerso = false;

    salvar();
    renderFlashcards();
    toast("Flashcard salvo.");
  }

  function registrarFoco() {
    const min = Math.max(
      1,
      Number(prompt("Minutos de foco para registrar:", "25")) || 25
    );

    state.historico.segundosEstudados += min * 60;

    salvar();
    renderPomodoro();
    toast(`${min} minutos registrados.`);
  }

  function acaoDaAbaAtual() {
    const aba = state.secaoAtiva;

    if (aba === "questoes") {
      cadastrarQuestao();
      return;
    }

    if (aba === "simulados") {
      criarSimulado();
      return;
    }

    if (aba === "cronograma") {
      cadastrarAtividade();
      return;
    }

    if (aba === "flashcards") {
      cadastrarFlashcard();
      return;
    }

    if (aba === "pomodoro") {
      registrarFoco();
      return;
    }

    cadastrarConcurso();
  }

  function bind() {
    document.querySelectorAll(".gmail-tab[data-section]").forEach((tab) => {
      tab.addEventListener("click", () => {
        abrirSecao(tab.dataset.section);
      });
    });

    document
      .getElementById("acaoPrincipal")
      ?.addEventListener("click", acaoDaAbaAtual);

    document.getElementById("menuToggle")?.addEventListener("click", () => {
      const sidebar = document.getElementById("gmailSidebar");
      if (!sidebar) return;

      if (window.innerWidth <= 820) {
        sidebar.classList.toggle("open");
      } else {
        sidebar.classList.toggle("collapsed");
      }
    });

    document.getElementById("buscaGlobal")?.addEventListener("input", (e) => {
      state.busca = e.target.value || "";
      render(state.secaoAtiva);
    });

    document.addEventListener("click", (e) => {
      const alvo = e.target instanceof Element ? e.target : null;
      if (!alvo) return;

      const go = alvo.closest("[data-go]")?.dataset.go;

      if (go) {
        abrirSecao(go);
        return;
      }

      const rem = alvo.closest("[data-remover-concurso]")
        ?.dataset.removerConcurso;

      if (rem) {
        state.concursos = state.concursos.filter(
          (c) => String(c.id) !== String(rem)
        );

        salvar();
        renderConcursos();
        toast("Concurso removido.");
        return;
      }

      const alt = alvo.closest("[data-responder-qid]");

      if (alt) {
        const qid = alt.dataset.responderQid;
        const letra = alt.dataset.letra;

        const q = state.questoes.find(
          (x) => String(x.id) === String(qid)
        );

        if (!q || state.respostas[qid]) return;

        state.respostas[qid] = letra;
        state.historico.questoes += 1;

        if (letra === q.correta) {
          state.historico.acertos += 1;
        }

        salvar();
        renderQuestoes();
        return;
      }

      const tog = alvo.closest("[data-toggle-ativ]")
        ?.dataset.toggleAtiv;

      if (tog) {
        const atividade = state.atividades.find(
          (x) => String(x.id) === String(tog)
        );

        if (atividade) {
          atividade.feita = !atividade.feita;
          salvar();
          renderCronograma();
        }

        return;
      }

      const pMin = alvo.closest("[data-pomo]")?.dataset.pomo;

      if (pMin) {
        clearInterval(timerRef);
        timerRef = null;

        timerBase = (Number(pMin) || 25) * 60;
        timerSeg = timerBase;

        renderPomodoro();
        return;
      }

      if (alvo.closest("#pomoToggle")) {
        if (timerRef) {
          clearInterval(timerRef);
          timerRef = null;
          renderPomodoro();
          return;
        }

        timerRef = setInterval(() => {
          timerSeg = Math.max(0, timerSeg - 1);

          if (timerSeg === 0) {
            clearInterval(timerRef);
            timerRef = null;

            if (timerBase >= 1500) {
              state.historico.segundosEstudados += timerBase;
              salvar();
            }

            toast("Ciclo concluído!");
          }

          renderPomodoro();
        }, 1000);

        renderPomodoro();
        return;
      }

      if (alvo.closest("#pomoReset")) {
        clearInterval(timerRef);
        timerRef = null;
        timerSeg = timerBase;
        renderPomodoro();
        return;
      }

      if (alvo.closest("#fcVirar")) {
        state.fcVerso = !state.fcVerso;
        renderFlashcards();
        return;
      }

      if (alvo.closest("#fcPrev")) {
        state.fcIdx =
          (state.fcIdx - 1 + state.flashcards.length) %
          Math.max(1, state.flashcards.length);

        state.fcVerso = false;
        renderFlashcards();
        return;
      }

      if (alvo.closest("#fcNext")) {
        state.fcIdx =
          (state.fcIdx + 1) %
          Math.max(1, state.flashcards.length);

        state.fcVerso = false;
        renderFlashcards();
      }
    });

    document.getElementById("btn-export-data")?.addEventListener("click", () => {
      const blob = new Blob(
        [JSON.stringify(state, null, 2)],
        { type: "application/json" }
      );

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");

      a.href = url;
      a.download = "estudei-concurso-backup.json";
      a.click();

      URL.revokeObjectURL(url);
      toast("Backup exportado.");
    });

    document
      .getElementById("input-import-data")
      ?.addEventListener("change", (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();

        reader.onload = () => {
          try {
            const parsed = JSON.parse(
              String(reader.result || "{}")
            );

            if (
              parsed &&
              typeof parsed === "object" &&
              !Array.isArray(parsed)
            ) {
              state = {
                ...state,
                ...parsed,
                historico: {
                  ...state.historico,
                  ...(parsed.historico || {})
                },
                respostas: {
                  ...(parsed.respostas || {})
                }
              };

              atualizarConcursosInscritos();
              salvar();

              abrirSecao(state.secaoAtiva || "dashboard");
              toast("Backup importado.");
            }
          } catch (erro) {
            console.error(erro);
            toast("Arquivo JSON inválido.");
          } finally {
            e.target.value = "";
          }
        };

        reader.readAsText(file);
      });
  }

  function init() {
    const dt = document.getElementById("currentDate");

    if (dt) {
      dt.textContent = new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "short"
      }).format(new Date());
    }

    carregar();
    bind();
    abrirSecao(state.secaoAtiva || "dashboard");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
