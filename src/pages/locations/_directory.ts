import { COUNTRIES, nearbyCities, type City, type Country, type CountrySlug } from "@gofizo/locations";

const aliases: Record<string, CountrySlug> = { usa: "usa", us: "usa", "united-states": "usa", uk: "uk", gb: "uk", "united-kingdom": "uk", canada: "canada", ca: "canada" };

export function countryFor(value: string | undefined): Country | undefined {
  const slug = aliases[(value ?? "").toLowerCase().trim()];
  return COUNTRIES.find((country) => country.slug === slug);
}

export function browseState(url: URL, basePath: string, count: number) {
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 80);
  const rawPage = url.searchParams.get("page");
  const number = Number(rawPage ?? 1);
  const pages = Math.max(1, Math.ceil(count / 24));
  const page = Number.isFinite(number) ? Math.max(1, Math.min(Math.floor(number), pages)) : 1;
  const parameters = new URLSearchParams();
  if (q) parameters.set("q", q);
  if (page > 1) parameters.set("page", String(page));
  const query = parameters.toString();
  const canonicalPath = `${basePath}${query ? `?${query}` : ""}`;
  return { q, page, pages, canonicalPath, normalizePage: !q && rawPage !== null && rawPage !== String(page) };
}

// Worker-isolate cache: at most 256 six-location lists, never the full city-by-city matrix.
const nearbyCache = new Map<number, City[]>();
export function nearbyFor(city: City): City[] {
  const cached = nearbyCache.get(city.id);
  if (cached) {
    nearbyCache.delete(city.id);
    nearbyCache.set(city.id, cached);
    return cached;
  }
  const nearby = nearbyCities(city, 6);
  nearbyCache.set(city.id, nearby);
  if (nearbyCache.size > 256) {
    const oldest = nearbyCache.keys().next().value;
    if (oldest !== undefined) nearbyCache.delete(oldest);
  }
  return nearby;
}
