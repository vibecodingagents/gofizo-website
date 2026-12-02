import { defineMiddleware } from 'astro:middleware';
import { isPreview } from '@gofizo/site';
import { redirectTarget } from '@gofizo/seo-routing';

export const onRequest = defineMiddleware(async (context, next) => {
  const target = ['GET', 'HEAD'].includes(context.request.method) ? redirectTarget(context.url) : undefined;
  const response = target
    ? new Response(null, { status: 301, headers: { Location: target } })
    : await next();
  // Clone to cover responses with immutable headers, including redirects.
  const headers = new Headers(response.headers);
  if (isPreview || response.status >= 400 || context.url.pathname.startsWith('/api/')) {
    headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
});
