import { WAKTU, BAWAAN, KUNINGAN, rapikan, hitung, jam, tanggalDi, hijri, teksHijri, penting, BULAN_M, BULAN_H, HARI, hariDalamBulan } from './shalat-core.js';
import { namaTerdekat } from './kota.js';

const slot = document.getElementById('waktu-shalat');
if (slot) {
  const M = window.Motion, reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const SVG = {
    subuh: '<path d="M12 3v6"/><path d="M16 17a4 4 0 0 0-8 0"/><path d="m19.07 9.93-1.41 1.41"/><path d="M2 17h2"/><path d="M20 17h2"/><path d="M22 21H2"/><path d="m4.93 9.93 1.41 1.41"/><path d="m9 6 3-3 3 3"/>',
    zuhur: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    asar: '<circle cx="12" cy="12" r="4"/><path d="M12 3v1"/><path d="M12 20v1"/><path d="M3 12h1"/><path d="M20 12h1"/><path d="m18.364 5.636-.707.707"/><path d="m6.343 17.657-.707.707"/><path d="m5.636 5.636.707.707"/><path d="m17.657 17.657.707.707"/>',
    magrib: '<path d="M12 9V3"/><path d="m15 6-3 3-3-3"/><path d="M16 17a4 4 0 0 0-8 0"/><path d="m19.07 9.93-1.41 1.41"/><path d="M2 17h2"/><path d="M20 17h2"/><path d="M22 21H2"/><path d="m4.93 9.93 1.41 1.41"/>',
    isya: '<path d="M18 5h4"/><path d="M20 3v4"/><path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>',
    pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    locate: '<line x1="2" x2="5" y1="12" y2="12"/><line x1="19" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="5"/><line x1="12" x2="12" y1="19" y2="22"/><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/>',
    cal: '<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M8 13h.01"/><path d="M12 13h.01"/><path d="M16 13h.01"/><path d="M8 17h.01"/><path d="M12 17h.01"/><path d="M16 17h.01"/>',
    down: '<path d="m6 9 6 6 6-6"/>', left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>'
  };
  const ic = (n, c) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'sh-ic' + (c ? ' ' + c : '')); s.setAttribute('aria-hidden', 'true'); s.innerHTML = SVG[n]; return s; };

  let pengaturan = rapikan(BAWAAN), lokasi = { ...KUNINGAN, bawaan: true }, pesan = '', terbuka = false;
  try { const s = JSON.parse(localStorage.getItem('ruhal.lokasi') || 'null'); if (s && Number.isFinite(s.lat) && Number.isFinite(s.lon)) lokasi = { lat: s.lat, lon: s.lon, nama: s.nama || 'Lokasi Anda', tz: undefined, bawaan: false }; } catch {}

  /* ---- kerangka ---- */
  const kartu = el('div', 'sh-card');
  const atas = el('div', 'sh-top'), lokBtn = el('div', 'sh-loc'), lokNama = el('span', 'sh-loc-name'), gantiBtn = el('button', 'sh-ghost'); gantiBtn.type = 'button';
  lokBtn.append(ic('pin'), lokNama); atas.append(lokBtn, gantiBtn);
  const tgl = el('p', 'sh-date'), hitungMundur = el('p', 'sh-count', '00:00:00'), menuju = el('p', 'sh-next'), mA = el('span', 'sh-n1'), mB = el('span', 'sh-n2'), heroBaris = el('div', 'sh-hero'), srOnly = el('p', 'sh-sr'); srOnly.setAttribute('aria-live', 'polite');
  hitungMundur.setAttribute('aria-hidden', 'true'); menuju.append(mA, mB); heroBaris.append(hitungMundur, menuju);
  const baris = el('div', 'sh-times'), ind = el('span', 'sh-ind'); ind.setAttribute('aria-hidden', 'true'); baris.append(ind);
  const sel = {};
  for (const [k, n] of WAKTU) { const c = el('div', 'sh-time'); c.dataset.k = k; const j = el('span', 'sh-t'); c.append(ic(k), el('span', 'sh-n', n), j); baris.append(c); sel[k] = { c, j }; }
  const pesanEl = el('p', 'sh-msg'); pesanEl.setAttribute('aria-live', 'polite');
  const kalBtn = el('button', 'sh-cal-btn'); kalBtn.type = 'button'; kalBtn.setAttribute('aria-expanded', 'false'); kalBtn.append(ic('cal'), el('span', '', 'Kalender Hijriah'), ic('down', 'sh-chev'));
  const kalBox = el('div', 'sh-cal'); kalBox.hidden = true;
  kartu.append(atas, tgl, heroBaris, srOnly, baris, pesanEl, kalBtn, kalBox); slot.append(kartu);

  /* ---- hitung dan tampilan ---- */
  const MS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], HS = ['Ahd', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  let hariKey = '', hariIni = null, besok = null, sekarangIdx = -1;
  const tz = () => lokasi.tz;
  const susunHari = () => {
    const { y, m, d } = tanggalDi(tz()); const key = `${y}-${m}-${d}`; if (key === hariKey && hariIni) return;
    hariKey = key; const nx = new Date(y, m - 1, d + 1);
    hariIni = { y, m, d, t: hitung(lokasi.lat, lokasi.lon, y, m, d, pengaturan.menit) };
    besok = hitung(lokasi.lat, lokasi.lon, nx.getFullYear(), nx.getMonth() + 1, nx.getDate(), pengaturan.menit);
    gambarTanggal(); for (const [k] of WAKTU) sel[k].j.textContent = jam(hariIni.t[k], tz());
    if (!kalBox.hidden) gambarKalender();
  };
  function gambarTanggal() {
    const { y, m, d } = hariIni, h = hijri(y, m, d, pengaturan.hijri), hr = HARI[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
    tgl.textContent = ''; tgl.append(el('span', 'lg', `${hr}, ${d} ${BULAN_M[m - 1]} ${y}`), el('span', 'sm', `${HS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}, ${d} ${MS[m - 1]} ${y}`), document.createTextNode(` · ${teksHijri(h)}`));
  }
  function gambarLokasi() {
    lokNama.textContent = lokasi.nama; gantiBtn.textContent = ''; gantiBtn.disabled = false;
    gantiBtn.classList.toggle('ikon', lokasi.bawaan); gantiBtn.removeAttribute('aria-label'); gantiBtn.removeAttribute('title');
    if (lokasi.bawaan) { gantiBtn.append(ic('locate'), el('span', 'sh-lbl', 'Gunakan lokasi saya')); gantiBtn.setAttribute('aria-label', 'Gunakan lokasi saya'); gantiBtn.title = 'Gunakan lokasi saya'; gantiBtn.onclick = mintaLokasi; }
    else { gantiBtn.append(document.createTextNode('Pakai Kuningan')); gantiBtn.onclick = pakaiKuningan; }
    pesanEl.textContent = pesan; pesanEl.hidden = !pesan;
  }
  const fmtMundur = ms => { const s = Math.max(0, Math.floor(ms / 1000)), p = n => String(n).padStart(2, '0'); return `${p(Math.floor(s / 3600))}:${p(Math.floor(s % 3600 / 60))}:${p(s % 60)}`; };
  function tick() {
    susunHari(); const now = Date.now(); let idx = WAKTU.findIndex(([k]) => hariIni.t[k].getTime() > now), esok = false, target;
    if (idx === -1) { idx = 0; esok = true; target = besok.subuh; } else target = hariIni.t[WAKTU[idx][0]];
    hitungMundur.textContent = fmtMundur(target.getTime() - now);
    const nama = WAKTU[idx][1];
    mA.textContent = `Menuju ${nama}${esok ? ' (besok)' : ''}`; mB.textContent = jam(target, tz());
    if (idx !== sekarangIdx || esok !== kartu.classList.contains('sh-esok')) {
      sekarangIdx = idx; kartu.classList.toggle('sh-esok', esok); ind.style.setProperty('--n', idx); ind.hidden = false;
      if (!ind.dataset.ready) requestAnimationFrame(() => { ind.dataset.ready = '1'; });
      srOnly.textContent = `Waktu shalat berikutnya ${nama} pukul ${jam(target, tz())}`;
    }
    WAKTU.forEach(([k], i) => sel[k].c.classList.toggle('lewat', i < idx || (esok && i !== idx)));
    WAKTU.forEach(([k], i) => sel[k].c.classList.toggle('berikut', i === idx));
  }

  /* ---- lokasi ---- */
  function simpan() { try { if (lokasi.bawaan) localStorage.removeItem('ruhal.lokasi'); else localStorage.setItem('ruhal.lokasi', JSON.stringify({ lat: lokasi.lat, lon: lokasi.lon, nama: lokasi.nama })); } catch {} }
  function setLokasi(l) { lokasi = l; hariKey = ''; hariIni = null; simpan(); gambarLokasi(); tick(); }
  function pakaiKuningan() { pesan = ''; setLokasi({ ...KUNINGAN, bawaan: true }); }
  function mintaLokasi() {
    if (!navigator.geolocation) { pesan = 'Peramban ini tidak mendukung lokasi.'; gambarLokasi(); return; }
    pesan = 'Mencari lokasi Anda…'; gantiBtn.disabled = true; pesanEl.textContent = pesan; pesanEl.hidden = false;
    navigator.geolocation.getCurrentPosition(p => {
      const { latitude: lat, longitude: lon } = p.coords; pesan = '';
      setLokasi({ lat, lon, nama: namaTerdekat(lat, lon), tz: undefined, bawaan: false });
    }, e => { pesan = e.code === 1 ? 'Izin lokasi ditolak, jadi jadwal tetap untuk Kab. Kuningan.' : 'Lokasi belum ditemukan, coba lagi.'; gambarLokasi(); }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 });
  }

  /* ---- kalender Hijriah ---- */
  let bulanTampil = null;
  function gambarKalender() {
    const { y: ty, m: tm, d: td } = hariIni; if (!bulanTampil) bulanTampil = { y: ty, m: tm };
    const { y, m } = bulanTampil; kalBox.textContent = '';
    const kepala = el('div', 'sh-cal-head'), prev = el('button', 'sh-ic-btn'), next = el('button', 'sh-ic-btn'), judul = el('div', 'sh-cal-title');
    prev.type = next.type = 'button'; prev.setAttribute('aria-label', 'Bulan sebelumnya'); next.setAttribute('aria-label', 'Bulan berikutnya'); prev.append(ic('left')); next.append(ic('right'));
    const n = hariDalamBulan(y, m), h1 = hijri(y, m, 1, pengaturan.hijri), h2 = hijri(y, m, n, pengaturan.hijri);
    const rentang = h1.m === h2.m ? `${BULAN_H[h1.m - 1]} ${h1.y} H` : `${BULAN_H[h1.m - 1]}${h1.y !== h2.y ? ' ' + h1.y : ''} – ${BULAN_H[h2.m - 1]} ${h2.y} H`;
    judul.append(el('strong', '', `${BULAN_M[m - 1]} ${y}`), el('span', '', rentang));
    prev.onclick = () => { const d = new Date(y, m - 2, 1); bulanTampil = { y: d.getFullYear(), m: d.getMonth() + 1 }; geserBulan(); };
    next.onclick = () => { const d = new Date(y, m, 1); bulanTampil = { y: d.getFullYear(), m: d.getMonth() + 1 }; geserBulan(); };
    kepala.append(prev, judul, next); kalBox.append(kepala);
    const grid = el('div', 'sh-grid'); ['Ahd', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].forEach((h, i) => grid.append(el('span', 'sh-dow' + (i === 5 ? ' jum' : ''), h)));
    const awal = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); for (let i = 0; i < awal; i++) grid.append(el('span', 'sh-day kosong'));
    const daftar = [];
    for (let d = 1; d <= n; d++) {
      const dow = (awal + d - 1) % 7, h = hijri(y, m, d, pengaturan.hijri), p = penting(h), c = el('span', 'sh-day' + (dow === 5 ? ' jum' : '') + (y === ty && m === tm && d === td ? ' hari-ini' : '') + (p ? ' penting' : ''));
      c.append(el('b', '', d), el('i', '', h.d === 1 ? BULAN_H[h.m - 1].slice(0, 3) : h.d)); if (p) c.title = `${h.d} ${BULAN_H[h.m - 1]}: ${p}`; grid.append(c);
      if (p) daftar.push({ d, h, p });
    }
    kalBox.append(grid);
    // gabungkan Ayyamul Bidh 13 sampai 15 menjadi satu baris
    const ringkas = []; for (const it of daftar) { const l = ringkas[ringkas.length - 1]; if (it.p === 'Ayyamul Bidh' && l && l.p === it.p && it.d === l.akhir + 1) { l.akhir = it.d; l.hAkhir = it.h; } else ringkas.push({ ...it, akhir: it.d, hAkhir: it.h }); }
    if (ringkas.length) { const ul = el('ul', 'sh-list'); for (const r of ringkas) ul.append(el('li', '', r.akhir > r.d ? `${r.d}–${r.akhir} ${BULAN_M[m - 1]} · ${r.p} (${r.h.d}–${r.hAkhir.d} ${BULAN_H[r.h.m - 1]})` : `${r.d} ${BULAN_M[m - 1]} · ${r.p} (${r.h.d} ${BULAN_H[r.h.m - 1]})`)); kalBox.append(ul); }
    const bawah = el('p', 'sh-foot', 'Tanggal Hijriah mengikuti kalender Kemenag RI dan dapat bergeser satu hari sesuai keputusan pemerintah.'); kalBox.append(bawah);
  }
  const geserBulan = () => { if (M && !reduce.matches) M.flip(kalBox, gambarKalender); else gambarKalender(); };
  kalBtn.onclick = () => {
    const buka = kalBox.hidden;
    const ubah = () => { kalBox.hidden = !buka; kalBtn.setAttribute('aria-expanded', String(buka)); kalBtn.classList.toggle('buka', buka); if (buka) { susunHari(); gambarKalender(); } };
    if (M) M.expand(kartu, ubah); else ubah();
  };

  /* ---- mulai ---- */
  gambarLokasi(); tick(); setInterval(() => { if (!document.hidden) tick(); }, 1000); document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  fetch('/api/pengaturan').then(r => r.ok ? r.json() : null).then(p => { if (!p) return; pengaturan = rapikan(p); hariKey = ''; tick(); }).catch(() => {});
  if (!lokasi.bawaan && navigator.permissions && navigator.permissions.query) navigator.permissions.query({ name: 'geolocation' }).then(s => { if (s.state === 'granted') navigator.geolocation.getCurrentPosition(p => { const { latitude: lat, longitude: lon } = p.coords; if (Math.abs(lat - lokasi.lat) > .01 || Math.abs(lon - lokasi.lon) > .01) setLokasi({ lat, lon, nama: namaTerdekat(lat, lon), tz: undefined, bawaan: false }); }, () => {}, { maximumAge: 3600000, timeout: 8000 }); }).catch(() => {});
  if (M) M.watch(slot);
}
