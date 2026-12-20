/* TutorServices "Royal" motion layer. No dependencies.
   Reveals, rising headings, faint gold-dust hero canvas, soft card light,
   scroll progress, parallax.
   Everything is skipped under prefers-reduced-motion. */
(() => {
  window.__lx = true;
  const doc = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const raf = requestAnimationFrame;

  /* ---------- skip link: keyboard users can jump past the menu ---------- */
  const main = document.querySelector("main");
  if (main && !document.querySelector(".skip-link, .lx-skip, a[href^='#main']")) {
    if (!main.id) main.id = "main";
    if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
    const skip = document.createElement("a");
    skip.className = "lx-skip"; skip.href = "#" + main.id; skip.textContent = "Skip to main content";
    document.body.insertBefore(skip, document.body.firstChild);
  }

  /* ---------- scroll state: progress bar + header ---------- */
  const bar = document.createElement("div");
  bar.className = "lx-progress"; bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  let ticking = false, max = 0;
  // page height is measured only when it can change, never inside the scroll frame.
  // ResizeObserver reports after layout (first call right after the first layout),
  // so reading scrollHeight there never forces an extra synchronous layout.
  const measure = () => { max = doc.scrollHeight - innerHeight; };
  addEventListener("resize", measure, { passive: true });
  if ("ResizeObserver" in window) new ResizeObserver(() => { measure(); onScroll(); }).observe(document.body);
  else { measure(); addEventListener("load", measure); }
  const onScroll = () => {
    if (ticking) return; ticking = true;
    raf(() => {
      bar.style.setProperty("--p", max > 0 ? (scrollY / max).toFixed(4) : 0);
      doc.classList.toggle("lx-scrolled", scrollY > 40);
      if (!reduce) parallax();
      ticking = false;
    });
  };
  addEventListener("scroll", onScroll, { passive: true });

  /* ---------- gold frames ---------- */
  $$(".hero-request-card, .stat-card, .cta-panel, .ai-summary-box").forEach(el => el.classList.add("lx-frame"));

  /* ---------- ornaments under section headings ---------- */
  const ORN = '<svg class="lx-ornament" viewBox="0 0 180 22" aria-hidden="true"><path d="M62 11 H118"/></svg>';
  $$(".section-title h2").forEach(h => h.insertAdjacentHTML("afterend", ORN));

  /* ---------- editorial roman numerals behind section titles ---------- */
  const ROMAN = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV","XVI","XVII","XVIII","XIX","XX"];
  let rn = 0;
  $$(".section-title").forEach(t => {
    if (t.closest(".hero-section, .page-hero, .article-hero, .modal") || !t.querySelector("h2") || rn >= ROMAN.length) return;
    t.setAttribute("data-lx-num", ROMAN[rn++]);
  });

  /* ---------- footer wordmark + hero scroll cue ---------- */
  const foot = document.querySelector(".site-footer");
  let wm = null;
  if (foot) { wm = document.createElement("div"); wm.className = "lx-wordmark"; wm.setAttribute("aria-hidden", "true"); wm.textContent = "TutorServices"; foot.appendChild(wm); }
  const hv = document.querySelector(".hero-v2");
  if (hv && !reduce) { const cue = document.createElement("span"); cue.className = "lx-scrollcue"; cue.setAttribute("aria-hidden", "true"); hv.appendChild(cue); }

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
    doc.classList.add("lx-has-dock");
    const blockers = new Set();
    const watch = forms.concat($$(".site-footer, .contact-section"));
    let on = false;
    const update = () => {
      const want = scrollY > innerHeight * 0.85 && blockers.size === 0;
      if (want !== on) { on = want; d.classList.toggle("is-on", on); doc.classList.toggle("lx-dock-on", on); }
    };
    const vio = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? blockers.add(e.target) : blockers.delete(e.target)); update(); }, { threshold: 0.05 });
    watch.forEach(el => vio.observe(el));
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update, { passive: true });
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

  if (reduce) { doc.classList.remove("lx-js"); onScroll(); return; }

  /* ---------- parallax ---------- */
  const heroImgs = $$(".hero-bg img");
  function parallax() {
    const y = scrollY;
    if (y < innerHeight * 1.2) heroImgs.forEach(img => { img.style.transform = `translate3d(0, ${y * 0.28}px, 0) scale(${1.08 + y * 0.00012})`; });
  }

  try {

  /* ---------- split section headings into rising words ---------- */
  const split = (el) => {
    let i = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            const w = document.createElement("span"); w.className = "lx-word";
            const inner = document.createElement("span"); inner.textContent = p; inner.style.setProperty("--i", i++);
            w.appendChild(inner); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !/^(SVG|I|IMG)$/i.test(n.tagName)) walk(n);
      });
    };
    walk(el);
    el.setAttribute("data-lx-split", "");
  };

  /* ---------- reveal on scroll ---------- */
  // All position reads happen first, in one pass; DOM writes follow, so the
  // browser lays the page out once instead of once per element.
  const fold = innerHeight * .92;
  const targets = [];
  const SKIP = ".hero-section, .page-hero, .article-hero, .navbar, .modal";
  const below = el => el.getBoundingClientRect().top >= fold; // on screen at load: keep it instantly visible
  const heads = $$(".section-title h2, .cta-panel h2, .ai-summary-box h2").filter(h => !h.closest(SKIP) && below(h));
  const plan = [];
  const add = (el, cls = "lx-reveal") => { if (el && !el.closest(SKIP) && below(el)) plan.push([el, cls]); };
  $$(".section-kicker, .section-title > p, .section-title .btn, .lx-ornament").forEach(el => add(el));
  $$(".rounded-media").forEach(el => add(el, "lx-reveal-img"));
  const groups = ".row, .steps-grid, .business-trust-grid, .mission-grid, .cluster-overview-grid, .ai-guide-grid, .accordion, .topic-cluster-links";
  $$(".feature-card, .service-card, .course-card, .step-card, .stat-card, .audience-panel, .blog-card, .cluster-card, .cta-panel, .accordion-item, .business-trust-grid > *, .mission-grid > *, .testimonial, .contact-section .lead-form, .ai-summary-box, .ai-guide-grid > section, .ai-comparison, .topic-cluster-link, .article-content > h2, .article-content > ul, .article-content > ol, .article-content > figure, .article-content > img").forEach(el => add(el));
  const wmBelow = wm ? below(wm) : false;
  // writes
  heads.forEach(h => { split(h); targets.push(h); });
  plan.forEach(([el, cls]) => { el.classList.add(cls); targets.push(el); });
  // stagger siblings inside the same grid
  const seen = new Map();
  targets.forEach(el => {
    const g = el.closest(groups); if (!g) return;
    const n = seen.get(g) || 0; seen.set(g, n + 1);
    el.style.setProperty("--lx-d", Math.min(n * 0.09, 0.6) + "s");
  });
  const io = new IntersectionObserver((ents) => ents.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  if (wm) { if (wmBelow) targets.push(wm); else wm.classList.add("is-in"); }
  targets.forEach(t => io.observe(t));
  // never leave anything hidden: reveal what has been scrolled to if IO misbehaves
  setTimeout(() => {
    const due = targets.filter(t => !t.classList.contains("is-in") && t.getBoundingClientRect().top < innerHeight);
    due.forEach(t => t.classList.add("is-in"));
  }, 4000);

  /* ---------- hero entrance stagger ---------- */
  let h = 0.15;
  $$(".hero-v2 .eyebrow, .hero-v2 .lead, .hero-v2 .hero-promises li, .hero-v2 .audience-card").forEach(el => { el.style.setProperty("--lx-h", h.toFixed(2) + "s"); h += 0.09; });
  $$(".hero-request-card").forEach(el => el.style.setProperty("--lx-h", "0.35s"));

  /* ---------- gold dust canvas in hero ---------- */
  const GLOW = document.createElement("canvas"); GLOW.width = GLOW.height = 64;
  { const c = GLOW.getContext("2d"), gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,240,200,1)"); gr.addColorStop(.3, "rgba(217,180,90,.6)"); gr.addColorStop(1, "rgba(217,180,90,0)");
    c.fillStyle = gr; c.fillRect(0, 0, 64, 64); }
  // decorative only: start after the page has loaded and the browser is idle,
  // so it never competes with the first paint or early taps
  const startDust = () => { try { $$(".hero-section, .page-hero, .article-hero").forEach(host => {
    const cv = document.createElement("canvas"); cv.className = "lx-canvas"; cv.setAttribute("aria-hidden", "true");
    host.insertBefore(cv, host.firstChild.nextSibling);
    const g = cv.getContext("2d"); let W = 0, H = 0, dpr = 1, parts = [], rays = 0, on = true, mx = -1e4, my = -1e4;
    const size = () => {
      // soft glow sprites look the same at 1x; touch devices draw a quarter of the pixels
      const r = host.getBoundingClientRect(); dpr = fine ? Math.min(devicePixelRatio || 1, 1.5) : 1;
      W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(55, W * H / 26000));
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H, z: Math.random() * 0.9 + 0.1,
        vx: (Math.random() - .5) * .05, vy: -(Math.random() * .08 + .02), tw: Math.random() * 6.28, s: Math.random()
      }));
    };
    size();
    // mobile browsers fire resize as the address bar slides; only rebuild when the width really changes
    let lastW = innerWidth, rz = 0;
    addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (innerWidth !== lastW) { lastW = innerWidth; size(); } }, 200); }, { passive: true });
    if (fine) {
      host.addEventListener("pointermove", e => { const r = host.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
      host.addEventListener("pointerleave", () => { mx = my = -1e4; }, { passive: true });
    }
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) raf(tick); }).observe(host);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && on) raf(tick); });
    let last = performance.now();
    function tick(now) {
      if (!on || document.hidden) return;
      // touch devices: ~30 fps is plenty for slow drifting dust and halves the work
      if (!fine && now - last < 30) { raf(tick); return; }
      const dt = Math.min(48, now - last) / 16.7; last = now; rays += 0.0025 * dt;
      g.clearRect(0, 0, W, H);
      // one slow, faint pool of warm light
      g.save(); g.globalCompositeOperation = "lighter";
      const lx = W * (.72 + Math.sin(rays * .6) * .06), ly = H * (.3 + Math.cos(rays * .5) * .05), lr = Math.max(W, H) * .55;
      const pool = g.createRadialGradient(lx, ly, 0, lx, ly, lr);
      pool.addColorStop(0, "rgba(217,180,90,.07)"); pool.addColorStop(1, "rgba(217,180,90,0)");
      g.fillStyle = pool; g.fillRect(0, 0, W, H);
      for (const p of parts) {
        p.tw += 0.006 * dt;
        const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (d2 < 22000) { const f = (1 - d2 / 22000) * 1.6, d = Math.sqrt(d2 + 1); p.x += dx / d * f * dt; p.y += dy / d * f * dt; }
        p.x += p.vx * dt * (1 + p.z); p.y += p.vy * dt * (1 + p.z);
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
        const r = 0.5 + p.z * 1.4, al = (0.25 + 0.35 * Math.abs(Math.sin(p.tw))) * (0.3 + p.z * 0.5);
        g.globalAlpha = al; const R = r * 4; g.drawImage(GLOW, p.x - R, p.y - R, R * 2, R * 2);
      }
      g.globalAlpha = 1;
      g.restore();
      raf(tick);
    }
    raf(tick);
  }); } catch (e) { /* decorative: ignore */ } };
  const idle = window.requestIdleCallback || (f => setTimeout(f, 300));
  const kick = () => idle(startDust, { timeout: 2500 });
  if (document.readyState === "complete") kick(); else addEventListener("load", kick, { once: true });

  /* ---------- cards: soft light that follows the pointer (no tilt) ---------- */
  if (fine) {
    $$(".feature-card, .service-card, .course-card, .step-card, .audience-panel, .blog-card, .cluster-card").forEach(card => {
      card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
        card.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
      }, { passive: true });
    });
  }

  } catch (err) {
    // if any effect fails, show every element plainly rather than leave content hidden
    doc.classList.remove("lx-js");
  }

  onScroll();
})();
