import { neon } from '@neondatabase/serverless';
import { isAdmin } from '../functions/_lib/auth.js';
import { amankan } from './security.js';
import { rowsHtml, labelPekan, labelHalaqah, halaqahHtml, panelHtml, galeriPanelHtml, itemHtml, normNama, KATEGORI, KAT_PEMBARUAN, pembaruanHtml, tglIndo, KELAS } from './render.js';

const json = (o, status = 200) => Response.json(o, { status, headers: { 'Cache-Control': 'no-store' } });
const db = env => neon(env.DATABASE_URL);

async function bacaKajian(env, semester) {
  const sql = db(env);
  const [pekan, nilai, kelas] = await Promise.all([
    sql.query('SELECT id, semester, mulai::text AS mulai, label, keseluruhan FROM kajian_pekan WHERE semester = $1 ORDER BY mulai DESC, id DESC', [semester]),
    sql.query('SELECT n.pekan_id, n.kelas, n.status, n.persen, n.hadir, n.total FROM kajian_nilai n JOIN kajian_pekan p ON p.id = n.pekan_id WHERE p.semester = $1', [semester]),
    sql.query('SELECT kelas, total FROM kelas_total ORDER BY kelas')
  ]);
  const weeks = pekan.map(p => ({ ...p, nilai: nilai.filter(n => n.pekan_id === p.id) }));
  return { weeks, totals: Object.fromEntries(kelas.map(k => [k.kelas, k.total])) };
}

function periksa(b) {
  const semester = Number(b.semester), mulai = String(b.mulai || '');
  if (![1, 2].includes(semester) || !/^\d{4}-\d{2}-\d{2}$/.test(mulai) || isNaN(Date.parse(mulai))) return null;
  if (!Array.isArray(b.nilai) || b.nilai.length !== 6) return null;
  const nilai = [];
  for (const k of KELAS) {
    const n = b.nilai.find(x => Number(x.kelas) === k);
    if (!n || !['hadir', 'libur', 'menunggu'].includes(n.status)) return null;
    let { hadir, total, persen } = n;
    hadir = hadir === '' || hadir == null ? null : Number(hadir);
    total = total === '' || total == null ? null : Number(total);
    persen = persen === '' || persen == null ? null : Number(persen);
    if (n.status !== 'hadir') { nilai.push({ kelas: k, status: n.status, persen: null, hadir: null, total: null }); continue; }
    if (hadir != null && total) persen = Math.round(hadir * 100 / total);
    const ok = v => v == null || (Number.isInteger(v) && v >= 0);
    if (persen == null || !ok(hadir) || !ok(total) || persen < 0 || persen > 100 || !Number.isInteger(persen)) return null;
    nilai.push({ kelas: k, status: 'hadir', persen, hadir, total });
  }
  return { semester, mulai, label: labelPekan(mulai), nilai, id: b.id ? Number(b.id) : null };
}

const SISIP = `SELECT $1::int AS pid, x.kelas, x.status, x.persen, x.hadir, x.total
  FROM jsonb_to_recordset($2::jsonb) AS x(kelas int, status text, persen int, hadir int, total int)`;

async function simpanKajian(env, d) {
  const sql = db(env), nilai = JSON.stringify(d.nilai);
  if (d.id) {
    await sql.query(`WITH u AS (UPDATE kajian_pekan SET semester=$3, mulai=$4, label=$5, keseluruhan=NULL WHERE id=$1 RETURNING id)
      INSERT INTO kajian_nilai(pekan_id,kelas,status,persen,hadir,total)
      SELECT pid,kelas,status,persen,hadir,total FROM (${SISIP}) s WHERE EXISTS (SELECT 1 FROM u)
      ON CONFLICT (pekan_id,kelas) DO UPDATE SET status=EXCLUDED.status, persen=EXCLUDED.persen, hadir=EXCLUDED.hadir, total=EXCLUDED.total`,
      [d.id, nilai, d.semester, d.mulai, d.label]);
    return d.id;
  }
  const r = await sql.query(`WITH p AS (INSERT INTO kajian_pekan(semester,mulai,label) VALUES ($1,$2,$3) RETURNING id),
    i AS (INSERT INTO kajian_nilai(pekan_id,kelas,status,persen,hadir,total)
      SELECT p.id, x.kelas, x.status, x.persen, x.hadir, x.total FROM p,
      jsonb_to_recordset($4::jsonb) AS x(kelas int, status text, persen int, hadir int, total int))
    SELECT id FROM p`, [d.semester, d.mulai, d.label, nilai]);
  return r[0].id;
}


async function bacaHalaqah(env, semester) {
  const sql = db(env);
  const [pekan, nilai] = await Promise.all([
    sql.query('SELECT id, semester, tanggal::text AS tanggal, label FROM halaqah_pekan WHERE semester = $1 ORDER BY tanggal DESC, id DESC', [semester]),
    sql.query('SELECT n.pekan_id, n.kelas, n.murabbi, n.santri FROM halaqah_nilai n JOIN halaqah_pekan p ON p.id = n.pekan_id WHERE p.semester = $1 ORDER BY n.kelas', [semester])
  ]);
  return { weeks: pekan.map(p => ({ ...p, nilai: nilai.filter(n => n.pekan_id === p.id) })) };
}

function periksaHalaqah(b) {
  const semester = Number(b.semester), tanggal = String(b.tanggal || '');
  if (![1, 2].includes(semester) || !/^\d{4}-\d{2}-\d{2}$/.test(tanggal) || isNaN(Date.parse(tanggal)) || !Array.isArray(b.nilai)) return null;
  const ket = String(b.ket || '').replace(/[<>&"]/g, '').trim().slice(0, 40);
  const libur = ket ? `Diliburkan (${ket})` : 'Diliburkan', nilai = [];
  for (const k of KELAS) {
    const n = b.nilai.find(x => Number(x.kelas) === k);
    if (!n) continue;
    if (n.libur) { nilai.push({ kelas: k, murabbi: libur, santri: libur }); continue; }
    const m = n.murabbi, s = n.santri;
    if ((m === '' || m == null) && (s === '' || s == null)) continue;   // kelas dilewati
    const ok = v => v !== '' && v != null && Number.isInteger(Number(v)) && Number(v) >= 0 && Number(v) <= 100;
    if (!ok(m) || !ok(s)) return null;
    nilai.push({ kelas: k, murabbi: Number(m) + '%', santri: Number(s) + '%' });
  }
  if (!nilai.length) return null;
  return { semester, tanggal, label: labelHalaqah(tanggal), nilai, id: b.id ? Number(b.id) : null };
}

const REC = 'jsonb_to_recordset($2::jsonb) AS x(kelas int, murabbi text, santri text)';
async function simpanHalaqah(env, d) {
  const sql = db(env), nilai = JSON.stringify(d.nilai);
  if (d.id) {
    await sql.query(`WITH u AS (UPDATE halaqah_pekan SET semester=$3, tanggal=$4, label=$5 WHERE id=$1 RETURNING id),
      del AS (DELETE FROM halaqah_nilai WHERE pekan_id=$1 AND kelas NOT IN (SELECT kelas FROM ${REC}))
      INSERT INTO halaqah_nilai(pekan_id,kelas,murabbi,santri) SELECT $1::int, x.kelas, x.murabbi, x.santri FROM ${REC} WHERE EXISTS (SELECT 1 FROM u)
      ON CONFLICT (pekan_id,kelas) DO UPDATE SET murabbi=EXCLUDED.murabbi, santri=EXCLUDED.santri`,
      [d.id, nilai, d.semester, d.tanggal, d.label]);
    return d.id;
  }
  const r = await sql.query(`WITH p AS (INSERT INTO halaqah_pekan(semester,tanggal,label) VALUES ($1,$3,$4) RETURNING id),
    i AS (INSERT INTO halaqah_nilai(pekan_id,kelas,murabbi,santri) SELECT p.id, x.kelas, x.murabbi, x.santri FROM p, ${REC})
    SELECT id FROM p`, [d.semester, nilai, d.tanggal, d.label]);
  return r[0].id;
}

// ---------- Galeri ----------
async function bacaGaleri(env) {
  const sql = db(env);
  const [kegiatan, foto] = await Promise.all([
    sql.query('SELECT id, nama, tag_kelas, tag_label, waktu FROM kegiatan ORDER BY urut, id'),
    sql.query('SELECT id, kegiatan_id, semester, kunci FROM foto ORDER BY id DESC')
  ]);
  return { kegiatan, foto };
}
const CLD = 'g8fgmgs5', FOLDER = 'ruhal-dkm-putra';
export async function tandatangani(params, secret) {   // tanda tangan Cloudinary: SHA-1 dari parameter berurutan + secret
  const teks = Object.keys(params).sort().map(k => `${k}=${params[k]}`).join('&') + secret;
  const h = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(teks));
  return [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, '0')).join('');
}
async function tandaUnggah(env) {
  if (!env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) return json({ error: 'kunci Cloudinary belum diisi' }, 500);
  const timestamp = Math.floor(Date.now() / 1000);
  return json({ cloud: CLD, api_key: env.CLOUDINARY_API_KEY, folder: FOLDER, timestamp, signature: await tandatangani({ folder: FOLDER, timestamp }, env.CLOUDINARY_API_SECRET) });
}
async function catatFoto(request, env) {
  const b = await request.json().catch(() => ({})), kid = Number(b.kegiatan_id), semester = Number(b.semester), kunci = String(b.kunci || '');
  if (!Number.isInteger(kid) || ![1, 2].includes(semester) || !/^v\d+\/ruhal-dkm-putra\/[A-Za-z0-9_-]+$/.test(kunci)) return json({ error: 'data tidak valid' }, 400);
  const r = await db(env).query('INSERT INTO foto(kegiatan_id, semester, kunci) VALUES ($1,$2,$3) RETURNING id', [kid, semester, kunci]);
  return json({ ok: true, id: r[0].id });
}
async function hapusDiCloudinary(env, kunci) {
  const timestamp = Math.floor(Date.now() / 1000), public_id = kunci.replace(/^v\d+\//, '');
  const f = new FormData();
  f.set('public_id', public_id); f.set('timestamp', String(timestamp)); f.set('api_key', env.CLOUDINARY_API_KEY);
  f.set('signature', await tandatangani({ public_id, timestamp }, env.CLOUDINARY_API_SECRET));
  await fetch(`https://api.cloudinary.com/v1_1/${CLD}/image/destroy`, { method: 'POST', body: f });
}

async function bacaPembaruan(env, batas = 40) {
  return db(env).query('SELECT id, tanggal::text AS tanggal, kategori, isi FROM pembaruan ORDER BY tanggal DESC, id DESC LIMIT $1', [batas]);
}
function periksaPembaruan(b) {
  const tanggal = String(b.tanggal || ''), isi = String(b.isi || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 220);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal) || isNaN(Date.parse(tanggal)) || !KAT_PEMBARUAN.includes(b.kategori) || !isi) return null;
  return { tanggal, kategori: b.kategori, isi, id: b.id ? Number(b.id) : null };
}

// ---------- Khotib & imam Jumat ----------
const FOTO_RE = /^v\d+\/ruhal-dkm-putra\/[A-Za-z0-9_-]+$/;
const jumatValid = t => /^\d{4}-\d{2}-\d{2}$/.test(t) && !isNaN(Date.parse(t)) && new Date(t + 'T00:00:00Z').getUTCDay() === 5;
async function bacaJadwalJumat(env) {
  const q = c => `SELECT j.tanggal::text AS tanggal, ${c} k.id, k.nama, k.asal, k.foto FROM jadwal_jumat j JOIN khotib k ON k.id = j.khotib_id ORDER BY j.tanggal`;
  try { return await db(env).query(q('j.catatan,')); } catch { return db(env).query(q("'' AS catatan,")); }   // kolom catatan belum dibuat: tampil tanpa catatan
}
const butuhSql = e => /catatan/i.test(String(e && e.message));
const PESAN_SQL = { error: 'Jalankan setup-catatan.sql di Neon dulu (menambah kolom catatan).' };
const bersihCatatan = v => String(v == null ? '' : v).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
async function bacaSemuaKhotib(env) {
  return db(env).query(`SELECT k.id, k.nama, k.asal, k.foto, (SELECT string_agg(tanggal::text, ',' ORDER BY tanggal) FROM jadwal_jumat WHERE khotib_id = k.id) AS tanggal FROM khotib k ORDER BY 5 NULLS LAST, k.nama`);
}
function periksaKhotib(b) {
  const bersih = (v, n) => String(v || '').replace(/[<>]/g, '').replace(/[ \t]+/g, ' ').trim().slice(0, n);
  const nama = bersih(b.nama, 100), foto = b.foto ? String(b.foto) : null, tanggal = b.tanggal ? String(b.tanggal) : null;
  if (!nama || (foto && !FOTO_RE.test(foto)) || (tanggal && !jumatValid(tanggal))) return null;
  return { id: b.id ? Number(b.id) : null, nama, asal: bersih(b.asal, 100), foto, tanggal };
}
async function simpanKhotib(env, d) {
  const sql = db(env);
  if (d.id) {
    await sql.query('UPDATE khotib SET nama=$2, asal=$3, foto=$4 WHERE id=$1', [d.id, d.nama, d.asal, d.foto]);
    return d.id;
  }
  const r = await sql.query(`WITH k AS (INSERT INTO khotib(nama, asal, foto) VALUES ($1,$2,$3) RETURNING id),
    j AS (INSERT INTO jadwal_jumat(tanggal, khotib_id) SELECT $4::date, id FROM k WHERE $4::date IS NOT NULL
      ON CONFLICT (tanggal) DO UPDATE SET khotib_id = EXCLUDED.khotib_id)
    SELECT id FROM k`, [d.nama, d.asal, d.foto, d.tanggal]);
  return r[0].id;
}
async function imporJumat(env, b) {
  const baris = Array.isArray(b.baris) ? b.baris : [], seen = new Set(), ok = [];
  for (const x of baris) {
    const nama = String(x.nama || '').replace(/[<>]/g, '').replace(/[ \t]+/g, ' ').trim().slice(0, 100), tanggal = String(x.tanggal || ''), catatan = x.catatan === undefined || x.catatan === null ? null : bersihCatatan(x.catatan);
    if (!nama || !jumatValid(tanggal) || seen.has(tanggal)) return { error: `baris tidak valid atau ganda: ${tanggal} ${nama}` };
    seen.add(tanggal); ok.push({ tanggal, nama, catatan });
  }
  if (!ok.length || ok.length > 60) return { error: 'jumlah baris harus 1 sampai 60' };
  const NORM = "regexp_replace(lower(%s), '[^a-z0-9]', '', 'g')";
  const kn = c => NORM.replace('%s', c), adaCatatan = ok.some(x => x.catatan !== null);
  const sqlImpor = dc => `WITH d AS (SELECT * FROM jsonb_to_recordset($1::jsonb) AS x(tanggal date, nama text, catatan text)),
    dn AS (SELECT DISTINCT ON (${kn('nama')}) nama, ${kn('nama')} AS kn FROM d),
    upd AS (UPDATE khotib k SET nama = dn.nama FROM dn WHERE ${kn('k.nama')} = dn.kn AND k.nama <> dn.nama RETURNING k.id),
    n AS (INSERT INTO khotib(nama) SELECT dn.nama FROM dn WHERE NOT EXISTS (SELECT 1 FROM khotib k WHERE ${kn('k.nama')} = dn.kn) RETURNING id, nama),
    a AS (SELECT id, nama FROM khotib UNION ALL SELECT id, nama FROM n)
    INSERT INTO jadwal_jumat(tanggal, khotib_id${dc ? ', catatan' : ''}) SELECT d.tanggal, (SELECT MIN(a.id) FROM a WHERE ${kn('a.nama')} = ${kn('d.nama')})${dc ? ", COALESCE(d.catatan, '')" : ''} FROM d
    ON CONFLICT (tanggal) DO UPDATE SET khotib_id = EXCLUDED.khotib_id${dc ? ', catatan = CASE WHEN $2::boolean THEN EXCLUDED.catatan ELSE jadwal_jumat.catatan END' : ''}`;
  try { await db(env).query(sqlImpor(true), [JSON.stringify(ok), adaCatatan]); }
  catch (e) {
    if (!butuhSql(e)) throw e;
    if (adaCatatan) return PESAN_SQL;                                  // ada catatan tapi kolomnya belum dibuat
    await db(env).query(sqlImpor(false), [JSON.stringify(ok)]);        // tanpa catatan: tetap jalan seperti sebelumnya
  }
  return { ok: true, jumlah: ok.length };
}
const aman = o => JSON.stringify(o).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const jumatHtml = jadwal => `
      <link rel="stylesheet" href="/khotib.css?v=3">
      <div id="khotib-app"></div>
      <script type="application/json" id="khotib-data">${aman({ jadwal })}</script>
      <script src="/khotib.js?v=3" defer></script>
    `;

// ---------- Pengaturan waktu shalat ----------
const WKT = ['subuh', 'zuhur', 'asar', 'magrib', 'isya'];
const jepit = (v, a, b) => Math.min(b, Math.max(a, Number.isFinite(+v) ? Math.round(+v) : 0));
function rapikanP(p) { const m = (p && p.menit) || {}, o = { hijri: jepit(p && p.hijri, -2, 2), menit: {} }; for (const k of WKT) o.menit[k] = jepit(m[k] !== undefined ? m[k] : 3, -15, 15); return o; }
async function bacaPengaturan(env) {
  try { const r = await db(env).query("SELECT nilai FROM pengaturan WHERE kunci = 'waktu_shalat'"); return rapikanP(r[0] && r[0].nilai); } catch { return rapikanP(null); }
}
function periksaPengaturan(b) {
  const ok = (v, a, z) => Number.isInteger(v) && v >= a && v <= z;
  if (!b || !ok(b.hijri, -2, 2) || !b.menit || !WKT.every(k => ok(b.menit[k], -15, 15))) return null;
  return rapikanP(b);
}

const KUNCI_CACHE = new Request('https://cache.internal/data-halaman-v1');
async function ambilDataHalaman(env, ctx) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const hit = cache && await cache.match(KUNCI_CACHE).catch(() => null);
  if (hit) return hit.json();
  const data = await Promise.all([bacaKajian(env, 1), bacaHalaqah(env, 1), bacaKajian(env, 2), bacaHalaqah(env, 2), bacaGaleri(env).catch(() => null), bacaPembaruan(env).catch(() => null), bacaJadwalJumat(env).catch(() => null)]);
  if (cache) ctx.waitUntil(cache.put(KUNCI_CACHE, new Response(JSON.stringify(data), { headers: { 'Cache-Control': 'max-age=30', 'Content-Type': 'application/json' } })).catch(() => {}));
  return data;
}

async function halamanUtama(request, env, ctx) {
  const res = await env.ASSETS.fetch(request);
  try {
    const [k1, h1, k2, h2, gal, pb, jm] = await Promise.race([
      ambilDataHalaman(env, ctx),
      new Promise((_, no) => setTimeout(() => no(new Error('lambat')), 3000))
    ]);
    const rw = new HTMLRewriter(), P = '#page-kehadiran .sem-panel[data-sem="1"] ';
    if (k1.weeks.length) rw.on(P + 'table.heat tbody', { element(e) { e.setInnerContent('\n          ' + rowsHtml(k1.weeks) + '\n        ', { html: true }); } });
    if (h1.weeks.length) { let awal = true; rw.on(P + 'details.halaqah-period', { element(e) { if (awal) { awal = false; e.replace(halaqahHtml(h1.weeks), { html: true }); } else e.remove(); } }); }
    if (k2.weeks.length || h2.weeks.length) rw.on('#page-kehadiran .sem-panel[data-sem="2"]', { element(e) { e.removeAttribute('data-empty'); e.setInnerContent(panelHtml(k2.weeks, h2.weeks), { html: true }); } });
    if (gal && gal.foto.length) {
      const per = { 1: {}, 2: {} }, nama = Object.fromEntries(gal.kegiatan.map(k => [k.id, k]));
      for (const f of gal.foto) (per[f.semester][f.kegiatan_id] ||= []).push(f);
      let sem = 0, judul = '', buf = '';
      rw.on('#page-galeri .sem-panel', { element(e) { sem = Number(e.getAttribute('data-sem')); } })
        .on('#page-galeri .activity-section h3', { element() { buf = ''; }, text(t) { buf += t.text; if (t.lastInTextNode) judul = normNama(buf); } })
        .on('#page-galeri .activity-section .gallery-grid', { element(e) {
          const k = gal.kegiatan.find(x => normNama(x.nama) === judul), fs = k && per[sem] && per[sem][k.id];
          if (fs) e.prepend(fs.map(f => itemHtml(k.nama, f.kunci)).join(''), { html: true });
        } });
      const g2 = gal.kegiatan.filter(k => per[2][k.id]).map(k => ({ k, fotos: per[2][k.id] }));
      if (g2.length) rw.on('#page-galeri .sem-panel[data-sem="2"]', { element(e) { e.removeAttribute('data-empty'); e.setInnerContent(galeriPanelHtml(g2), { html: true }); } });
    }
    if (pb && pb.length) {
      rw.on('#updModal .updates-list', { element(e) { e.setInnerContent('\n' + pembaruanHtml(pb), { html: true }); } })
        .on('#updTitle time', { element(e) { e.setAttribute('datetime', pb[0].tanggal); e.setInnerContent(tglIndo(pb[0].tanggal)); } });
    }
    if (jm && jm.length) rw.on('#jumat-dinamis', { element(e) { e.setInnerContent(jumatHtml(jm), { html: true }); } });
    const out = rw.transform(res);
    const h = new Headers(out.headers); h.delete('etag'); h.set('Cache-Control', 'no-cache');
    return new Response(out.body, { status: out.status, headers: h });
  } catch { return res; }   // database bermasalah: tampilkan versi statis, web tetap hidup
}

const BATAS_BODY = 256 * 1024;
export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url), tulis = request.method === 'POST' || request.method === 'DELETE';
    if (pathname.startsWith('/api/admin/') && Number(request.headers.get('content-length') || 0) > BATAS_BODY) return amankan(json({ error: 'permintaan terlalu besar' }, 413), request);
    const res = await tangani(request, env, ctx);
    if (pathname.startsWith('/api/admin/') && tulis && res.ok && typeof caches !== 'undefined') ctx.waitUntil(caches.default.delete(KUNCI_CACHE).catch(() => {}));
    return amankan(res, request);
  }
};
async function tangani(request, env, ctx) {
    const url = new URL(request.url), { pathname } = url, m = request.method;
    if (pathname === '/' || pathname === '/index.html') return halamanUtama(request, env, ctx);
    if (pathname === '/api/config') return json({ publishableKey: env.CLERK_PUBLISHABLE_KEY || null });
    if (pathname === '/api/me') { const ok = await isAdmin(request, env); return json({ admin: ok }, ok ? 200 : 403); }
    if (pathname === '/api/kajian' && m === 'GET') {
      try { return json(await bacaKajian(env, url.searchParams.get('semester') === '2' ? 2 : 1)); }
      catch { return json({ error: 'database' }, 500); }
    }
    if (pathname === '/api/halaqah' && m === 'GET') {
      try { return json(await bacaHalaqah(env, url.searchParams.get('semester') === '2' ? 2 : 1)); }
      catch { return json({ error: 'database' }, 500); }
    }
    if (pathname === '/api/admin/halaqah') {
      if (!(await isAdmin(request, env))) return json({ error: 'ditolak' }, 403);
      try {
        if (m === 'POST') {
          const d = periksaHalaqah(await request.json().catch(() => ({})));
          return d ? json({ ok: true, id: await simpanHalaqah(env, d), label: d.label }) : json({ error: 'data tidak valid' }, 400);
        }
        if (m === 'DELETE') {
          const id = Number(url.searchParams.get('id'));
          if (!Number.isInteger(id)) return json({ error: 'id tidak valid' }, 400);
          await db(env).query('DELETE FROM halaqah_pekan WHERE id = $1', [id]);
          return json({ ok: true });
        }
      } catch (e) { return json({ error: 'database' }, 500); }
    }
    if (pathname === '/api/kegiatan' && m === 'GET') {
      try { return json({ kegiatan: (await bacaGaleri(env)).kegiatan }); } catch { return json({ error: 'database' }, 500); }
    }
    if (pathname === '/api/foto' && m === 'GET') {
      try {
        const s = url.searchParams.get('semester') === '2' ? 2 : 1, k = Number(url.searchParams.get('kegiatan'));
        return json({ foto: (await bacaGaleri(env)).foto.filter(f => f.semester === s && f.kegiatan_id === k) });
      } catch { return json({ error: 'database' }, 500); }
    }
    if (pathname === '/api/admin/kegiatan' && m === 'POST') {
      if (!(await isAdmin(request, env))) return json({ error: 'ditolak' }, 403);
      try {
        const b = await request.json().catch(() => ({})), nama = String(b.nama || '').replace(/[<>"]/g, '').trim().slice(0, 80);
        if (!nama || !KATEGORI[b.tag_kelas]) return json({ error: 'data tidak valid' }, 400);
        const r = await db(env).query('INSERT INTO kegiatan(nama, tag_kelas, tag_label, waktu, urut) VALUES ($1,$2,$3,$4,(SELECT COALESCE(MAX(urut),0)+1 FROM kegiatan)) ON CONFLICT (nama) DO NOTHING RETURNING id',
          [nama, b.tag_kelas, KATEGORI[b.tag_kelas], String(b.waktu || '').replace(/[<>"]/g, '').trim().slice(0, 30)]);
        return r.length ? json({ ok: true, id: r[0].id }) : json({ error: 'nama sudah ada' }, 409);
      } catch { return json({ error: 'database' }, 500); }
    }
    if (pathname === '/api/admin/foto') {
      if (!(await isAdmin(request, env))) return json({ error: 'ditolak' }, 403);
      try {
        if (m === 'POST') return url.searchParams.has('tanda') ? await tandaUnggah(env) : await catatFoto(request, env);
        if (m === 'DELETE') {
          const id = Number(url.searchParams.get('id'));
          if (!Number.isInteger(id)) return json({ error: 'id tidak valid' }, 400);
          const r = await db(env).query('DELETE FROM foto WHERE id = $1 RETURNING kunci', [id]);
          if (r.length) await hapusDiCloudinary(env, r[0].kunci).catch(() => {});
          return json({ ok: true });
        }
      } catch (e) { return json({ error: 'gagal' }, 500); }
    }
    if (pathname === '/api/pembaruan' && m === 'GET') {
      try { return json({ pembaruan: await bacaPembaruan(env, 60) }); } catch { return json({ error: 'database' }, 500); }
    }
    if (pathname === '/api/admin/pembaruan') {
      if (!(await isAdmin(request, env))) return json({ error: 'ditolak' }, 403);
      try {
        if (m === 'POST') {
          const d = periksaPembaruan(await request.json().catch(() => ({})));
          if (!d) return json({ error: 'data tidak valid' }, 400);
          const r = d.id
            ? await db(env).query('UPDATE pembaruan SET tanggal=$2, kategori=$3, isi=$4 WHERE id=$1 RETURNING id', [d.id, d.tanggal, d.kategori, d.isi])
            : await db(env).query('INSERT INTO pembaruan(tanggal,kategori,isi) VALUES ($1,$2,$3) RETURNING id', [d.tanggal, d.kategori, d.isi]);
          return json({ ok: true, id: r[0] && r[0].id });
        }
        if (m === 'DELETE') {
          const id = Number(url.searchParams.get('id'));
          if (!Number.isInteger(id)) return json({ error: 'id tidak valid' }, 400);
          await db(env).query('DELETE FROM pembaruan WHERE id = $1', [id]);
          return json({ ok: true });
        }
      } catch { return json({ error: 'database' }, 500); }
    }
    if (pathname === '/api/khotib' && m === 'GET') {
      try { return json({ jadwal: await bacaJadwalJumat(env) }); } catch { return json({ error: 'database' }, 500); }
    }
    if (pathname === '/api/admin/khotib') {
      if (!(await isAdmin(request, env))) return json({ error: 'ditolak' }, 403);
      try {
        if (m === 'GET') return json({ orang: await bacaSemuaKhotib(env) });
        if (m === 'POST') {
          const d = periksaKhotib(await request.json().catch(() => ({})));
          return d ? json({ ok: true, id: await simpanKhotib(env, d) }) : json({ error: 'data tidak valid (tanggal harus hari Jum\'at)' }, 400);
        }
        if (m === 'DELETE') {
          const id = Number(url.searchParams.get('id'));
          if (!Number.isInteger(id)) return json({ error: 'id tidak valid' }, 400);
          await db(env).query('DELETE FROM khotib WHERE id = $1', [id]);
          return json({ ok: true });
        }
      } catch { return json({ error: 'database' }, 500); }
    }
    if (pathname === '/api/admin/jumat/set' && m === 'POST') {
      if (!(await isAdmin(request, env))) return json({ error: 'ditolak' }, 403);
      try {
        const b = await request.json().catch(() => ({})), t = String(b.tanggal || ''), id = b.khotib_id == null ? null : Number(b.khotib_id);
        if (!jumatValid(t) || (id !== null && !Number.isInteger(id))) return json({ error: "tanggal harus hari Jum'at" }, 400);
        if (id === null) await db(env).query('DELETE FROM jadwal_jumat WHERE tanggal = $1', [t]);
        else await db(env).query('INSERT INTO jadwal_jumat(tanggal, khotib_id) VALUES ($1,$2) ON CONFLICT (tanggal) DO UPDATE SET khotib_id = EXCLUDED.khotib_id', [t, id]);
        return json({ ok: true });
      } catch { return json({ error: 'database' }, 500); }
    }
    if (pathname === '/api/admin/jumat/tukar' && m === 'POST') {
      if (!(await isAdmin(request, env))) return json({ error: 'ditolak' }, 403);
      try {
        const b = await request.json().catch(() => ({})), a = String(b.a || ''), z = String(b.b || '');
        if (!jumatValid(a) || !jumatValid(z) || a === z) return json({ error: "dua tanggal Jum'at yang berbeda diperlukan" }, 400);
        const ada = (await db(env).query('SELECT tanggal::text AS tanggal FROM jadwal_jumat WHERE tanggal IN ($1::date, $2::date)', [a, z])).map(r => r.tanggal);
        if (ada.length === 2) {      // saling menukar dalam satu pernyataan, jadi tidak ada keadaan setengah jadi
          await db(env).query(`WITH x AS (SELECT tanggal, khotib_id FROM jadwal_jumat WHERE tanggal IN ($1::date, $2::date))
            UPDATE jadwal_jumat j SET khotib_id = o.khotib_id FROM x o WHERE j.tanggal IN ($1::date, $2::date) AND o.tanggal <> j.tanggal`, [a, z]);
          return json({ ok: true, aksi: 'tukar' });
        }
        if (ada.length === 1) {      // salah satu tanggal kosong: khotibnya dipindahkan
          const dari = ada[0], ke = dari === a ? z : a;
          await db(env).query('UPDATE jadwal_jumat SET tanggal = $2::date WHERE tanggal = $1::date', [dari, ke]);
          return json({ ok: true, aksi: 'pindah' });
        }
        return json({ error: 'kedua tanggal belum ada jadwalnya' }, 400);
      } catch { return json({ error: 'database' }, 500); }
    }
    if (pathname === '/api/admin/jumat/catatan' && m === 'POST') {
      if (!(await isAdmin(request, env))) return json({ error: 'ditolak' }, 403);
      try {
        const b = await request.json().catch(() => ({})), t = String(b.tanggal || '');
        if (!jumatValid(t)) return json({ error: "tanggal harus hari Jum'at" }, 400);
        const r = await db(env).query('UPDATE jadwal_jumat SET catatan = $2 WHERE tanggal = $1::date RETURNING tanggal', [t, bersihCatatan(b.catatan)]);
        return r.length ? json({ ok: true }) : json({ error: 'tanggal itu belum ada jadwalnya' }, 400);
      } catch (e) { return json(butuhSql(e) ? PESAN_SQL : { error: 'database' }, 500); }
    }
    if (pathname === '/api/admin/jumat/impor' && m === 'POST') {
      if (!(await isAdmin(request, env))) return json({ error: 'ditolak' }, 403);
      try { const r = await imporJumat(env, await request.json().catch(() => ({}))); return json(r, r.error ? 400 : 200); }
      catch (e) { return json(butuhSql(e) ? PESAN_SQL : { error: 'database' }, 500); }
    }
    if (pathname === '/api/pengaturan' && m === 'GET') return Response.json(await bacaPengaturan(env), { headers: { 'Cache-Control': 'public, max-age=60' } });
    if (pathname === '/api/admin/pengaturan' && m === 'POST') {
      if (!(await isAdmin(request, env))) return json({ error: 'ditolak' }, 403);
      try {
        const d = periksaPengaturan(await request.json().catch(() => null));
        if (!d) return json({ error: 'nilai di luar batas (Hijriah -2 sampai 2, menit -15 sampai 15)' }, 400);
        await db(env).query("INSERT INTO pengaturan(kunci, nilai) VALUES ('waktu_shalat', $1::jsonb) ON CONFLICT (kunci) DO UPDATE SET nilai = EXCLUDED.nilai", [JSON.stringify(d)]);
        return json({ ok: true });
      } catch { return json({ error: 'database' }, 500); }
    }
    if (pathname === '/api/admin/kajian') {
      if (!(await isAdmin(request, env))) return json({ error: 'ditolak' }, 403);
      try {
        if (m === 'POST') {
          const d = periksa(await request.json().catch(() => ({})));
          return d ? json({ ok: true, id: await simpanKajian(env, d), label: d.label }) : json({ error: 'data tidak valid' }, 400);
        }
        if (m === 'DELETE') {
          const id = Number(url.searchParams.get('id'));
          if (!Number.isInteger(id)) return json({ error: 'id tidak valid' }, 400);
          await db(env).query('DELETE FROM kajian_pekan WHERE id = $1', [id]);
          return json({ ok: true });
        }
      } catch (e) { return json({ error: 'database' }, 500); }
    }
    return env.ASSETS.fetch(request);
}
