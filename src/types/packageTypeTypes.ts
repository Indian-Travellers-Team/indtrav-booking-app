import type { Country } from './countryTypes';

export interface PackageType {
  id: number;
  slug: string;
  name: string;
  image: string | null;
  location: string;
  countries?: Country[];
  days: number;
  nights: number;
  starting_price: number | null;
}
