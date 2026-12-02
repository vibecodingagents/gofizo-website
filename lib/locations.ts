import rawCities from "../data/cities.json";

/**
 * Server-confined by import discipline: use only in Astro .astro frontmatter
 * or server endpoints. Never import into browser scripts or hydrated islands.
 * Keep this file in the project-root lib/ directory beside ../data/.
 */
export type CountrySlug = "usa" | "uk" | "canada";

export interface City {
  id: number;
  name: string;
  ascii: string;
  country: CountrySlug;
  countryName: string;
  regionCode: string;
  region: string;
  regionSlug: string;
  slug: string;
  lat: number;
  lon: number;
  timezone: string;
  population: number;
  url: string;
}

export interface Country {
  slug: CountrySlug;
  name: string;
  code: "US" | "GB" | "CA";
  currency: "USD" | "GBP" | "CAD";
  locale: "en-US" | "en-GB" | "en-CA";
  count: number;
}

export interface Region {
  name: string;
  slug: string;
  count: number;
}

type CompactCity = [
  number, "US" | "GB" | "CA", string, string, string, string,
  number, number, string, number, string,
];

const countryDefinitions: Omit<Country, "count">[] = [
  { slug: "usa", name: "United States", code: "US", currency: "USD", locale: "en-US" },
  { slug: "uk", name: "United Kingdom", code: "GB", currency: "GBP", locale: "en-GB" },
  { slug: "canada", name: "Canada", code: "CA", currency: "CAD", locale: "en-CA" },
];

const definitionByCode = new Map(countryDefinitions.map((country) => [country.code, country]));
const collator = new Intl.Collator("en", { sensitivity: "base", numeric: true });

export const LOCATION_DATA_SCOPE =
  "Cities, towns and administrative locations in the GeoNames cities500 extract: places above 500 population or qualifying administrative seats. This is not an exhaustive legal register of every city, town or village.";

export const LOCATION_DATA_SOURCE = {
  name: "GeoNames",
  url: "https://www.geonames.org/",
  license: "CC BY 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  attribution: "Geographic data: GeoNames, licensed under CC BY 4.0. Filtered and reformatted for this directory.",
} as const;

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "location";
}

function rankCities(a: City, b: City): number {
  return b.population - a.population
    || collator.compare(a.name, b.name)
    || collator.compare(a.region, b.region)
    || a.country.localeCompare(b.country)
    || a.id - b.id;
}

const baseSlugCounts = new Map<string, number>();
const pendingCities = (rawCities as unknown as CompactCity[]).map((row) => {
  const definition = definitionByCode.get(row[1]);
  if (!definition) throw new Error(`Unsupported location country: ${row[1]}`);
  const regionSlug = slugify(row[5] || row[4]);
  const baseSlug = slugify(row[3] || row[2]);
  const baseKey = `${definition.slug}/${regionSlug}/${baseSlug}`;
  baseSlugCounts.set(baseKey, (baseSlugCounts.get(baseKey) ?? 0) + 1);
  return {
    id: row[0], name: row[2], ascii: row[3], country: definition.slug,
    countryName: definition.name, regionCode: row[4], region: row[5],
    regionSlug, slug: baseSlug, lat: row[6], lon: row[7],
    timezone: row[8], population: row[9], baseKey,
  };
});

/** Population descending, then name; collisions receive an ID suffix on every member. */
export const cities: City[] = pendingCities.map(({ baseKey, ...city }) => {
  const slug = (baseSlugCounts.get(baseKey) ?? 0) > 1 ? `${city.slug}-${city.id}` : city.slug;
  return { ...city, slug, url: `/locations/${city.country}/${city.regionSlug}/${slug}/` };
}).sort(rankCities);

export const COUNTRIES: Country[] = countryDefinitions.map((country) => ({
  ...country,
  count: cities.reduce((count, city) => count + Number(city.country === country.slug), 0),
}));

const cityByRoute = new Map(cities.map((city) => [
  `${city.country}/${city.regionSlug}/${city.slug}`,
  city,
]));

if (cityByRoute.size !== cities.length) {
  throw new Error("Location directory contains a URL collision; inspect the source before publishing.");
}

const byCountry = new Map<CountrySlug, City[]>(COUNTRIES.map((country) => [
  country.slug,
  cities.filter((city) => city.country === country.slug),
]));

const byRegion = new Map<string, City[]>();
const regionMaps = new Map<CountrySlug, Map<string, Region>>();
for (const city of cities) {
  const key = `${city.country}/${city.regionSlug}`;
  const regionalCities = byRegion.get(key) ?? [];
  regionalCities.push(city);
  byRegion.set(key, regionalCities);
  const countryRegions = regionMaps.get(city.country) ?? new Map<string, Region>();
  const region = countryRegions.get(city.regionSlug) ?? { name: city.region, slug: city.regionSlug, count: 0 };
  region.count += 1;
  countryRegions.set(city.regionSlug, region);
  regionMaps.set(city.country, countryRegions);
}

const sortedRegions = new Map<CountrySlug, Region[]>(COUNTRIES.map((country) => [
  country.slug,
  Array.from(regionMaps.get(country.slug)?.values() ?? []).sort((a, b) => collator.compare(a.name, b.name)),
]));

function normalizeCountry(value: string): CountrySlug | undefined {
  switch (value.toLowerCase().trim()) {
    case "usa": case "us": case "united-states": return "usa";
    case "uk": case "gb": case "united-kingdom": return "uk";
    case "canada": case "ca": return "canada";
    default: return undefined;
  }
}

/** Regions are returned alphabetically, with a complete count for each. */
export function regionsFor(country: string): Region[] {
  const normalized = normalizeCountry(country);
  return normalized ? [...(sortedRegions.get(normalized) ?? [])] : [];
}

/** Cities are returned in population/name order. Unknown countries or regions return []. */
export function citiesFor(country: string, regionSlug?: string): City[] {
  const normalized = normalizeCountry(country);
  if (!normalized) return [];
  return [...(regionSlug
    ? byRegion.get(`${normalized}/${regionSlug.toLowerCase().trim()}`) ?? []
    : byCountry.get(normalized) ?? [])];
}

const cityById = new Map(cities.map(city => [city.id, city]));
export function getCityById(id: number): City | undefined {
  return cityById.get(id);
}

export function getCity(country: string, regionSlug: string, slug: string): City | undefined {
  const normalized = normalizeCountry(country);
  return normalized
    ? cityByRoute.get(`${normalized}/${regionSlug.toLowerCase()}/${slug.toLowerCase()}`)
    : undefined;
}

function positiveInteger(value: number | string | undefined, fallback: number, maximum: number): number {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.max(1, Math.min(Math.floor(parsed), maximum)) : fallback;
}

const radians = Math.PI / 180;

/** Nearest locations by great-circle distance. Nearby border cities may be in another country. */
export function nearbyCities(city: City, limit = 6): City[] {
  const count = positiveInteger(limit, 6, 24);
  const near: { city: City; distance: number }[] = [];
  const lat1 = city.lat * radians;
  const cosLat1 = Math.cos(lat1);
  for (const other of cities) {
    if (other.id === city.id) continue;
    const deltaLat = (other.lat - city.lat) * radians;
    const deltaLon = (other.lon - city.lon) * radians;
    const haversine = Math.sin(deltaLat / 2) ** 2
      + cosLat1 * Math.cos(other.lat * radians) * Math.sin(deltaLon / 2) ** 2;
    // The monotonic haversine value is sufficient for nearest-neighbor ordering.
    const distance = Math.min(1, Math.max(0, haversine));
    if (near.length < count || distance <= near[near.length - 1].distance) {
      near.push({ city: other, distance });
      near.sort((a, b) => a.distance - b.distance || rankCities(a.city, b.city));
      if (near.length > count) near.pop();
    }
  }
  return near.map((entry) => entry.city);
}

function searchText(value: string): string {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

const searchIndex = new Map(cities.map((city) => [
  city.id,
  searchText(`${city.name} ${city.ascii} ${city.region} ${city.regionCode} ${city.countryName} ${city.country}`),
]));

export interface CitySearchOptions {
  country?: string;
  q?: string;
  region?: string;
  page?: number | string;
  perPage?: number | string;
}

export interface CitySearchResult {
  items: City[];
  total: number;
  pages: number;
  page: number;
}

/** Search is accent-insensitive and preserves the stable population/name ranking. */
export function searchCities(options: CitySearchOptions = {}): CitySearchResult {
  const perPage = positiveInteger(options.perPage, 24, 100);
  const query = searchText((options.q ?? "").trim().slice(0, 200));
  const terms = query.split(/\s+/).filter(Boolean);
  let candidates = options.country ? citiesFor(options.country, options.region) : cities;
  if (!options.country && options.region) {
    candidates = candidates.filter((city) => city.regionSlug === options.region?.toLowerCase().trim());
  }
  if (terms.length) {
    candidates = candidates.filter((city) => {
      const text = searchIndex.get(city.id) ?? "";
      return terms.every((term) => text.includes(term));
    });
  }
  const total = candidates.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const page = positiveInteger(options.page, 1, pages);
  return { items: candidates.slice((page - 1) * perPage, page * perPage), total, pages, page };
}
