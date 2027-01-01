import axios from 'axios';
import { cachedGet } from './http';
import type {
  NewReview,
  ReviewErrors,
  ReviewPage,
  ReviewQuery,
} from '../types/reviewTypes';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';
const REVIEWS_URL = `${BASE_URL}/api/v1/web/reviews/`;

export const GOOGLE_REVIEWS_URL =
  'https://www.google.com/maps?cid=6577652878030365328';

export const fetchReviews = ({
  page = 1,
  pageSize,
  rating,
  source,
  trip,
}: ReviewQuery = {}) => {
  const params = new URLSearchParams();
  if (page > 1) params.set('page', String(page));
  if (pageSize) params.set('page_size', String(pageSize));
  if (rating) params.set('rating', rating);
  if (source) params.set('source', source);
  if (trip) params.set('trip', trip);
  const query = params.toString();
  return cachedGet<ReviewPage>(
    query ? `${REVIEWS_URL}?${query}` : REVIEWS_URL,
    60 * 1000,
  );
};

export const submitReview = async (review: NewReview): Promise<void> => {
  await axios.post(REVIEWS_URL, review);
};

// Turns a failed submission into messages the form can show.
export const submitErrors = (error: unknown): ReviewErrors => {
  const response = axios.isAxiosError(error) ? error.response : undefined;
  if (response?.status === 429) {
    return {
      form: 'You have sent several reviews just now. Please try again later.',
    };
  }
  if (response?.status === 400 && response.data) {
    const errors: Record<string, string> = {};
    Object.entries(response.data as Record<string, unknown>).forEach(
      ([field, messages]) => {
        errors[field] = Array.isArray(messages)
          ? String(messages[0])
          : String(messages);
      },
    );
    return errors;
  }
  return { form: 'Could not submit your review. Please try again.' };
};
