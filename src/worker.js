import { neon } from '@neondatabase/serverless';
import { isAdmin } from '../functions/_lib/auth.js';
import { rowsHtml, labelPekan, KELAS } from './render.js';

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

async function halamanUtama(request, env) {
  const res = await env.ASSETS.fetch(request);
  try {
    const kosong = Symbol();
    const [s1] = await Promise.race([
      Promise.all([bacaKajian(env, 1)]),
      new Promise((_, no) => setTimeout(() => no(kosong), 3000))
    ]);
    if (!s1.weeks.length) return res;
    const out = new HTMLRewriter()
      .on('#page-kehadiran .sem-panel[data-sem="1"] table.heat tbody', { element(e) { e.setInnerContent('\n          ' + rowsHtml(s1.weeks) + '\n        ', { html: true }); } })
      .transform(res);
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
