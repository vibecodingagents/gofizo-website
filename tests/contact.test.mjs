import assert from 'node:assert/strict';
import test from 'node:test';
import { buildEmailPayload, CONTACT_RECIPIENT, isAllowedOrigin, MAX_CONTACT_BODY_BYTES, validateContact } from '../lib/contact.ts';
import { handleContact } from '../lib/contact-handler.ts';

const services = new Map([['web-design-development', { name: 'Web design & development' }]]);
const cities = new Map([[6167865, { name: 'Toronto', region: 'Ontario', countryName: 'Canada' }]]);
const rules = { serviceIds: new Set(services.keys()), cityExists: id => cities.has(id) };
const valid = {
  name: 'Taylor Example', email: 'taylor@example.com', company: 'Example company',
  service: 'web-design-development', cityId: '6167865',
  message: 'Please help us plan a new website and its CRM integration.', website: '',
  turnstileToken: 'test-only-token',
};
const bindings = {
  MAIL_API_KEY: 'test-only-never-used-on-network',
  CONTACT_FROM_EMAIL: 'GoFizo <website@gofizo.com>',
  TURNSTILE_SECRET_KEY: 'test-only-never-used-on-network',
};
const noNetwork = async () => { throw new Error('An external network call was attempted by a test.'); };
const dependencies = { siteUrl: 'https://www.gofizo.com', services, cities, fetch: noNetwork };

function request(body = valid, overrides = {}) {
  return new Request('https://preview.example.com/api/contact/', {
    method: 'POST',
    headers: { Origin: 'https://preview.example.com', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    ...overrides,
  });
}

function verifiedResponse(overrides = {}) {
  return Response.json({ success: true, hostname: 'preview.example.com', action: 'contact', ...overrides });
}

test('valid inquiries retain verified service/location and normalize text', () => {
  const result = validateContact({ ...valid, name: '  Taylor Example  ', message: `${valid.message}\r\nA second line.` }, rules);
  assert.equal(result.ok, true);
  assert.equal(result.data.name, 'Taylor Example');
  assert.equal(result.data.cityId, 6167865);
  assert.ok(result.data.message.includes('\nA second line.'));
  assert.equal(result.data.message.includes('\r'), false);
});

test('invalid services, invented city IDs, injection and oversized text cannot pass validation', () => {
  for (const [field, value] of [
    ['service', 'unlisted-offer'], ['cityId', 999999999], ['cityId', '6167865.0'],
    ['email', 'taylor@example.com\r\nBcc: stranger@example.com'],
    ['name', 'Taylor\nInjected'], ['message', 'x'.repeat(5001)],
    ['message', 'Too short'], ['website', 'https://spam.example'],
  ]) {
    const result = validateContact({ ...valid, [field]: value }, rules);
    assert.equal(result.ok, false, `${field} should be rejected`);
  }
  assert.equal(validateContact(null, rules).ok, false);
  assert.equal(validateContact({ ...valid, cityId: undefined }, rules).ok, true);
});

test('mail payload fixes destination and sender and escapes user HTML', () => {
  const input = { ...valid, to: 'stranger@example.com', from: 'stranger@example.com', message: '<img src=x onerror=alert(1)> Please discuss our website project.' };
  const validated = validateContact(input, rules);
  assert.equal(validated.ok, true);
  const payload = buildEmailPayload(validated.data, { from: bindings.CONTACT_FROM_EMAIL, serviceName: 'Web design & development', locationLabel: 'Toronto, Ontario, Canada' });
  assert.deepEqual(payload.to, [CONTACT_RECIPIENT]);
  assert.equal(payload.from, bindings.CONTACT_FROM_EMAIL);
  assert.equal(payload.reply_to, valid.email);
  assert.equal(payload.html.includes('<img'), false);
  assert.ok(payload.html.includes('&lt;img'));
  assert.ok(payload.text.includes('<img src=x'));
  assert.equal('bcc' in payload, false);
  assert.throws(() => buildEmailPayload(validated.data, { from: 'bad\r\nBcc: stranger@example.com', serviceName: 'Web' }));
});

test('origin checks allow the deployment and canonical site only', () => {
  assert.equal(isAllowedOrigin('https://preview.example.com', 'https://preview.example.com/api/contact/', 'https://www.gofizo.com'), true);
  assert.equal(isAllowedOrigin('https://www.gofizo.com', 'https://preview.example.com/api/contact/', 'https://www.gofizo.com'), true);
  for (const origin of [null, 'null', 'https://www.gofizo.com.attacker.example', 'https://attacker.example', 'https://www.gofizo.com/path']) {
    assert.equal(isAllowedOrigin(origin, 'https://preview.example.com/api/contact/', 'https://www.gofizo.com'), false);
  }
});

test('an unconfigured endpoint never claims success or calls an email provider', async () => {
  let calls = 0;
  const response = await handleContact(request(), {}, { ...dependencies, fetch: async () => { calls++; return Response.json({}); } });
  assert.equal(response.status, 503);
  assert.deepEqual((({ ok, code }) => ({ ok, code }))(await response.json()), { ok: false, code: 'not_configured' });
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal(calls, 0);
  const noVerification = await handleContact(request(), { MAIL_API_KEY: bindings.MAIL_API_KEY, CONTACT_FROM_EMAIL: bindings.CONTACT_FROM_EMAIL }, dependencies);
  assert.equal(noVerification.status, 503);
});

test('request method, origin and malformed or oversized bodies fail before providers', async () => {
  const get = await handleContact(new Request('https://preview.example.com/api/contact/'), bindings, dependencies);
  assert.equal(get.status, 405);
  assert.equal(get.headers.get('Allow'), 'POST');
  const foreign = await handleContact(request(valid, { headers: { Origin: 'https://attacker.example', 'Content-Type': 'application/json' } }), bindings, dependencies);
  assert.equal(foreign.status, 403);
  const malformed = await handleContact(request(valid, { body: '{broken' }), bindings, dependencies);
  assert.equal(malformed.status, 400);
  const huge = await handleContact(request(valid, { body: 'x'.repeat(MAX_CONTACT_BODY_BYTES + 1) }), bindings, dependencies);
  assert.equal(huge.status, 413);
  const invalid = await handleContact(request({ ...valid, service: 'invented' }), bindings, dependencies);
  assert.equal(invalid.status, 422);
  assert.ok((await invalid.json()).errors.service);
});

test('Turnstile failure or the wrong action/host cannot reach the mail provider', async () => {
  for (const verification of [{ success: false }, { hostname: 'attacker.example' }, { action: 'login' }]) {
    let calls = 0;
    const response = await handleContact(request(), bindings, {
      ...dependencies,
      fetch: async url => {
        calls++;
        assert.equal(String(url), 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
        return verifiedResponse(verification);
      },
    });
    assert.equal(response.status, 422);
    assert.equal(calls, 1);
  }
});

test('configured rate limits block submission before network work', async () => {
  const response = await handleContact(request(), { ...bindings, CONTACT_RATE_LIMIT: { limit: async () => ({ success: false }) } }, dependencies);
  assert.equal(response.status, 429);
  assert.equal(response.headers.get('Retry-After'), '60');
});

test('success requires verification plus provider acceptance with an id', async () => {
  const calls = [];
  const response = await handleContact(request(), bindings, {
    ...dependencies,
    fetch: async (url, options) => {
      calls.push(String(url));
      if (String(url).includes('/siteverify')) return verifiedResponse();
      assert.equal(String(url), 'https://api.resend.com/emails');
      const payload = JSON.parse(options.body);
      assert.deepEqual(payload.to, [CONTACT_RECIPIENT]);
      assert.equal(payload.reply_to, valid.email);
      assert.ok(payload.text.includes('Toronto, Ontario, Canada'));
      return Response.json({ id: 'mock-provider-id' });
    },
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).ok, true);
  assert.equal(calls.length, 2);
});

test('provider rejection and ambiguous provider responses never display success', async () => {
  for (const providerResponse of [() => Response.json({ error: 'rejected' }, { status: 400 }), () => Response.json({})]) {
    const response = await handleContact(request(), bindings, {
      ...dependencies,
      fetch: async url => String(url).includes('/siteverify') ? verifiedResponse() : providerResponse(),
    });
    assert.equal(response.status, 502);
    assert.equal((await response.json()).ok, false);
  }
});
