import type { APIRoute } from 'astro';
import { isPreview, site } from '@gofizo/site';
import { robotsText } from '@gofizo/seo-routing';

export const prerender = false;
export const GET: APIRoute = () => new Response(robotsText(site.url, isPreview), {
  headers: {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': isPreview ? 'no-store' : 'public, max-age=300',
    'X-Content-Type-Options': 'nosniff',
  },
});
