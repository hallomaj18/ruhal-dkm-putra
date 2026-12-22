// Membuat baris tabel Kajian Kitab dengan markup yang sama persis seperti di index.html.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const KELAS = [7, 8, 9, 10, 11, 12];
const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];

export function labelPekan(mulai) {            // mulai = Senin, "2026-11-23" -> "Pekan 23-27 November 2026"
  const a = new Date(mulai + 'T00:00:00Z'), b = new Date(a.getTime() + 4 * 864e5);
  const da = a.getUTCDate(), db = b.getUTCDate(), y = b.getUTCFullYear();
  return a.getUTCMonth() === b.getUTCMonth()
    ? `Pekan ${da}-${db} ${BULAN[a.getUTCMonth()]} ${y}`
    : `Pekan ${da} ${BULAN[a.getUTCMonth()]} - ${db} ${BULAN[b.getUTCMonth()]} ${y}`;
}

export function keseluruhan(w) {               // aturan sekarang: rata-rata kelas yang hadir (libur/menunggu tidak dihitung)
  if (w.keseluruhan != null) return w.keseluruhan;   // data lama memakai angka tersimpan
  const v = w.nilai.filter(n => n.status === 'hadir' && n.persen != null).map(n => n.persen);
  return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null;
}

export function rowsHtml(weeks) {
  return weeks.map(w => {
    const by = Object.fromEntries(w.nilai.map(n => [n.kelas, n]));
    const cells = KELAS.map(k => {
      const n = by[k];
      if (!n || n.status === 'menunggu') return '<td><span class="chip">Menunggu</span></td>';
      if (n.status === 'libur') return '<td><span class="chip libur">Diliburkan</span></td>';
      return `<td>${n.persen}%</td>`;
    }).join('\n            ');
    const ov = keseluruhan(w), star = KELAS.some(k => !by[k] || by[k].status === 'menunggu') ? '*' : '';
    return `<tr>\n            <td>${esc(w.label)}</td>\n            ${cells}\n            <td>${ov == null ? '–' : ov + '%'}${star}</td>\n          </tr>`;
  }).join('\n          ');
}

// ---- Halaqah ----
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', "Jum'at", 'Sabtu'];
export function labelHalaqah(tgl) {            // "2026-11-27" -> "Bulan November Pekan ke-4 (Jum'at, 27 November 2026)"
  const a = new Date(tgl + 'T00:00:00Z');
  return `Bulan ${BULAN[a.getUTCMonth()]} Pekan ke-${Math.ceil(a.getUTCDate() / 7)} (${HARI[a.getUTCDay()]}, ${a.getUTCDate()} ${BULAN[a.getUTCMonth()]} ${a.getUTCFullYear()})`;
}
const CHEV = '<svg class="chevron" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const sel = t => /^\d+%$/.test(t) ? `<td>${t}</td>` : `<td><span class="chip libur">${esc(t)}</span></td>`;
export function halaqahHtml(weeks) {
  return weeks.map(w => `    <details class="halaqah-period">
      <summary class="halaqah-period-title"><span>${esc(w.label)}</span>${CHEV}</summary>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Jenjang</th>
              <th>Kehadiran Murabbi</th>
              <th>Kehadiran Santri</th>
            </tr>
          </thead>
          <tbody>
${w.nilai.map(n => `            <tr><td class="program">Kelas ${n.kelas}</td>${sel(n.murabbi)}${sel(n.santri)}</tr>`).join('\n')}
          </tbody>
        </table>
      </div>
    </details>
`).join('\n');
}

// Isi panel semester yang belum punya tabel di halaman (mis. Semester 2).
export function panelHtml(kajian, halaqah) {
  return `
    <div class="table-wrap">
      <table class="heat">
        <thead>
          <tr>
            <th>Periode</th><th>Kls 7</th><th>Kls 8</th><th>Kls 9</th><th>Kls 10</th><th>Kls 11</th><th>Kls 12</th><th>Keseluruhan</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml(kajian)}
        </tbody>
      </table>
    </div>
    <p style="font-size:12.5px; color:var(--ink-soft); margin-top:10px;">*Keseluruhan bertanda bintang dihitung sementara tanpa kelas yang masih "Menunggu" absensi, akan diperbarui setelah lengkap.</p>
    <p style="font-size:12.5px; color:var(--ink-soft); margin-top:4px;">Makin pekat warna hijau, makin tinggi kehadiran. Pekan terbaru ada di baris paling atas.</p>
    <div class="block-header" style="margin-top:72px;">
      <div class="eyebrow">Rekap Mingguan</div>
      <h2>Rekap Kehadiran Halaqah</h2>
      <p>Kehadiran Halaqah dicatat per pekan, terpisah untuk Murabbi (pembina) dan santri, per jenjang Kelas 7-12.</p>
    </div>
${halaqahHtml(halaqah)}`;
}

// ---- Galeri ----
export const KATEGORI = { masjid: 'Kemakmuran Masjid', koordinasi: 'Koordinasi', halaqah: 'Halaqah', dauroh: 'Dauroh', phbi: 'Peringatan Hari Besar Islam (PHBI)', skl: 'Seleksi Kenaikan Level (SKL) Tarbiyah' };
export const normNama = s => String(s).replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
export const CLOUD = 'g8fgmgs5';
export const urlFoto = (kunci, tf = '') => `https://res.cloudinary.com/${CLOUD}/image/upload/${tf ? tf + '/' : ''}${kunci}.jpg`;
export const itemHtml = (nama, kunci) =>
  `<div class="gitem"><img src="${urlFoto(kunci, 'f_jpg,q_auto:good,w_640,c_limit')}" data-full="${urlFoto(kunci)}" decoding="async" alt="${esc(nama)}" loading="lazy"><div class="cap"><div class="t">${esc(nama)}</div><div class="d">Dokumentasi kegiatan</div></div></div>\n`;
export function galeriPanelHtml(groups) {      // groups: [{k: kegiatan, fotos: [...]}] untuk semester yang belum punya blok
  return groups.map(({ k, fotos }) => `<div class="activity-section">
      <div class="activity-header">
        <div>
          <div class="meta"><span class="tag ${esc(k.tag_kelas)}">${esc(k.tag_label)}</span><span class="date">${esc(k.waktu)}</span></div>
          <h3>${esc(k.nama)}</h3>
        </div>
        <p>Dokumentasi kegiatan ${esc(k.nama.toLowerCase())}.</p>
      </div>
      <div class="gallery-grid">
${fotos.map(f => itemHtml(k.nama, f.kunci)).join('')}      </div>
    </div>
`).join('\n');
}

// ---- Pembaruan (daftar di popup lonceng Beranda) ----
export const KAT_PEMBARUAN = ['Website', 'Kehadiran', 'Galeri', 'Jadwal', 'Program', 'Lainnya'];
export const tglIndo = d => { const [y, m, t] = d.split('-').map(Number); return `${t} ${BULAN[m - 1]} ${y}`; };
export const pembaruanHtml = items => items.map(p =>
  `      <li data-update="${p.tanggal}"><time datetime="${p.tanggal}">${tglIndo(p.tanggal)}</time><div><span class="tag">${esc(p.kategori)}</span> <span class="u-text">${esc(p.isi)}</span></div></li>`).join('\n') + '\n    ';
