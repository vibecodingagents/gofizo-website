type AnalyticsChoice = { analytics: boolean; updatedAt: number };
type AnalyticsWindow = Window & {
  dataLayer?: Record<string, unknown>[];
  [key: `ga-disable-${string}`]: boolean;
};
const storageKey = 'gofizo.analytics-consent.v1';
const choiceLifetime = 180 * 24 * 60 * 60 * 1000;

export function initAnalytics() {
  const config = document.querySelector<HTMLElement>('#analytics-config');
  const panel = document.querySelector<HTMLElement>('#analytics-consent');
  const preferences = document.querySelector<HTMLButtonElement>('[data-analytics-preferences]');
  if (!config || !panel || config.dataset.enabled !== 'true') return;
  const gtmId = config.dataset.gtm || '';
  const ga4Id = config.dataset.ga4 || '';
  if (!/^GTM-[A-Z0-9]+$/.test(gtmId) || !/^G-[A-Z0-9]+$/.test(ga4Id)) return;
  const w = window as unknown as AnalyticsWindow;
  let allowed = false;
  let loaded = false;
  let previousFocus: HTMLElement | null = null;
  w.dataLayer = w.dataLayer || [];
  w[`ga-disable-${ga4Id}`] = true;

  const safeLocation = `${location.origin}${location.pathname}`;
  let safeReferrer = '';
  try { const url = new URL(document.referrer); safeReferrer = `${url.origin}${url.pathname}`; } catch { /* No valid referrer. */ }

  function readChoice(): AnalyticsChoice | null {
    try { const value = JSON.parse(localStorage.getItem(storageKey) || 'null'); return value && typeof value.analytics === 'boolean' && typeof value.updatedAt === 'number' && Date.now() - value.updatedAt >= 0 && Date.now() - value.updatedAt < choiceLifetime ? value : null; } catch { return null; }
  }
  function remember(value: boolean) { try { localStorage.setItem(storageKey, JSON.stringify({ analytics: value, updatedAt: Date.now() })); } catch { /* Choice remains valid for this page if storage is unavailable. */ } }
  function clearAnalyticsCookies() {
    const names = document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(name => /^_ga(?:_|$)/.test(name));
    const parts = location.hostname.split('.');
    for (const name of names) {
      document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
      for (let i = 0; i < parts.length - 1; i++) document.cookie = `${name}=; Max-Age=0; path=/; domain=.${parts.slice(i).join('.')}; SameSite=Lax`;
    }
  }
  function loadContainer() {
    if (loaded || !allowed) return;
    loaded = true;
    w.dataLayer!.push({ gofizo_analytics_consent: 'granted', page_location: safeLocation, page_referrer: safeReferrer, 'gtm.start': Date.now(), event: 'gtm.js' });
    const script = document.createElement('script');
    script.id = 'gofizo-gtm'; script.async = true; script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
    document.head.appendChild(script);
  }
  function setChoice(value: boolean, persist = true) {
    allowed = value;
    w[`ga-disable-${ga4Id}`] = !value;
    if (persist) remember(value);
    w.dataLayer!.push({ event: 'gofizo_consent_update', gofizo_analytics_consent: value ? 'granted' : 'denied' });
    if (value) loadContainer(); else clearAnalyticsCookies();
    panel!.hidden = true;
    document.querySelector<HTMLButtonElement>('#consent-close')!.hidden = false;
    previousFocus?.focus();
  }
  document.querySelector('#consent-accept')?.addEventListener('click', () => setChoice(true));
  document.querySelector('#consent-reject')?.addEventListener('click', () => setChoice(false));
  document.querySelector('#consent-close')?.addEventListener('click', () => { panel.hidden = true; previousFocus?.focus(); });
  if (preferences) {
    preferences.hidden = false;
    preferences.addEventListener('click', () => {
      previousFocus = preferences;
      panel.hidden = false;
      const current = document.querySelector('#consent-current');
      if (current) current.textContent = `Current choice: ${allowed ? 'analytics allowed' : 'essential only'}.`;
      document.querySelector<HTMLButtonElement>('#consent-reject')?.focus();
    });
  }
  window.addEventListener('storage', event => { if (event.key === storageKey) { const choice = readChoice(); setChoice(choice?.analytics ?? false, false); } });
  const choice = readChoice();
  if (choice) setChoice(choice.analytics, false); else panel.hidden = false;

  function track(event: string, input: Record<string, unknown> = {}) {
    if (!allowed || !loaded || !['generate_lead','email_click','phone_click','inquiry_prepared'].includes(event)) return;
    const payload: Record<string, unknown> = { event, service: null, city_id: null, lead_method: null, page_location: safeLocation, page_referrer: safeReferrer };
    if (typeof input.service === 'string' && /^[a-z0-9-]{1,90}$/.test(input.service)) payload.service = input.service;
    if (Number.isSafeInteger(input.city_id) && Number(input.city_id) > 0) payload.city_id = input.city_id;
    if (typeof input.lead_method === 'string' && ['contact_form','email_app','copy_message','email_link','phone_link'].includes(input.lead_method)) payload.lead_method = input.lead_method;
    w.dataLayer!.push(payload);
  }
  document.addEventListener('gofizo:track', raw => {
    const detail = (raw as CustomEvent).detail;
    if (detail && typeof detail.event === 'string') track(detail.event, detail);
  });
  document.addEventListener('click', raw => {
    const link = (raw.target as Element)?.closest<HTMLAnchorElement>('a[href]');
    if (!link || link.hasAttribute('data-no-analytics')) return;
    if (link.getAttribute('href')?.startsWith('mailto:')) track('email_click', { lead_method: 'email_link' });
    if (link.getAttribute('href')?.startsWith('tel:')) track('phone_click', { lead_method: 'phone_link' });
  });
}
