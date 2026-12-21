import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC_PATHS = ['/api/auth/start', '/api/auth/callback', '/favicon.ico'];
const PUBLIC_PREFIXES = ['/_next/', '/fonts/', '/icons/', '/logos/', '/marks/'];

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const isPublic = PUBLIC_PATHS.includes(pathname) || PUBLIC_PREFIXES.some((p) => pathname.startsWith(p));
  if (isPublic || req.cookies.has('ig_session')) return NextResponse.next();

  if (pathname.startsWith('/api/')) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });

  const start = new URL('/api/auth/start', req.url);
  start.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(start);
}

export const config = { matcher: '/:path*' };
