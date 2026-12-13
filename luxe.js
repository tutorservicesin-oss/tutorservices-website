/* TutorServices site behaviour. No dependencies.
   Kept deliberately plain: a header that firms up on scroll and the
   "Book free demo" dock. No decorative motion. */
(() => {
  window.__lx = true;
  const doc = document.documentElement;
  doc.classList.remove("lx-js");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const onScroll = () => doc.classList.toggle("lx-scrolled", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true });

  /* ---------- booking dock: one calm, always-reachable next step ---------- */
  (() => {
    const forms = $$(".lead-form").filter(f => !f.closest(".floating-inquiry, .modal, .site-footer"));
    let target = document.getElementById("hero-request") ? "#hero-request" : "";
    if (!target && forms[0]) { if (!forms[0].id) forms[0].id = "lx-book"; target = "#" + forms[0].id; }
    if (!target) target = "/student-registration";
    if (/^\/(student-registration|tutor-registration)$/.test(location.pathname.replace(/\.html$/, ""))) return;
    const d = document.createElement("div");
    d.className = "lx-dock"; d.setAttribute("role", "region"); d.setAttribute("aria-label", "Book a free demo class");
    d.innerHTML = '<span class="lx-dock-text"><small>Free &middot; No obligation</small>Try a tutor with a free demo class</span>' +
      '<a class="btn btn-brand" href="' + target + '">Book free demo</a>' +
      '<a class="lx-dock-wa" href="https://wa.me/917011090796" rel="noopener" aria-label="Ask on WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>';
    document.body.appendChild(d);
    const blockers = new Set();
    const watch = forms.concat($$(".site-footer, .contact-section"));
    const vio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? blockers.add(e.target) : blockers.delete(e.target)), { threshold: 0.05 });
    watch.forEach(el => vio.observe(el));
    let on = false;
    const update = () => {
      const want = scrollY > innerHeight * 0.85 && blockers.size === 0;
      if (want !== on) { on = want; d.classList.toggle("is-on", on); doc.classList.toggle("lx-dock-on", on); }
    };
    addEventListener("scroll", update, { passive: true });
    setInterval(update, 600);
    d.querySelector(".btn").addEventListener("click", e => {
      const href = e.currentTarget.getAttribute("href");
      if (href.charAt(0) !== "#") return;
      const el = document.querySelector(href); if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      const first = el.querySelector("input, select, textarea");
      if (first) setTimeout(() => first.focus({ preventScroll: true }), reduce ? 0 : 700);
    });
  })();

  onScroll();
})();
