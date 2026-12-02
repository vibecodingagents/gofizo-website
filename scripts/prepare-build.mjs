import { existsSync, writeFileSync } from 'node:fs';
import { loadEnvFile } from 'node:process';

// Match the documented .env + environment-variable setup. CI values take precedence.
if (existsSync('.env')) loadEnvFile('.env');
const production = process.env.SITE_ENV === 'production';
const headers = [
  '/*',
  '  X-Content-Type-Options: nosniff',
  '  Referrer-Policy: strict-origin-when-cross-origin',
  '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
  ...(!production ? ['  X-Robots-Tag: noindex, follow'] : []),
  '',
];
writeFileSync('public/_headers', headers.join('\n'));
console.log(`Prepared ${production ? 'production' : 'preview'} static asset headers.`);
