import { isAdmin } from '../functions/_lib/auth.js';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/config') return Response.json({ publishableKey: env.CLERK_PUBLISHABLE_KEY || null });
    if (pathname === '/api/me') {
      const ok = await isAdmin(request, env);
      return Response.json({ admin: ok }, { status: ok ? 200 : 403, headers: { 'Cache-Control': 'no-store' } });
    }
    return env.ASSETS.fetch(request);
  }
};
