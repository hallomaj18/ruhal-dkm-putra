(() => {
  const root = document.getElementById('khotib-app'), raw = document.getElementById('khotib-data');
  if (!root || !raw) return;
  const items = JSON.parse(raw.textContent).jadwal;
  const BLN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const CLD = 'https://res.cloudinary.com/g8fgmgs5/image/upload/';
  const tgl = d => { const [y, m, t] = d.split('-').map(Number); return `${t} ${BLN[m - 1]} ${y}`; };
  const hariIni = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
  const gelar = /^((ustadz|ustadzah|ustazah|ust|kh|k\.h|dr|drs|hj|h|prof)\.?\s+)+/i;
  const inisial = n => n.replace(gelar, '').split(/[\s,]+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  function avatar(p, px) {
    const a = el('span', 'kj-av'); a.style.setProperty('--s', px + 'px');
    if (p.foto) { const i = new Image(); i.alt = ''; i.loading = 'lazy'; i.src = `${CLD}c_thumb,g_face,w_${px * 2},h_${px * 2},f_jpg,q_auto/${p.foto}.jpg`; a.append(i); } else a.textContent = inisial(p.nama);
    return a;
  }
  const idxNext = items.findIndex(p => p.tanggal >= hariIni);
  const awal = idxNext >= 0 ? idxNext : items.length - 1;
  const wrap = el('div', 'kj-wrap'), hero = el('div', 'kj-hero'), bar = el('div', 'kj-bar'), months = el('div', 'kj-months'), grid = el('div', 'kj-grid');
  const cari = el('input'); cari.type = 'search'; cari.placeholder = 'Cari nama khotib…'; cari.setAttribute('aria-label', 'Cari nama khotib');
  bar.append(cari); wrap.append(hero, bar, months, grid); root.append(wrap);
  const dlg = document.createElement('dialog'); dlg.className = 'kj-dlg'; root.append(dlg);

  function buka(i) {
    const p = items[i]; dlg.textContent = '';
    const dalam = el('div', 'kj-in');
    const x = el('p', 'kj-badge', "Jum'at, " + tgl(p.tanggal));
    const nm = el('p', 'kj-name', p.nama), asal = el('p', 'kj-date', p.asal);
    const bio = el('p', 'kj-bio', p.bio || 'Biodata belum ditambahkan.');
    const acts = el('div', 'kj-acts');
    const wa = el('button', 'kj-btn main', 'Bagikan ke WhatsApp'); wa.onclick = () => window.open('https://wa.me/?text=' + encodeURIComponent(`*Khotib & imam Jum'at, ${tgl(p.tanggal)}*\n${p.nama}\n\nJadwal lengkap: ${location.origin}/`), '_blank', 'noopener');
    const kal = el('button', 'kj-btn', 'Tambah ke kalender'); kal.onclick = () => ics(p);
    acts.append(wa, kal); dalam.append(avatar(p, 112), x, nm, asal, bio, acts);
    const lain = items.map((q, j) => [q, j]).filter(([q, j]) => q.id === p.id && j !== i);
    if (lain.length) { const bl = el('div', 'kj-acts'); bl.append(el('p', 'kj-date', 'Bertugas juga pada:'));
      for (const [q, j] of lain) { const c = el('button', 'kj-chip', tgl(q.tanggal)); c.type = 'button'; c.onclick = () => buka(j); bl.append(c); } dalam.append(bl); }
    const nav = el('div', 'kj-nav'), pv = el('button', 'kj-btn', "‹ Jum'at sebelumnya"), nx = el('button', 'kj-btn', "Jum'at berikutnya ›"), tt = el('button', 'kj-btn', 'Tutup');
    pv.disabled = i === 0; nx.disabled = i === items.length - 1; pv.onclick = () => buka(i - 1); nx.onclick = () => buka(i + 1); tt.onclick = () => dlg.close();
    nav.append(pv, tt, nx); dlg.append(dalam, nav);
    if (!dlg.open) dlg.showModal();
  }
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  function ics(p) {
    const d = p.tanggal.replace(/-/g, ''), n = new Date(p.tanggal + 'T00:00:00Z'); n.setUTCDate(n.getUTCDate() + 1);
    const e = n.toISOString().slice(0, 10).replace(/-/g, ''), esc = s => s.replace(/([,;\\])/g, '\\$1');
    const t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ruhal DKM Putra//ID', 'BEGIN:VEVENT', `UID:jumat-${d}@ruhaldkm`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`,
      `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${e}`, `SUMMARY:${esc("Khotib & imam Jum'at: " + p.nama)}`, 'LOCATION:Masjid Husnul Khotimah', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = el('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar' })); a.download = `jumat-${p.tanggal}.ics`; document.body.append(a); a.click(); a.remove();
  }

  function kartu(p, i) {
    const b = el('button', 'kj-card' + (p.tanggal < hariIni ? ' past' : '')); b.type = 'button';
    const t = el('span'); t.append(el('small', '', "Jum'at, " + tgl(p.tanggal)), el('strong', '', p.nama));
    b.append(avatar(p, 48), t); b.onclick = () => buka(i); return b;
  }
  function isiHero() {
    const p = items[awal]; hero.textContent = '';
    const t = el('div', 'kj-txt');
    t.append(el('span', 'kj-badge', p.tanggal === hariIni ? 'Hari ini' : p.tanggal > hariIni ? "Jum'at berikutnya" : 'Jadwal terakhir'), el('p', 'kj-date', "Jum'at, " + tgl(p.tanggal)), el('p', 'kj-name', p.nama));
    const b = el('button', 'kj-btn main', 'Lihat profil'); b.onclick = () => buka(awal); t.append(b);
    hero.append(avatar(p, 88), t);
  }
  let bulan = items[awal].tanggal.slice(0, 7);
  const daftarBulan = [...new Set(items.map(p => p.tanggal.slice(0, 7)))];
  function gambar() {
    const q = cari.value.trim().toLowerCase(); grid.textContent = ''; months.hidden = !!q;
    const hasil = items.map((p, i) => [p, i]).filter(([p]) => q ? p.nama.toLowerCase().includes(q) : p.tanggal.startsWith(bulan));
    if (!hasil.length) grid.append(el('p', 'kj-empty', 'Tidak ada yang cocok.'));
    for (const [p, i] of hasil) grid.append(kartu(p, i));
    months.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ym === bulan)));
  }
  for (const ym of daftarBulan) {
    const [y, m] = ym.split('-').map(Number), b = el('button', 'kj-chip', BLN[m - 1] + (daftarBulan.some(z => z.slice(0, 4) !== ym.slice(0, 4)) ? ' ' + y : ''));
    b.type = 'button'; b.dataset.ym = ym; b.onclick = () => { bulan = ym; gambar(); }; months.append(b);
  }
  cari.addEventListener('input', gambar); isiHero(); gambar();
})();
