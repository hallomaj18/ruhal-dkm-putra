// Memastikan permintaan datang dari akun admin (verifikasi token sesi Clerk).
const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const json = s => JSON.parse(new TextDecoder().decode(bytes(s)));
export const issuerFrom = pk => 'https://' + atob(pk.split('_')[2]).replace(/\$$/, '');

export async function isAdmin(request, env) {
  try {
    const token = (request.headers.get('Authorization') || '').replace(/^Bearer /, '');
    const [h, p, sig] = token.split('.');
    const head = json(h), claim = json(p), iss = issuerFrom(env.CLERK_PUBLISHABLE_KEY);
    const now = Date.now() / 1000;
    if (head.alg !== 'RS256' || claim.iss !== iss) return false;
    if (!(claim.exp > now) || claim.nbf > now + 5) return false;
    if (claim.azp && claim.azp !== new URL(request.url).origin) return false;
    if (!env.ADMIN_USER_ID || claim.sub !== env.ADMIN_USER_ID) return false;
    const { keys } = await (await fetch(iss + '/.well-known/jwks.json')).json();
    const jwk = keys.find(k => k.kid === head.kid);
    if (!jwk) return false;
    const alg = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
    const key = await crypto.subtle.importKey('jwk', jwk, alg, false, ['verify']);
    return await crypto.subtle.verify(alg, key, bytes(sig), new TextEncoder().encode(h + '.' + p));
  } catch { return false; }
}
