import reviewData from '../data/reviews.json';
import type { NewReview, Review, ReviewSummary } from '../types/reviewTypes';

export const reviewSummary: ReviewSummary = reviewData.summary;
export const reviews: Review[] = reviewData.reviews as Review[];

// TODO: no backend yet. Replace with a POST to the reviews API once it exists;
// submitted reviews should be moderated before they are published.
export const submitReview = async (_review: NewReview): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 400));
};
