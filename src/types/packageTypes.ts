import type { Country } from './countryTypes';

export interface PackageMin {
  id: number;
  slug: string;
  name: string;
}

export interface PackageResponse {
  all_packages: PackageMin[];
  international_packages?: PackageMin[];
  summer_packages: PackageMin[];
  winter_packages: PackageMin[];
}

export interface Package {
  id: number;
  slug: string;
  name: string;
  image: string | null;
  location: string;
  countries?: Country[];
  days: number;
  nights: number;
  starting_price: number | null;
  /** A few short highlight names; only sent on country pages. */
  highlights?: string[];
}

export interface Section {
  title: string;
  packages: Package[];
  forward_to: string;
}

export interface Banner {
  image_url: string;
  button_text: string | null;
  direct_to: string | null;
  banner_text: string | null;
  active: boolean;
}

export interface HomeResponse {
  sections: Section[];
  banner_list: Banner[];
  testimonials: any[];
}

export interface SearchResult extends Package {
  match: 'exact' | 'related';
}

export interface SearchResponse {
  query: string;
  results: SearchResult[];
  source: 'ai' | 'fallback' | 'none';
}
