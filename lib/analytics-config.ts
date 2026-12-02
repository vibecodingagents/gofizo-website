import configuredIds from '../data/analytics.json';
import { isPreview } from './site';

const gtmId = import.meta.env.PUBLIC_GTM_ID || configuredIds.gtmContainerId;
const ga4Id = import.meta.env.PUBLIC_GA4_MEASUREMENT_ID || configuredIds.ga4MeasurementId;
export const analyticsConfig = {
  gtmId,
  ga4Id,
  enabled: /^GTM-[A-Z0-9]+$/.test(gtmId) && /^G-[A-Z0-9]+$/.test(ga4Id)
    && (!isPreview || import.meta.env.PUBLIC_ENABLE_ANALYTICS_IN_PREVIEW === 'true'),
};
