(() => {
  "use strict";

  const STORAGE_KEY = "estudei_concurso_v1";

  const META_ABAS = {
    dashboard: { titulo: "Visao geral", acao: "+ Novo concurso" },
    concursos: { titulo: "Meus concursos", acao: "+ Novo concurso" },
    questoes: { titulo: "Questoes", acao: "+ Nova questao" },
    simulados: { titulo: "Simulados", acao: "+ Novo simulado" },
    cronograma: { titulo: "Cronograma", acao: "+ Nova atividade" },
    flashcards: { titulo: "Flashcards", acao: "+ Novo cartao" },
    pomodoro: { titulo: "Pomodoro", acao: "+ Registrar foco" },
    progresso: { titulo: "Meu progresso", acao: "+ Novo concurso" }
  };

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
    historico: { questoes: 0, acertos: 0, segundosEstudados: 0 }
  };

  let timerBase = 25 * 60;
  let timerSeg = 25 * 60;
  let timerRef = null;

  function esc(v) {
    return String(v ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(el._t);
    el._t = setTimeout(() => {
      el.hidden = true;
    }, 2600);
  }

  function salvar() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function carregar() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        state = {
          ...state,
          ...parsed,
          historico: { ...state.historico, ...(parsed.historico || {}) },
          respostas: { ...(parsed.respostas || {}) }
        };
      }
    } catch (_) {}

    if (!state.concursos.length) {
      state.concursos = [
        { id: "sp-aguas-2026", nome: "SP Aguas", orgao: "Agencia de Aguas", banca: "FGV", prioridade: "Alta" },
        { id: "ms-fns-2026", nome: "MS / FNS PSS", orgao: "Ministerio da Saude", banca: "Banca local", prioridade: "Media" }
      ];
    }

    if (!state.questoes.length) {
      state.questoes = [
        {
          id: "q-1",
          concurso: "sp-aguas-2026",
          disciplina: "Direito Administrativo",
          enunciado: "A anulacao de ato administrativo ilegal produz, em regra, quais efeitos?",
          alternativas: ["Ex nunc", "Ex tunc", "Apenas prospectivos", "Sem efeitos"],
          correta: "B",
          explicacao: "A anulacao retroage (ex tunc), resguardados terceiros de boa-fe."
        },
        {
          id: "q-2",
          concurso: "ms-fns-2026",
          disciplina: "Dados e Governanca",
          enunciado: "Qual clausula SQL filtra grupos apos o GROUP BY?",
          alternativas: ["WHERE", "SELECT", "HAVING", "ORDER BY"],
          correta: "C",
          explicacao: "HAVING atua sobre resultados agregados."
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

    document.querySelectorAll(".page-section").forEach((sec) => {
      sec.classList.toggle("active", sec.id === alvo);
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
    document.getElementById("gmailSidebar")?.classList.remove("open");
    render(alvo);
  }

  function bateBusca(textos) {
    const termo = state.busca.trim().toLowerCase();
    if (!termo) return true;
    return textos.join(" ").toLowerCase().includes(termo);
  }

  function renderDashboard() {
    const el = document.getElementById("dashboardContainer");
    if (!el) return;
    const h = state.historico;
    const taxa = h.questoes ? Math.round((h.acertos / h.questoes) * 100) : 0;
    const horas = (h.segundosEstudados / 3600).toFixed(1);

    el.innerHTML = `
      <div class="card">
        <strong>Resumo</strong>
        <p style="margin-top:8px;color:var(--muted);">
          Concursos: <strong>${state.concursos.length}</strong> ·
          Questoes: <strong>${state.questoes.length}</strong> ·
          Aproveitamento: <strong>${taxa}%</strong> ·
          Foco: <strong>${horas}h</strong>
        </p>
      </div>
      <div class="card acoes-linha">
        <button type="button" class="btn-primary" data-go="concursos">Abrir concursos</button>
        <button type="button" class="btn-secondary" data-go="questoes">Resolver questoes</button>
        <button type="button" class="btn-secondary" data-go="pomodoro">Iniciar Pomodoro</button>
      </div>
    `;
  }

  function renderConcursos() {
    const el = document.getElementById("concursosContainer");
    if (!el) return;
    const lista = state.concursos.filter((c) => bateBusca([c.nome, c.orgao, c.banca, c.prioridade]));
    el.innerHTML = lista.length
      ? lista.map((c) => `
          <div class="card">
            <strong>${esc(c.nome)}</strong>
            <p style="color:var(--muted);font-size:12px;margin:4px 0 10px;">
              ${esc([c.orgao, c.banca, c.prioridade].filter(Boolean).join(" - "))}
            </p>
            <div class="acoes-linha">
              <button type="button" class="btn-secondary" data-remover-concurso="${esc(c.id)}">Remover</button>
            </div>
          </div>
        `).join("")
      : `<div class="card">Nenhum concurso encontrado.</div>`;
  }

  function renderQuestoes() {
    const el = document.getElementById("questoesContainer");
    if (!el) return;
    const lista = state.questoes.filter((q) => bateBusca([q.disciplina, q.enunciado]));
    el.innerHTML = lista.length
      ? lista.map((q) => {
          const resp = state.respostas[q.id];
          return `
            <div class="card">
              <small style="color:var(--muted);">${esc(q.disciplina)}</small>
              <p style="margin:6px 0 10px;">${esc(q.enunciado)}</p>
              <div class="acoes-linha">
                ${(q.alternativas || []).map((alt, i) => {
                  const letra = String.fromCharCode(65 + i);
                  return `<button type="button" class="btn-secondary" data-responder-qid="${esc(q.id)}" data-letra="${letra}">${letra}) ${esc(alt)}</button>`;
                }).join("")}
              </div>
              ${resp ? `<p style="margin-top:10px;font-size:12px;">Gabarito: <strong>${esc(q.correta)}</strong> (sua resposta: ${esc(resp)}) - ${esc(q.explicacao || "")}</p>` : ""}
            </div>
          `;
        }).join("")
      : `<div class="card">Nenhuma questao encontrada.</div>`;
  }

  function renderSimulados() {
    const el = document.getElementById("simuladosContainer");
    if (!el) return;
    const lista = state.simulados.filter((s) => bateBusca([s.nome]));
    el.innerHTML = lista.length
      ? lista.map((s) => `<div class="card"><strong>${esc(s.nome)}</strong> - ${s.acertos}/${s.total} (${s.percentual}%)</div>`).join("")
      : `<div class="card">Nenhum simulado registrado.</div>`;
  }

  function renderCronograma() {
    const el = document.getElementById("cronogramaContainer");
    if (!el) return;
    const lista = state.atividades.filter((a) => bateBusca([a.titulo, a.disciplina]));
    el.innerHTML = lista.length
      ? lista.map((a) => `
          <div class="card acoes-linha" style="justify-content:space-between;">
            <span style="${a.feita ? "text-decoration:line-through;opacity:.6;" : ""}">${esc(a.titulo)}</span>
            <button type="button" class="btn-secondary" data-toggle-ativ="${esc(a.id)}">${a.feita ? "Reabrir" : "Concluir"}</button>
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
    const idx = ((state.fcIdx % state.flashcards.length) + state.flashcards.length) % state.flashcards.length;
    const card = state.flashcards[idx];
    el.innerHTML = `
      <div class="card">
        <p style="margin-bottom:12px;"><strong>${esc(state.fcVerso ? card.resposta : card.pergunta)}</strong></p>
        <div class="acoes-linha">
          <button type="button" class="btn-primary" id="fcVirar">Virar</button>
          <button type="button" class="btn-secondary" id="fcPrev">Anterior</button>
          <button type="button" class="btn-secondary" id="fcNext">Proximo</button>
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
          <button type="button" class="btn-secondary" data-pomo="25">25 min</button>
          <button type="button" class="btn-secondary" data-pomo="5">5 min</button>
          <button type="button" class="btn-secondary" data-pomo="15">15 min</button>
        </div>
        <div style="font-size:44px;font-weight:800;margin:16px 0;">${m}:${s}</div>
        <div class="acoes-linha" style="justify-content:center;">
          <button type="button" class="btn-primary" id="pomoToggle">${timerRef ? "Pausar" : "Iniciar"}</button>
          <button type="button" class="btn-secondary" id="pomoReset">Reiniciar</button>
        </div>
      </div>
    `;
  }

  function renderProgresso() {
    const el = document.getElementById("progressoContainer");
    if (!el) return;
    const h = state.historico;
    const taxa = h.questoes ? Math.round((h.acertos / h.questoes) * 100) : 0;
    el.innerHTML = `
      <div class="card">
        <p>Questoes respondidas: <strong>${h.questoes}</strong></p>
        <p>Acertos: <strong>${h.acertos}</strong> (${taxa}%)</p>
        <p>Simulados salvos: <strong>${state.simulados.length}</strong></p>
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

  function acaoDaAbaAtual() {
    const aba = state.secaoAtiva;

    if (aba === "questoes") {
      const disciplina = prompt("Disciplina:");
      if (!disciplina?.trim()) return;
      const enunciado = prompt("Enunciado da questao:");
      if (!enunciado?.trim()) return;
      const correta = (prompt("Gabarito (A, B, C ou D):", "A") || "A").trim().toUpperCase();
      state.questoes.unshift({
        id: "q-" + Date.now(),
        disciplina: disciplina.trim(),
        enunciado: enunciado.trim(),
        alternativas: ["Alternativa A", "Alternativa B", "Alternativa C", "Alternativa D"],
        correta: ["A", "B", "C", "D"].includes(correta) ? correta : "A",
        explicacao: ""
      });
      salvar();
      renderQuestoes();
      toast("Questao adicionada.");
      return;
    }

    if (aba === "simulados") {
      const base = state.questoes.slice(0, 5);
      if (!base.length) return;
      let acertos = 0;
      base.forEach((q) => {
        const resp = prompt(`${q.enunciado}\n\nDigite A, B, C ou D:`);
        if (resp && resp.trim().toUpperCase() === q.correta) acertos += 1;
      });
      const pct = Math.round((acertos / base.length) * 100);
      state.simulados.unshift({ nome: "Simulado " + (state.simulados.length + 1), acertos, total: base.length, percentual: pct });
      state.historico.questoes += base.length;
      state.historico.acertos += acertos;
      salvar();
      renderSimulados();
      toast(`Simulado: ${acertos}/${base.length} (${pct}%)`);
      return;
    }

    if (aba === "cronograma") {
      const titulo = prompt("Atividade de estudo:");
      if (!titulo?.trim()) return;
      const disciplina = prompt("Disciplina:") || "";
      state.atividades.unshift({ id: "a-" + Date.now(), titulo: titulo.trim(), disciplina, feita: false });
      salvar();
      renderCronograma();
      toast("Atividade adicionada.");
      return;
    }

    if (aba === "flashcards") {
      const pergunta = prompt("Pergunta:");
      if (!pergunta?.trim()) return;
      const resposta = prompt("Resposta:");
      if (!resposta?.trim()) return;
      state.flashcards.push({ pergunta: pergunta.trim(), resposta: resposta.trim() });
      state.fcIdx = state.flashcards.length - 1;
      state.fcVerso = false;
      salvar();
      renderFlashcards();
      toast("Flashcard salvo.");
      return;
    }

    if (aba === "pomodoro") {
      const min = Math.max(1, Number(prompt("Minutos de foco para registrar:", "25")) || 25);
      state.historico.segundosEstudados += min * 60;
      salvar();
      renderPomodoro();
      toast(`${min} min registrados.`);
      return;
    }

    const nome = prompt("Nome do concurso:");
    if (!nome?.trim()) return;
    const orgao = prompt("Orgao:") || "";
    const banca = prompt("Banca:") || "";
    const prioridade = prompt("Prioridade (Alta, Media, Baixa):", "Media") || "Media";
    state.concursos.unshift({ id: "c-" + Date.now(), nome: nome.trim(), orgao, banca, prioridade });
    salvar();
    abrirSecao("concursos");
    toast("Concurso salvo.");
  }

  function bind() {
    document.querySelectorAll(".gmail-tab[data-section]").forEach((tab) => {
      tab.addEventListener("click", () => abrirSecao(tab.dataset.section));
    });

    document.getElementById("acaoPrincipal")?.addEventListener("click", acaoDaAbaAtual);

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
      const go = e.target.closest("[data-go]")?.dataset.go;
      if (go) {
        abrirSecao(go);
        return;
      }

      const rem = e.target.closest("[data-remover-concurso]")?.dataset.removerConcurso;
      if (rem) {
        state.concursos = state.concursos.filter((c) => String(c.id) !== String(rem));
        salvar();
        renderConcursos();
        toast("Concurso removido.");
        return;
      }

      const alt = e.target.closest("[data-responder-qid]");
      if (alt) {
        const qid = alt.dataset.responderQid;
        const letra = alt.dataset.letra;
        const q = state.questoes.find((x) => String(x.id) === String(qid));
        if (!q || state.respostas[qid]) return;
        state.respostas[qid] = letra;
        state.historico.questoes += 1;
        if (letra === q.correta) state.historico.acertos += 1;
        salvar();
        renderQuestoes();
        return;
      }

      const tog = e.target.closest("[data-toggle-ativ]")?.dataset.toggleAtiv;
      if (tog) {
        const a = state.atividades.find((x) => String(x.id) === String(tog));
        if (a) {
          a.feita = !a.feita;
          salvar();
          renderCronograma();
        }
        return;
      }

      const pMin = e.target.closest("[data-pomo]")?.dataset.pomo;
      if (pMin) {
        clearInterval(timerRef);
        timerRef = null;
        timerBase = (Number(pMin) || 25) * 60;
        timerSeg = timerBase;
        renderPomodoro();
        return;
      }

      if (e.target.closest("#pomoToggle")) {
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
            toast("Ciclo concluido!");
          }
          renderPomodoro();
        }, 1000);
        renderPomodoro();
        return;
      }

      if (e.target.closest("#pomoReset")) {
        clearInterval(timerRef);
        timerRef = null;
        timerSeg = timerBase;
        renderPomodoro();
        return;
      }

      if (e.target.closest("#fcVirar")) {
        state.fcVerso = !state.fcVerso;
        renderFlashcards();
      }
      if (e.target.closest("#fcPrev")) {
        state.fcIdx = (state.fcIdx - 1 + state.flashcards.length) % Math.max(1, state.flashcards.length);
        state.fcVerso = false;
        renderFlashcards();
      }
      if (e.target.closest("#fcNext")) {
        state.fcIdx = (state.fcIdx + 1) % Math.max(1, state.flashcards.length);
        state.fcVerso = false;
        renderFlashcards();
      }
    });

    document.getElementById("btn-export-data")?.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "estudei-concurso-backup.json";
      a.click();
      URL.revokeObjectURL(url);
      toast("Backup exportado.");
    });

    document.getElementById("input-import-data")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || "{}"));
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
            state = {
              ...state,
              ...parsed,
              historico: { ...state.historico, ...(parsed.historico || {}) },
              respostas: { ...(parsed.respostas || {}) }
            };
            salvar();
            abrirSecao(state.secaoAtiva || "dashboard");
            toast("Backup importado.");
          }
        } catch (_) {
          toast("JSON invalido.");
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
