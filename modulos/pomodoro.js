
/* =========================================================
   ESTUDEI CONCURSO
   MÓDULO POMODORO
========================================================= */

window.ModuloPomodoro = (() => {
  "use strict";

  /* =========================================================
     CONFIGURAÇÕES
  ========================================================= */

  const CONFIG = {
    estudo: 25 * 60,
    pausaCurta: 5 * 60,
    pausaLonga: 15 * 60,
    ciclosParaPausaLonga: 4
  };

  let intervalo = null;
  let tempoRestante = CONFIG.estudo;
  let tempoInicial = CONFIG.estudo;
  let tempoDecorrido = 0;
  let cicloAtual = 1;
  let modoAtual = "estudo";
  let executando = false;
  let inicializado = false;

  /* =========================================================
     UTILITÁRIOS
  ========================================================= */

  function elemento(id) {
    return document.getElementById(id);
  }

  function obterContainer() {
    return elemento("pomodoroContainer");
  }

  function formatarTempo(segundos) {
    const minutos = Math.floor(segundos / 60);
    const segundosRestantes = segundos % 60;

    return `${String(minutos).padStart(2, "0")}:${String(
      segundosRestantes
    ).padStart(2, "0")}`;
  }

  function obterNomeModo() {
    const nomes = {
      estudo: "Hora de estudar",
      pausaCurta: "Pausa curta",
      pausaLonga: "Pausa longa"
    };

    return nomes[modoAtual] || "Pomodoro";
  }

  function obterDuracaoModo() {
    return CONFIG[modoAtual];
  }

  function atualizarTituloPagina() {
    document.title = executando
      ? `${formatarTempo(tempoRestante)} - Estudei Concurso`
      : "Estudei Concurso";
  }

  /* =========================================================
     RENDERIZAÇÃO
  ========================================================= */

  function renderizar() {
    const container = obterContainer();

    if (!container) return;

    container.innerHTML = `
      <div class="pomodoro-header">
        <div>
          <span class="section-eyebrow">
            FOCO E PRODUTIVIDADE
          </span>

          <h2>Pomodoro</h2>

          <p>
            Organize seus estudos em ciclos de concentração
            e descanso.
          </p>
        </div>
      </div>

      <div class="pomodoro-layout">

        <div class="pomodoro-card">

          <div class="pomodoro-mode">
            ${obterNomeModo()}
          </div>

          <div
            class="pomodoro-timer"
            id="pomodoroTimer"
            role="timer"
            aria-live="off"
          >
            ${formatarTempo(tempoRestante)}
          </div>

          <div class="pomodoro-status" id="pomodoroStatus">
            ${
              executando
                ? "Sessão em andamento"
                : "Pronto para começar"
            }
          </div>

          <div class="pomodoro-progress">
            <div
              class="pomodoro-progress-bar"
              id="pomodoroProgressBar"
              style="width: ${
                calcularProgresso()
              }%"
            ></div>
          </div>

          <div class="pomodoro-controls">

            <button
              type="button"
              class="btn-primary"
              id="pomodoroIniciar"
              ${executando ? "disabled" : ""}
            >
              ${tempoDecorrido > 0 ? "Retomar" : "Iniciar"}
            </button>

            <button
              type="button"
              class="btn-secondary"
              id="pomodoroPausar"
              ${!executando ? "disabled" : ""}
            >
              Pausar
            </button>

            <button
              type="button"
              class="btn-secondary"
              id="pomodoroReiniciar"
            >
              Reiniciar
            </button>

          </div>

        </div>

        <div class="pomodoro-info">

          <div class="pomodoro-info-card">
            <span class="pomodoro-info-label">
              Ciclo atual
            </span>

            <strong id="pomodoroCiclo">
              ${cicloAtual}
            </strong>
          </div>

          <div class="pomodoro-info-card">
            <span class="pomodoro-info-label">
              Duração do ciclo
            </span>

            <strong>
              ${Math.floor(obterDuracaoModo() / 60)} min
            </strong>
          </div>

          <div class="pomodoro-info-card">
            <span class="pomodoro-info-label">
              Tempo desta sessão
            </span>

            <strong id="pomodoroDecorrido">
              ${formatarTempo(tempoDecorrido)}
            </strong>
          </div>

        </div>

      </div>

      <div class="pomodoro-settings">

        <h3>Configuração dos ciclos</h3>

        <div class="pomodoro-settings-grid">

          <div class="pomodoro-setting">
            <span>Estudo</span>
            <strong>25 minutos</strong>
          </div>

          <div class="pomodoro-setting">
            <span>Pausa curta</span>
            <strong>5 minutos</strong>
          </div>

          <div class="pomodoro-setting">
            <span>Pausa longa</span>
            <strong>15 minutos</strong>
          </div>

          <div class="pomodoro-setting">
            <span>Pausa longa a cada</span>
            <strong>4 ciclos</strong>
          </div>

        </div>

      </div>
    `;

    aplicarEstilos();
    configurarBotoes();
    atualizarTituloPagina();
  }

  function calcularProgresso() {
    if (!tempoInicial) return 0;

    const progresso =
      ((tempoInicial - tempoRestante) / tempoInicial) * 100;

    return Math.max(0, Math.min(100, progresso));
  }

  /* =========================================================
     ATUALIZAÇÃO VISUAL
  ========================================================= */

  function atualizarVisual() {
    const timer = elemento("pomodoroTimer");
    const status = elemento("pomodoroStatus");
    const barra = elemento("pomodoroProgressBar");
    const decorrido = elemento("pomodoroDecorrido");
    const iniciar = elemento("pomodoroIniciar");
    const pausar = elemento("pomodoroPausar");

    if (timer) {
      timer.textContent = formatarTempo(tempoRestante);
    }

    if (status) {
      status.textContent = executando
        ? "Sessão em andamento"
        : tempoDecorrido > 0
          ? "Sessão pausada"
          : "Pronto para começar";
    }

    if (barra) {
      barra.style.width = `${calcularProgresso()}%`;
    }

    if (decorrido) {
      decorrido.textContent = formatarTempo(tempoDecorrido);
    }

    if (iniciar) {
      iniciar.disabled = executando;
      iniciar.textContent =
        tempoDecorrido > 0 ? "Retomar" : "Iniciar";
    }

    if (pausar) {
      pausar.disabled = !executando;
    }

    atualizarTituloPagina();
  }

  /* =========================================================
     CONTROLES
  ========================================================= */

  function configurarBotoes() {
    const container = obterContainer();

    if (!container) return;

    container.onclick = evento => {
      const iniciar = evento.target.closest(
        "#pomodoroIniciar"
      );

      const pausar = evento.target.closest(
        "#pomodoroPausar"
      );

      const reiniciar = evento.target.closest(
        "#pomodoroReiniciar"
      );

      if (iniciar) {
        iniciarTimer();
        return;
      }

      if (pausar) {
        pausarTimer();
        return;
      }

      if (reiniciar) {
        reiniciarTimer();
      }
    };
  }

  /* =========================================================
     INICIAR
  ========================================================= */

  function iniciarTimer() {
    if (executando) return;

    executando = true;

    intervalo = setInterval(() => {
      if (tempoRestante > 0) {
        tempoRestante--;
        tempoDecorrido++;

        atualizarVisual();
      }

      if (tempoRestante <= 0) {
        finalizarCiclo();
      }
    }, 1000);

    atualizarVisual();
  }

  /* =========================================================
     PAUSAR
  ========================================================= */

  function pausarTimer() {
    if (!executando) return;

    clearInterval(intervalo);

    intervalo = null;
    executando = false;

    atualizarVisual();
  }

  /* =========================================================
     REINICIAR
  ========================================================= */

  function reiniciarTimer() {
    clearInterval(intervalo);

    intervalo = null;
    executando = false;

    tempoRestante = obterDuracaoModo();
    tempoInicial = tempoRestante;
    tempoDecorrido = 0;

    renderizar();
  }

  /* =========================================================
     FINALIZAR CICLO
  ========================================================= */

  function finalizarCiclo() {
    clearInterval(intervalo);

    intervalo = null;
    executando = false;

    const segundosConcluidos = tempoDecorrido;

    emitirConclusao(segundosConcluidos);

    if (modoAtual === "estudo") {
      if (
        cicloAtual % CONFIG.ciclosParaPausaLonga === 0
      ) {
        modoAtual = "pausaLonga";
      } else {
        modoAtual = "pausaCurta";
      }
    } else {
      if (modoAtual === "pausaLonga") {
        cicloAtual = 1;
      } else {
        cicloAtual++;
      }

      modoAtual = "estudo";
    }

    tempoRestante = obterDuracaoModo();
    tempoInicial = tempoRestante;
    tempoDecorrido = 0;

    renderizar();

    mostrarNotificacao();
  }

  /* =========================================================
     INTEGRAÇÃO COM APP.JS
  ========================================================= */

  function emitirConclusao(segundos) {
    document.dispatchEvent(
      new CustomEvent("pomodoro:concluido", {
        detail: {
          segundos,
          modo: modoAtual,
          ciclo: cicloAtual
        }
      })
    );
  }

  /* =========================================================
     NOTIFICAÇÕES
  ========================================================= */

  function mostrarNotificacao() {
    if ("Notification" in window) {
      if (Notification.permission === "granted") {
        new Notification("Estudei Concurso", {
          body: modoAtual === "estudo"
            ? "Hora de voltar aos estudos!"
            : "Ciclo concluído! Hora de descansar."
        });
      }
    }

    const mensagem =
      modoAtual === "estudo"
        ? "Pausa concluída! Hora de voltar aos estudos."
        : "Ciclo concluído! Faça uma pausa.";

    console.log(mensagem);
  }

  /* =========================================================
     ESTILIZAÇÃO
  ========================================================= */

  function aplicarEstilos() {
    if (elemento("estilosPomodoro")) return;

    const estilos = document.createElement("style");

    estilos.id = "estilosPomodoro";

    estilos.textContent = `
      .pomodoro-header {
        margin-bottom: 28px;
      }

      .pomodoro-header h2 {
        margin: 8px 0;
        color: var(--text, #343434);
        font-size: 1.7rem;
      }

      .pomodoro-header p {
        color: var(--muted, #777777);
        margin: 0;
      }

      .pomodoro-layout {
        display: grid;
        grid-template-columns: minmax(0, 1.5fr) minmax(180px, 0.7fr);
        gap: 20px;
        align-items: stretch;
      }

      .pomodoro-card {
        background: var(--surface, #ffffff);
        border: 1px solid var(--border, #eeeeea);
        border-radius: 20px;
        padding: 36px 24px;
        text-align: center;
      }

      .pomodoro-mode {
        color: var(--pomodoro-fg, #a45f58);
        font-weight: 600;
        font-size: 1rem;
      }

      .pomodoro-timer {
        color: var(--text, #343434);
        font-size: clamp(3.5rem, 10vw, 5.5rem);
        font-weight: 700;
        letter-spacing: -3px;
        margin: 30px 0 12px;
        font-variant-numeric: tabular-nums;
      }

      .pomodoro-status {
        color: var(--muted, #777777);
        font-size: 0.9rem;
        margin-bottom: 24px;
      }

      .pomodoro-progress {
        max-width: 450px;
        height: 8px;
        background: var(--border, #eeeeea);
        border-radius: 20px;
        overflow: hidden;
        margin: 0 auto 30px;
      }

      .pomodoro-progress-bar {
        height: 100%;
        background: var(--pomodoro-fg, #a45f58);
        border-radius: inherit;
        transition: width 0.3s linear;
      }

      .pomodoro-controls {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 10px;
      }

      .pomodoro-controls button:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      .pomodoro-info {
        display: grid;
        grid-template-columns: 1fr;
        gap: 12px;
      }

      .pomodoro-info-card {
        background: var(--surface, #ffffff);
        border: 1px solid var(--border, #eeeeea);
        border-radius: 16px;
        padding: 18px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 8px;
      }

      .pomodoro-info-label {
        color: var(--muted, #777777);
        font-size: 0.85rem;
      }

      .pomodoro-info-card strong {
        color: var(--text, #343434);
        font-size: 1.35rem;
        font-variant-numeric: tabular-nums;
      }

      .pomodoro-settings {
        margin-top: 24px;
        padding: 24px;
        background: var(--surface, #ffffff);
        border: 1px solid var(--border, #eeeeea);
        border-radius: 16px;
      }

      .pomodoro-settings h3 {
        color: var(--text, #343434);
        margin: 0 0 18px;
        font-size: 1rem;
      }

      .pomodoro-settings-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
      }

      .pomodoro-setting {
        background: var(--bg, #f8f8f5);
        padding: 16px;
        border-radius: 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .pomodoro-setting span {
        color: var(--muted, #777777);
        font-size: 0.8rem;
      }

      .pomodoro-setting strong {
        color: var(--text, #343434);
        font-size: 0.95rem;
      }

      @media (max-width: 760px) {
        .pomodoro-layout {
          grid-template-columns: 1fr;
        }

        .pomodoro-info {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }

        .pomodoro-info-card {
          padding: 14px 10px;
        }

        .pomodoro-info-card strong {
          font-size: 1.1rem;
        }

        .pomodoro-settings-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (max-width: 480px) {
        .pomodoro-card {
          padding: 28px 14px;
        }

        .pomodoro-controls {
          flex-direction: column;
        }

        .pomodoro-controls button {
          width: 100%;
        }

        .pomodoro-info {
          grid-template-columns: 1fr;
        }

        .pomodoro-timer {
          font-size: 3.8rem;
        }
      }
    `;

    document.head.appendChild(estilos);
  }

  /* =========================================================
     INICIALIZAÇÃO
  ========================================================= */

  function iniciarModulo() {
    if (inicializado) {
      renderizar();
      return;
    }

    inicializado = true;

    renderizar();
  }

  /* =========================================================
     API PÚBLICA
  ========================================================= */

  return {
    iniciarModulo,
    renderizar,
    iniciarTimer,
    pausarTimer,
    reiniciarTimer
  };

})();

