import React, { useEffect, useState } from 'react';
import { Container } from 'react-bootstrap';
import { useLocation } from 'react-router-dom';
import { reviews, reviewSummary, submitReview } from '../../api/reviewService';
import ReviewCard, { Stars } from './ReviewCard';
import './styles/Reviews.css';

const ReviewsPage: React.FC = () => {
  const { hash } = useLocation();
  const [name, setName] = useState('');
  const [trip, setTrip] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (hash === '#write') {
      document.getElementById('write')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [hash]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) {
      setError('Please enter your name and your review.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await submitReview({
        name: name.trim(),
        trip: trip.trim(),
        rating,
        text: text.trim(),
      });
      setSubmitted(true);
      setName('');
      setTrip('');
      setText('');
      setRating(5);
    } catch {
      setError('Could not submit your review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mountain-theme-wrapper rv-page">
      <Container>
        <header className="rv-page__head">
          <h1 className="it-section-title">Traveller reviews</h1>
          <p className="it-section-sub">
            Real experiences from people who travelled with Indian Travellers
            Team. Read their stories, or share your own.
          </p>
          <div className="rv-score rv-score--inline">
            <div className="rv-score__num">
              {reviewSummary.rating.toFixed(1)}
            </div>
            <Stars rating={reviewSummary.rating} />
            <div className="rv-score__sub">
              Based on {reviewSummary.count} reviews on Google
            </div>
          </div>
          <div className="rv-actions">
            <a href="#write" className="it-btn it-btn--primary">
              <i className="fa-solid fa-pen" aria-hidden="true"></i>
              Write a review
            </a>
            <a
              href={reviewSummary.googleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="it-btn it-btn--outline"
            >
              See all reviews on Google
            </a>
          </div>
        </header>

        <div className="rv-grid rv-grid--page">
          {reviews.map((r) => (
            <ReviewCard key={r.id} review={r} />
          ))}
        </div>

        <section id="write" className="rv-form-wrap">
          <h2 className="it-section-title">Write a review</h2>
          {submitted ? (
            <div className="rv-thanks" role="status">
              <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
              Thank you! Your review has been received and will appear after our
              team checks it.
            </div>
          ) : (
            <form className="rv-form" onSubmit={handleSubmit} noValidate>
              <label>
                Your name
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={80}
                  required
                />
              </label>
              <label>
                Trip (optional)
                <input
                  type="text"
                  value={trip}
                  onChange={(e) => setTrip(e.target.value)}
                  placeholder="e.g. Manali trip"
                  maxLength={80}
                />
              </label>
              <fieldset className="rv-rating-input">
                <legend>Rating</legend>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`rv-rating-input__star${n <= rating ? ' is-on' : ''}`}
                    onClick={() => setRating(n)}
                    aria-label={`${n} star${n > 1 ? 's' : ''}`}
                    aria-pressed={n === rating}
                  >
                    <i className="fa-solid fa-star" aria-hidden="true"></i>
                  </button>
                ))}
              </fieldset>
              <label>
                Your review
                <textarea
                  rows={5}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  maxLength={1000}
                  required
                />
              </label>
              {error && (
                <div className="rv-error" role="alert">
                  {error}
                </div>
              )}
              <button
                type="submit"
                className="it-btn it-btn--primary"
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit review'}
              </button>
            </form>
          )}
        </section>
      </Container>
    </div>
  );
};

export default ReviewsPage;
