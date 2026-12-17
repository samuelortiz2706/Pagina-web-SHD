/* =========================================================
   SHD Monitors – Interacción
   - Navegación por pestañas (hash): #quienes-somos es la vista inicial
   - Menú móvil
   - Barra de navegación al hacer scroll
   - Animaciones de aparición
   ========================================================= */
(function () {
  "use strict";

  const DEFAULT_VIEW = "quienes-somos";
  const views = Array.from(document.querySelectorAll("[data-view]"));
  const navLinks = Array.from(document.querySelectorAll(".nav__list a"));
  const menu = document.getElementById("menu");
  const toggle = document.getElementById("menuToggle");
  const nav = document.querySelector(".nav");

  /* ---------- Menú móvil ---------- */
  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    document.body.classList.toggle("menu-open", open);
  }
  toggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------- Pestañas ---------- */
  function showView(id) {
    views.forEach((v) => { v.hidden = v.id !== id; });
    navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + id));
    observeReveals();
  }

  function route() {
    const hash = decodeURIComponent(location.hash.slice(1));
    const target = hash && document.getElementById(hash);

    if (!target) { showView(DEFAULT_VIEW); window.scrollTo(0, 0); return; }

    // ¿Es una pestaña o un ancla dentro de una pestaña?
    const view = target.matches("[data-view]") ? target : target.closest("[data-view]");
    if (!view) return;
    showView(view.id);
    // Si el enlace apunta a una subopción (ej. #soporte-reparacion), abrirla
    const panel = target.closest(".subpanel");
    if (panel) showSubpanel(panel.id);
    if (view === target) {
      window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
    } else {
      requestAnimationFrame(() => target.scrollIntoView({ behavior: "smooth" }));
    }
  }

  /* ---------- Modo oscuro ---------- */
  const themeBtn = document.getElementById("themeToggle");
  if (themeBtn) {
    const syncThemeBtn = () => {
      const dark = document.documentElement.getAttribute("data-theme") === "dark";
      themeBtn.setAttribute("aria-pressed", String(dark));
      themeBtn.setAttribute("aria-label", dark ? "Activar modo claro" : "Activar modo oscuro");
      themeBtn.title = dark ? "Modo claro" : "Modo oscuro";
    };
    themeBtn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("shd-theme", next); } catch (e) {}
      syncThemeBtn();
    });
    syncThemeBtn();
  }

  /* ---------- Protector personalizable: talla y reducción ---------- */
  const protForm = document.getElementById("protector-form");
  if (protForm) {
    const updateProtector = () => {
      const talla = protForm.querySelector('input[name="talla"]:checked');
      const filtro = protForm.querySelector('input[name="filtro"]:checked');
      if (!talla || !filtro) return;
      const uso = filtro.dataset.use || "";
      document.getElementById("filtro-uso").textContent =
        "Ideal para: " + uso.charAt(0).toLowerCase() + uso.slice(1) + ".";
      document.getElementById("protector-resumen").textContent =
        "Tu selección: talla " + talla.value + " · " + filtro.value;
    };
    protForm.addEventListener("change", updateProtector);
    protForm.addEventListener("submit", (e) => e.preventDefault());
    updateProtector();

    // "Cotizar mi protector": llenar el formulario de Contacto con la selección
    const protCta = document.getElementById("protector-cta");
    if (protCta) protCta.addEventListener("click", () => {
      const talla = protForm.querySelector('input[name="talla"]:checked');
      const filtro = protForm.querySelector('input[name="filtro"]:checked');
      const interes = document.getElementById("cf-interes");
      const mensaje = document.getElementById("cf-mensaje");
      if (interes) interes.value = "Protector auditivo";
      if (mensaje && talla && filtro) {
        mensaje.value = "Hola, quiero cotizar el Protector SHD: talla " + talla.value + ", reducción " + filtro.value + ".";
      }
    });
  }

  /* ---------- Contacto: armar el mensaje y abrir WhatsApp ---------- */
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    const status = document.getElementById("cf-status");
    const setStatus = (text, type) => {
      status.textContent = text;
      status.className = "contact-form__status" + (type ? " is-" + type : "");
    };

    contactForm.addEventListener("input", (e) => {
      const field = e.target.closest(".field");
      if (field) field.classList.remove("is-invalid");
    });

    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(contactForm);
      const get = (k) => String(data.get(k) || "").trim();

      // Validar campos obligatorios (solo el nombre)
      let firstInvalid = null;
      ["nombre"].forEach((k) => {
        const input = contactForm.elements[k];
        const empty = !get(k);
        input.closest(".field").classList.toggle("is-invalid", empty);
        if (empty && !firstInvalid) firstInvalid = input;
      });
      if (firstInvalid) {
        setStatus("Escribe tu nombre.", "error");
        firstInvalid.focus();
        return;
      }

      const lines = [
        "Hola SHD, soy " + get("nombre") + (get("ciudad") ? " (" + get("ciudad") + ")" : "") + ".",
        "Me interesa: " + get("interes") + ".",
      ];
      if (get("mensaje")) lines.push("", get("mensaje"));
      const text = lines.join("\n");
      const number = (contactForm.dataset.whatsapp || "").replace(/\D/g, "");

      if (!number) {
        setStatus("Muy pronto podrás escribirnos por WhatsApp desde aquí. Mientras tanto, búscanos en Instagram: @audioservix_shd", "info");
        return;
      }
      setStatus("");
      window.open("https://wa.me/" + number + "?text=" + encodeURIComponent(text), "_blank", "noopener");
    });
  }

  /* ---------- Subopciones (pestañas internas, ej. Soporte) ---------- */
  function showSubpanel(id) {
    const panel = document.getElementById(id);
    if (!panel) return;
    const list = panel.parentElement.querySelector('[role="tablist"]');
    if (!list) return;
    list.querySelectorAll('[role="tab"]').forEach((btn) => {
      const on = btn.getAttribute("aria-controls") === id;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", String(on));
      btn.tabIndex = on ? 0 : -1;
      const p = document.getElementById(btn.getAttribute("aria-controls"));
      if (p) p.hidden = !on;
    });
    observeReveals();
  }

  document.addEventListener("click", (e) => {
    const tab = e.target.closest('.subnav [role="tab"]');
    if (tab) showSubpanel(tab.getAttribute("aria-controls"));
  });

  // Flechas izquierda/derecha para moverse entre subopciones
  document.addEventListener("keydown", (e) => {
    const tab = e.target.closest && e.target.closest('.subnav [role="tab"]');
    if (!tab || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
    const tabs = Array.from(tab.parentElement.querySelectorAll('[role="tab"]'));
    const next = tabs[(tabs.indexOf(tab) + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
    next.focus();
    showSubpanel(next.getAttribute("aria-controls"));
  });

  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    setMenu(false);
    // Volver a pulsar la pestaña actual: subir al inicio
    if (link.getAttribute("href") === location.hash) {
      e.preventDefault();
      route();
    }
  });
  window.addEventListener("hashchange", route);

  /* ---------- Barra al hacer scroll ---------- */
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 10);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Animaciones de aparición ---------- */
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" })
    : null;

  function observeReveals() {
    document.querySelectorAll(".view:not([hidden]) .reveal:not(.is-visible)").forEach((el, i) => {
      if (!io) { el.classList.add("is-visible"); return; }
      el.style.transitionDelay = el.classList.contains("reveal--delay") ? "" : Math.min(i % 5, 4) * 70 + "ms";
      io.observe(el);
    });
  }

  /* ---------- Año del pie ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  route();
})();
