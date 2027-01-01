import { cachedGet } from './http';
import type {
  CountryDetail,
  CountrySummary,
  Destination,
} from '../types/countryTypes';
import type { Package } from '../types/packageTypes';

const BASE_URL = process.env.REACT_APP_API_URL;

export const fetchCountries = () =>
  cachedGet<CountrySummary[]>(`${BASE_URL}/api/v1/web/countries/`);

export const fetchCountryPackages = (countrySlug: string) =>
  cachedGet<Package[]>(
    `${BASE_URL}/api/v1/web/countries/${countrySlug}/packages/`,
  );

export const fetchDestinations = () =>
  cachedGet<Destination[]>(`${BASE_URL}/api/v1/web/destinations/`);

export const fetchCountryDetail = (countrySlug: string) =>
  cachedGet<CountryDetail>(`${BASE_URL}/api/v1/web/countries/${countrySlug}/`);
