(() => {
  "use strict";

  const S = window.SITE || {};
  const mqCelular = window.matchMedia("(max-width: 760px)");
  const root = document.documentElement;

  let movimentoDesligado = false;
  try {
    movimentoDesligado = sessionStorage.getItem("torra-clara:movimento") === "off";
  } catch {}

  const movimentoAtivo = () => !movimentoDesligado;

  const btnMov = document.querySelector(".controle-movimento");
  const atualizarBotaoMov = () => {
    const ativo = movimentoAtivo();
    root.dataset.movimento = ativo ? "on" : "off";
    if (btnMov) {
      btnMov.textContent = ativo ? "Pausar movimento" : "Ativar movimento";
      btnMov.setAttribute("aria-pressed", String(ativo));
    }
  };
  atualizarBotaoMov();

  /* ── Montagem reversivel da imagem em 4 partes no scroll (sem video) ───── */
  const cine = document.querySelector(".cine");
  const quadro = cine && cine.querySelector(".montagem-quadro");
  const pecas = quadro ? [...quadro.querySelectorAll(".peca")] : [];
  const etapas = cine ? [...cine.querySelectorAll(".etapas-cafe li")] : [];

  const clamp = (v) => Math.min(1, Math.max(0, v));
  const suavizar = (t) => t * t * (3 - 2 * t);

  if (cine && pecas.length === 4) {
    let alvo = 0;
    let atual = 0;
    let raf = 0;
    let visivel = true;

    const progressoScroll = () => {
      const r = cine.getBoundingClientRect();
      const curso = cine.offsetHeight - window.innerHeight;
      return clamp(-r.top / (curso || 1));
    };

    const aplicarMontagem = (p) => {
      const dyMax = mqCelular.matches ? 46 : 84;
      const dxBase = mqCelular.matches ? [-6, -2, 2, 6] : [-15, -5, 5, 15];

      // 1) Grao ja visivel no inicio; ganha escala exata ate 1.0
      const t1 = suavizar(clamp(p / 0.12));
      // 2) Moido entra de baixo para cima (0.12 -> 0.38)
      const t2 = suavizar(clamp((p - 0.12) / 0.26));
      // 3) Coado entra de cima para baixo (0.36 -> 0.62)
      const t3 = suavizar(clamp((p - 0.36) / 0.26));
      // 4) Xicara entra de baixo para cima (0.60 -> 0.84)
      const t4 = suavizar(clamp((p - 0.60) / 0.24));
      // 5) Fusao final: frestas e deslocamentos laterais zeram entre 0.82 e 0.97
      const tUniao = suavizar(clamp((p - 0.82) / 0.15));
      const sep = 1 - tUniao;

      const s1 = 0.94 + 0.06 * t1;
      pecas[0].style.opacity = "1";
      pecas[0].style.clipPath = "inset(0 0 0 0)";
      pecas[0].style.transform = `translate3d(${(dxBase[0] * sep).toFixed(2)}px, 0, 0) scale(${s1.toFixed(4)})`;

      pecas[1].style.opacity = t2.toFixed(4);
      pecas[1].style.clipPath = `inset(${((1 - t2) * 100).toFixed(2)}% 0 0 0)`;
      pecas[1].style.transform = `translate3d(${(dxBase[1] * sep).toFixed(2)}px, ${((1 - t2) * dyMax).toFixed(2)}px, 0)`;

      pecas[2].style.opacity = t3.toFixed(4);
      pecas[2].style.clipPath = `inset(0 0 ${((1 - t3) * 100).toFixed(2)}% 0)`;
      pecas[2].style.transform = `translate3d(${(dxBase[2] * sep).toFixed(2)}px, ${(-(1 - t3) * dyMax).toFixed(2)}px, 0)`;

      pecas[3].style.opacity = t4.toFixed(4);
      pecas[3].style.clipPath = `inset(${((1 - t4) * 100).toFixed(2)}% 0 0 0)`;
      pecas[3].style.transform = `translate3d(${(dxBase[3] * sep).toFixed(2)}px, ${((1 - t4) * dyMax).toFixed(2)}px, 0)`;

      quadro.style.setProperty("--borda-peca", sep.toFixed(3));
      cine.style.setProperty("--cine-progresso", p.toFixed(4));

      const estados = [true, t2 > 0.25, t3 > 0.25, t4 > 0.25];
      let indiceAtivo = 0;
      if (t4 > 0.25) indiceAtivo = 3;
      else if (t3 > 0.25) indiceAtivo = 2;
      else if (t2 > 0.25) indiceAtivo = 1;

      etapas.forEach((li, i) => {
        li.classList.toggle("ativa", i === indiceAtivo && tUniao < 0.85);
        li.classList.toggle("concluida", tUniao >= 0.85 || (estados[i] && i < indiceAtivo));
      });
    };

    const limparEstilosMontagem = () => {
      pecas.forEach((p) => {
        p.style.opacity = "";
        p.style.clipPath = "";
        p.style.transform = "";
      });
      quadro.style.removeProperty("--borda-peca");
      etapas.forEach((li) => {
        li.classList.remove("ativa");
        li.classList.add("concluida");
      });
    };

    const desenhar = () => {
      raf = 0;
      if (!visivel || !movimentoAtivo()) return;
      alvo = progressoScroll();
      atual += (alvo - atual) * 0.18;
      if (Math.abs(alvo - atual) < 0.0008) atual = alvo;
      aplicarMontagem(atual);
      if (Math.abs(alvo - atual) >= 0.0008) {
        raf = requestAnimationFrame(desenhar);
      }
    };

    const agendar = () => {
      if (!raf && visivel && movimentoAtivo()) raf = requestAnimationFrame(desenhar);
    };

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => {
        visivel = e.isIntersecting;
        if (visivel && movimentoAtivo()) agendar();
        else if (!visivel && raf) { cancelAnimationFrame(raf); raf = 0; }
      }).observe(cine);
    }

    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", () => { if (movimentoAtivo()) aplicarMontagem(atual); }, { passive: true });

    if (btnMov) {
      btnMov.addEventListener("click", () => {
        movimentoDesligado = movimentoAtivo();
        try { sessionStorage.setItem("torra-clara:movimento", movimentoDesligado ? "off" : "on"); } catch {}
        atualizarBotaoMov();
        if (movimentoAtivo()) {
          atual = progressoScroll();
          aplicarMontagem(atual);
          agendar();
        } else {
          if (raf) { cancelAnimationFrame(raf); raf = 0; }
          limparEstilosMontagem();
        }
      });
    }

    if (movimentoAtivo()) {
      atual = progressoScroll();
      aplicarMontagem(atual);
    } else {
      limparEstilosMontagem();
    }
  }

  /* ── Topo, menu mobile e revelacao discreta ───────────────────────────── */
  const topo = document.querySelector(".topo");
  const aoRolar = () => topo && topo.classList.toggle("rolou", window.scrollY > 40);
  window.addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  const menu = document.querySelector(".menu");
  const menuBotao = document.querySelector(".menu-botao");
  if (menu && menuBotao) {
    const fechar = () => {
      menu.classList.remove("aberto");
      menuBotao.setAttribute("aria-expanded", "false");
      menuBotao.textContent = "Menu";
    };
    menuBotao.addEventListener("click", () => {
      const abrir = !menu.classList.contains("aberto");
      menu.classList.toggle("aberto", abrir);
      menuBotao.setAttribute("aria-expanded", String(abrir));
      menuBotao.textContent = abrir ? "Fechar" : "Menu";
    });
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", fechar));
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.classList.contains("aberto")) {
        fechar();
        menuBotao.focus();
      }
    });
  }

  const alvos = document.querySelectorAll("[data-revelar]");
  if (!movimentoAtivo() || !("IntersectionObserver" in window)) {
    alvos.forEach((el) => el.classList.add("visto"));
  } else {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visto");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    alvos.forEach((el) => io.observe(el));
  }

  document.querySelectorAll("[data-ano]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  /* ── Simulador de visita e reserva (modo demonstracao honesto) ────────── */
  const form = document.querySelector("#simulador-form");
  if (form) {
    const campoObj = form.elements.namedItem("objetivo");
    const campoItem = form.elements.namedItem("item");
    const campoPeriodo = form.elements.namedItem("periodo");
    const campoObs = form.elements.namedItem("observacao");
    const status = document.querySelector("#form-status");
    const resultado = document.querySelector("#resultado");
    const previa = document.querySelector("#previa-mensagem");
    const btnCopiar = document.querySelector("#copiar-previa");
    const btnWhats = document.querySelector("#abrir-whats");
    const btnExemplo = document.querySelector("[data-exemplo]");

    const numWhats = String((S.whatsapp && S.whatsapp.numero) || "").replace(/\D/g, "");
    const lojaAtiva = /^[1-9][0-9]{9,14}$/.test(numWhats);

    const limparResultado = () => {
      resultado.hidden = true;
      previa.value = "";
      status.textContent = "";
      status.className = "form-status campo--inteiro";
      if (btnWhats) {
        btnWhats.hidden = true;
        btnWhats.removeAttribute("href");
      }
    };

    document.querySelectorAll("[data-selecionar-item]").forEach((link) => {
      link.addEventListener("click", () => {
        if (campoObj) campoObj.value = "Reservar pacote de graos";
        if (campoItem) campoItem.value = link.dataset.selecionarItem || "";
        limparResultado();
      });
    });

    form.addEventListener("input", limparResultado);

    if (btnExemplo) {
      btnExemplo.addEventListener("click", () => {
        campoObj.value = "Passar para tomar cafe e reservar graos";
        campoItem.value = "Coado V60 (Torra clara da semana)";
        campoPeriodo.value = "Manha (entre 7h e 11h)";
        campoObs.value = "Moagem media para filtro de papel em casa.";
        limparResultado();
        form.requestSubmit();
      });
    }

    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      let valido = true;
      [campoObj, campoPeriodo].forEach((c) => {
        const ok = Boolean(c && c.value.trim());
        c.closest(".campo").classList.toggle("erro", !ok);
        c.setAttribute("aria-invalid", String(!ok));
        if (!ok) valido = false;
      });
      if (!valido) {
        status.textContent = (S.contato && S.contato.falha) || "Selecione o objetivo e o periodo.";
        status.className = "form-status campo--inteiro falha";
        return;
      }

      const linhas = [
        "Ola, Torra Clara.",
        "Objetivo: " + campoObj.value,
        ...(campoItem && campoItem.value.trim() ? ["Item de interesse: " + campoItem.value.trim()] : []),
        "Periodo pretendido: " + campoPeriodo.value,
        ...(campoObs && campoObs.value.trim() ? ["Observacao: " + campoObs.value.trim()] : []),
      ];

      previa.value = linhas.join("\n");
      resultado.hidden = false;
      status.textContent = lojaAtiva
        ? "Mensagem pronta para abrir no WhatsApp."
        : "Modo demonstracao: previa gerada localmente, nenhuma mensagem foi enviada.";
      status.className = "form-status campo--inteiro ok";

      if (lojaAtiva && btnWhats) {
        btnWhats.href = "https://wa.me/" + numWhats + "?text=" + encodeURIComponent(previa.value);
        btnWhats.hidden = false;
      }
      previa.focus();
    });

    if (btnCopiar) {
      btnCopiar.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(previa.value);
          status.textContent = "Previa copiada para a area de transferencia.";
          status.className = "form-status campo--inteiro ok";
        } catch {
          previa.select();
          status.textContent = "Selecione e copie o texto acima.";
        }
      });
    }
  }
})();
