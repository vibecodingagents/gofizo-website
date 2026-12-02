/** Small pure helpers shared by HTTP routes and focused SEO tests. */
export function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
  }[character]!));
}

export function redirectTarget(input: URL): string | undefined {
  const url = new URL(input);
  const legacy: Record<string, string> = {
    '/home': '/', '/home/': '/',
    '/contact-us': '/contact/', '/contact-us/': '/contact/',
    '/about': '/company/', '/about/': '/company/',
  };
  if (legacy[url.pathname]) {
    url.pathname = legacy[url.pathname];
  } else {
    const isApi = url.pathname === '/api' || url.pathname.startsWith('/api/');
    const looksLikeFile = /\/[^/]*\.[^/]+\/?$/.test(url.pathname);
    if (isApi || looksLikeFile || url.pathname.endsWith('/')) return undefined;
    url.pathname += '/';
  }
  return url.href === input.href ? undefined : url.href;
}

export interface SitemapEntry { loc: string }
export interface CitySitemapCandidate { path: string; indexable: boolean }
export interface SitemapOptions {
  siteUrl: string;
  preview: boolean;
  corePaths: readonly string[];
  cityCandidates: readonly CitySitemapCandidate[];
  chunkSize?: number;
}

function canonicalEntry(path: string, origin: string): SitemapEntry {
  if (!path.startsWith('/') || path.startsWith('//')) throw new Error('Sitemap paths must be local canonical paths.');
  const url = new URL(path, origin);
  if (url.origin !== origin || url.hash) throw new Error('Invalid sitemap origin or fragment.');
  return { loc: url.href };
}

export function createSitemapParts(options: SitemapOptions): Map<string, SitemapEntry[]> {
  const parts = new Map<string, SitemapEntry[]>();
  if (options.preview) return parts;
  const origin = new URL(options.siteUrl).origin;
  const chunkSize = options.chunkSize ?? 5_000;
  if (!Number.isInteger(chunkSize) || chunkSize < 1 || chunkSize > 50_000) throw new Error('Invalid sitemap chunk size.');
  const seen = new Set<string>();
  const unique = (paths: readonly string[]) => paths.map(path => canonicalEntry(path, origin)).filter(entry => {
    if (seen.has(entry.loc)) return false;
    seen.add(entry.loc);
    return true;
  });
  const core = unique(options.corePaths);
  if (core.length) parts.set('core', core);
  const locations = unique(options.cityCandidates.filter(city => city.indexable).map(city => city.path));
  for (let offset = 0; offset < locations.length; offset += chunkSize) {
    parts.set(`cities-${Math.floor(offset / chunkSize) + 1}`, locations.slice(offset, offset + chunkSize));
  }
  return parts;
}

export function renderSitemap(entries: readonly SitemapEntry[]): string {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.map(entry => `\n  <url><loc>${escapeXml(entry.loc)}</loc></url>`).join('')}\n</urlset>\n`;
}

export function renderSitemapIndex(parts: ReadonlyMap<string, SitemapEntry[]>, siteUrl: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Array.from(parts.keys()).map(part => `\n  <sitemap><loc>${escapeXml(new URL(`/sitemaps/${part}.xml`, siteUrl).href)}</loc></sitemap>`).join('')}\n</sitemapindex>\n`;
}

export function robotsText(siteUrl: string, preview: boolean): string {
  const header = preview ? '# Preview responses carry noindex directives. Crawling is allowed so they can be read.\n' : '';
  return `${header}User-agent: *\nAllow: /\nDisallow: /api/\n${preview ? '' : `\nSitemap: ${new URL('/sitemap-index.xml', siteUrl).href}\n`}`;
}
