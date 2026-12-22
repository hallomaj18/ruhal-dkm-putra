import { neon } from '@neondatabase/serverless';
import { isAdmin } from '../functions/_lib/auth.js';
import { rowsHtml, labelPekan, labelHalaqah, halaqahHtml, panelHtml, KELAS } from './render.js';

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

async function halamanUtama(request, env) {
  const res = await env.ASSETS.fetch(request);
  try {
    const [k1, h1, k2, h2] = await Promise.race([
      Promise.all([bacaKajian(env, 1), bacaHalaqah(env, 1), bacaKajian(env, 2), bacaHalaqah(env, 2)]),
      new Promise((_, no) => setTimeout(() => no(new Error('lambat')), 3000))
    ]);
    const rw = new HTMLRewriter(), P = '#page-kehadiran .sem-panel[data-sem="1"] ';
    if (k1.weeks.length) rw.on(P + 'table.heat tbody', { element(e) { e.setInnerContent('\n          ' + rowsHtml(k1.weeks) + '\n        ', { html: true }); } });
    if (h1.weeks.length) { let awal = true; rw.on(P + 'details.halaqah-period', { element(e) { if (awal) { awal = false; e.replace(halaqahHtml(h1.weeks), { html: true }); } else e.remove(); } }); }
    if (k2.weeks.length || h2.weeks.length) rw.on('#page-kehadiran .sem-panel[data-sem="2"]', { element(e) { e.removeAttribute('data-empty'); e.setInnerContent(panelHtml(k2.weeks, h2.weeks), { html: true }); } });
    const out = rw.transform(res);
    const h = new Headers(out.headers); h.delete('etag'); h.set('Cache-Control', 'no-cache');
    return new Response(out.body, { status: out.status, headers: h });
  } catch { return res; }   // database bermasalah: tampilkan versi statis, web tetap hidup
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url), { pathname } = url, m = request.method;
    if (pathname === '/' || pathname === '/index.html') return halamanUtama(request, env);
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
          return d ? json({ ok: true, id: await simpanHalaqah(env, d) }) : json({ error: 'data tidak valid' }, 400);
        }
        if (m === 'DELETE') {
          const id = Number(url.searchParams.get('id'));
          if (!Number.isInteger(id)) return json({ error: 'id tidak valid' }, 400);
          await db(env).query('DELETE FROM halaqah_pekan WHERE id = $1', [id]);
          return json({ ok: true });
        }
      } catch (e) { return json({ error: 'database' }, 500); }
    }
    if (pathname === '/api/admin/kajian') {
      if (!(await isAdmin(request, env))) return json({ error: 'ditolak' }, 403);
      try {
        if (m === 'POST') {
          const d = periksa(await request.json().catch(() => ({})));
          return d ? json({ ok: true, id: await simpanKajian(env, d) }) : json({ error: 'data tidak valid' }, 400);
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
};
