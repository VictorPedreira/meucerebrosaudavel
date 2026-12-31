/* Meu Cérebro Saudável — scripts do site */
(function () {
  "use strict";

  /* ---------- Menu mobile ---------- */
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("menu");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      header.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("is-open");
        header.classList.remove("menu-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Abrir menu");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        toggle.click();
        toggle.focus();
      }
    });
    /* Com o menu aberto em tela cheia, a página de trás não rola */
    function blockMenuScroll(e) {
      if (nav.classList.contains("is-open") && !nav.contains(e.target)) e.preventDefault();
    }
    document.addEventListener("wheel", blockMenuScroll, { passive: false });
    document.addEventListener("touchmove", blockMenuScroll, { passive: false });
    /* Se a tela crescer (ex.: tablet girado), fecha o menu */
    window.matchMedia("(min-width: 1201px)").addEventListener("change", function (m) {
      if (m.matches && nav.classList.contains("is-open")) toggle.click();
    });
  }

  /* ---------- Barra de navegação (celular e tablet) ----------
     Como a referência (versão escura): uma linha azul-clara corre rente
     à borda de baixo da barra e sobe em curva até a borda de cima em volta
     da aba ativa. No tablet (barra vertical à esquerda) é a mesma ideia,
     girada: a linha corre pela direita e a curva vai até a borda esquerda.
     A logo é o botão de Início; nela a linha fica reta.
     Ao tocar num item, a curva desliza até ele (mola) e só então a página
     muda; a posição fica guardada para a próxima página continuar dali. */
  var navList = nav && nav.querySelector(":scope > ul");
  var navLogo = nav && nav.querySelector(".nav__logo");
  var barQuery = window.matchMedia("(max-width: 1200px)");
  if (navList && navLogo) {
    var reduceNav = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var wave = document.createElement("span");
    wave.className = "nav__indicator";
    wave.setAttribute("aria-hidden", "true");
    wave.innerHTML =
      '<svg><defs>' +
        '<linearGradient id="navFade" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="currentColor" stop-opacity="0"/><stop offset=".1" stop-color="currentColor"/><stop offset=".9" stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient>' +
        '<linearGradient id="navGlow"><stop offset="0" stop-color="currentColor" stop-opacity=".14"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient>' +
      '</defs><path class="glow" fill="url(#navGlow)"/><path class="line" fill="none" stroke="url(#navFade)"/></svg>';
    nav.insertBefore(wave, nav.firstChild);
    var svg = wave.firstChild, fade = svg.querySelector("#navFade"), glow = svg.querySelector("#navGlow");
    var pGlow = svg.querySelector(".glow"), pLine = svg.querySelector(".line");

    var links = [navLogo].concat([].slice.call(navList.querySelectorAll(":scope > li > a")));
    function isPhone() { return window.innerWidth <= 600; }
    function activeLink() {
      for (var i = 0; i < links.length; i++) {
        if (links[i].hasAttribute("aria-current") && links[i].offsetParent) return links[i];
      }
      return navLogo;
    }
    /* Onde a curva deve ficar para um link: a0–a1 ao longo da barra; k = altura (0 na logo) */
    function targetOf(link) {
      var nr = nav.getBoundingClientRect();
      if (link === navLogo) {
        var lr = navLogo.getBoundingClientRect();
        var c = isPhone() ? lr.right - nr.left : lr.bottom - nr.top;
        return { a0: c, a1: c, k: 0 };
      }
      var r = link.parentElement.getBoundingClientRect();
      return isPhone()
        ? { a0: r.left - nr.left, a1: r.right - nr.left, k: 1 }
        : { a0: r.top - nr.top, a1: r.bottom - nr.top, k: 1 };
    }
    var cur = null, vel = { a0: 0, a1: 0, k: 0 }, tgt = null, raf = 0, last = 0;

    function draw() {
      var W = nav.clientWidth, H = nav.clientHeight, phone = isPhone();
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      var lr = navLogo.getBoundingClientRect(), nr = nav.getBoundingClientRect();
      var len = phone ? W : H;
      var s = phone ? lr.right - nr.left - 14 : lr.bottom - nr.top - 14;  /* começa saindo da logo */
      /* termina antes da curva da ponta arredondada da barra, para a linha
         (e a descida da última aba) não sair pelo canto */
      var e = len - 26;
      var rest = (phone ? H : W) - 6, top = 1.5;                          /* rente à borda / borda oposta */
      var peak = rest + (top - rest) * cur.k;
      var cw = phone ? 15 : 13;                                         /* meia largura da curva */
      var a0 = Math.max(cur.a0, s + 16), a1 = Math.min(cur.a1, e);
      if (a1 < a0) a1 = a0;
      var r0 = a0 - cw, r1 = a0 + cw, f0 = a1 - cw, f1 = Math.min(a1 + cw, e);
      /* Na última aba não há espaço para descer antes da ponta arredondada:
         a linha sobe e termina no alto (t = 0); nas outras desce inteira (t = 1) */
      var t = Math.max(0, Math.min(1, (e - a1) / cw));
      var yEnd = peak + (rest - peak) * t;
      var m0 = (r0 + r1) / 2, m1 = (f0 + f1) / 2;
      /* Pontos no sistema "ao longo da barra" (u) × "através" (v) */
      function P(u, v) { return phone ? u + "," + v : v + "," + u; }
      var hump = " C" + P(m0, rest) + " " + P(m0, peak) + " " + P(r1, peak) +
        " L" + P(f0, peak) +
        " C" + P(m1, peak) + " " + P(m1, yEnd) + " " + P(f1, yEnd);
      /* sem descida completa, a aba vai até a ponta da barra (o canto arredondado recorta) */
      var tail = t < 1 ? " L" + P(len, yEnd) : (f1 < e ? " L" + P(e, rest) : "");
      var d = "M" + P(s, rest) + " L" + P(r0, rest) + hump + tail;
      pLine.setAttribute("d", d);
      pGlow.setAttribute("d", "M" + P(r0, rest) + hump +
        (t < 1 ? " L" + P(len, yEnd) + " L" + P(len, rest) : " L" + P(f1, rest)) + " Z");
      fade.setAttribute("x1", phone ? s : 0); fade.setAttribute("y1", phone ? 0 : s);
      fade.setAttribute("x2", phone ? e : 0); fade.setAttribute("y2", phone ? 0 : e);
      /* brilho de dentro da aba: mais forte na borda de onde a curva sai */
      glow.setAttribute("x1", phone ? 0 : 0); glow.setAttribute("y1", 0);
      glow.setAttribute("x2", phone ? 0 : 1); glow.setAttribute("y2", phone ? 1 : 0);
    }
    /* Mola: anda um pouco a cada quadro até parar no alvo */
    function step(t) {
      var dt = Math.min(0.032, (t - last) / 1000 || 0.016); last = t;
      var moving = false;
      ["a0", "a1", "k"].forEach(function (p) {
        var stiff = 210, damp = 20;
        vel[p] += ((tgt[p] - cur[p]) * stiff - vel[p] * damp) * dt;
        cur[p] += vel[p] * dt;
        if (Math.abs(tgt[p] - cur[p]) > (p === "k" ? 0.002 : 0.2) || Math.abs(vel[p]) > (p === "k" ? 0.01 : 1)) moving = true;
      });
      if (!moving) { cur = { a0: tgt.a0, a1: tgt.a1, k: tgt.k }; vel = { a0: 0, a1: 0, k: 0 }; }
      draw();
      raf = moving ? requestAnimationFrame(step) : 0;
    }
    function moveTo(link, animate) {
      if (!barQuery.matches) return;
      tgt = targetOf(link);
      if (!cur || !animate || reduceNav) {
        cancelAnimationFrame(raf); raf = 0;
        cur = { a0: tgt.a0, a1: tgt.a1, k: tgt.k }; vel = { a0: 0, a1: 0, k: 0 };
        draw(); return;
      }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
    }

    /* Começa de onde a curva estava na página anterior e desliza até o item atual */
    var saved = null;
    try { saved = JSON.parse(sessionStorage.getItem("navWave") || "null"); } catch (e) {}
    try { sessionStorage.removeItem("navWave"); } catch (e) {}
    if (saved && barQuery.matches && saved.mode === (isPhone() ? "m" : "t")) {
      cur = saved.c;
      draw();
      requestAnimationFrame(function () { moveTo(activeLink(), true); });
    } else {
      moveTo(activeLink(), false);
    }

    links.forEach(function (link) {
      link.addEventListener("click", function (e) {
        if (!barQuery.matches || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        if (link.getAttribute("aria-current") === "page") return;
        e.preventDefault();
        links.forEach(function (o) { o.removeAttribute("aria-current"); });
        link.setAttribute("aria-current", "page");
        moveTo(link, true);
        setTimeout(function () {
          try { sessionStorage.setItem("navWave", JSON.stringify({ c: cur, mode: isPhone() ? "m" : "t" })); } catch (err) {}
          location.href = link.href;
        }, reduceNav ? 0 : 420);
      });
    });
    function snap() { moveTo(activeLink(), false); }
    window.addEventListener("resize", snap);
    barQuery.addEventListener("change", snap);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(snap);
    /* Voltar pelo navegador (página restaurada do cache) */
    window.addEventListener("pageshow", function (e) { if (e.persisted) snap(); });
  }

  /* ---------- Títulos letra por letra ----------
     Quebra o texto em <span> por letra (agrupadas por palavra, para não
     quebrar linha no meio). O texto original fica no aria-label. */
  document.querySelectorAll("[data-split]").forEach(function (el) {
    var i = 0;
    el.setAttribute("aria-label", el.textContent.trim().replace(/\s+/g, " "));
    Array.prototype.slice.call(el.childNodes).forEach(function (node) {
      if (node.nodeType !== 3) return;
      var frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
        var w = document.createElement("span");
        w.className = "w";
        w.setAttribute("aria-hidden", "true");
        Array.from(part).forEach(function (ch) {
          var c = document.createElement("span");
          c.className = "c";
          c.style.setProperty("--i", i++);
          c.textContent = ch;
          w.appendChild(c);
        });
        frag.appendChild(w);
      });
      node.parentNode.replaceChild(frag, node);
    });
  });

  /* ---------- Animações ao entrar na tela + contadores ---------- */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = (el.getAttribute("data-count").split(".")[1] || "").length;
    if (reduce) { el.textContent = target.toFixed(decimals).replace(".", ","); return; }
    var start = null;
    var duration = 2000;
    function frame(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals).replace(".", ",");
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function show(el) {
    if (el.hasAttribute("data-count")) countUp(el);
    else if (el.hasAttribute("data-split")) el.classList.add("is-split-in");
    else el.classList.add("is-visible");
  }

  var targets = document.querySelectorAll(".reveal, .img-reveal, [data-split], [data-count]");
  /* O número final já está no HTML (é o que o Google lê); a animação parte do zero */
  if (!reduce && "IntersectionObserver" in window) {
    document.querySelectorAll("[data-count]").forEach(function (el) { el.textContent = "0"; });
  }

  if ("IntersectionObserver" in window && !reduce) {
    var pending = [];
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        reveal(entry.target);
      });
    }, { threshold: 0, rootMargin: "0px 0px -15% 0px" }); /* ~ "top 85%" do GSAP */
    targets.forEach(function (el) {
      /* No topo da home tudo entra ao carregar: em telas altas o botão fica
         na faixa de baixo da tela, onde o observador nunca dispararia. */
      if (el.closest("[data-hero-pin]")) show(el);
      else { pending.push(el); io.observe(el); }
    });

    /* Rolagem rápida: o que já passou (ou foi pulado de uma vez, pela
       barra, teclado ou um "arremesso" no celular) aparece na hora ou com
       uma animação curta, em vez de ficar em branco ou entrar atrasado. */
    var lastY = window.pageYOffset, lastT = performance.now(), speed = 0, sweepTick = false;
    /* Rápido? (o observador pode disparar antes da medição do quadro, então mede aqui também) */
    function isFast() {
      var dist = Math.abs(window.pageYOffset - lastY);
      var v = dist / Math.max(performance.now() - lastT, 1);       /* px por ms */
      /* rápido, ou um salto de mais de uma tela (tecla End, barra, link) */
      return Math.max(speed, v) > 2.5 || dist > window.innerHeight;
    }
    function reveal(el, instant, fast) {
      var i = pending.indexOf(el);
      if (i < 0) return;
      pending.splice(i, 1);
      io.unobserve(el);
      if (instant) el.classList.add("is-done");
      else if (fast || isFast()) el.classList.add("is-instant");
      show(el);
    }
    function sweep() {
      sweepTick = false;
      var fast = isFast();
      var now = performance.now(), y = window.pageYOffset;
      speed = speed * 0.6 + (Math.abs(y - lastY) / Math.max(now - lastT, 1)) * 0.4;
      var line = window.innerHeight * 0.85;
      pending.slice().forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < 0) reveal(el, true);          /* já passou: aparece pronto */
        else if (r.top < line) reveal(el, false, fast); /* na tela */
      });
      lastY = y; lastT = now;
      if (!pending.length) window.removeEventListener("scroll", sweepRequest);
    }
    function sweepRequest() { if (!sweepTick) { sweepTick = true; requestAnimationFrame(sweep); } }
    window.addEventListener("scroll", sweepRequest, { passive: true });
  } else {
    targets.forEach(show);
  }

  /* ---------- Janela de contato ----------
     Todo botão com data-contact abre a mesma janela no centro da tela.
     data-contact="" (cabeçalho) = contato geral;
     data-contact="Nome" (Nossa equipe) = já identifica o profissional
     no título e no assunto do e-mail. A janela é criada aqui, uma vez,
     para não repetir o HTML em todas as páginas. */
  var contactButtons = document.querySelectorAll("[data-contact]");
  var modal = null;
  if (contactButtons.length && typeof HTMLDialogElement === "function") {
    modal = document.createElement("dialog");
    modal.className = "contact-modal";
    modal.id = "contato";
    modal.setAttribute("aria-labelledby", "contato-titulo");
    modal.innerHTML =
      '<div class="contact-modal__box">' +
        '<button class="contact-modal__close" type="button" data-close aria-label="Fechar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
        '<span class="eyebrow">Entre em contato</span>' +
        '<h2 id="contato-titulo">Fale com a nossa equipe</h2>' +
        '<p class="contact-modal__lead">Deixe seus dados e, se quiser, uma mensagem. Retornaremos o contato em breve.</p>' +
        '<form class="wpform contact-modal__form" action="https://formsubmit.co/contato@meucerebrosaudavel.com.br" method="POST" data-ajax>' +
          '<input type="hidden" name="_subject" value="Contato pelo site">' +
          '<input type="hidden" name="_template" value="table">' +
          '<input type="hidden" name="profissional" value="">' +
          '<input type="text" name="_honey" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
          '<div class="wpform__field"><label for="contato-nome">Nome <span class="req">*</span></label><input id="contato-nome" name="nome" type="text" autocomplete="name" required></div>' +
          '<div class="contact-modal__row">' +
            '<div class="wpform__field"><label for="contato-email">E-mail <span class="req">*</span></label><input id="contato-email" name="email" type="email" autocomplete="email" required></div>' +
            '<div class="wpform__field"><label for="contato-tel">Telefone / WhatsApp</label><input id="contato-tel" name="telefone" type="tel" autocomplete="tel"></div>' +
          '</div>' +
          '<div class="wpform__field"><label for="contato-msg">Mensagem</label><textarea id="contato-msg" name="mensagem"></textarea></div>' +
          '<button class="btn btn--primary" type="submit">Enviar</button>' +
          '<p class="form__status" role="status" aria-live="polite"></p>' +
        '</form>' +
      '</div>';
    document.body.appendChild(modal);

    var modalForm = modal.querySelector("form");
    var modalTitle = modal.querySelector("#contato-titulo");
    var opener = null;

    function closeModal() {
      if (!modal.open || modal.classList.contains("is-closing")) return;
      if (reduce) { modal.close(); return; }
      modal.classList.add("is-closing");
      setTimeout(function () { modal.classList.remove("is-closing"); modal.close(); }, 250);
    }

    contactButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var name = btn.getAttribute("data-contact");
        opener = btn;
        modalTitle.textContent = name ? "Fale com " + name : "Fale com a nossa equipe";
        modalForm.querySelector("[name=_subject]").value = name ? "Contato pelo site — " + name : "Contato pelo site";
        modalForm.querySelector("[name=profissional]").value = name || "";
        var status = modalForm.querySelector(".form__status");
        status.className = "form__status";
        status.textContent = "";
        modal.showModal();
        modal.querySelector("#contato-nome").focus();
      });
    });
    modal.querySelector("[data-close]").addEventListener("click", closeModal);
    /* Clique fora da janela (no fundo escurecido) fecha */
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    /* Esc fecha com a mesma animação */
    modal.addEventListener("cancel", function (e) { e.preventDefault(); closeModal(); });
    modal.addEventListener("close", function () { if (opener) opener.focus(); });
    /* Com a janela aberta, a página de trás não rola.
       Não usamos overflow:hidden no <html> porque ele desliga os efeitos sticky. */
    function blockScroll(e) {
      if (!modal.open) return;
      var canScroll = modal.scrollHeight > modal.clientHeight;
      if (!modal.contains(e.target) || !canScroll) e.preventDefault();
    }
    document.addEventListener("wheel", blockScroll, { passive: false });
    document.addEventListener("touchmove", blockScroll, { passive: false });
  } else {
    /* Navegador sem suporte a janela (<dialog>): abre o WhatsApp */
    contactButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        window.open("https://wa.me/5511982445710?text=Ol%C3%A1!%20Gostaria%20de%20agendar%20uma%20consulta.", "_blank", "noopener");
      });
    });
  }

  /* ---------- Formulários de contato ----------
     Os formulários enviam para o FormSubmit (formsubmit.co), que repassa
     a mensagem para o e-mail definido no atributo "action" do <form>.
     No primeiro envio, o FormSubmit manda um e-mail de ativação para esse
     endereço: basta clicar no link uma vez. */
  document.querySelectorAll("form[data-ajax]").forEach(function (form) {
    var status = form.querySelector(".form__status");
    var button = form.querySelector("button[type=submit]");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }

      var label = button.textContent;
      button.disabled = true;
      button.textContent = "Enviando…";
      status.className = "form__status";
      status.textContent = "";

      var endpoint = form.action.replace("formsubmit.co/", "formsubmit.co/ajax/");

      fetch(endpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form)
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
        .then(function (res) {
          if (!res.ok || String(res.data.success) === "false") throw new Error(res.data.message);
          form.reset();
          status.classList.add("is-ok");
          status.textContent = "Mensagem enviada! Em breve entraremos em contato.";
        })
        .catch(function () {
          status.classList.add("is-error");
          status.innerHTML = 'Não foi possível enviar agora. Fale com a gente pelo <a href="https://wa.me/5511982445710">WhatsApp</a> ou pelo e-mail <a href="mailto:contato@meucerebrosaudavel.com.br">contato@meucerebrosaudavel.com.br</a>.';
        })
        .finally(function () {
          button.disabled = false;
          button.textContent = label;
        });
    });
  });

  /* ---------- Home: foto da equipe recua para o fundo ao rolar ----------
     O topo fica fixo (sticky) atrás da página. Ao rolar uma tela, ele
     diminui, escurece e o texto some, enquanto o conteúdo sobe por cima. */
  var heroPin = document.querySelector("[data-hero-pin]");
  if (heroPin) {
    var heroTick = false;
    function heroRender() {
      heroTick = false;
      var vh = window.innerHeight;
      /* Se o topo for mais alto que a tela, fixa pela parte de baixo */
      heroPin.style.top = Math.min(0, vh - heroPin.offsetHeight) + "px";
      var p = Math.min(Math.max(window.pageYOffset / vh, 0), 1);
      heroPin.style.setProperty("--p", reduce ? 0 : p.toFixed(4));
    }
    function heroRequest() { if (!heroTick) { heroTick = true; requestAnimationFrame(heroRender); } }
    window.addEventListener("scroll", heroRequest, { passive: true });
    window.addEventListener("resize", heroRequest);
    heroRender();
  }

  /* ---------- Nossa equipe: troca de integrante ao rolar ----------
     O palco fica fixo (sticky) enquanto a seção rola. Em cada troca, uma
     faixa vertical desfocada atravessa a tela da direita para a esquerda e, por onde ela
     passa, a foto e o texto do próximo integrante vão aparecendo.
     As 3 linhas à direita levam direto a cada integrante. */
  var teamScroll = document.querySelector("[data-team-scroll]");
  if (teamScroll) {
    var stage = teamScroll.querySelector(".team-stage");
    var panels = teamScroll.querySelectorAll(".team-panel");
    var blur = teamScroll.querySelector(".team-blur");
    var switches = teamScroll.querySelectorAll(".team-switch button");
    var n = panels.length;
    var ticking = false;
    var shown = null; /* posição exibida; persegue a posição real da rolagem (inércia) */

    function segment() { return (teamScroll.offsetHeight - stage.offsetHeight) / Math.max(n - 1, 1); }
    function clamp(v, a, b) { return Math.min(Math.max(v, a), b); }

    function ease(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; } /* começa e termina devagar */

    function render() {
      ticking = false;
      var w = stage.offsetWidth;
      var target = clamp(-teamScroll.getBoundingClientRect().top / segment(), 0, n - 1);
      /* Inércia: a cada quadro anda 10% do caminho até a posição real */
      /* Fora do trecho em que o palco fica preso (rolagem rápida passou
         direto), não deixa uma troca pela metade: vai direto ao fim */
      var tr = teamScroll.getBoundingClientRect();
      var pinned = tr.top <= 1 && tr.bottom >= stage.offsetHeight - 1;
      if (shown === null || reduce || !pinned) shown = target;
      else shown += (target - shown) * 0.1;
      if (Math.abs(target - shown) < 0.0005) shown = target;
      else request();
      var t = shown;
      var s = Math.min(Math.floor(t), n - 2);
      var u = t - s;
      /* 15% parado, 70% de transição, 15% parado */
      var p = ease(clamp((u - 0.15) / 0.7, 0, 1));
      if (reduce) p = u < 0.5 ? 0 : 1;
      var bandW = blur.offsetWidth;
      var seam = (1 - p) * (w + bandW) - bandW / 2; /* linha de corte (vertical) entre os dois integrantes */
      var active = p >= 0.5 ? s + 1 : s;

      panels.forEach(function (el, i) {
        if (i === s) { el.style.visibility = "visible"; el.style.clipPath = "none"; }
        else if (i === s + 1 && p > 0) {
          el.style.visibility = "visible";
          el.style.clipPath = "inset(0 0 0 " + Math.max(seam, 0) + "px)";
        } else { el.style.visibility = "hidden"; }
        el.inert = i !== active;
      });
      blur.style.opacity = p > 0 && p < 1 && !reduce ? 1 : 0;
      blur.style.transform = "translateX(" + (seam - bandW / 2) + "px)";
      switches.forEach(function (b, i) {
        if (i === active) b.setAttribute("aria-current", "true");
        else b.removeAttribute("aria-current");
      });
    }
    function request() { if (!ticking) { ticking = true; requestAnimationFrame(render); } }

    switches.forEach(function (b) {
      b.addEventListener("click", function () {
        var i = parseInt(b.getAttribute("data-go"), 10);
        var top = teamScroll.getBoundingClientRect().top + window.pageYOffset + i * segment();
        window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
      });
    });
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    render();

    /* Link direto para um integrante (ex.: nossa-equipe/#luciane-lopes, usado
       na página Sobre): rola até a posição em que ele aparece no palco */
    function goToHash() {
      var id = decodeURIComponent(location.hash.slice(1));
      if (!id) return;
      for (var i = 0; i < n; i++) {
        if (panels[i].id === id) {
          var top = teamScroll.getBoundingClientRect().top + window.pageYOffset;
          window.scrollTo(0, Math.round(top + i * segment()));
          shown = null;
          render();
          return;
        }
      }
    }
    if (location.hash) {
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      goToHash();
      window.addEventListener("load", goToHash);
    }
    window.addEventListener("hashchange", goToHash);


    /* Celular/tablet: "Ler mais" desfoca o fundo e mostra a biografia completa */
    var moreBtns = teamScroll.querySelectorAll("[data-more]");
    if (moreBtns.length && typeof HTMLDialogElement === "function") {
      var more = document.createElement("dialog");
      more.className = "team-more";
      more.setAttribute("aria-label", "Sobre o profissional");
      document.body.appendChild(more);
      var morePanel = null, moreOpener = null;

      moreBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          morePanel = btn.closest(".team-panel");
          moreOpener = btn;
          var eyebrow = morePanel.querySelector(".eyebrow").textContent;
          var name = morePanel.querySelector("h2").textContent;
          more.innerHTML =
            '<button class="team-more__close" type="button" aria-label="Fechar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
            '<div class="team-more__box">' +
              '<span class="eyebrow eyebrow--light"></span><h2></h2>' +
              '<div class="team-more__bio">' + morePanel.querySelector(".team-panel__bio").innerHTML + '</div>' +
              morePanel.querySelector(".team-panel__topics").outerHTML +
              '<button class="btn btn--light" type="button" data-more-contact>Entre em contato comigo</button>' +
            '</div>';
          more.querySelector(".eyebrow").textContent = eyebrow;
          more.querySelector("h2").textContent = name;
          more.setAttribute("aria-label", name);
          more.querySelector(".team-more__close").addEventListener("click", function () { more.close(); });
          more.querySelector("[data-more-contact]").addEventListener("click", function () {
            more.close();
            morePanel.querySelector("[data-contact]").click();
          });
          more.showModal();
          more.scrollTop = 0;
          more.querySelector(".team-more__close").focus();
        });
      });
      /* Toque fora do texto fecha */
      more.addEventListener("click", function (e) { if (e.target === more) more.close(); });
      more.addEventListener("close", function () { if (moreOpener && !document.querySelector("dialog[open]")) moreOpener.focus(); });
      /* Com a janela aberta, a página de trás não rola (não troca de profissional) */
      function blockBehind(e) {
        if (!more.open) return;
        if (!more.contains(e.target) || more.scrollHeight <= more.clientHeight) e.preventDefault();
      }
      document.addEventListener("wheel", blockBehind, { passive: false });
      document.addEventListener("touchmove", blockBehind, { passive: false });
    } else {
      moreBtns.forEach(function (btn) { btn.hidden = true; });
    }
  }

  /* ---------- Rolagem em passos (teste) ----------
     Nos trechos com animação presa à rolagem (topo da home e troca de
     integrantes em Nossa equipe), cada GESTO vale um passo: um giro da roda,
     uma "puxada" no trackpad (com o embalo dele) ou um deslizar no celular
     leva até o próximo ponto, com uma animação suave, e o resto do gesto é
     ignorado. Fora desses trechos a rolagem continua livre.
     Para comparar: ?rolagem=normal desliga e ?rolagem=passos liga de novo
     (a escolha fica guardada neste navegador). */
  var stepChoice = (location.search.match(/[?&]rolagem=(normal|passos)/) || [])[1];
  try {
    if (stepChoice) localStorage.setItem("rolagem", stepChoice);
    else stepChoice = localStorage.getItem("rolagem");
  } catch (e) {}
  if (stepChoice !== "normal" && !reduce && (heroPin || teamScroll)) {
    /* Grupos de pontos de parada (posição de rolagem, em px) */
    function stepGroups() {
      var groups = [];
      if (heroPin) groups.push([0, Math.round(window.innerHeight)]); /* foto inteira → conteúdo por cima */
      if (teamScroll) {
        var st = teamScroll.querySelector(".team-stage");
        var np = teamScroll.querySelectorAll(".team-panel").length;
        var top = teamScroll.getBoundingClientRect().top + window.pageYOffset;
        var seg = (teamScroll.offsetHeight - st.offsetHeight) / Math.max(np - 1, 1);
        var g = [];
        for (var i = 0; i < np; i++) g.push(Math.round(top + i * seg));
        groups.push(g);
      }
      return groups;
    }
    var TOL = 3;
    /* Para onde vai um gesto que sai de y na direção de dy (null = rolagem livre) */
    function stepTarget(y, dy) {
      var groups = stepGroups(), i, g, k;
      for (i = 0; i < groups.length; i++) {
        g = groups[i];
        var first = g[0], last = g[g.length - 1];
        if (dy > 0) {
          if (y >= first - TOL && y < last - TOL) {
            for (k = 0; k < g.length; k++) if (g[k] > y + TOL) return g[k];
          }
          if (y < first - TOL && y + dy >= first) return first;      /* entrando por cima */
        } else {
          if (y <= last + TOL && y > first + TOL) {
            for (k = g.length - 1; k >= 0; k--) if (g[k] < y - TOL) return g[k];
          }
          if (y > last + TOL && y + dy <= last) return last;          /* entrando por baixo */
        }
      }
      return null;
    }
    function inZone(y) {
      return stepGroups().some(function (g) { return y > g[0] + TOL && y < g[g.length - 1] - TOL; });
    }

    var stepping = false, lastDir = 1;
    function stepTo(to) {
      var from = window.pageYOffset, t0 = performance.now();
      var dur = Math.min(1200, 650 + Math.abs(to - from) * 0.35);
      stepping = true;
      lastDir = to > from ? 1 : -1;
      function frame(now) {
        var k = Math.min((now - t0) / dur, 1);
        var e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        window.scrollTo(0, from + (to - from) * e);
        if (k < 1) requestAnimationFrame(frame);
        else stepping = false;
      }
      requestAnimationFrame(frame);
    }
    function blocked() { return !!document.querySelector("dialog[open]") || (nav && nav.classList.contains("is-open")); }

    /* Roda do mouse / trackpad: eventos com menos de 220 ms entre si são o mesmo gesto */
    var lastWheel = 0, gestureUsed = false;
    window.addEventListener("wheel", function (e) {
      if (e.defaultPrevented || e.ctrlKey || blocked()) return;
      var now = performance.now();
      if (now - lastWheel > 220 && !stepping) gestureUsed = false;
      lastWheel = now;
      if (stepping || gestureUsed) { e.preventDefault(); return; }
      var dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
      if (Math.abs(dy) < 1) return;
      var to = stepTarget(window.pageYOffset, dy);
      if (to === null) return;
      e.preventDefault();
      gestureUsed = true;
      stepTo(to);
    }, { passive: false });

    /* Teclado: setas, Page Up/Down e espaço também andam um passo */
    document.addEventListener("keydown", function (e) {
      if (blocked() || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
      var vh = window.innerHeight, dy = 0;
      if (e.key === "ArrowDown") dy = 80;
      else if (e.key === "ArrowUp") dy = -80;
      else if (e.key === "PageDown" || (e.key === " " && !e.shiftKey)) dy = vh * 0.9;
      else if (e.key === "PageUp" || (e.key === " " && e.shiftKey)) dy = -vh * 0.9;
      if (!dy) return;
      if (stepping) { e.preventDefault(); return; }
      var to = stepTarget(window.pageYOffset, dy);
      if (to === null) return;
      e.preventDefault();
      stepTo(to);
    });

    /* Toque (celular/tablet): o primeiro movimento decide; dentro do trecho,
       o dedo não arrasta a página e, ao soltar, anda um passo */
    var ty0 = null, tTarget = null, tDecided = false;
    window.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1 || blocked()) { ty0 = null; return; }
      ty0 = e.touches[0].clientY; tTarget = null; tDecided = false;
    }, { passive: true });
    window.addEventListener("touchmove", function (e) {
      if (ty0 === null) return;
      if (stepping) { e.preventDefault(); return; }
      var dy = ty0 - e.touches[0].clientY;
      if (!tDecided) {
        if (Math.abs(dy) < 6) return;
        tDecided = true;
        /* um deslizar pode embalar até ~1 tela: se isso entraria num trecho,
           já trata como entrada nele (para na borda, sem atravessar) */
        tTarget = stepTarget(window.pageYOffset, (dy > 0 ? 1 : -1) * window.innerHeight);
      }
      if (tTarget !== null) e.preventDefault();
    }, { passive: false });
    window.addEventListener("touchend", function (e) {
      if (ty0 === null) return;
      var dy = ty0 - (e.changedTouches[0] ? e.changedTouches[0].clientY : ty0);
      if (tTarget !== null && !stepping && Math.abs(dy) > 24) stepTo(tTarget);
      ty0 = null;
    }, { passive: true });

    /* Rede de segurança: se a página parar no meio de um trecho (embalo do
       dedo, barra de rolagem, link), completa o passo na direção do movimento */
    var settleTimer = 0, prevY = window.pageYOffset;
    window.addEventListener("scroll", function () {
      var y = window.pageYOffset;
      if (!stepping && y !== prevY) lastDir = y > prevY ? 1 : -1;
      /* O embalo de um "arremesso" entrou num trecho vindo de fora:
         para na borda dele em vez de atravessar vários pontos de uma vez */
      if (!stepping && ty0 === null) {
        var gs = stepGroups();
        for (var i = 0; i < gs.length; i++) {
          var first = gs[i][0], last = gs[i][gs[i].length - 1];
          if (prevY > last + TOL && y < last - TOL) { prevY = y; stepTo(last); return; }
          if (prevY < first - TOL && y > first + TOL) { prevY = y; stepTo(first); return; }
        }
      }
      prevY = y;
      if (stepping) return;
      clearTimeout(settleTimer);
      settleTimer = setTimeout(function () {
        if (stepping || ty0 !== null || blocked()) return;
        var yy = window.pageYOffset;
        if (!inZone(yy)) return;
        /* já está parado num ponto (ex.: link com #âncora): não mexe */
        var gs2 = stepGroups();
        for (var g = 0; g < gs2.length; g++)
          for (var k = 0; k < gs2[g].length; k++)
            if (Math.abs(gs2[g][k] - yy) <= TOL) return;
        var to = stepTarget(yy, lastDir);
        if (to !== null) stepTo(to);
      }, 160);
    }, { passive: true });
  }

  /* ---------- Serviços: troca do fundo pelas miniaturas ---------- */
  document.querySelectorAll("[data-svc-hero]").forEach(function (hero) {
    var bgs = hero.querySelectorAll(".svc-hero__bg");
    var slides = hero.querySelectorAll(".svc-hero__slide");
    var thumbs = hero.querySelectorAll(".svc-thumb");
    var count = hero.querySelector(".svc-hero__count b");
    /* As outras capas só são baixadas depois que a página carrega, para não
       disputar banda com a primeira (que é o maior elemento da tela) */
    function loadAll() {
      bgs.forEach(function (img) {
        if (img.dataset.srcset) { img.srcset = img.dataset.srcset; img.removeAttribute("data-srcset"); }
        if (img.dataset.src) { img.src = img.dataset.src; img.removeAttribute("data-src"); }
      });
    }
    if (document.readyState === "complete") setTimeout(loadAll, 300);
    else window.addEventListener("load", function () { setTimeout(loadAll, 300); });
    function show(i) {
      loadAll();
      [bgs, slides, thumbs].forEach(function (list) {
        list.forEach(function (el, j) { el.classList.toggle("is-active", j === i); });
      });
      thumbs.forEach(function (t, j) { t.setAttribute("aria-pressed", j === i ? "true" : "false"); });
      if (count) count.textContent = ("0" + (i + 1)).slice(-2);
    }
    thumbs.forEach(function (t) {
      t.addEventListener("click", function () { show(+t.getAttribute("data-svc")); });
    });
  });

  /* ---------- Sobre a Clínica: abas do perfil do Instagram ---------- */
  document.querySelectorAll(".ig-profile").forEach(function (prof) {
    var grid = prof.querySelector(".ig-grid");
    var tabs = prof.querySelectorAll(".ig-tab");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle("is-active", on);
          t.setAttribute("aria-selected", on ? "true" : "false");
        });
        grid.classList.toggle("is-reels", tab.getAttribute("data-ig-filter") === "reel");
      });
    });
  });

  /* ---------- Ano no rodapé ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
