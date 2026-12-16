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
    if (view === target) {
      window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
    } else {
      requestAnimationFrame(() => target.scrollIntoView({ behavior: "smooth" }));
    }
  }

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
