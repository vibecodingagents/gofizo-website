const configuredUrl = import.meta.env.SITE_URL || 'https://www.gofizo.com';
export const site = {
  name: 'GoFizo',
  legalName: 'GOFIZO PRIVATE LIMITED',
  url: new URL(configuredUrl).origin,
  email: 'support@gofizo.com',
  phone: '+91 6360578997',
  telephoneHref: 'tel:+916360578997',
  address: 'No.1, 3rd Floor, Acharaya college road Ganapathi nagar, Chikkabanavara, Bengaluru, Karnataka, India – 560090',
  timezone: 'Asia/Kolkata',
} as const;

export const isPreview = import.meta.env.SITE_ENV !== 'production';

export function absoluteUrl(path: string) {
  return new URL(path, `${site.url}/`).href;
}

export const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${site.url}/#organization`,
  name: site.name,
  legalName: site.legalName,
  url: site.url,
  logo: `${site.url}/gofizo-logo.webp`,
  email: site.email,
  telephone: site.phone,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'No.1, 3rd Floor, Acharaya college road Ganapathi nagar, Chikkabanavara',
    addressLocality: 'Bengaluru',
    addressRegion: 'Karnataka',
    postalCode: '560090',
    addressCountry: 'IN',
  },
};
