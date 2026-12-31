import React from 'react';
import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import FirstVisitQuote from './FirstVisitQuote';
import { fetchPackages } from '../api/packageService';

jest.mock('../api/packageService');
const getPackages = jest.mocked(fetchPackages);

beforeEach(() => {
  localStorage.clear();
  getPackages.mockReset();
});

test('shows once per browser, including with StrictMode', async () => {
  getPackages.mockResolvedValue({
    all_packages: [{ id: 1, name: 'Mountain trip', slug: 'mountain' }],
    summer_packages: [],
    winter_packages: [],
  });
  const { unmount } = render(
    <React.StrictMode>
      <FirstVisitQuote />
    </React.StrictMode>,
  );
  expect(await screen.findByLabelText(/Package:/)).toHaveValue('');
  fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  unmount();
  render(<FirstVisitQuote />);
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('shows an error and allows retry when packages fail to load', async () => {
  const log = jest.spyOn(console, 'error').mockImplementation(() => {});
  getPackages.mockRejectedValueOnce(new Error('Network error'));
  getPackages.mockResolvedValueOnce({
    all_packages: [{ id: 1, name: 'Mountain trip', slug: 'mountain' }],
    summer_packages: [],
    winter_packages: [],
  });
  render(<FirstVisitQuote />);
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Unable to load packages',
  );
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByLabelText(/Package:/)).toHaveValue('');
  log.mockRestore();
});
