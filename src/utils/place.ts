import type { Country } from '../types/countryTypes';

/**
 * Short "where is this trip" label. Domestic trips show their location as
 * before; international ones add the country, e.g. "Baku, Azerbaijan".
 * `countries` is optional so the app still works against an older API.
 */
export const placeLabel = ({
  location,
  countries,
}: {
  location: string;
  countries?: Country[];
}): string => {
  const abroad = (countries ?? []).filter((c) => !c.is_domestic);
  if (!abroad.length) return location;
  // "Hong Kong & Macau" already says it all.
  if (abroad.every((c) => location.includes(c.name))) return location;
  const [first, ...rest] = abroad;
  const names = rest.length ? `${first.name} +${rest.length}` : first.name;
  return !location || abroad.some((c) => location.includes(c.name))
    ? names
    : `${location}, ${names}`;
};
