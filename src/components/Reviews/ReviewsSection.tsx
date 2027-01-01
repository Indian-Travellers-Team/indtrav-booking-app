import React from 'react';
import { Link } from 'react-router-dom';
import { reviews, reviewSummary } from '../../api/reviewService';
import ReviewCard, { Stars } from './ReviewCard';
import './styles/Reviews.css';

const PREVIEW_COUNT = 3;

const ReviewsSection: React.FC = () => (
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

    <div className="rv-overview">
      <div className="rv-score">
        <div className="rv-score__num">{reviewSummary.rating.toFixed(1)}</div>
        <Stars rating={reviewSummary.rating} />
        <div className="rv-score__sub">
          Based on {reviewSummary.count} reviews on Google
        </div>
      </div>
      <div className="rv-grid">
        {reviews.slice(0, PREVIEW_COUNT).map((r) => (
          <ReviewCard key={r.id} review={r} />
        ))}
      </div>
    </div>

    <div className="rv-actions">
      <Link to="/reviews#write" className="it-btn it-btn--primary">
        <i className="fa-solid fa-pen" aria-hidden="true"></i>
        Write a review
      </Link>
      <a
        href={reviewSummary.googleUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="it-btn it-btn--outline"
      >
        See reviews on Google
      </a>
    </div>
  </section>
);

export default ReviewsSection;
