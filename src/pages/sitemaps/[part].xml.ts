import type { APIRoute } from 'astro';
import { getSitemapParts, xmlHeaders } from '@gofizo/sitemaps';
import { renderSitemap } from '@gofizo/seo-routing';

export const prerender = false;
export const GET: APIRoute = ({ params }) => {
  const entries = getSitemapParts().get(params.part ?? '');
  if (!entries) return new Response('Sitemap not found.', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
  return new Response(renderSitemap(entries), { headers: xmlHeaders });
};
