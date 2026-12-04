/* TutorServices "Royal" motion layer. No dependencies.
   Reveals, kinetic headings, gold-dust hero canvas, tilt + glare cards,
   magnetic buttons, cursor, scroll progress, parallax.
   Everything is skipped under prefers-reduced-motion. */
(() => {
  window.__lx = true;
  const doc = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const raf = requestAnimationFrame;

  /* ---------- scroll state: progress bar + header ---------- */
  const bar = document.createElement("div");
  bar.className = "lx-progress"; bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    raf(() => {
      const max = doc.scrollHeight - innerHeight;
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
  const ORN = '<svg class="lx-ornament" viewBox="0 0 180 22" aria-hidden="true"><path d="M2 11 H70"/><path d="M178 11 H110"/><path d="M70 11 C78 2, 84 2, 90 11 C96 20, 102 20, 110 11"/><path d="M70 11 C78 20, 84 20, 90 11 C96 2, 102 2, 110 11"/><circle cx="90" cy="11" r="7"/><rect class="lx-gem" x="86.5" y="7.5" width="7" height="7"/></svg>';
  $$(".section-title h2").forEach(h => h.insertAdjacentHTML("afterend", ORN));

  if (reduce) { doc.classList.remove("lx-js"); onScroll(); return; }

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
  const fold = innerHeight * .92;
  const targets = [];
  const add = (el, cls = "lx-reveal") => {
    if (!el || el.closest(".hero-section, .page-hero, .article-hero, .navbar, .modal")) return;
    if (el.getBoundingClientRect().top < fold) return; // already on screen at load: keep it instantly visible
    el.classList.add(cls); targets.push(el);
  };
  $$(".section-title h2, .cta-panel h2, .ai-summary-box h2").forEach(h => {
    if (h.closest(".hero-section, .page-hero, .article-hero")) return;
    if (h.getBoundingClientRect().top < fold) return;
    split(h); targets.push(h);
  });
  $$(".section-kicker, .section-title > p, .section-title .btn, .lx-ornament").forEach(el => add(el));
  $$(".rounded-media").forEach(el => add(el, "lx-reveal-img"));
  const groups = ".row, .steps-grid, .business-trust-grid, .mission-grid, .cluster-overview-grid, .ai-guide-grid, .accordion, .topic-cluster-links";
  $$(".feature-card, .service-card, .course-card, .step-card, .stat-card, .audience-panel, .blog-card, .cluster-card, .cta-panel, .accordion-item, .business-trust-grid > *, .mission-grid > *, .testimonial, .contact-section .lead-form, .ai-summary-box, .ai-guide-grid > section, .ai-comparison, .topic-cluster-link, .article-content > h2, .article-content > ul, .article-content > ol, .article-content > figure, .article-content > img").forEach(el => add(el));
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
  targets.forEach(t => io.observe(t));
  // never leave anything hidden: reveal all after a generous delay if IO misbehaves
  setTimeout(() => targets.forEach(t => { if (t.getBoundingClientRect().top < innerHeight) t.classList.add("is-in"); }), 4000);

  /* ---------- hero entrance stagger ---------- */
  let h = 0.15;
  $$(".hero-v2 .eyebrow, .hero-v2 .lead, .hero-v2 .hero-promises li, .hero-v2 .audience-card").forEach(el => { el.style.setProperty("--lx-h", h.toFixed(2) + "s"); h += 0.09; });
  $$(".hero-request-card").forEach(el => el.style.setProperty("--lx-h", "0.35s"));

  /* ---------- parallax ---------- */
  const heroImgs = $$(".hero-bg img");
  function parallax() {
    const y = scrollY;
    if (y < innerHeight * 1.2) heroImgs.forEach(img => { img.style.transform = `translate3d(0, ${y * 0.28}px, 0) scale(${1.08 + y * 0.00012})`; });
  }

  /* ---------- gold dust canvas in hero ---------- */
  const GLOW = document.createElement("canvas"); GLOW.width = GLOW.height = 64;
  { const c = GLOW.getContext("2d"), gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,240,200,1)"); gr.addColorStop(.3, "rgba(217,180,90,.6)"); gr.addColorStop(1, "rgba(217,180,90,0)");
    c.fillStyle = gr; c.fillRect(0, 0, 64, 64); }
  $$(".hero-section, .page-hero, .article-hero").forEach(host => {
    const cv = document.createElement("canvas"); cv.className = "lx-canvas"; cv.setAttribute("aria-hidden", "true");
    host.insertBefore(cv, host.firstChild.nextSibling);
    const g = cv.getContext("2d"); let W = 0, H = 0, dpr = 1, parts = [], rays = 0, on = true, mx = -1e4, my = -1e4;
    const size = () => {
      const r = host.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(55, W * H / 26000));
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H, z: Math.random() * 0.9 + 0.1,
        vx: (Math.random() - .5) * .05, vy: -(Math.random() * .08 + .02), tw: Math.random() * 6.28, s: Math.random()
      }));
    };
    size(); addEventListener("resize", size);
    host.addEventListener("pointermove", e => { const r = host.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    host.addEventListener("pointerleave", () => { mx = my = -1e4; });
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) raf(tick); }).observe(host);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && on) raf(tick); });
    let last = performance.now();
    function tick(now) {
      if (!on || document.hidden) return;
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
  });

  /* ---------- cards: 3D tilt + glare ---------- */
  if (fine) {
    $$(".feature-card, .service-card, .course-card, .step-card, .audience-panel, .blog-card, .cluster-card, .hero-request-card").forEach(card => {
      let r = null, pending = null;
      card.addEventListener("pointerenter", () => { r = card.getBoundingClientRect(); });
      card.addEventListener("pointermove", e => {
        if (!r) r = card.getBoundingClientRect();
        pending = e; if (card.__lxq) return; card.__lxq = true;
        raf(() => {
          card.__lxq = false; const x = (pending.clientX - r.left) / r.width, y = (pending.clientY - r.top) / r.height;
          const k = card.classList.contains("hero-request-card") ? 2 : 4;
          card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * k}deg) rotateY(${(x - 0.5) * k}deg) translateY(-6px)`;
          card.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
        });
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; r = null; });
    });

    /* magnetic buttons */
    $$(".btn-brand, .btn-outline-brand, .theme-toggle").forEach(b => {
      b.addEventListener("pointermove", e => {
        const r = b.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = `translate(${x * 0.1}px, ${y * 0.15}px)`;
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });

    /* cursor */
    const ring = document.createElement("div"), dot = document.createElement("div");
    ring.className = "lx-cursor"; dot.className = "lx-cursor-dot";
    ring.setAttribute("aria-hidden", "true"); dot.setAttribute("aria-hidden", "true");
    document.body.append(ring, dot);
    let tx = innerWidth / 2, ty = innerHeight / 2, cx = tx, cy = ty, moving = false;
    addEventListener("pointermove", e => {
      tx = e.clientX; ty = e.clientY; dot.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      if (!moving) { moving = true; raf(follow); }
    }, { passive: true });
    function follow() {
      cx += (tx - cx) * 0.16; cy += (ty - cy) * 0.16;
      ring.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.3) raf(follow); else moving = false;
    }
    document.addEventListener("pointerover", e => { ring.classList.toggle("is-hover", !!e.target.closest("a, button, .btn, input, select, textarea, .feature-card, .service-card, .course-card, .blog-card")); });
    addEventListener("pointerdown", () => ring.classList.add("is-down"));
    addEventListener("pointerup", () => ring.classList.remove("is-down"));
    document.addEventListener("pointerleave", () => { ring.style.opacity = dot.style.opacity = 0; });
    document.addEventListener("pointerenter", () => { ring.style.opacity = dot.style.opacity = 1; });
  }

  onScroll();
})();
