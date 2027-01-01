import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { submitReview } from '../../api/reviewService';
import { pageItems } from './Pagination';
import ReviewForm from './ReviewForm';

jest.mock('../../api/reviewService', () => ({
  submitReview: jest.fn(),
  submitErrors: () => ({ form: 'Could not submit your review.' }),
}));

const fill = (label: RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

const submit = () =>
  fireEvent.click(screen.getByRole('button', { name: 'Submit review' }));

const fillValid = () => {
  fireEvent.click(screen.getByRole('button', { name: '4 stars' }));
  fill(/your name/i, 'Ravi');
  fill(/^email/i, 'ravi@example.com');
  fill(/your review/i, 'Loved the mountains and the team.');
};

beforeEach(() => jest.mocked(submitReview).mockReset());

test('does not send until the required fields are filled', () => {
  render(<ReviewForm trips={[]} />);
  submit();
  expect(screen.getAllByRole('alert')).toHaveLength(4);
  expect(submitReview).not.toHaveBeenCalled();
});

test('sends the review and says it will be checked', async () => {
  jest.mocked(submitReview).mockResolvedValue();
  render(<ReviewForm trips={[]} />);
  fillValid();
  submit();
  expect(await screen.findByRole('status')).toHaveTextContent(
    'after our team checks it',
  );
  expect(submitReview).toHaveBeenCalledWith(
    expect.objectContaining({ rating: 4, name: 'Ravi', website: '' }),
  );
});

test('keeps what was typed when sending fails', async () => {
  jest.mocked(submitReview).mockRejectedValue(new Error('offline'));
  render(<ReviewForm trips={[]} />);
  fillValid();
  submit();
  await waitFor(() =>
    expect(screen.getByRole('alert')).toHaveTextContent('Could not submit'),
  );
  expect(screen.getByLabelText(/your name/i)).toHaveValue('Ravi');
});

test('page list keeps the ends and neighbours', () => {
  expect(pageItems(1, 3)).toEqual([1, 2, 3]);
  expect(pageItems(6, 12)).toEqual([1, 'gap', 5, 6, 7, 'gap', 12]);
});
