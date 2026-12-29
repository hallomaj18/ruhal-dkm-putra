(() => {
  const html = document.documentElement, reduceQ = matchMedia('(prefers-reduced-motion: reduce)');
  const EASE = 'cubic-bezier(.16,1,.3,1)', STD = 240;
  html.classList.add('m-js');

  /* Muncul berurutan: elemen masuk dengan ease-out, selang 40 ms antar elemen */
  function reveal(nodes) {
    [...nodes].forEach((el, i) => {
      if (reduceQ.matches) { el.classList.remove('m-item'); return; }
      el.style.setProperty('--i', Math.min(i, 12)); el.classList.add('m-item', 'm-in');
      el.addEventListener('animationend', e => { if (e.target !== el) return; el.classList.remove('m-item', 'm-in'); el.style.removeProperty('--i'); }, { once: true });
    });
  }
  const WATCH = '.qcard, .gallery-grid > .gitem, .role-item, .org-frame, .updates-list > li, .kj-hero, .sh-card, .fj';
  const io = new IntersectionObserver(es => {
    const vis = es.filter(e => e.isIntersecting).map(e => e.target).sort((a, b) => a.compareDocumentPosition(b) & 4 ? -1 : 1);
    vis.forEach(el => io.unobserve(el)); reveal(vis);
  }, { threshold: .05, rootMargin: '0px 0px -6% 0px' });
  const watch = (root = document) => root.querySelectorAll(WATCH).forEach(el => { if (el.dataset.mw) return; el.dataset.mw = '1'; if (!reduceQ.matches) { el.classList.add('m-item'); io.observe(el); } });

  /* Geser posisi tanpa meloncat: elemen yang sudah ada meluncur ke tempat barunya, elemen baru masuk berurutan */
  function flip(container, mutate) {
    const rects = new Map([...container.children].filter(c => c.dataset.k).map(c => [c.dataset.k, c.getBoundingClientRect()]));
    mutate();
    if (reduceQ.matches) return;
    const fresh = [];
    [...container.children].filter(c => c.dataset.k).forEach(c => {
      const r0 = rects.get(c.dataset.k); if (!r0) { fresh.push(c); return; }
      const r1 = c.getBoundingClientRect(), dx = r0.left - r1.left, dy = r0.top - r1.top;
      if (dx || dy) c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: STD, easing: EASE });
    });
    reveal(fresh);
  }

  /* Tinggi berubah mulus saat isi bertambah atau berkurang */
  function expand(box, mutate) {
    const h0 = box.offsetHeight; mutate();
    if (reduceQ.matches) return;
    const h1 = box.offsetHeight; if (h0 === h1) return;
    box.style.overflow = 'hidden';
    const a = box.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: STD, easing: EASE });
    a.onfinish = a.oncancel = () => { box.style.overflow = ''; };
  }

  /* Elemen bersama lewat View Transitions; tanpa dukungan, langsung jalankan perubahannya */
  function view(update) {
    if (reduceQ.matches || !document.startViewTransition) { update(); return null; }
    return document.startViewTransition(update);
  }

  /* Penanda semester: bergeser dengan spring */
  document.querySelectorAll('.sem-btns').forEach(g => {
    const place = () => {
      const b = g.querySelector('[aria-pressed="true"]'); if (!b || !g.offsetWidth) return;
      g.style.setProperty('--px', b.offsetLeft + 'px'); g.style.setProperty('--pw', b.offsetWidth + 'px');
      if (!g.dataset.ready) requestAnimationFrame(() => { g.dataset.ready = '1'; });
    };
    new ResizeObserver(place).observe(g);
    new MutationObserver(place).observe(g, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
    place();
  });

  /* Tombol menu mengikuti status menu */
  const mb = document.getElementById('menuBtn'), nl = document.getElementById('navLinks');
  if (mb && nl) {
    const sync = () => { const o = nl.classList.contains('open'); mb.classList.toggle('is-open', o); mb.setAttribute('aria-expanded', String(o)); };
    mb.setAttribute('aria-label', 'Menu'); mb.setAttribute('aria-controls', 'navLinks'); sync();
    new MutationObserver(sync).observe(nl, { attributes: true, attributeFilter: ['class'] });
  }

  /* Accordion: tinggi berubah mulus, panah berputar dengan spring */
  document.querySelectorAll('details').forEach(d => {
    const s = d.querySelector(':scope > summary'); if (!s) return;
    s.addEventListener('click', e => {
      if (reduceQ.matches || !d.animate) return;
      e.preventDefault(); if (d._a) d._a.cancel();
      const was = d.open; d.open = false; const hc = d.offsetHeight; d.open = true; const ho = d.offsetHeight; d.open = was;
      if (!was) d.open = true;
      d.style.overflow = 'hidden';
      const a = d._a = d.animate([{ height: (was ? ho : hc) + 'px' }, { height: (was ? hc : ho) + 'px' }], { duration: STD, easing: EASE });
      const end = () => { d.style.overflow = ''; if (was) d.open = false; d._a = null; };
      a.onfinish = end; a.oncancel = () => { d.style.overflow = ''; d._a = null; };
    });
  });

  /* Tombol "tampilkan lebih banyak" di galeri: foto baru masuk berurutan, tinggi berubah mulus */
  document.addEventListener('click', e => {
    const b = e.target.closest('.more-btn'); if (!b) return;
    const grid = b.previousElementSibling; if (!grid || !grid.classList.contains('gallery-grid')) return;
    const before = new Set([...grid.children].filter(g => !g.hidden));
    requestAnimationFrame(() => {
      const h1 = grid.offsetHeight;                               // sudah memuat perubahan dari penangan asli
      const fresh = [...grid.children].filter(g => !g.hidden && !before.has(g));
      if (!fresh.length) return;
      fresh.forEach(g => g.classList.add('m-item')); reveal(fresh);
      if (!reduceQ.matches) { grid.style.overflow = 'hidden'; const a = grid.animate([{ height: grid.dataset.h0 + 'px' }, { height: h1 + 'px' }], { duration: STD, easing: EASE }); a.onfinish = a.oncancel = () => { grid.style.overflow = ''; }; }
    });
  }, true);
  document.addEventListener('pointerdown', e => { const b = e.target.closest('.more-btn'); const g = b && b.previousElementSibling; if (g && g.classList && g.classList.contains('gallery-grid')) g.dataset.h0 = g.offsetHeight; }, true);
  document.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const b = e.target.closest && e.target.closest('.more-btn'); const g = b && b.previousElementSibling; if (g && g.classList && g.classList.contains('gallery-grid')) g.dataset.h0 = g.offsetHeight; }, true);

  window.Motion = { reveal, flip, expand, view, watch };
  watch();
})();
