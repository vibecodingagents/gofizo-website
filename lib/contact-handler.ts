import {
  buildEmailPayload, CONTACT_RECIPIENT, isAllowedOrigin, isSender,
  MAX_CONTACT_BODY_BYTES, validateContact,
} from './contact.ts';

export interface ContactBindings {
  MAIL_API_KEY?: string;
  CONTACT_FROM_EMAIL?: string;
  TURNSTILE_SECRET_KEY?: string;
  CONTACT_RATE_LIMIT?: { limit(input: { key: string }): Promise<{ success: boolean }> };
}

export interface ContactDependencies {
  siteUrl: string;
  services: ReadonlyMap<string, { name: string }>;
  cities: ReadonlyMap<number, { name: string; region: string; countryName: string }>;
  fetch?: typeof fetch;
  reportFailure?: (stage: string, status?: number) => void;
}

function json(status: number, body: Record<string, unknown>, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...headers,
    },
  });
}

class BodyError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/** Limit actual streamed bytes, not only the client-supplied Content-Length. */
async function readBody(request: Request): Promise<unknown> {
  const length = Number(request.headers.get('Content-Length'));
  if (Number.isFinite(length) && length > MAX_CONTACT_BODY_BYTES) {
    throw new BodyError(413, 'body_too_large', 'The inquiry is too large. Please shorten the message.');
  }
  const reader = request.body?.getReader();
  if (!reader) throw new BodyError(400, 'invalid_json', 'Send a valid inquiry form.');
  let size = 0;
  let text = '';
  const decoder = new TextDecoder('utf-8', { fatal: true });
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_CONTACT_BODY_BYTES) {
        await reader.cancel();
        throw new BodyError(413, 'body_too_large', 'The inquiry is too large. Please shorten the message.');
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return JSON.parse(text);
  } catch (error) {
    if (error instanceof BodyError) throw error;
    throw new BodyError(400, 'invalid_json', 'Send a valid inquiry form.');
  } finally {
    reader.releaseLock();
  }
}

/** Framework-free request handler; tests inject fetch and never send external messages. */
export async function handleContact(request: Request, bindings: ContactBindings, dependencies: ContactDependencies): Promise<Response> {
  if (request.method !== 'POST') {
    return json(405, { ok: false, code: 'method_not_allowed', message: 'Use the inquiry form to send a POST request.' }, { Allow: 'POST' });
  }
  if (!isAllowedOrigin(request.headers.get('Origin'), request.url, dependencies.siteUrl)) {
    return json(403, { ok: false, code: 'origin_not_allowed', message: 'Open the inquiry form on this website and try again.' });
  }
  if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return json(415, { ok: false, code: 'unsupported_content_type', message: 'Send the inquiry as JSON using the website form.' });
  }

  let input: unknown;
  try {
    input = await readBody(request);
  } catch (error) {
    if (error instanceof BodyError) return json(error.status, { ok: false, code: error.code, message: error.message });
    return json(400, { ok: false, code: 'invalid_json', message: 'Send a valid inquiry form.' });
  }
  const validated = validateContact(input, {
    serviceIds: new Set(dependencies.services.keys()),
    cityExists: id => dependencies.cities.has(id),
  });
  if (!validated.ok) {
    return json(422, { ok: false, code: 'invalid_input', message: 'Check the highlighted fields.', errors: validated.errors });
  }

  const apiKey = bindings.MAIL_API_KEY?.trim();
  const sender = bindings.CONTACT_FROM_EMAIL?.trim();
  const turnstileSecret = bindings.TURNSTILE_SECRET_KEY?.trim();
  if (!apiKey || !sender || !isSender(sender) || !turnstileSecret) {
    return json(503, {
      ok: false,
      code: 'not_configured',
      message: `Online submission is not configured. Prepare an email to ${CONTACT_RECIPIENT}; send it from your email app.`,
    });
  }

  const data = validated.data;
  if (!data.turnstileToken) {
    return json(422, { ok: false, code: 'verification_required', message: 'Complete the verification and try again.', errors: { turnstileToken: 'Complete the verification.' } });
  }
  const ip = request.headers.get('CF-Connecting-IP')?.slice(0, 64);
  if (bindings.CONTACT_RATE_LIMIT) {
    try {
      const result = await bindings.CONTACT_RATE_LIMIT.limit({ key: `contact:${ip || 'unknown'}` });
      if (!result.success) {
        return json(429, { ok: false, code: 'rate_limited', message: 'Please wait a minute before trying again, or use the email alternative.' }, { 'Retry-After': '60' });
      }
    } catch {
      dependencies.reportFailure?.('rate_limit');
      return json(503, { ok: false, code: 'temporarily_unavailable', message: 'Online submission is temporarily unavailable. Please use the email alternative.' });
    }
  }

  const fetcher = dependencies.fetch ?? globalThis.fetch;
  const verificationBody = new URLSearchParams({ secret: turnstileSecret, response: data.turnstileToken });
  if (ip) verificationBody.set('remoteip', ip);
  try {
    const verification = await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: verificationBody,
      signal: AbortSignal.timeout(8_000),
    });
    if (!verification.ok) {
      dependencies.reportFailure?.('turnstile', verification.status);
      return json(503, { ok: false, code: 'verification_unavailable', message: 'Verification is temporarily unavailable. Please try again or use email.' });
    }
    const result = await verification.json() as { success?: boolean; hostname?: string; action?: string };
    const allowedHosts = new Set([new URL(request.url).hostname, new URL(dependencies.siteUrl).hostname]);
    if (result.success !== true || !result.hostname || !allowedHosts.has(result.hostname) || result.action !== 'contact') {
      return json(422, { ok: false, code: 'verification_failed', message: 'Complete a new verification and try again.', errors: { turnstileToken: 'Verification expired or could not be confirmed.' } });
    }
  } catch {
    dependencies.reportFailure?.('turnstile');
    return json(503, { ok: false, code: 'verification_unavailable', message: 'Verification is temporarily unavailable. Please try again or use email.' });
  }

  const selectedService = dependencies.services.get(data.service)!;
  const selectedCity = data.cityId ? dependencies.cities.get(data.cityId) : undefined;
  const payload = buildEmailPayload(data, {
    from: sender,
    serviceName: selectedService.name,
    locationLabel: selectedCity ? `${selectedCity.name}, ${selectedCity.region}, ${selectedCity.countryName}` : undefined,
  });

  try {
    const response = await fetcher('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `gofizo-inquiry-${crypto.randomUUID()}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });
    const result = await response.json().catch(() => null) as { id?: string } | null;
    if (response.ok && typeof result?.id === 'string' && result.id) {
      return json(200, { ok: true, message: 'Your inquiry has been submitted.' });
    }
    dependencies.reportFailure?.('resend', response.status);
  } catch {
    dependencies.reportFailure?.('resend');
  }
  return json(502, {
    ok: false,
    code: 'delivery_failed',
    message: `We could not confirm your submission. Keep your message and email ${CONTACT_RECIPIENT}.`,
  });
}
