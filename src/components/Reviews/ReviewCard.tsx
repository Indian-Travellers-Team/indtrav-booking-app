import React, { useState } from 'react';
import type { Review } from '../../types/reviewTypes';

const CLAMP_LENGTH = 220;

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

const ReviewCard: React.FC<{ review: Review }> = ({ review }) => {
  const [expanded, setExpanded] = useState(false);
  const long = review.text.length > CLAMP_LENGTH;

  return (
    <article className="rv-card">
      <header className="rv-card__head">
        <span className="rv-avatar" aria-hidden="true">
          {review.name.charAt(0).toUpperCase()}
        </span>
        <div>
          <div className="rv-card__name">{review.name}</div>
          <div className="rv-card__meta">
            {formatDate(review.date)} ·{' '}
            {review.source === 'google'
              ? 'Google review'
              : 'Verified traveller'}
          </div>
        </div>
      </header>
      <Stars rating={review.rating} />
      {review.trip && (
        <div className="rv-card__trip">
          <i className="fa-solid fa-location-dot" aria-hidden="true"></i>{' '}
          {review.trip}
        </div>
      )}
      <p
        className={`rv-card__text${long && !expanded ? ' rv-card__text--clamp' : ''}`}
      >
        {review.text}
      </p>
      {long && (
        <button
          type="button"
          className="rv-card__more"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
        >
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </article>
  );
};

export default ReviewCard;
