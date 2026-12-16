import type { BusinessConfig } from '@/lib/types';
import { kopiSenja } from './businesses/kopi-senja';
import { karyaBarber } from './businesses/karya-barber';

/**
 * Register every business page here.
 * Adding a new business takes ~5 minutes:
 * 1. Duplicate a file in `src/data/businesses/`
 * 2. Import and add it to `BUSINESSES` below
 */
export const BUSINESSES: BusinessConfig[] = [kopiSenja, karyaBarber];

const BY_SLUG = new Map<string, BusinessConfig>(BUSINESSES.map((b) => [b.slug, b]));

export function getBusiness(slug: string): BusinessConfig | undefined {
  return BY_SLUG.get(slug);
}

export function getAllSlugs(): string[] {
  return BUSINESSES.map((b) => b.slug);
}
