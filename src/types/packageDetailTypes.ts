// src/types/packageDetailTypes.ts
import type { Country } from './countryTypes';

export interface ItineraryDay {
  day: number;
  /** Empty when the day has no title of its own. */
  title: string;
  html: string;
}

export interface PackageDetail {
  id: number;
  /** Absent on an older API. */
  slug?: string;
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
  /** Parsed from `itinerary`; absent on an older API. */
  overview?: string;
  highlights?: { title: string; text: string }[];
  /** Empty when the itinerary has no "Day N" headings. */
  day_plan?: ItineraryDay[];
  sections?: { title: string; html: string }[];
}
