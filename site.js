(function () {
  "use strict";

  var body = document.body;
  var header = document.querySelector("[data-site-header]");
  var toggle = document.querySelector("[data-nav-toggle]");
  var menu = document.querySelector("[data-nav-menu]");
  var year = document.querySelector("[data-year]");

  if (year) year.textContent = String(new Date().getFullYear());

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute("aria-expanded", String(open));
    menu.classList.toggle("is-open", open);
    body.classList.toggle("menu-open", open);
  }

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setMenu(false);
    });
  }

  function updateHeader() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 16);
  }
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.11, rootMargin: "0px 0px -35px" });
    revealItems.forEach(function (item) { observer.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("is-visible"); });
  }

  /* Mantener la necesidad seleccionada cuando alguien consulta desde un servicio */
  document.querySelectorAll("[data-service]").forEach(function (link) {
    link.addEventListener("click", function () {
      var selector = document.querySelector('[name="servicio"]');
      if (selector) selector.value = link.getAttribute("data-service") || "";
    });
  });

  var form = document.querySelector("[data-contact-form]");
  var formStatus = document.querySelector("[data-form-status]");

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        if (formStatus) formStatus.textContent = "Completá los campos obligatorios para continuar.";
        return;
      }

      var data = new FormData(form);
      var lines = [
        "Hola Fabricio, quiero iniciar una conversación.",
        "",
        "Nombre: " + (data.get("nombre") || ""),
        "Organización: " + (data.get("organizacion") || "No indicada"),
        "Correo: " + (data.get("email") || ""),
        "Teléfono: " + (data.get("telefono") || "No indicado"),
        "",
        "Tipo de necesidad: " + (data.get("servicio") || ""),
        "",
        "Lo que está pasando:",
        String(data.get("desafio") || "")
      ];

      // Registrar solo el origen explícito del enlace, sin cookies ni almacenamiento.
      var utmSource = new URLSearchParams(window.location.search).get("utm_source");
      var knownSources = { linkedin: "LinkedIn", instagram: "Instagram", google: "Google", email: "Correo", referidos: "Referido" };
      if (utmSource && Object.prototype.hasOwnProperty.call(knownSources, utmSource.toLowerCase())) {
        lines.push("", "Origen de la consulta: " + knownSources[utmSource.toLowerCase()]);
      }
      if (formStatus) formStatus.textContent = "Abriendo WhatsApp. Podés revisar el mensaje antes de enviarlo.";
      var destination = "https://wa.me/5493434164699?text=" + encodeURIComponent(lines.join("\n"));
      var opened = window.open(destination, "_blank", "noopener,noreferrer");
      if (!opened) {
        if (formStatus) formStatus.textContent = "Si WhatsApp no se abrió, utilizá el enlace de abajo."; 
        var fallback = document.querySelector("[data-whatsapp-fallback]");
        if (fallback) { fallback.href = destination; fallback.hidden = false; }
      }
    });
  }

  /* Carrusel de experiencias; respeta movimiento reducido y pausa en interacción */
  var carousel = document.querySelector("[data-experiences-carousel]");
  if (carousel) {
    var slides = Array.from(carousel.querySelectorAll("[data-experience-slide]"));
    var dots = Array.from(carousel.querySelectorAll("[data-experience-dot]"));
    var current = 0;
    var paused = false;
    function showExperience(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        var active = i === current;
        slide.classList.toggle("is-current", active);
        slide.setAttribute("aria-hidden", String(!active));
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle("is-current", i === current);
        if (i === current) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
    }
    var prev = carousel.querySelector("[data-experience-prev]");
    var next = carousel.querySelector("[data-experience-next]");
    if (prev) prev.addEventListener("click", function () { showExperience(current - 1); });
    if (next) next.addEventListener("click", function () { showExperience(current + 1); });
    dots.forEach(function (dot, i) { dot.addEventListener("click", function () { showExperience(i); }); });
    carousel.addEventListener("mouseenter", function () { paused = true; });
    carousel.addEventListener("mouseleave", function () { paused = false; });
    carousel.addEventListener("focusin", function () { paused = true; });
    carousel.addEventListener("focusout", function () { paused = false; });
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && slides.length > 1) {
      window.setInterval(function () {
        if (!paused && !document.hidden) showExperience(current + 1);
      }, 6000);
    }
  }

})();
