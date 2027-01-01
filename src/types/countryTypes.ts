export interface Country {
  name: string;
  slug: string;
  is_domestic: boolean;
}

export interface CountrySummary extends Country {
  package_count: number;
}
