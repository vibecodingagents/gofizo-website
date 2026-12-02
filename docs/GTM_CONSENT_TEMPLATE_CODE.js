/*
 * Paste this code into a GTM Custom Tag Template's Code tab.
 * It runs in GTM's sandbox, not as a website script or a Node module.
 * Field: mode, a dropdown with initialize and update.
 * Permissions: write the four named consent types; read only
 * gofizo_analytics_consent from the data layer.
 * See ANALYTICS_SETUP.md for the two tag instances and their triggers.
 */
const setDefaultConsentState = require('setDefaultConsentState');
const updateConsentState = require('updateConsentState');
const copyFromDataLayer = require('copyFromDataLayer');

if (data.mode === 'initialize' || data.mode === 'update') {
  if (data.mode === 'initialize') {
    setDefaultConsentState({
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
  }

  const analyticsChoice = copyFromDataLayer('gofizo_analytics_consent') === 'granted'
    ? 'granted'
    : 'denied';

  updateConsentState({
    analytics_storage: analyticsChoice,
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });
  data.gtmOnSuccess();
} else {
  data.gtmOnFailure();
}
