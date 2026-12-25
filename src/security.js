// Header keamanan untuk semua respons dari Worker. File statis memakai berkas _headers dengan isi yang sama.
const UMUM = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(self), payment=(), usb=(), interest-cohort=()',
  'X-Frame-Options': 'DENY',
  'Strict-Transport-Security': 'max-age=31536000'
};
// Web publik: hanya boleh memuat dari diri sendiri, Cloudinary (gambar dan video), dan Google Fonts.
export const CSP_PUBLIK = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob: https://res.cloudinary.com; media-src https://res.cloudinary.com; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
// Halaman admin memuat skrip login Clerk dari domain Clerk, jadi hanya dikunci pada hal yang pasti aman.
export const CSP_ADMIN = "object-src 'none'; base-uri 'self'; frame-ancestors 'none'";
const CSP_API = "default-src 'none'; frame-ancestors 'none'";

export function amankan(res, request) {
  const { pathname, protocol } = new URL(request.url);
  const h = new Headers(res.headers);
  for (const [k, v] of Object.entries(UMUM)) { if (k === 'Strict-Transport-Security' && protocol !== 'https:') continue; h.set(k, v); }
  if (pathname === '/admin' || pathname === '/admin.html') { h.set('Content-Security-Policy', CSP_ADMIN); h.set('Cache-Control', 'no-store'); h.set('X-Robots-Tag', 'noindex'); }
  else if (pathname.startsWith('/api/')) h.set('Content-Security-Policy', CSP_API);
  else if (pathname === '/' || pathname === '/index.html' || pathname === '/hallomaj.html') h.set('Content-Security-Policy', CSP_PUBLIK);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}
