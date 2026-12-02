import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: process.env.SITE_URL || 'https://www.gofizo.com',
  output: 'server',
  trailingSlash: 'always',
  // Static marketing pages have no Worker bindings; render them in Node at build time.
  // On-demand pages and the contact API still run in Cloudflare Workers.
  adapter: cloudflare({ imageService: 'compile', inspectorPort: false, prerenderEnvironment: 'node' }),
  session: false,
  devToolbar: { enabled: false },
  vite: { server: { allowedHosts: true } },
});
