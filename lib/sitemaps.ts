import { services, aiServices } from './services';
import { resources } from './resources';
import { COUNTRIES, cities, regionsFor } from './locations';
import { getIndexableCityIds, isCityIndexable } from './editorial';
import { isPreview, site } from './site';
import { createSitemapParts } from './seo-routing';

const cityById = new Map(cities.map(city => [city.id, city]));
const corePaths = [
  '/', '/services/', '/company/', '/team/', '/contact/', '/locations/', '/locations/top-cities/', '/resources/',
  ...services.map(service => service.url),
  ...aiServices.map(service => service.url),
  ...resources.map(resource => resource.url),
  ...COUNTRIES.flatMap(country => [
    `/locations/${country.slug}/`,
    ...regionsFor(country.slug).map(region => `/locations/${country.slug}/${region.slug}/`),
  ]),
];

/** Content and geography are bundled snapshots; a new review is published with a new build. */
export function getSitemapParts() {
  return createSitemapParts({
    siteUrl: site.url,
    preview: isPreview,
    corePaths,
    cityCandidates: getIndexableCityIds().flatMap(id => {
      const city = cityById.get(id);
      return city ? [{ path: city.url, indexable: isCityIndexable(id) }] : [];
    }),
  });
}

export const xmlHeaders = {
  'Content-Type': 'application/xml; charset=utf-8',
  'Cache-Control': isPreview ? 'no-store' : 'public, max-age=300',
  'X-Content-Type-Options': 'nosniff',
};
