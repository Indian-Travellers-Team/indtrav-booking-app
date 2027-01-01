import type { Package } from './packageTypes';

export interface Country {
  name: string;
  slug: string;
  is_domestic: boolean;
}

/** A home page tile: a country abroad, or a region within India. */
export interface Destination {
  name: string;
  slug: string;
  is_domestic: boolean;
  image: string | null;
  package_count: number;
  starting_price: number | null;
}

export interface CountrySummary extends Country {
  package_count: number;
}

/** Card for a country's landing page: a package plus its highlight names. */
export interface CountryPackage extends Package {
  highlights: string[];
}

/** GET /api/v1/web/countries/<slug>/ — a country landing page in one call. */
export interface CountryDetail extends Country {
  image: string | null;
  tagline: string;
  about: string;
  best_time_to_visit: string;
  visa_info: string;
  currency: string;
  package_count: number;
  starting_price: number | null;
  min_days: number | null;
  max_days: number | null;
  /** Other countries this country's packages also visit. */
  also_visits: { name: string; slug: string }[];
  packages: CountryPackage[];
}
