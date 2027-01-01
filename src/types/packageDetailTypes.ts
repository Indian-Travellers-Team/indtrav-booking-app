// src/types/packageDetailTypes.ts
import type { Country } from './countryTypes';

export interface PackageDetail {
  id: number;
  name: string;
  location: string;
  countries?: Country[];
  image: string | null;
  days: number;
  nights: number;
  itinerary: string;
  inclusion: string;
  exclusion: string;
  /** null when the price is only quoted on request */
  costings: {
    quad_sharing_cost: number;
    triple_sharing_cost: number;
    double_sharing_cost: number;
  } | null;
  package_link: string;
}
