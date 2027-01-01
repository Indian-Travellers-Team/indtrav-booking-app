import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import DestinationExplorer from './DestinationExplorer';
import { fetchDestinations } from '../api/countryService';

jest.mock('../api/countryService');
// react-scripts' Jest cannot resolve react-router 7's exports, so stub Link.
jest.mock(
  'react-router-dom',
  () => ({
    Link: ({ to, ...props }: { to: string }) => <a href={to} {...props} />,
  }),
  { virtual: true },
);

const tile = (name: string, is_domestic: boolean) => ({
  name,
  slug: name.toLowerCase(),
  is_domestic,
  image: null,
  package_count: 2,
  starting_price: 50000,
});

test('filters destinations and links each to its packages', async () => {
  jest
    .mocked(fetchDestinations)
    .mockResolvedValue([tile('Himachal', true), tile('Japan', false)]);
  render(<DestinationExplorer />);

  const japan = await screen.findByRole('link', { name: /Japan/ });
  expect(japan.getAttribute('href')).toBe('/international/japan');
  expect(
    screen.getByRole('link', { name: /Himachal/ }).getAttribute('href'),
  ).toBe('/packages/type/himachal');

  fireEvent.click(screen.getByRole('button', { name: 'International' }));
  expect(screen.queryByRole('link', { name: /Himachal/ })).toBeNull();
});
