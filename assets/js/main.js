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
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        toggle.click();
        toggle.focus();
      }
    });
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

  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        show(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: "0px 0px -15% 0px" }); /* ~ "top 85%" do GSAP */
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(show);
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

  /* ---------- Ano no rodapé ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
