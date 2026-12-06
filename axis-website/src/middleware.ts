import { NextResponse, type NextRequest } from 'next/server';
import { defaultLocale, isLocale, type Locale } from '@/i18n/config';

/** French-speaking countries default to French regardless of browser language. */
const FRENCH_SPEAKING_COUNTRIES = new Set(['FR', 'BE', 'CH', 'LU', 'MC', 'CA']);

function localeFromRequest(request: NextRequest): Locale {
  const country = request.headers.get('x-vercel-ip-country');
  if (country && FRENCH_SPEAKING_COUNTRIES.has(country)) return 'fr';

  const acceptLanguage = request.headers.get('accept-language') ?? '';
  if (country && !FRENCH_SPEAKING_COUNTRIES.has(country) && /^en/i.test(acceptLanguage)) {
    return 'en';
  }
  if (!country && /^en/i.test(acceptLanguage)) return 'en';

  return defaultLocale;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const [, maybeLocale] = pathname.split('/');
  if (isLocale(maybeLocale)) return NextResponse.next();

  const locale = localeFromRequest(request);
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    /*
     * Only paths without a language run this: static files (images, data,
     * icons…), API routes and every /fr… or /en… page skip it entirely, so
     * pages are served straight from the static build.
     */
    '/((?!_next|api|images|logos|icons|fonts|data|favicon.ico|apple-touch-icon.png|fr/|fr$|en/|en$).*)',
  ],
};
