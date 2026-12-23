// Rekap kehadiran: hitung per pekan, per kelas, per bulan, lalu ekspor ke Excel dan PDF.
// Murni di browser admin; tidak mengubah data apa pun.
export const KELAS = [7, 8, 9, 10, 11, 12];
const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const bulanLabel = ym => { const [y, m] = ym.split('-').map(Number); return `${BLN[m - 1]} ${y}`; };
export const tglIndo = d => { const [y, m, t] = d.split('-').map(Number); return `${t} ${BLN[m - 1]} ${y}`; };
const rata = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length * 10) / 10 : null;
const pct = t => { const m = /^(\d+)%$/.exec(t || ''); return m ? Number(m[1]) : null; };

// Ubah data API menjadi bentuk seragam: {tgl, label, sel:{kelas:{st:'hadir'|'libur'|'kosong', v:[angka...]}}, total}
export function normalisasi(jenis, weeks) {
  return weeks.map(w => {
    const sel = {};
    for (const k of KELAS) {
      const n = w.nilai.find(x => x.kelas === k);
      if (!n) sel[k] = { st: 'kosong', v: [] };
      else if (jenis === 'kajian') sel[k] = n.status === 'hadir' && n.persen != null ? { st: 'hadir', v: [n.persen] } : n.status === 'libur' ? { st: 'libur', v: [] } : { st: 'kosong', v: [] };
      else { const m = pct(n.murabbi), s = pct(n.santri); sel[k] = m != null && s != null ? { st: 'hadir', v: [m, s] } : /^Dilibur/.test(n.murabbi) ? { st: 'libur', v: [] } : { st: 'kosong', v: [] }; }
    }
    const nilaiHadir = KELAS.filter(k => sel[k].st === 'hadir').map(k => sel[k].v[0]);
    const total = jenis === 'kajian' ? (w.keseluruhan ?? (nilaiHadir.length ? Math.round(nilaiHadir.reduce((a, b) => a + b, 0) / nilaiHadir.length) : null)) : null;
    return { tgl: jenis === 'kajian' ? w.mulai : w.tanggal, label: w.label, sel, total };
  }).sort((a, b) => a.tgl.localeCompare(b.tgl));
}

export function susun(jenis, weeks, { dari = '', sampai = '' } = {}) {
  const data = normalisasi(jenis, weeks).filter(w => (!dari || w.tgl >= dari) && (!sampai || w.tgl <= sampai));
  const met = jenis === 'kajian' ? [''] : [' Murabbi', ' Santri'], kolom = [];
  for (const k of KELAS) met.forEach((m, i) => kolom.push({ k, i, nama: `Kls ${k}${m}` }));
  const sel = (c, s) => s.st === 'hadir' ? s.v[c.i] : s.st === 'libur' ? 'Libur' : '-';
  const perPekan = {
    head: [jenis === 'kajian' ? 'Periode' : 'Tanggal', ...kolom.map(c => c.nama), ...(jenis === 'kajian' ? ['Keseluruhan (%)'] : [])],
    rows: data.map(w => [jenis === 'kajian' ? w.label : w.label.replace(/^.*\((.*)\)$/, '$1'), ...kolom.map(c => sel(c, w.sel[c.k])), ...(jenis === 'kajian' ? [w.total ?? '-'] : [])])
  };
  const ringkas = k => {
    const s = data.map(w => w.sel[k]), h = s.filter(x => x.st === 'hadir');
    return { terisi: h.length, libur: s.filter(x => x.st === 'libur').length, per: met.map((_, i) => h.map(x => x.v[i])) };
  };
  const perKelas = jenis === 'kajian'
    ? { head: ['Kelas', 'Pekan terisi', 'Libur', 'Rata-rata (%)', 'Tertinggi (%)', 'Terendah (%)'],
        rows: [...KELAS.map(k => { const r = ringkas(k), v = r.per[0]; return [`Kelas ${k}`, r.terisi, r.libur, rata(v) ?? '-', v.length ? Math.max(...v) : '-', v.length ? Math.min(...v) : '-']; }),
               (() => { const t = data.map(w => w.total).filter(x => x != null); return ['Keseluruhan', data.length, '', rata(t) ?? '-', t.length ? Math.max(...t) : '-', t.length ? Math.min(...t) : '-']; })()] }
    : { head: ['Kelas', 'Pertemuan terisi', 'Libur', 'Rata-rata Murabbi (%)', 'Rata-rata Santri (%)'],
        rows: KELAS.map(k => { const r = ringkas(k); return [`Kelas ${k}`, r.terisi, r.libur, rata(r.per[0]) ?? '-', rata(r.per[1]) ?? '-']; }) };
  const bln = {}; data.forEach(w => (bln[w.tgl.slice(0, 7)] ||= []).push(w));
  const perBulan = {
    head: ['Bulan', jenis === 'kajian' ? 'Jumlah pekan' : 'Jumlah pertemuan', ...kolom.map(c => c.nama + ' (%)'), ...(jenis === 'kajian' ? ['Keseluruhan (%)'] : [])],
    rows: Object.keys(bln).sort().map(ym => {
      const ws = bln[ym];
      return [bulanLabel(ym), ws.length, ...kolom.map(c => rata(ws.map(w => w.sel[c.k]).filter(s => s.st === 'hadir').map(s => s.v[c.i])) ?? '-'),
        ...(jenis === 'kajian' ? [rata(ws.map(w => w.total).filter(x => x != null)) ?? '-'] : [])];
    })
  };
  return { jumlah: data.length, perPekan, perKelas, perBulan };
}

const BAGIAN = [['perKelas', 'Per Kelas'], ['perBulan', 'Per Bulan'], ['perPekan', 'Per Pekan']];
export const namaBerkas = (jenis, sem, ext) => `rekap-${jenis === 'kajian' ? 'kajian-kitab' : 'halaqah'}-semester${sem}-${new Date().toISOString().slice(0, 10)}.${ext}`;

export function keExcel({ XLSX }, r, judul, periode) {
  const wb = XLSX.utils.book_new();
  for (const [kunci, nama] of BAGIAN) {
    const t = r[kunci], ws = XLSX.utils.aoa_to_sheet([[judul], [periode], [], t.head, ...t.rows]);
    ws['!cols'] = t.head.map((h, i) => ({ wch: i === 0 ? 30 : Math.max(10, String(h).length + 2) }));
    XLSX.utils.book_append_sheet(wb, ws, nama);
  }
  return wb;
}

export function keDokumenPdf({ jsPDF, autoTable }, r, judul, periode) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  let y = 40;
  doc.setFontSize(15); doc.text(judul, 40, y); y += 18;
  doc.setFontSize(10); doc.text(`${periode}  |  Dicetak ${tglIndo(new Date().toISOString().slice(0, 10))}`, 40, y); y += 14;
  for (const [kunci, nama] of BAGIAN) {
    const t = r[kunci];
    doc.setFontSize(12); doc.text(nama, 40, y + 14);
    autoTable(doc, { startY: y + 22, head: [t.head], body: t.rows.map(x => x.map(String)), styles: { fontSize: 8, cellPadding: 3 },
      headStyles: { fillColor: [31, 122, 92] }, margin: { left: 40, right: 40 }, didDrawPage: () => {} });
    y = doc.lastAutoTable.finalY + 12;
    if (y > 500 && kunci !== 'perPekan') { doc.addPage(); y = 40; }
  }
  return doc;
}
