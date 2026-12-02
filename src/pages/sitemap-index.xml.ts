import type { APIRoute } from 'astro';
import { getSitemapParts, xmlHeaders } from '@gofizo/sitemaps';
import { renderSitemapIndex } from '@gofizo/seo-routing';
import { site } from '@gofizo/site';

export const prerender = false;
export const GET: APIRoute = () => new Response(renderSitemapIndex(getSitemapParts(), site.url), { headers: xmlHeaders });
