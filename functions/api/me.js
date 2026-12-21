import { isAdmin } from '../_lib/auth.js';
export async function onRequestGet({ request, env }) {
  const ok = await isAdmin(request, env);
  return Response.json({ admin: ok }, { status: ok ? 200 : 403, headers: { 'Cache-Control': 'no-store' } });
}
