import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import InternationalPage from './InternationalPage';
import { fetchCountries, fetchDestinations } from '../../api/countryService';
import { fetchPackagePage } from '../../api/packageTypeService';
import type { Package, PackagePage } from '../../types/packageTypes';

jest.mock('../../api/countryService');
jest.mock('../../api/packageTypeService');
// react-scripts' Jest cannot resolve react-router 7's exports, so stub it.
jest.mock(
  'react-router-dom',
  () => ({
    Link: ({ to, ...props }: { to: string }) => <a href={to} {...props} />,
    useParams: () => ({}),
  }),
  { virtual: true },
);

const trip = (id: number): Package =>
  ({
    id,
    slug: `trip-${id}`,
    name: `Trip ${id}`,
    image: null,
    location: 'Japan',
    countries: [],
    days: 5,
    nights: 4,
    starting_price: 1000 * id,
  }) as unknown as Package;

const page = (ids: number[], number: number, more: boolean): PackagePage => ({
  count: 3,
  page: number,
  page_size: 2,
  has_more: more,
  results: ids.map(trip),
  summary: {
    total: 3,
    starting_price: 1000,
    min_days: 5,
    max_days: 5,
    durations: ['short'],
    options: [1, 2, 3].map(trip),
  },
});

const fetchPage = fetchPackagePage as jest.Mock;

beforeEach(() => {
  (fetchCountries as jest.Mock).mockResolvedValue([]);
  (fetchDestinations as jest.Mock).mockResolvedValue([]);
  fetchPage.mockReset();
});

const renderPage = () => render(<InternationalPage />);

test('further trips are fetched only when Load more is clicked', async () => {
  fetchPage.mockImplementation((_type, { page: number }) =>
    Promise.resolve(number === 1 ? page([1, 2], 1, true) : page([3], 2, false)),
  );
  renderPage();

  expect(await screen.findByText('Trip 2')).toBeTruthy();
  expect(screen.queryByText('Trip 3')).toBeNull();
  expect(screen.getByText('3 trips')).toBeTruthy();
  expect(fetchPage).toHaveBeenCalledTimes(1);

  fireEvent.click(screen.getByRole('button', { name: 'Load more trips' }));

  expect(await screen.findByText('Trip 3')).toBeTruthy();
  expect(screen.getByText('Trip 1')).toBeTruthy();
  expect(fetchPage).toHaveBeenCalledTimes(2);
  expect(screen.queryByRole('button', { name: 'Load more trips' })).toBeNull();
});

test('a failed Load more keeps the trips and can be retried', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  fetchPage
    .mockResolvedValueOnce(page([1, 2], 1, true))
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(page([3], 2, false));
  renderPage();

  await screen.findByText('Trip 2');
  fireEvent.click(screen.getByRole('button', { name: 'Load more trips' }));
  expect(await screen.findByRole('alert')).toBeTruthy();
  expect(screen.getByText('Trip 1')).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Load more trips' }));
  expect(await screen.findByText('Trip 3')).toBeTruthy();
});

test('changing the sort starts again from the first page', async () => {
  fetchPage.mockResolvedValue(page([1, 2], 1, true));
  renderPage();
  await screen.findByText('Trip 1');

  fireEvent.change(screen.getByRole('combobox'), {
    target: { value: 'price' },
  });

  await waitFor(() =>
    expect(fetchPage).toHaveBeenLastCalledWith('international', {
      page: 1,
      duration: 'all',
      sort: 'price',
    }),
  );
});
