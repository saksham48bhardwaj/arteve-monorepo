import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

const PUBLIC_PAGES = new Set([
  '/welcome', '/login', '/reset-password', '/terms', '/privacy',
  '/manifest.json', '/robots.txt', '/sitemap.xml', '/sw.js',
  '/favicon.ico', '/opengraph-image', '/twitter-image', '/icon', '/apple-icon',
]);

function isPublic(pathname: string) {
  return PUBLIC_PAGES.has(pathname)
    || pathname === '/auth'
    || pathname.startsWith('/auth/')
    || pathname.startsWith('/icons/')
    || pathname.startsWith('/images/')
    || /^\/(?:workbox|fallback)-[a-zA-Z0-9.-]+\.js$/.test(pathname)
    || /^\/[^/]+\.(?:png|jpe?g|svg|webp|avif|ico|woff2?|ttf)$/i.test(pathname);
}

export async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname;
  // Public marketing, legal and install resources don't need an Auth request.
  if (isPublic(pathname)) return NextResponse.next({ request: req });

  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll(cookies) {
          for (const { name, value } of cookies) req.cookies.set(name, value);
          res = NextResponse.next({ request: req });
          for (const { name, value, options } of cookies) {
            res.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  // Unlike getSession(), getUser() verifies the session against Auth.
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) {
    const redirectUrl = new URL(pathname === '/' ? '/welcome' : '/login', req.url);
    if (pathname === '/') {
      // Preserve ordinary campaign attribution, never arbitrary auth parameters.
      for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
        const value = req.nextUrl.searchParams.get(key);
        if (value && value.length <= 150) redirectUrl.searchParams.set(key, value);
      }
    } else {
      redirectUrl.searchParams.set('redirectedFrom', pathname);
    }
    const redirect = NextResponse.redirect(redirectUrl);
    for (const cookie of res.cookies.getAll()) redirect.cookies.set(cookie);
    redirect.headers.set('Cache-Control', 'private, no-store');
    return redirect;
  }

  res.headers.set('Cache-Control', 'private, no-store');
  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
