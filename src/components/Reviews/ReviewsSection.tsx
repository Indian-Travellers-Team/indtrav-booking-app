import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchReviews, GOOGLE_REVIEWS_URL } from '../../api/reviewService';
import type { ReviewPage } from '../../types/reviewTypes';
import ReviewCard, { Stars } from './ReviewCard';
import './styles/Reviews.css';

const PREVIEW_COUNT = 3;

const ReviewsSection: React.FC = () => {
  const [data, setData] = useState<ReviewPage | null>(null);

  useEffect(() => {
    let current = true;
    fetchReviews({ pageSize: PREVIEW_COUNT })
      .then((result) => current && setData(result))
      .catch((error) => console.error('Failed to fetch reviews:', error));
    return () => {
      current = false;
    };
  }, []);

  const hasReviews = Boolean(data && data.results.length > 0);

  return (
    <section className="it-section rv-section" aria-labelledby="rv-home-title">
      <div className="it-section-head">
        <div>
          <span className="it-eyebrow">Reviews</span>
          <h2 className="it-section-title" id="rv-home-title">
            Loved by travellers
          </h2>
        </div>
        <Link to="/reviews" className="it-btn it-btn--ghost view-all-link">
          See all reviews
          <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
        </Link>
      </div>

      {data && hasReviews && (
        <div className="rv-overview">
          <div className="rv-score">
            <div className="rv-score__num">
              {data.summary.average.toFixed(1)}
            </div>
            <Stars rating={data.summary.average} />
            <div className="rv-score__sub">
              Based on {data.summary.total} traveller review
              {data.summary.total === 1 ? '' : 's'}
            </div>
          </div>
          <div className="rv-grid">
            {data.results.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        </div>
      )}
      {data && !hasReviews && (
        <div className="rv-empty">
          Travelled with us? Be the first to share your experience.
        </div>
      )}

      <div className="rv-actions">
        <Link to="/reviews#write" className="it-btn it-btn--primary">
          <i className="fa-solid fa-pen" aria-hidden="true"></i>
          Write a review
        </Link>
        <a
          href={GOOGLE_REVIEWS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="it-btn it-btn--outline"
        >
          See reviews on Google
        </a>
      </div>
    </section>
  );
};

export default ReviewsSection;
