/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly SITE_ENV?: string;
  readonly SITE_URL?: string;
  readonly PUBLIC_TURNSTILE_SITE_KEY?: string;
  readonly PUBLIC_GTM_ID?: string;
  readonly PUBLIC_GA4_MEASUREMENT_ID?: string;
  readonly PUBLIC_ENABLE_ANALYTICS_IN_PREVIEW?: string;
}

interface ImportMeta { readonly env: ImportMetaEnv; }

declare namespace Cloudflare {
  interface Env {
    MAIL_API_KEY?: string;

    TURNSTILE_SECRET_KEY?: string;
    CONTACT_RATE_LIMIT?: { limit(input: { key: string }): Promise<{ success: boolean }> };
  }
}

// Keep Worker bindings typed without mixing Worker HTMLRewriter DOM globals into browser scripts.
interface Fetcher { fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>; }
declare module 'cloudflare:workers' { export const env: Cloudflare.Env; }
