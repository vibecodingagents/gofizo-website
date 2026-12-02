import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { handleContact } from '@gofizo/contact-handler';
import { cities } from '@gofizo/locations';
import { services, aiServices } from '@gofizo/services';
import { site } from '@gofizo/site';

export const prerender = false;

const serviceById = new Map([...services, ...aiServices].map(service => [service.slug, service]));
const cityById = new Map(cities.map(city => [city.id, city]));

export const ALL: APIRoute = ({ request }) => handleContact(request, env, {
  siteUrl: site.url,
  services: serviceById,
  cities: cityById,
  reportFailure: (stage, status) => console.warn('Contact submission issue', { stage, status }),
});
