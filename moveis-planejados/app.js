(() => {
  "use strict";

  const S = window.SITE || {};
  const mqCelular = window.matchMedia("(max-width: 760px)");
  const root = document.documentElement;
  const topo = document.querySelector(".topo");

  root.dataset.movimento = "on";

  /* ── Rolagem que toca o filme (Canvas 2D) ─────────────────────────────── */
  const cine = document.querySelector(".cine");
  const palco = cine && cine.querySelector(".cine-palco");
  const canvas = cine && cine.querySelector(".cine-canvas");
  if (cine && canvas && S.frames && S.frames.total) {
    const ctx = canvas.getContext("2d");
    const total = S.frames.total;
    let modoMobile = mqCelular.matches;
    const padraoAtual = () => (modoMobile ? S.frames.mobile : S.frames.desktop);
    const src = (i) => padraoAtual().replace("{n}", String(i + 1).padStart(4, "0"));
    const quadros = new Array(total);
    const momentos = [...cine.querySelectorAll(".momento")];

    let alvo = 0;
    let atual = 0;
    let desenhado = -1;
    let raf = 0;
    let visivel = true;
    let ladoAtual = "";

    const pronto = (i) => quadros[i] && quadros[i].complete && quadros[i].naturalWidth > 0;

    const maisProximo = (i) => {
      for (let d = 0; d < total; d++) {
        if (i - d >= 0 && pronto(i - d)) return i - d;
        if (i + d < total && pronto(i + d)) return i + d;
      }
      return -1;
    };

    const desenhar = (i, forcar) => {
      const j = maisProximo(i);
      if (j < 0 || (j === desenhado && !forcar)) return;
      const img = quadros[j];
      const cw = canvas.width;
      const ch = canvas.height;
      const escala = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * escala;
      const h = img.naturalHeight * escala;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
      desenhado = j;
      canvas.classList.add("pronto");
    };

    const carregar = (i, substituir) => {
      if (quadros[i] && !substituir) return quadros[i];
      const img = new Image();
      img.decoding = "async";
      img.src = src(i);
      img.onload = () => {
        quadros[i] = img;
        if (Math.round(atual) === i || desenhado === -1) {
          desenhar(i, true);
        }
      };
      if (!quadros[i]) quadros[i] = img;
      return img;
    };

    const iniciarPreload = (substituir = false) => {
      carregar(0, substituir);
      const fila = [];
      const vistos = new Set([0]);
      for (const passo of [8, 4, 2, 1]) {
        for (let i = 0; i < total; i += passo) {
          if (!vistos.has(i)) {
            vistos.add(i);
            fila.push(i);
          }
        }
      }
      let k = 0;
      const lote = () => {
        for (let n = 0; n < 6 && k < fila.length; n++) {
          carregar(fila[k++], substituir);
        }
        if (k < fila.length) setTimeout(lote, 40);
      };
      lote();
    };

    const ajustar = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nw = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const nh = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== nw || canvas.height !== nh) {
        canvas.width = nw;
        canvas.height = nh;
        desenhado = -1;
      }
      if (mqCelular.matches !== modoMobile) {
        modoMobile = mqCelular.matches;
        if (!modoMobile) iniciarPreload(true);
      }
      desenhar(Math.round(atual), true);
    };

    const progresso = () => {
      const r = cine.getBoundingClientRect();
      const topoH = topo ? topo.offsetHeight : 0;
      const palcoH = palco ? palco.offsetHeight : window.innerHeight - topoH;
      const curso = Math.max(1, cine.offsetHeight - palcoH);
      return Math.min(1, Math.max(0, (topoH - r.top) / curso));
    };

    const atualizarMomentos = (p) => {
      let lado = "esquerda";
      for (const m of momentos) {
        const de = parseFloat(m.dataset.de || "0");
        const ate = parseFloat(m.dataset.ate || "1");
        const ativo = p >= de && (p < ate || (ate >= 1 && p >= 1));
        m.classList.toggle("ativo", ativo);
        if (ativo) lado = m.dataset.lado || lado;
      }
      if (lado !== ladoAtual) {
        cine.dataset.lado = lado;
        ladoAtual = lado;
      }
    };

    const quadro = () => {
      raf = 0;
      if (!visivel) return;
      alvo = progresso() * (total - 1);
      atual += (alvo - atual) * 0.18;
      if (Math.abs(alvo - atual) < 0.04) atual = alvo;
      desenhar(Math.round(atual));
      atualizarMomentos(atual / (total - 1));
      if (Math.abs(alvo - atual) >= 0.04) {
        raf = requestAnimationFrame(quadro);
      }
    };

    const agendar = () => {
      if (!raf && visivel) {
        raf = requestAnimationFrame(quadro);
      }
    };

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        visivel = entry.isIntersecting;
        if (visivel) agendar();
        else if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      }).observe(cine);
    }

    if ("ResizeObserver" in window && palco) {
      new ResizeObserver(ajustar).observe(palco);
    }
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", ajustar, { passive: true });

    ajustar();
    iniciarPreload(false);
    atual = progresso() * (total - 1);
    atualizarMomentos(atual / (total - 1));
    agendar();
  }

  /* ── Topo, menu do celular e revelação discreta ───────────────────────── */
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
  if (!("IntersectionObserver" in window)) {
    alvos.forEach((el) => el.classList.add("visto"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visto");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    alvos.forEach((el) => io.observe(el));
  }

  document.querySelectorAll("[data-ano]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  /* ── Simulador de pedido de orçamento (modo demonstração) ─────────────── */
  const form = document.querySelector("#simulador-form");
  if (form) {
    const campoAmbiente = form.elements.namedItem("ambiente");
    const campoPrazo = form.elements.namedItem("prazo");
    const campoImovel = form.elements.namedItem("imovel");
    const campoMedidas = form.elements.namedItem("medidas");
    const campoDetalhes = form.elements.namedItem("detalhes");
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

    document.querySelectorAll("[data-selecionar-ambiente]").forEach((link) => {
      link.addEventListener("click", () => {
        if (campoAmbiente) campoAmbiente.value = link.dataset.selecionarAmbiente || "";
        limparResultado();
      });
    });

    form.addEventListener("input", limparResultado);

    if (btnExemplo) {
      btnExemplo.addEventListener("click", () => {
        campoAmbiente.value = "Cozinha e espaço gourmet";
        campoPrazo.value = "De 1 a 3 meses";
        campoImovel.value = "Pinheiros, apartamento de 78 m²";
        campoMedidas.value = "Parede linear de 3,60 m com ilha central";
        campoDetalhes.value = "Armários em folha de nogueira até o teto e ferragens com amortecimento.";
        limparResultado();
        form.requestSubmit();
      });
    }

    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      let valido = true;
      [campoAmbiente, campoImovel, campoDetalhes].forEach((c) => {
        const ok = Boolean(c && c.value.trim().length > 1);
        c.closest(".campo").classList.toggle("erro", !ok);
        c.setAttribute("aria-invalid", String(!ok));
        if (!ok) valido = false;
      });
      if (!valido) {
        status.textContent = (S.contato && S.contato.falha) || "Confira os campos destacados.";
        status.className = "form-status campo--inteiro falha";
        return;
      }

      const linhas = [
        "Olá, Esquadro Marcenaria. Gostaria de pedir um orçamento sob medida.",
        "Ambiente: " + campoAmbiente.value.trim(),
        "Imóvel e região: " + campoImovel.value.trim(),
        ...(campoPrazo && campoPrazo.value.trim() ? ["Prazo pretendido: " + campoPrazo.value.trim()] : []),
        ...(campoMedidas && campoMedidas.value.trim() ? ["Medidas ou planta: " + campoMedidas.value.trim()] : []),
        "Escopo do projeto: " + campoDetalhes.value.trim(),
      ];

      previa.value = linhas.join("\n");
      resultado.hidden = false;
      status.textContent = lojaAtiva
        ? "Mensagem pronta para abrir no WhatsApp."
        : (S.contato && S.contato.sucesso) || "Prévia gerada localmente.";
      status.className = "form-status campo--inteiro ok";

      if (lojaAtiva && btnWhats) {
        btnWhats.href = "https://wa.me/" + numWhats + "?text=" + encodeURIComponent(previa.value);
        btnWhats.hidden = false;
      }
      previa.focus();
      previa.setSelectionRange(0, 0);
      previa.scrollTop = 0;
    });

    if (btnCopiar) {
      let timerCopia;
      btnCopiar.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(previa.value);
          status.textContent = "Prévia copiada para a área de transferência.";
          status.className = "form-status campo--inteiro ok";
          btnCopiar.textContent = "Copiado";
          clearTimeout(timerCopia);
          timerCopia = setTimeout(() => {
            btnCopiar.textContent = "Copiar mensagem";
          }, 2000);
        } catch {
          previa.select();
          status.textContent = "Selecione e copie o texto acima.";
        }
      });
    }
  }
})();
