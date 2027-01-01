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
