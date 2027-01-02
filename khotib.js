(() => {
  const root = document.getElementById('khotib-app'), raw = document.getElementById('khotib-data');
  if (!root || !raw) return;
  const items = JSON.parse(raw.textContent).jadwal;
  const BLN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const CLD = 'https://res.cloudinary.com/g8fgmgs5/image/upload/';
  const M = window.Motion, reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const tgl = d => { const [y, m, t] = d.split('-').map(Number); return `${t} ${BLN[m - 1]} ${y}`; };
  const hariIni = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
  const gelar = /^((ustadz|ustadzah|ustazah|ust|kh|k\.h|kyai|kiai|buya|gus|habib|syekh|dr|drs|hj|h|prof)\.?\s+)+/i;
  const inisial = n => n.split(',')[0].replace(gelar, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const ICON = { // Lucide (lisensi ISC)
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.34-4.34"/>',
    wa: '<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"/>',
    cal: '<path d="M16 18h6"/><path d="M16 2v3"/><path d="M19 15v6"/><path d="M21 11.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8.3"/><path d="M3 9h18"/><path d="M8 2v3"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'
  };
  const ic = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'kj-ic'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = ICON[n]; return s; };
  const catatan = p => (p.catatan || '').trim();
  const lencana = p => { const c = catatan(p); if (!c) return null; return el('span', 'kj-note' + (/merah|libur/i.test(c) ? ' merah' : ''), c); };
  const tombol = (cls, icon, txt, after) => { const b = el('button', cls); b.type = 'button'; if (icon && !after) b.append(ic(icon)); b.append(document.createTextNode(txt)); if (icon && after) b.append(ic(icon)); return b; };
  let modulPesan = null;
  function siapkanPesan(p) {                                            // pesan lengkap Jum'at tersebut: tanggal, jam, dan khotib otomatis
    if (!p._pesan) p._pesan = import('/pesan-jumat.js').then(async m => { modulPesan = m; return m.susunPesan({ tanggal: p.tanggal, nama: p.nama, catatan: catatan(p), pengaturan: await m.ambilPengaturan() }); });
    return p._pesan;
  }
  function avatar(p, px) {
    const a = el('span', 'kj-av'); a.style.setProperty('--s', px + 'px');
    if (p.foto) { const i = new Image(); i.alt = ''; i.loading = 'lazy'; i.src = `${CLD}c_thumb,g_face,w_${px * 2},h_${px * 2},f_jpg,q_auto/${p.foto}.jpg`; a.append(i); } else a.textContent = inisial(p.nama);
    return a;
  }
  const idxNext = items.findIndex(p => p.tanggal >= hariIni), awal = idxNext >= 0 ? idxNext : items.length - 1;
  const wrap = el('div', 'kj-wrap'), hero = el('div', 'kj-hero'), bar = el('div', 'kj-bar'), months = el('div', 'kj-months'), grid = el('div', 'kj-grid');
  const cariBox = el('label', 'kj-search'), cari = el('input'); cari.type = 'search'; cari.placeholder = 'Cari nama khotib…'; cari.setAttribute('aria-label', 'Cari nama khotib');
  cariBox.append(ic('search'), cari); bar.append(cariBox); wrap.append(hero, bar, months, grid); root.append(wrap);
  const dlg = document.createElement('dialog'); dlg.className = 'kj-dlg'; root.append(dlg);

  /* ---- Profil ---- */
  function buka(i, arah = 0) {
    const p = items[i]; dlg._i = i; dlg.textContent = '';
    const dalam = el('div', 'kj-in' + (arah ? (arah > 0 ? ' kj-r' : ' kj-l') : ''));
    const nm = el('p', 'kj-name', p.nama), asal = el('p', 'kj-date', p.asal);
    const acts = el('div', 'kj-acts');
    const wa = tombol('kj-btn main', 'wa', 'Bagikan ke WhatsApp'), salin = tombol('kj-btn', 'copy', 'Salin pesan'), kal = tombol('kj-btn', 'cal', 'Tambah ke kalender');
    siapkanPesan(p);                                                    // dimuat lebih dulu supaya tombol langsung bekerja
    wa.onclick = async () => { const u = (await import('/pesan-jumat.js')).linkWa(await siapkanPesan(p)); if (!window.open(u, '_blank', 'noopener')) location.href = u; };
    salin.onclick = async () => { const lama = salin.lastChild.textContent; try { await navigator.clipboard.writeText(await siapkanPesan(p)); salin.lastChild.textContent = 'Tersalin'; } catch { salin.lastChild.textContent = 'Gagal menyalin'; } setTimeout(() => { salin.lastChild.textContent = lama; }, 1800); };
    kal.onclick = () => ics(p);
    acts.append(wa, salin, kal);
    const baris = el('div', 'kj-badge-row'); baris.append(el('p', 'kj-badge', "Jum'at, " + tgl(p.tanggal))); const lc = lencana(p); if (lc) baris.append(lc);
    dalam.append(avatar(p, 112), baris, nm, ...(p.asal ? [asal] : []), acts);
    const lain = items.map((q, j) => [q, j]).filter(([q, j]) => q.id === p.id && j !== i);
    if (lain.length) { const bl = el('div', 'kj-acts'); bl.append(el('p', 'kj-date', 'Bertugas juga pada:')); for (const [q, j] of lain) { const c = el('button', 'kj-chip', tgl(q.tanggal)); c.type = 'button'; c.onclick = () => buka(j, j > i ? 1 : -1); bl.append(c); } dalam.append(bl); }
    const nav = el('div', 'kj-nav'), pv = tombol('kj-btn', 'left', "Sebelumnya"), nx = tombol('kj-btn', 'right', 'Berikutnya', true), tt = tombol('kj-btn', 'x', 'Tutup');
    pv.disabled = i === 0; nx.disabled = i === items.length - 1; pv.onclick = () => buka(i - 1, -1); nx.onclick = () => buka(i + 1, 1); tt.onclick = tutup;
    nav.append(pv, tt, nx); dlg.append(dalam, nav);
    if (!dlg.open) dlg.showModal();
  }
  /* Kartu diketuk: foto bulat membesar menjadi foto di profil (elemen bersama) */
  function bukaDari(i, kartu) {
    if (!M || !document.startViewTransition || reduce.matches || dlg.open) return buka(i);
    const av = kartu.querySelector('.kj-av'); av.style.viewTransitionName = 'kj-shared';
    M.view(() => { av.style.viewTransitionName = ''; buka(i); });
  }
  function tutup() {
    if (!dlg.open) return;
    if (!M || !document.startViewTransition || reduce.matches) { dlg.close(); return; }
    const kartu = grid.querySelector(`[data-i="${dlg._i}"]`), av = kartu && kartu.querySelector('.kj-av');
    const t = M.view(() => { if (av) av.style.viewTransitionName = 'kj-shared'; dlg.close(); });
    if (t) t.finished.finally(() => { if (av) av.style.viewTransitionName = ''; });
  }
  dlg.addEventListener('click', e => { if (e.target === dlg) tutup(); });
  dlg.addEventListener('cancel', e => { e.preventDefault(); tutup(); });

  function ics(p) {
    const d = p.tanggal.replace(/-/g, ''), n = new Date(p.tanggal + 'T00:00:00Z'); n.setUTCDate(n.getUTCDate() + 1);
    const e = n.toISOString().slice(0, 10).replace(/-/g, ''), esc = s => s.replace(/([,;\\])/g, '\\$1');
    const t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ruhal DKM Putra//ID', 'BEGIN:VEVENT', `UID:jumat-${d}@ruhaldkm`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
      `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${e}`, `SUMMARY:${esc("Khotib & imam Jum'at: " + p.nama)}`, ...(catatan(p) ? [`DESCRIPTION:${esc(catatan(p))}`] : []), 'LOCATION:Masjid Husnul Khotimah', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = el('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar' })); a.download = `jumat-${p.tanggal}.ics`; document.body.append(a); a.click(); a.remove();
  }

  /* ---- Daftar ---- */
  function kartu(p, i) {
    const b = el('button', 'kj-card' + (p.tanggal < hariIni ? ' past' : '')); b.type = 'button'; b.dataset.k = p.tanggal; b.dataset.i = i;
    const t = el('span'), sm = el('small', '', "Jum'at, " + tgl(p.tanggal)); const lc = lencana(p); if (lc) sm.append(lc); t.append(sm, el('strong', '', p.nama));
    b.append(avatar(p, 48), t); b.onclick = () => bukaDari(i, b); return b;
  }
  function isiHero() {
    const p = items[awal]; hero.textContent = '';
    const t = el('div', 'kj-txt');
    const lh = lencana(p); t.append(el('span', 'kj-badge', p.tanggal === hariIni ? 'Hari ini' : p.tanggal > hariIni ? "Jum'at berikutnya" : 'Jadwal terakhir')); if (lh) t.append(lh); t.append(el('p', 'kj-date', "Jum'at, " + tgl(p.tanggal)), el('p', 'kj-name', p.nama));
    const b = tombol('kj-btn main', 'right', 'Lihat profil', true); b.onclick = () => bukaDari(awal, hero); t.append(b);
    hero.append(avatar(p, 88), t);
  }
  let bulan = items[awal].tanggal.slice(0, 7);
  const daftarBulan = [...new Set(items.map(p => p.tanggal.slice(0, 7)))];
  function isiGrid() {
    const q = cari.value.trim().toLowerCase(); grid.textContent = ''; months.hidden = !!q;
    const hasil = items.map((p, i) => [p, i]).filter(([p]) => q ? p.nama.toLowerCase().includes(q) : p.tanggal.startsWith(bulan));
    if (!hasil.length) grid.append(el('p', 'kj-empty', 'Tidak ada yang cocok.'));
    for (const [p, i] of hasil) grid.append(kartu(p, i));
    months.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ym === bulan)));
  }
  const gambar = () => M ? M.flip(grid, isiGrid) : isiGrid();          // kartu yang sama bergeser mulus, kartu baru masuk berurutan
  for (const ym of daftarBulan) {
    const [y, m] = ym.split('-').map(Number), b = el('button', 'kj-chip', BLN[m - 1] + (daftarBulan.some(z => z.slice(0, 4) !== ym.slice(0, 4)) ? ' ' + y : ''));
    b.type = 'button'; b.dataset.ym = ym; b.onclick = () => { bulan = ym; gambar(); }; months.append(b);
  }
  cari.addEventListener('input', gambar); isiHero(); isiGrid(); if (M) M.watch(root);
})();
