import React from 'react';
import type { Review } from '../../types/reviewTypes';

export const Stars: React.FC<{ rating: number }> = ({ rating }) => (
  <span className="rv-stars" role="img" aria-label={`${rating} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <i
        key={n}
        className={`fa-solid fa-star${n <= Math.round(rating) ? '' : ' rv-star--off'}`}
        aria-hidden="true"
      ></i>
    ))}
  </span>
);

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
  });

const ReviewCard: React.FC<{ review: Review }> = ({ review }) => (
  <article className="rv-card">
    <header className="rv-card__head">
      <span className="rv-avatar" aria-hidden="true">
        {review.name.charAt(0).toUpperCase()}
      </span>
      <div>
        <div className="rv-card__name">{review.name}</div>
        <div className="rv-card__meta">
          {formatDate(review.date)} ·{' '}
          {review.source === 'google' ? 'Google review' : 'Verified traveller'}
        </div>
      </div>
    </header>
    <Stars rating={review.rating} />
    {review.trip && <div className="rv-card__trip">{review.trip}</div>}
    <p className="rv-card__text">{review.text}</p>
  </article>
);

export default ReviewCard;
