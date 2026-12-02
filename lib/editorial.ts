import records from '../content/locations/editorial.json';

export interface CityEditorial {
  cityId: number;
  status: 'draft' | 'reviewed' | 'indexable';
  primaryServiceSlug: string;
  title?: string;
  description?: string;
  introduction?: string;
  modules: { heading: string; body: string; sourceUrls?: string[] }[];
  reviewedAt?: string;
  reviewedBy?: string;
}

const content = records as Record<string, CityEditorial>;
export function getCityEditorial(id: number): CityEditorial | undefined {
  const record = content[String(id)];
  return record?.cityId === id ? record : undefined;
}

/** Editorial review is human work; this guard only prevents incomplete records being indexed. */
export function isCityIndexable(id: number): boolean {
  const entry = getCityEditorial(id);
  return Boolean(entry && entry.status === 'indexable'
    && entry.primaryServiceSlug && entry.introduction?.trim()
    && entry.modules?.length && entry.modules.every(m => m.heading.trim() && m.body.trim()));
}

export function getIndexableCityIds(): number[] {
  return Object.keys(content).map(Number).filter(isCityIndexable);
}
