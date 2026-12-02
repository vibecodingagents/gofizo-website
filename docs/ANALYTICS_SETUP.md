# Google Tag Manager and GA4 setup

This project supports **one Google Tag Manager web container**, with GA4 configured inside that container. The site's consent control decides whether the container may load. Account creation, container configuration and publication are owner setup tasks; including this code does not mean live analytics has been connected or verified.

## 1. Confirm the supplied public IDs

The owner supplied **GTM-5Q46H8DL** and **G-NBBC31JYR3**. They are stored in `data/analytics.json` and included as the manual production workflow's defaults. No tracking account or ID has been invented. The IDs configure this project; the container still needs the Google tag, event tags and consent template described below.

| Build variable | Value | Purpose |
|---|---|---|
| `PUBLIC_GTM_ID` | `GTM-5Q46H8DL` | Loads the selected web container after analytics consent |
| `PUBLIC_GA4_MEASUREMENT_ID` | `G-NBBC31JYR3` | Identifies the intended GA4 destination; configure the same ID inside GTM |
| `PUBLIC_ENABLE_ANALYTICS_IN_PREVIEW` | `false` by default | Explicitly set `true` only for a controlled analytics test preview |
| `SITE_ENV` | `preview` or `production` | Preview analytics is disabled unless the explicit preview override is enabled |

These IDs are public configuration, not secrets. The supplied values work without adding repository variables. Optional `.env` values or GitHub Actions repository/`production` environment variables can override them. Missing or empty environment values use the approved defaults; they do not disable tracking by themselves. Preview analytics remains disabled by default, and production loading still requires visitor consent. Rebuild after changing configuration; a Worker runtime variable cannot replace values already compiled into browser code.

To remove analytics from a future build entirely, clear the IDs in `data/analytics.json`, remove the fallback IDs in the deployment workflow, and remove any public-ID overrides. Both effective IDs must be valid for the analytics interface or loader to activate. This is distinct from a visitor's essential-only choice, which blocks tracking for that visitor.

The public GA4 ID does not create or publish a Google tag in GTM. Complete the following container setup with the same measurement ID. Do not add a second standalone `gtag.js` script, a second container snippet, or a GTM `<noscript>` iframe that bypasses the site's consent gate.

## 2. Configure one GA4 destination in GTM

In the owner's web container, create a **Google tag** and enter the GA4 measurement ID. If the account shows the newer Google Analytics destination interface, use its equivalent destination configuration. Use one implementation, not both. The current Google setup guide describes both interfaces: [Set up Google Analytics in Tag Manager](https://support.google.com/tagmanager/answer/9442095).

Use the container's **Initialization – All Pages** trigger for the base tag. The application loads the container only after analytics consent, so initialization occurs after that choice. Verify the tag fires once per page load. This website uses ordinary page navigation; do not add a second history-change page-view tag unless a later navigation implementation requires and verifies it.

Keep the actual measurement ID in a GTM Constant variable if that makes event-tag maintenance easier. Its value must match `PUBLIC_GA4_MEASUREMENT_ID`. An environment variable in this repository does not automatically create a GTM variable.

Create Data Layer Variables (Version 2) for `page_location` and `page_referrer`. In the Google tag's configuration parameters, map `page_location` and `page_referrer` to those variables. The application supplies origin + pathname values without query strings or fragments. Use these sanitized values instead of GTM's full Page URL/Referrer variables. Apply the same configuration/shared event settings to GA4 event tags and verify their actual requests. This prevents query values from entering those fields; campaign attribution that depends on omitted query parameters needs a separately reviewed, explicit configuration.

## 3. Keep consent behavior aligned

The intended behavior is basic blocking: **no GTM/GA4 loading before analytics opt-in**. Rejecting analytics leaves the website and inquiry features usable. The choice is stored in the browser and can be changed through the site's cookie settings. A preview without the explicit override should not load analytics even after accepting.

Do not add advertising, remarketing or unrelated third-party tags to this analytics-only setup. Analytics opt-in is not permission for ad personalization, ad user data or advertising storage. The application exposes `gofizo_analytics_consent` as `granted` or `denied` and pushes `gofizo_consent_update` when the choice changes. It does not use `gtag` consent commands. Configure the matching container template below, following [Google's consent setup guidance](https://developers.google.com/tag-platform/security/guides/consent).

### Create the consent template

1. In GTM, choose **Templates → Tag Templates → New**. Name it **GoFizo analytics consent**.
2. In **Fields**, add a dropdown named exactly `mode`. Add values `initialize` and `update`; use `initialize` as the default.
3. Paste [GTM_CONSENT_TEMPLATE_CODE.js](./GTM_CONSENT_TEMPLATE_CODE.js) into **Code**. It is sandbox code for a custom template, not a Custom HTML tag and not a browser script to include in Astro.
4. In **Permissions**, allow **Accesses consent state** with **Write** access for `analytics_storage`, `ad_storage`, `ad_user_data` and `ad_personalization`. Allow **Reads data layer** for the exact key `gofizo_analytics_consent`. No cookie, network, script-injection or global-variable access is needed by this template.
5. Save the template. Create a tag using it with `mode=initialize`; attach **Consent Initialization – All Pages**. It sets all four defaults to denied, then applies the current analytics choice while keeping all advertising states denied.
6. Create a second tag from the same template with `mode=update`; attach a Custom Event trigger matching exactly `gofizo_consent_update`. It updates the current choice without resetting defaults.
7. Do not require analytics consent for these two consent-management tags themselves. In the Google tag and the four GA4 event tags, require `analytics_storage` as an additional consent check.

Google documents the [consent-template workflow](https://developers.google.com/tag-platform/tag-manager/templates/consent-apis), [sandbox API behavior](https://developers.google.com/tag-platform/tag-manager/templates/api) and [permissions](https://developers.google.com/tag-platform/tag-manager/templates/permissions). Test both template modes in the GTM template editor; `granted` is the only input that grants analytics, and missing or unexpected values must remain denied. Advertising must remain denied in every case.

Test withdrawal immediately and after reload. The website sets the GA4 disable flag, stops its analytics events and attempts to clear its GA cookies when analytics is rejected; the consent-update tag must also change `analytics_storage` to denied in the already-loaded container. A loaded script cannot be unloaded by changing a setting, so verify this with the actual configured tags. After reload, the container should not load. Changing a browser choice does not erase previously transmitted data. Review the actual company privacy notice before publishing tracking.

## 4. Configure the event contract

The website emits these exact data-layer events only when analytics is enabled and consented:

| Event | Meaning | Treatment |
|---|---|---|
| `generate_lead` | The inquiry API returned success after the email provider accepted the submission | Primary inquiry key event; acceptance is not proof of inbox delivery, qualification or revenue |
| `email_click` | Someone selected an email contact link/action | Secondary interaction, not a submitted inquiry |
| `phone_click` | Someone selected the telephone link | Secondary interaction, not proof of a completed call |
| `inquiry_prepared` | The fallback flow prepared an email draft for the visitor's email app | Secondary interaction; the visitor still has to send it |

For a submitted inquiry, the intended payload is:

```js
{
  event: 'generate_lead',
  service: 'web-design-development',
  lead_method: 'contact_form',
  city_id: 6167865 // Present only when a validated directory location was selected.
}
```

`service` is a catalogue slug and `city_id` is the selected directory record, not a claim about the visitor's physical location. Do not send their name, email address, company, phone number, message, Turnstile token or complete mailto URL to analytics. Keep free-text inquiry data out of URLs and tracking fields.

Create GTM **Data Layer Variables, Version 2**, for `service`, `lead_method` and `city_id`. Create a **Custom Event trigger** for each of the four exact event names. Then create one GA4 Event tag per event, using the corresponding event name and trigger. Map only the relevant safe parameters and sanitized page fields described above. GTM's built-in `Event` variable may be useful, but an unrestricted trigger for every data-layer event is not needed. Do not send `gofizo_consent_update` as a GA4 interaction event. Google documents [GA4 event tags and triggers](https://support.google.com/tagmanager/answer/13034206) and [data-layer processing](https://developers.google.com/tag-platform/tag-manager/datalayer).

Missing values must not inherit stale context from a previous event. The application clears service, city and lead-method context before applying the current event's allowed values. In Tag Assistant, confirm that a later email click does not accidentally carry an earlier form's city or service when that context is absent.

## 5. Avoid inflated or sensitive measurements

Mark the existing **`generate_lead`** event as a GA4 key event. Do not create another lead event from button clicks, the contact page view, a mailto link, or every `form_submit`. Google's [recommended event list](https://support.google.com/analytics/answer/9267735) includes `generate_lead`; the decision here to emit it only after provider acceptance is this project's measurement contract.

Review the web stream's **Enhanced measurement** options. Disable automatic Form interactions for this form to avoid confusing attempted submissions with accepted inquiries. Do not map automatically collected `form_submit` to `generate_lead`. Avoid duplicate click tracking. Keep automatic collection of free-text search terms and mailto URLs containing prepared messages disabled. See [Enhanced measurement events](https://support.google.com/analytics/answer/9216061).

For reports, create event-scoped custom dimensions for `service` and `lead_method` if needed. Add `city_id` only when there is a clear reporting need and its large possible value set is acceptable. Sending a parameter and registering it for standard reporting are separate steps; see [Google's event-parameter guidance](https://developers.google.com/analytics/devguides/collection/ga4/event-parameters).

## 6. Verify with Tag Assistant and DebugView

Do this with the owner's actual configuration before publishing the GTM container. The repository's automated tests do not prove that a live Google account receives events.

1. On a fresh browser profile, open the site without choosing consent. Inspect the network: GTM and GA4 requests should be absent.
2. Reject analytics, navigate to another page and reload. The choice should persist and tracking should remain blocked.
3. Enable analytics in a controlled preview using the explicit override, or test the intended production site. Accept analytics and connect GTM **Preview / Tag Assistant**. Confirm one container and one GA4 destination load.
4. Inspect a page view and the event-tag parameter values. Confirm no visitor fields or prepared email body are collected.
5. With provider delivery unconfigured, use the prepare-email action. Expect `inquiry_prepared` and any applicable email interaction, **never** `generate_lead`.
6. Exercise invalid inputs and a failed submission. Neither should produce `generate_lead`.
7. With the owner's sender/provider configured, make an authorized test submission. Expect exactly one `generate_lead` after the API success response. Confirm `service`, `lead_method` and any selected `city_id` are correct.
8. In GA4 **DebugView**, confirm the same events and parameters. Use device-specific debug mode through Tag Assistant rather than leaving global debug mode on. See [DebugView instructions](https://support.google.com/analytics/answer/7201382).
9. Change the choice back to rejection. Confirm the consent-update tag changes analytics storage to denied and advertising remains denied; confirm new interactions stop sending. Reload and repeat an interaction with tracking still blocked.
10. Publish the reviewed GTM version, record its version and verification date, and remove the preview analytics override.

Consent choices and browser blocking mean analytics totals will not equal every inquiry in the inbox. Use actual accepted submissions and subsequent sales review to judge lead quality. This setup does not automatically enable Google Ads conversions, customer matching or server-side tracking.
