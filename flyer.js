(() => {
  const root = document.getElementById('flyer-jumat'); if (!root) return;
  const track = root.querySelector('.fj-track'), slides = [...root.querySelectorAll('.fj-slide')];
  if (!slides.length) return;
  const M = window.Motion, reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const ico = d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = d; return s; };
  const KIRI = '<path d="m15 18-6-6 6-6"/>', KANAN = '<path d="m9 18 6-6-6-6"/>', TUTUP = '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>';
  const judul = i => slides[i].dataset.judul, aktifPos = () => slides.map(s => s.offsetLeft + s.offsetWidth / 2);
  let aktif = 0;

  /* ---- tombol panah, titik, keterangan ---- */
  const prev = el('button', 'fj-nav fj-prev'), next = el('button', 'fj-nav fj-next');
  prev.type = next.type = 'button'; prev.setAttribute('aria-label', 'Flyer sebelumnya'); next.setAttribute('aria-label', 'Flyer berikutnya'); prev.append(ico(KIRI)); next.append(ico(KANAN));
  const info = el('div', 'fj-info'), dots = el('div', 'fj-dots'), cap = el('p', 'fj-cap'); cap.setAttribute('aria-live', 'polite');
  const titik = slides.map((_, i) => { const b = el('button', 'fj-dot'); b.type = 'button'; b.setAttribute('aria-label', `Flyer ${i + 1}: ${judul(i)}`); b.onclick = () => ke(i); dots.append(b); return b; });
  info.append(dots, cap); root.append(prev, next, info);

  function ke(i) { i = Math.max(0, Math.min(slides.length - 1, i)); const t = slides[i].offsetLeft + slides[i].offsetWidth / 2 - track.clientWidth / 2; track.scrollTo({ left: t, behavior: reduce.matches ? 'auto' : 'smooth' }); }
  prev.onclick = () => ke(aktif - 1); next.onclick = () => ke(aktif + 1);
  track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); ke(aktif + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); ke(aktif - 1); } else if (e.key === 'Enter' && document.activeElement === track) { e.preventDefault(); bukaViewer(aktif, slides[aktif]); } });

  /* ---- efek: slide di tengah paling besar, yang jauh mengecil dan memudar ---- */
  let raf = 0;
  function perbarui() {
    raf = 0; const pusat = track.scrollLeft + track.clientWidth / 2, lebar = slides[0].offsetWidth + 14; let dekat = 0, jmin = 1e9;
    slides.forEach((s, i) => { const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - pusat); s.style.setProperty('--p', Math.min(1, d / lebar).toFixed(3)); if (d < jmin) { jmin = d; dekat = i; } });
    if (dekat !== aktif || !cap.textContent) { aktif = dekat; titik.forEach((b, i) => b.setAttribute('aria-current', String(i === aktif))); cap.innerHTML = ''; const b = el('b', '', `${aktif + 1} / ${slides.length}`); cap.append(b, document.createTextNode(` · ${judul(aktif)}`)); }
    prev.disabled = track.scrollLeft < 4; next.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 4;
  }
  const jadwalkan = () => { if (!raf) raf = requestAnimationFrame(perbarui); };
  track.addEventListener('scroll', jadwalkan, { passive: true }); addEventListener('resize', jadwalkan);
  new ResizeObserver(() => { ke(aktif); jadwalkan(); }).observe(track);

  /* ---- geser dengan mouse (di layar sentuh sudah bawaan) ---- */
  let tarik = null, bergeser = false;
  track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; tarik = { x: e.clientX, kiri: track.scrollLeft }; bergeser = false; });
  addEventListener('pointermove', e => { if (!tarik) return; const dx = e.clientX - tarik.x; if (!bergeser && Math.abs(dx) > 6) { bergeser = true; track.classList.add('drag'); } if (bergeser) track.scrollLeft = tarik.kiri - dx; });
  addEventListener('pointerup', () => { if (!tarik) return; const aktifTarik = bergeser; tarik = null; if (aktifTarik) { track.classList.remove('drag'); const p = aktifPos(), c = track.scrollLeft + track.clientWidth / 2; ke(p.reduce((b, x, i) => Math.abs(x - c) < Math.abs(p[b] - c) ? i : b, 0)); setTimeout(() => { bergeser = false; }, 0); } });
  track.addEventListener('click', e => { if (bergeser) { e.preventDefault(); e.stopPropagation(); } }, true);

  /* ---- tampilan penuh ---- */
  const dlg = document.createElement('dialog'); dlg.className = 'fj-dlg'; dlg.setAttribute('aria-label', 'Flyer jadwal khotib dan imam'); root.append(dlg);
  let vi = 0;
  function isiViewer(i) {
    vi = i; dlg.textContent = ''; const s = slides[i], v = el('div', 'fj-view'), img = new Image(); img.alt = s.querySelector('img').alt; img.src = s.dataset.besar; v.append(img);
    const bar = el('div', 'fj-bar'), kiri = el('button'), kanan = el('button'), tengah = el('span', '', `${i + 1} / ${slides.length} · ${judul(i)}`), tutup = el('button');
    [kiri, kanan, tutup].forEach(b => { b.type = 'button'; });
    kiri.append(ico(KIRI), document.createTextNode('Sebelumnya')); kanan.append(document.createTextNode('Berikutnya'), ico(KANAN)); tutup.append(ico(TUTUP), document.createTextNode('Tutup'));
    kiri.disabled = i === 0; kanan.disabled = i === slides.length - 1; kiri.onclick = () => isiViewer(i - 1); kanan.onclick = () => isiViewer(i + 1); tutup.onclick = tutupViewer;
    const grup = el('span'); grup.style.cssText = 'display:inline-flex;gap:8px'; grup.append(kiri, kanan);
    bar.append(grup, tengah, tutup); dlg.append(v, bar);
  }
  function bukaViewer(i, dari) {
    const jalan = () => { isiViewer(i); if (!dlg.open) dlg.showModal(); };
    if (!M || !document.startViewTransition || reduce.matches || dlg.open || !dari) return jalan();
    const g = dari.querySelector('img'); g.style.viewTransitionName = 'fj-shared'; M.view(() => { g.style.viewTransitionName = ''; jalan(); });
  }
  function tutupViewer() {
    if (!dlg.open) return;
    if (!M || !document.startViewTransition || reduce.matches) { dlg.close(); return; }
    const g = slides[vi].querySelector('img'); const t = M.view(() => { g.style.viewTransitionName = 'fj-shared'; dlg.close(); }); if (t) t.finished.finally(() => { g.style.viewTransitionName = ''; });
  }
  dlg.addEventListener('click', e => { if (e.target === dlg) tutupViewer(); });
  dlg.addEventListener('cancel', e => { e.preventDefault(); tutupViewer(); });
  slides.forEach((s, i) => s.querySelector('.fj-open').addEventListener('click', () => bukaViewer(i, s)));

  requestAnimationFrame(() => { ke(0); perbarui(); });
})();
