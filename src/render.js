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
