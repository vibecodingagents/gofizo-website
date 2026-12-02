import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import ts from 'typescript';

const scriptSource = fs.readFileSync(new URL('../src/scripts/analytics.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(scriptSource, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
}).outputText;
const choiceKey = 'gofizo.analytics-consent.v1';
const gtmId = 'GTM-TEST123';
const ga4Id = 'G-TEST123';

function eventTarget() {
  const listeners = new Map();
  return {
    addEventListener(type, handler) {
      const list = listeners.get(type) || [];
      list.push(handler);
      listeners.set(type, list);
    },
    dispatchEvent(event) {
      for (const listener of listeners.get(event.type) || []) listener(event);
      return true;
    },
  };
}

function element(attributes = {}) {
  const values = new Map(Object.entries(attributes));
  return {
    ...eventTarget(),
    dataset: {}, hidden: true, textContent: '', focusCount: 0,
    focus() { this.focusCount++; },
    getAttribute(name) { return values.get(name) ?? null; },
    hasAttribute(name) { return values.has(name); },
    closest(selector) { return selector === 'a[href]' && values.has('href') ? this : null; },
    click() { this.dispatchEvent({ type: 'click', target: this }); },
  };
}

/** No browser or network exists here. Appending a script only records the requested URL. */
function harness(options = {}) {
  const elements = new Map([
    ['#analytics-config', element()], ['#analytics-consent', element()],
    ['[data-analytics-preferences]', element()], ['#consent-accept', element()],
    ['#consent-reject', element()], ['#consent-close', element()], ['#consent-current', element()],
  ]);
  elements.get('#analytics-config').dataset = {
    enabled: options.enabled === false ? 'false' : 'true',
    gtm: options.gtm ?? gtmId,
    ga4: options.ga4 ?? ga4Id,
  };
  const appendedScripts = [];
  const cookieWrites = [];
  const document = {
    ...eventTarget(),
    referrer: 'https://example.org/from/?email=private%40example.com#private-fragment',
    querySelector: selector => elements.get(selector) ?? null,
    createElement: () => element(),
    head: { appendChild: script => { appendedScripts.push(script); return script; } },
  };
  Object.defineProperty(document, 'cookie', {
    get: () => '_ga=old-id; _ga_TEST123=old-session; essential=test',
    set: value => cookieWrites.push(value),
  });
  const storage = new Map();
  if (options.choice !== undefined) storage.set(choiceKey, JSON.stringify(options.choice));
  const localStorage = {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
  };
  const window = eventTarget();
  const module = { exports: {} };
  vm.runInNewContext(compiled, {
    module, exports: module.exports, document, window, localStorage,
    location: new URL('https://www.gofizo.com/contact/?email=private%40example.com#message'),
    URL, Date,
  });
  module.exports.initAnalytics();
  return {
    window, document, elements, appendedScripts, cookieWrites, storage,
    click: selector => elements.get(selector).click(),
    track: detail => document.dispatchEvent({ type: 'gofizo:track', detail }),
    events: () => JSON.parse(JSON.stringify(window.dataLayer ?? [])),
  };
}

test('no container is requested before consent or after an initial rejection', () => {
  const page = harness();
  assert.equal(page.appendedScripts.length, 0);
  assert.equal(page.window[`ga-disable-${ga4Id}`], true);
  assert.equal(page.elements.get('#analytics-consent').hidden, false);
  page.track({ event: 'generate_lead', service: 'seo', lead_method: 'contact_form' });
  assert.equal(page.events().some(item => item.event === 'generate_lead'), false);
  page.click('#consent-reject');
  assert.equal(page.appendedScripts.length, 0);
  assert.equal(JSON.parse(page.storage.get(choiceKey)).analytics, false);
  assert.equal(page.events().at(-1).gofizo_analytics_consent, 'denied');
});

test('missing or invalid IDs and a disabled environment cannot enable preferences or GTM', () => {
  for (const options of [{ enabled: false }, { gtm: '' }, { ga4: '' }, { gtm: 'GTM-BAD/URL' }, { ga4: 'UA-123' }]) {
    const page = harness({ ...options, choice: { analytics: true, updatedAt: Date.now() } });
    page.click('#consent-accept');
    assert.equal(page.appendedScripts.length, 0);
    assert.equal(page.elements.get('[data-analytics-preferences]').hidden, true);
    assert.equal(page.elements.get('#analytics-consent').hidden, true);
    assert.equal(page.events().length, 0);
  }
});

test('grant loads one container with sanitized page context and does not load it twice', () => {
  const page = harness();
  page.click('#consent-accept');
  page.click('#consent-accept');
  assert.equal(page.appendedScripts.length, 1);
  assert.equal(page.appendedScripts[0].src, `https://www.googletagmanager.com/gtm.js?id=${gtmId}`);
  assert.equal(page.window[`ga-disable-${ga4Id}`], false);
  assert.equal(JSON.parse(page.storage.get(choiceKey)).analytics, true);
  const start = page.events().find(item => item.event === 'gtm.js');
  assert.equal(start.gofizo_analytics_consent, 'granted');
  assert.equal(start.page_location, 'https://www.gofizo.com/contact/');
  assert.equal(start.page_referrer, 'https://example.org/from/');
  assert.equal(JSON.stringify(page.events()).includes('private%40example.com'), false);
});

test('the tracking whitelist omits personal fields and clears stale service/location context', () => {
  const page = harness({ choice: { analytics: true, updatedAt: Date.now() } });
  page.track({
    event: 'generate_lead', service: 'web-design-development', city_id: 6167865, lead_method: 'contact_form',
    name: 'Private Person', email: 'private@example.com', company: 'Private Company',
    message: 'A private project message', turnstileToken: 'private-token', arbitrary: { private: true },
  });
  const lead = page.events().at(-1);
  assert.deepEqual(Object.keys(lead).sort(), ['event', 'service', 'city_id', 'lead_method', 'page_location', 'page_referrer'].sort());
  assert.equal(lead.service, 'web-design-development');
  assert.equal(lead.city_id, 6167865);
  assert.equal(lead.lead_method, 'contact_form');
  assert.equal(JSON.stringify(lead).includes('Private'), false);
  assert.equal(JSON.stringify(lead).includes('private@example.com'), false);
  page.track({ event: 'email_click', lead_method: 'email_link' });
  const email = page.events().at(-1);
  assert.equal(email.service, null);
  assert.equal(email.city_id, null);
  assert.equal(email.lead_method, 'email_link');
  page.track({ event: 'inquiry_prepared', service: 'private@example.com', city_id: '6167865', lead_method: 'unapproved' });
  const invalid = page.events().at(-1);
  assert.equal(invalid.service, null);
  assert.equal(invalid.city_id, null);
  assert.equal(invalid.lead_method, null);
  const count = page.events().length;
  page.track({ event: 'arbitrary_event', email: 'private@example.com' });
  assert.equal(page.events().length, count);
});

test('mail and phone clicks report intent without copying URLs or email-draft text', () => {
  const page = harness({ choice: { analytics: true, updatedAt: Date.now() } });
  const emailLink = element({ href: 'mailto:support@gofizo.com?body=private%20message%20private@example.com' });
  page.document.dispatchEvent({ type: 'click', target: emailLink });
  assert.equal(page.events().at(-1).event, 'email_click');
  assert.equal(JSON.stringify(page.events().at(-1)).includes('mailto:'), false);
  assert.equal(JSON.stringify(page.events().at(-1)).includes('private'), false);
  page.document.dispatchEvent({ type: 'click', target: element({ href: 'tel:+916360578997' }) });
  assert.equal(page.events().at(-1).event, 'phone_click');
  const count = page.events().length;
  page.document.dispatchEvent({ type: 'click', target: element({ href: 'mailto:support@gofizo.com', 'data-no-analytics': '' }) });
  assert.equal(page.events().length, count);
});

test('withdrawal disables GA4, clears GA cookies and prevents subsequent interaction tracking', () => {
  const page = harness({ choice: { analytics: true, updatedAt: Date.now() } });
  page.click('[data-analytics-preferences]');
  assert.equal(page.elements.get('#analytics-consent').hidden, false);
  page.click('#consent-reject');
  assert.equal(page.window[`ga-disable-${ga4Id}`], true);
  assert.equal(page.events().at(-1).gofizo_analytics_consent, 'denied');
  assert.ok(page.cookieWrites.some(value => value.startsWith('_ga=; Max-Age=0;')));
  assert.ok(page.cookieWrites.some(value => value.startsWith('_ga_TEST123=; Max-Age=0;')));
  assert.equal(page.cookieWrites.some(value => value.startsWith('essential=')), false);
  const count = page.events().length;
  page.track({ event: 'generate_lead', service: 'seo', lead_method: 'contact_form' });
  page.document.dispatchEvent({ type: 'click', target: element({ href: 'tel:+916360578997' }) });
  assert.equal(page.events().length, count);
  page.click('#consent-accept');
  assert.equal(page.appendedScripts.length, 1);
  assert.equal(page.window[`ga-disable-${ga4Id}`], false);
});

test('stored rejection and expired consent do not load GTM; cross-tab rejection stops tracking', () => {
  const rejected = harness({ choice: { analytics: false, updatedAt: Date.now() } });
  assert.equal(rejected.appendedScripts.length, 0);
  const expired = harness({ choice: { analytics: true, updatedAt: Date.now() - 181 * 24 * 60 * 60 * 1000 } });
  assert.equal(expired.appendedScripts.length, 0);
  assert.equal(expired.elements.get('#analytics-consent').hidden, false);
  const page = harness({ choice: { analytics: true, updatedAt: Date.now() } });
  page.storage.set(choiceKey, JSON.stringify({ analytics: false, updatedAt: Date.now() }));
  page.window.dispatchEvent({ type: 'storage', key: choiceKey });
  assert.equal(page.window[`ga-disable-${ga4Id}`], true);
  const count = page.events().length;
  page.track({ event: 'email_click' });
  assert.equal(page.events().length, count);
});

/** Execute the component and configuration module, substituting only their environment inputs. */
function serverGate(environment, preview, defaults) {
  const componentSource = fs.readFileSync(new URL('../src/components/AnalyticsConsent.astro', import.meta.url), 'utf8').split('---')[1];
  const configurationSource = fs.readFileSync(new URL('../lib/analytics-config.ts', import.meta.url), 'utf8');
  const configuredIds = defaults ?? JSON.parse(fs.readFileSync(new URL('../data/analytics.json', import.meta.url), 'utf8'));
  const replaceEnvironment = context => {
    const visit = node => {
      if (ts.isPropertyAccessExpression(node) && node.name.text === 'env'
        && ts.isMetaProperty(node.expression) && node.expression.keywordToken === ts.SyntaxKind.ImportKeyword) {
        return ts.factory.createIdentifier('buildEnvironment');
      }
      return ts.visitEachChild(node, visit, context);
    };
    return root => ts.visitNode(root, visit);
  };
  const evaluate = (source, require) => {
    const output = ts.transpileModule(source, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
      transformers: { before: [replaceEnvironment] },
    }).outputText;
    const module = { exports: {} };
    vm.runInNewContext(output, { module, exports: module.exports, buildEnvironment: environment, require });
    return module.exports;
  };
  const configuration = evaluate(configurationSource, name => {
    if (name === './site') return { isPreview: preview };
    assert.equal(name, '../data/analytics.json');
    return configuredIds;
  });
  return evaluate(`${componentSource}\nexport { enabled };`, name => {
    assert.equal(name, '@gofizo/analytics-config');
    return configuration;
  }).enabled;
}

test('the actual Astro component uses approved defaults and requires an explicit preview override', () => {
  const ids = { PUBLIC_GTM_ID: gtmId, PUBLIC_GA4_MEASUREMENT_ID: ga4Id };
  assert.equal(serverGate({}, false), true);
  assert.equal(serverGate({}, true), false);
  assert.equal(serverGate(ids, false), true);
  assert.equal(serverGate(ids, true), false);
  assert.equal(serverGate({ ...ids, PUBLIC_ENABLE_ANALYTICS_IN_PREVIEW: 'true' }, true), true);
  assert.equal(serverGate({ ...ids, PUBLIC_ENABLE_ANALYTICS_IN_PREVIEW: 'false' }, true), false);
  const absent = { gtmContainerId: '', ga4MeasurementId: '' };
  assert.equal(serverGate({}, false, absent), false);
  assert.equal(serverGate({ PUBLIC_GTM_ID: gtmId }, false, absent), false);
  assert.equal(serverGate({ PUBLIC_GA4_MEASUREMENT_ID: ga4Id }, false, absent), false);
  assert.equal(serverGate({ ...ids, PUBLIC_GTM_ID: 'invalid' }, false), false);
});
