import { placeLabel } from './place';

const country = (name: string, is_domestic = false) => ({
  name,
  slug: name.toLowerCase(),
  is_domestic,
});

test('labels domestic and international locations', () => {
  expect(placeLabel({ location: 'Spiti' })).toBe('Spiti');
  expect(
    placeLabel({ location: 'Spiti', countries: [country('India', true)] }),
  ).toBe('Spiti');
  expect(
    placeLabel({ location: 'Baku', countries: [country('Azerbaijan')] }),
  ).toBe('Baku, Azerbaijan');
  expect(
    placeLabel({ location: 'Vietnam', countries: [country('Vietnam')] }),
  ).toBe('Vietnam');
  expect(
    placeLabel({
      location: 'Europe',
      countries: [country('France'), country('Netherlands')],
    }),
  ).toBe('Europe, France +1');
  expect(
    placeLabel({
      location: 'Hong Kong & Macau',
      countries: [country('Hong Kong'), country('Macau')],
    }),
  ).toBe('Hong Kong & Macau');
});
