// Pesan WhatsApp jadwal shalat Jum'at. Tanggal, jam, dan khotib menyesuaikan Jum'at yang dipilih.
import { hitung, jam, hijri, BULAN_H, BULAN_M, KUNINGAN, BAWAAN, rapikan } from './shalat-core.js';

export const URL_WEB = 'https://ruhaldkm.my.id/';
const PEMISAH = '🔸◻️🔸◻️🔸◻️🔸◻️🔸◻️🔸';

export async function ambilPengaturan() {
  try { const r = await fetch('/api/pengaturan'); return rapikan(r.ok ? await r.json() : BAWAAN); } catch { return rapikan(BAWAAN); }
}

export function susunPesan({ tanggal, nama, catatan = '', pengaturan = BAWAAN, url = URL_WEB }) {
  const [y, m, d] = tanggal.split('-').map(Number);
  const h = hijri(y, m, d, pengaturan.hijri);
  const zuhur = hitung(KUNINGAN.lat, KUNINGAN.lon, y, m, d, rapikan(pengaturan).menit).zuhur;   // shalat Jum'at masuk saat Zuhur
  const pukul = jam(zuhur, KUNINGAN.tz).replace(':', '.');
  return [
    '﷽',
    '🕌 *JADWAL SHOLAT JUMAT*',
    '',
    '*Masjid Husnul Khotimah*',
    '',
    `🗓 Jum’at, ${h.d} ${BULAN_H[h.m - 1]} ${h.y} H / ${d} ${BULAN_M[m - 1]} ${y} M.`,
    `⏰ Pukul ${pukul} WIB.`,
    ...(catatan ? [`📌 ${catatan}`] : []),
    '🎙 *Khotib & Imam:*',
    nama,
    '',
    'حَفِظَهُ اللهُ تَعَالَى',
    '',
    PEMISAH,
    '',
    '📖 *Ayat Pengingat*',
    '﴿ يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوٓا۟ إِذَا نُودِىَ لِلصَّلَوٰةِ مِن يَوْمِ ٱلْجُمُعَةِ فَٱسْعَوْا۟ إِلَىٰ ذِكْرِ ٱللَّهِ وَذَرُوا۟ ٱلْبَيْعَ ۚ ذَٰلِكُمْ خَيْرٌ لَّكُمْ إِن كُنتُمْ تَعْلَمُونَ ﴾',
    '(QS. Al-Jumu’ah: 9)',
    '',
    '“Wahai orang-orang beriman, apabila diseru untuk menunaikan shalat Jumat, maka bersegeralah menuju dzikir kepada Allah dan tinggalkanlah jual beli. Itu lebih baik bagimu jika kamu mengetahui.”',
    '',
    PEMISAH,
    '',
    '📜 *Hadits Pengingat*',
    '',
    'عَنْ أَبِي هُرَيْرَةَ رَضِيَ اللَّهُ عَنْهُ، أَنَّ النَّبِيَّ ﷺ قَالَ:',
    'إِذَا قُلْتَ لِصَاحِبِكَ يَوْمَ الْجُمُعَةِ: أَنْصِتْ، وَالإِمَامُ يَخْطُبُ، فَقَدْ لَغَوْتَ',
    '',
    '“Dari Abu Hurairah radhiyallahu ‘anhu, bahwa Nabi ﷺ bersabda:',
    '‘Apabila engkau berkata kepada temanmu pada hari Jumat: “Diamlah!” sementara imam sedang berkhutbah, maka sungguh engkau telah melakukan perbuatan sia-sia.’”',
    '(HR. Bukhari dan Muslim)',
    '',
    PEMISAH,
    '',
    '🕌 *Adab Ketika Khutbah Berlangsung*',
    '',
    '1. Wajib diam dan mendengarkan khutbah dengan khusyuk.',
    '2. Tidak berbicara, meskipun untuk menegur orang lain.',
    '3. Mode pesawat atau menonaktifkan HP agar tidak mengganggu kekhusyukan.',
    '4. Tidak bermain HP atau melakukan aktivitas yang melalaikan.',
    '5. Tidak bergerak atau bermain-main tanpa kebutuhan.',
    '6. Menghadap ke arah khotib dan memperhatikan dengan baik.',
    '7. Bershalawat ketika khotib menyebut nama Nabi ﷺ (secara pelan).',
    '',
    PEMISAH,
    '',
    '_Jazakumullahu khairan_',
    '',
    '🕌 *DKM Husnul Khotimah*',
    '',
    `🔗 Jadwal lengkap: ${url}`
  ].join('\n');
}
export const linkWa = teks => 'https://wa.me/?text=' + encodeURIComponent(teks);
