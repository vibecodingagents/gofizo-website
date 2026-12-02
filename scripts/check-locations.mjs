/** Data/routing gate for the location directory; no application or network required. */
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";

const sourceUrl = new URL("../lib/locations.ts", import.meta.url);
const require = createRequire(sourceUrl);
const ts = require("typescript");
const source = fs.readFileSync(sourceUrl, "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
});
const localModule = { exports: {} };
new Function("require", "module", "exports", outputText)(require, localModule, localModule.exports);
const { cities, COUNTRIES, regionsFor, citiesFor, getCity, nearbyCities, searchCities, slugify } = localModule.exports;
const notes = JSON.parse(fs.readFileSync(new URL("../data/city-data-notes.json", import.meta.url), "utf8"));

assert.equal(cities.length, notes.record_count);
assert.equal(new Set(cities.map((city) => city.id)).size, cities.length, "GeoNames IDs must be unique");
assert.equal(new Set(cities.map((city) => city.url)).size, cities.length, "City URLs must be unique");
assert.equal(COUNTRIES.reduce((n, country) => n + country.count, 0), cities.length);
for (const country of COUNTRIES) {
  assert.equal(country.count, notes.country_counts[country.code]);
  assert.equal(citiesFor(country.slug).length, country.count);
  assert.equal(regionsFor(country.slug).reduce((n, region) => n + region.count, 0), country.count);
}
assert.equal(regionsFor("usa").length, 51);
assert.equal(regionsFor("uk").length, 4);
assert.equal(regionsFor("canada").length, 13);

const baseGroups = new Map();
for (const city of cities) {
  assert.match(city.url, /^\/locations\/(usa|uk|canada)\/[a-z0-9-]+\/[a-z0-9-]+\/$/);
  assert.equal(getCity(city.country, city.regionSlug, city.slug)?.id, city.id);
  assert.ok(city.lat >= -90 && city.lat <= 90 && city.lon >= -180 && city.lon <= 180);
  assert.ok(city.population >= 0 && city.timezone && city.region);
  const base = `${city.country}/${city.regionSlug}/${slugify(city.ascii || city.name)}`;
  const group = baseGroups.get(base) ?? [];
  group.push(city);
  baseGroups.set(base, group);
}
const duplicatedGroups = Array.from(baseGroups.values()).filter((group) => group.length > 1);
for (const group of duplicatedGroups) {
  for (const city of group) assert.equal(city.slug, `${slugify(city.ascii || city.name)}-${city.id}`);
}
for (const timezone of new Set(cities.map((city) => city.timezone))) {
  assert.doesNotThrow(() => new Intl.DateTimeFormat("en", { timeZone: timezone }).format(new Date()));
}

const london = getCity("uk", "england", "london");
assert.equal(london?.id, 2643743);
assert.ok(searchCities({ country: "canada", q: "Montreal" }).items.some((city) => city.name === "Montréal"));
assert.equal(searchCities({ country: "uk", q: "London" }).items[0].id, london.id);
assert.equal(searchCities({ country: "invalid" }).total, 0);
assert.equal(searchCities({ q: "there-is-no-such-city-785769" }).items.length, 0);
assert.equal(searchCities({ country: "uk", perPage: 24, page: 99999 }).page, Math.ceil(COUNTRIES.find((country) => country.slug === "uk").count / 24));
assert.equal(searchCities({ country: "uk", perPage: 0.5, page: 0.5 }).items.length, 1);
assert.equal(searchCities({ country: "uk", perPage: 0.5, page: 0.5 }).page, 1);
assert.equal(nearbyCities(london).length, 6);
assert.ok(nearbyCities(london).every((city) => city.id !== london.id));
assert.equal(new Set(nearbyCities(london).map((city) => city.id)).size, 6);

console.log(JSON.stringify({
  status: "passed",
  records: cities.length,
  countries: COUNTRIES,
  duplicateBaseSlugGroups: duplicatedGroups.length,
  duplicateBaseSlugRecords: duplicatedGroups.reduce((n, group) => n + group.length, 0),
  uniqueUrls: cities.length,
  validTimezones: new Set(cities.map((city) => city.timezone)).size,
  example: london.url,
  nearbyLondon: nearbyCities(london).map((city) => city.name),
}, null, 2));
