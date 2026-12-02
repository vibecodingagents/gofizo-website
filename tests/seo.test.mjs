import assert from 'node:assert/strict';
import test from 'node:test';
import { createSitemapParts, escapeXml, redirectTarget, renderSitemap, renderSitemapIndex, robotsText } from '../lib/seo-routing.ts';

const origin = 'https://www.gofizo.com';

test('legacy paths redirect once while query parameters survive', () => {
  for (const [path, expected] of [
    ['/home', '/'], ['/home/', '/'], ['/contact-us', '/contact/'],
    ['/contact-us/', '/contact/'], ['/about', '/company/'], ['/services/seo', '/services/seo/'],
  ]) {
    const target = redirectTarget(new URL(`${path}?source=example`, origin));
    assert.equal(target, `${origin}${expected}?source=example`);
    assert.equal(redirectTarget(new URL(target)), undefined);
  }
});

test('file and API routes are not turned into HTML trailing-slash redirects', () => {
  for (const path of ['/', '/api/contact', '/api/contact/', '/robots.txt', '/sitemap-index.xml', '/sitemaps/core.xml', '/_astro/app.js', '/images/share.svg']) {
    assert.equal(redirectTarget(new URL(path, origin)), undefined, path);
  }
});

test('preview sitemaps are empty and production includes reviewed cities only', () => {
  const options = {
    siteUrl: origin,
    corePaths: ['/', '/services/seo/', '/services/seo/'],
    cityCandidates: [
      { path: '/locations/canada/ontario/toronto/', indexable: true },
      { path: '/locations/uk/england/london/', indexable: false },
    ],
  };
  const preview = createSitemapParts({ ...options, preview: true });
  assert.equal(preview.size, 0);
  assert.equal(renderSitemapIndex(preview, origin).includes('<sitemap>'), false);
  const production = createSitemapParts({ ...options, preview: false });
  assert.equal(production.get('core').length, 2);
  assert.equal(production.get('cities-1').length, 1);
  assert.ok(renderSitemap(production.get('cities-1')).includes('/toronto/'));
  assert.equal(renderSitemap(production.get('cities-1')).includes('/london/'), false);
});

test('sitemap shards retain all eligible URLs without duplicating or overflowing a chunk', () => {
  const parts = createSitemapParts({
    siteUrl: origin, preview: false, corePaths: ['/'], chunkSize: 2,
    cityCandidates: Array.from({ length: 5 }, (_, i) => ({ path: `/locations/usa/california/place-${i}/`, indexable: true })),
  });
  assert.deepEqual(Array.from(parts.keys()), ['core', 'cities-1', 'cities-2', 'cities-3']);
  assert.deepEqual(['cities-1', 'cities-2', 'cities-3'].map(key => parts.get(key).length), [2, 2, 1]);
  assert.throws(() => createSitemapParts({ siteUrl: origin, preview: false, corePaths: ['//attacker.example/'], cityCandidates: [] }));
});

test('XML output escapes URL characters and does not invent modification dates', () => {
  assert.equal(escapeXml('&<>"\''), '&amp;&lt;&gt;&quot;&apos;');
  const xml = renderSitemap([{ loc: `${origin}/locations/usa/?page=2&sort=name` }]);
  assert.ok(xml.includes('?page=2&amp;sort=name'));
  assert.equal(xml.includes('<lastmod>'), false);
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
});

test('robots advertises the canonical production sitemap and allows noindex pages to be crawled', () => {
  const production = robotsText(origin, false);
  assert.ok(production.includes(`Sitemap: ${origin}/sitemap-index.xml`));
  assert.equal(production.includes('Disallow: /locations/'), false);
  const preview = robotsText(origin, true);
  assert.equal(preview.includes('Sitemap:'), false);
  assert.ok(preview.includes('Allow: /'));
});
