/** Shared contact validation. No secrets, framework APIs or network calls live here. */
export const CONTACT_RECIPIENT = 'support@gofizo.com';
export const MAX_CONTACT_BODY_BYTES = 32_768;

export interface ContactData {
  name: string;
  email: string;
  company: string;
  service: string;
  message: string;
  cityId?: number;
  turnstileToken: string;
}

export interface ContactRules {
  serviceIds: ReadonlySet<string>;
  cityExists: (id: number) => boolean;
}

export type ContactValidation =
  | { ok: true; data: ContactData }
  | { ok: false; errors: Record<string, string> };

const lineControls = /[\u0000-\u001f\u007f]/;
const messageControls = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

export function isEmail(value: string): boolean {
  if (value.length > 254 || lineControls.test(value)) return false;
  const [local, domain, extra] = value.split('@');
  if (!local || !domain || extra || local.length > 64) return false;
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false;
  return /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local)
    && /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i.test(domain);
}

/** Sender configuration accepts a mailbox or a display name plus mailbox. */
export function isSender(value: string): boolean {
  if (!value || value.length > 320 || lineControls.test(value)) return false;
  if (isEmail(value)) return true;
  const named = /^([^<>]+)\s<([^<>]+)>$/.exec(value);
  return Boolean(named && named[1].trim() && isEmail(named[2]));
}

export function validateContact(input: unknown, rules: ContactRules): ContactValidation {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, errors: { form: 'Send a valid inquiry form.' } };
  }
  const values = input as Record<string, unknown>;
  const errors: Record<string, string> = {};
  const read = (key: string): string => typeof values[key] === 'string' ? values[key].trim() : '';
  const name = read('name');
  const email = read('email');
  const company = read('company');
  const service = read('service');
  const message = read('message').replace(/\r\n?/g, '\n');
  const turnstileToken = read('turnstileToken');

  if (name.length < 2 || name.length > 100 || lineControls.test(name)) {
    errors.name = 'Enter your name using 2–100 characters on one line.';
  }
  if (!isEmail(email)) errors.email = 'Enter a valid email address.';
  if (company.length > 160 || lineControls.test(company)
    || (values.company !== undefined && typeof values.company !== 'string')) {
    errors.company = 'Keep the company name to 160 characters on one line.';
  }
  if (!rules.serviceIds.has(service)) errors.service = 'Choose one of the listed services.';
  if (message.length < 20 || message.length > 5_000 || messageControls.test(message)) {
    errors.message = 'Describe your project in 20–5,000 characters.';
  }
  if (values.website !== undefined && (typeof values.website !== 'string' || values.website.trim())) {
    errors.form = 'The inquiry could not be validated. Please use the email alternative.';
  }
  if (turnstileToken.length > 2_048 || lineControls.test(turnstileToken)
    || (values.turnstileToken !== undefined && typeof values.turnstileToken !== 'string')) {
    errors.turnstileToken = 'Complete the verification again.';
  }

  let cityId: number | undefined;
  if (values.cityId !== undefined && values.cityId !== null && values.cityId !== '') {
    const raw = values.cityId;
    const parsed = typeof raw === 'number' ? raw : typeof raw === 'string' && /^\d+$/.test(raw) ? Number(raw) : NaN;
    if (!Number.isSafeInteger(parsed) || parsed <= 0 || !rules.cityExists(parsed)) {
      errors.cityId = 'Choose a valid location from the directory or clear this field.';
    } else {
      cityId = parsed;
    }
  }

  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, data: { name, email, company, service, message, cityId, turnstileToken } };
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[character]!));
}

export interface EmailContext {
  from: string;
  serviceName: string;
  locationLabel?: string;
}

/** The visitor cannot choose the recipient, sender, cc/bcc or subject headers. */
export function buildEmailPayload(data: ContactData, context: EmailContext) {
  if (!isSender(context.from) || !isEmail(data.email)) throw new Error('Invalid email configuration.');
  const serviceName = context.serviceName.replace(/[\r\n\u0000-\u001f\u007f]/g, ' ').slice(0, 120);
  const details: [string, string][] = [
    ['Name', data.name],
    ['Email', data.email],
    ['Company', data.company || 'Not supplied'],
    ['Service', serviceName],
    ['Location', context.locationLabel || 'Not supplied'],
  ];
  return {
    from: context.from,
    to: [CONTACT_RECIPIENT],
    reply_to: data.email,
    subject: `GoFizo website inquiry: ${serviceName}`,
    text: `${details.map(([label, value]) => `${label}: ${value}`).join('\n')}\n\nProject message:\n${data.message}`,
    html: `<h1>Website inquiry</h1><dl>${details.map(([label, value]) => `<dt><strong>${escapeHtml(label)}</strong></dt><dd>${escapeHtml(value)}</dd>`).join('')}</dl><h2>Project message</h2><p>${escapeHtml(data.message).replace(/\n/g, '<br>')}</p>`,
  };
}

export function isAllowedOrigin(origin: string | null, requestUrl: string, siteUrl: string): boolean {
  if (!origin || origin === 'null') return false;
  try {
    const submitted = new URL(origin);
    if (!['http:', 'https:'].includes(submitted.protocol) || submitted.origin !== origin) return false;
    return submitted.origin === new URL(requestUrl).origin || submitted.origin === new URL(siteUrl).origin;
  } catch {
    return false;
  }
}
