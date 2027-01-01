import React, { useEffect, useRef, useState } from 'react';
import { Container } from 'react-bootstrap';
import { useLocation, useSearchParams } from 'react-router-dom';
import { fetchReviews, GOOGLE_REVIEWS_URL } from '../../api/reviewService';
import type { ReviewPage } from '../../types/reviewTypes';
import Pagination from './Pagination';
import ReviewCard, { Stars } from './ReviewCard';
import ReviewForm from './ReviewForm';
import './styles/Reviews.css';

const STAR_KEYS = ['5', '4', '3', '2', '1'] as const;

const TRUST_POINTS = [
  'Reviews from real travellers',
  'Group trips, treks and pilgrimages',
  'Every review is checked before it goes live',
];

const Chip: React.FC<{
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ active, onClick, children }) => (
  <button
    type="button"
    className={`rv-chip${active ? ' is-on' : ''}`}
    onClick={onClick}
    aria-pressed={active}
  >
    {children}
  </button>
);

const ReviewsPage: React.FC = () => {
  const { hash } = useLocation();
  // Filters and page live in the URL, so a view can be shared or revisited.
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get('page')) || 1);
  const rating = params.get('rating') || '';
  const source = params.get('source') || '';
  const trip = params.get('trip') || '';

  const [data, setData] = useState<ReviewPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setFailed(false);
    fetchReviews({ page, rating, source, trip })
      .then((result) => current && setData(result))
      .catch((error) => {
        console.error('Failed to fetch reviews:', error);
        if (current) setFailed(true);
      })
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [page, rating, source, trip, attempt]);

  // Wait for the first load before jumping to the form: the list above it
  // changes height.
  const ready = !loading || data !== null;
  useEffect(() => {
    if (hash !== '#write') window.scrollTo(0, 0);
    else if (ready) document.getElementById('write')?.scrollIntoView();
  }, [hash, ready]);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next, { preventScrollReset: true });
  };

  const goToPage = (next: number) => {
    update('page', next > 1 ? String(next) : '');
    listRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const summary = data?.summary;
  const filtered = Boolean(rating || source || trip);

  return (
    <div className="mountain-theme-wrapper rv-page">
      <Container>
        <header className="rv-page__head">
          <div>
            <span className="it-eyebrow">Reviews</span>
            <h1 className="it-section-title">Traveller reviews and stories</h1>
            <p className="it-section-sub">
              Real experiences from people who travelled with Indian Travellers
              Team. Read their stories, or share your own.
            </p>
          </div>
          <div className="rv-actions">
            <a href="#write" className="it-btn it-btn--primary">
              <i className="fa-solid fa-pen" aria-hidden="true"></i>
              Write a review
            </a>
            <a
              href={GOOGLE_REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="it-btn it-btn--outline"
            >
              <i className="fa-brands fa-google" aria-hidden="true"></i>
              See us on Google
            </a>
          </div>
        </header>

        {summary && summary.total > 0 && (
          <section className="rv-summary" aria-label="Rating summary">
            <div className="rv-summary__score">
              <div className="rv-score__num">{summary.average.toFixed(1)}</div>
              <Stars rating={summary.average} />
              <div className="rv-score__sub">
                Based on {summary.total} traveller review
                {summary.total === 1 ? '' : 's'}
              </div>
            </div>
            <div className="rv-bars">
              {STAR_KEYS.map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`rv-bar${rating === star ? ' is-on' : ''}`}
                  onClick={() => update('rating', rating === star ? '' : star)}
                  aria-pressed={rating === star}
                  aria-label={`${summary.breakdown[star]} ${star} star reviews`}
                >
                  <span>{star} ★</span>
                  <span className="rv-bar__track">
                    <span
                      className="rv-bar__fill"
                      style={{
                        width: `${(summary.breakdown[star] / summary.total) * 100}%`,
                      }}
                    ></span>
                  </span>
                  <span>{summary.breakdown[star]}</span>
                </button>
              ))}
            </div>
            <ul className="rv-trust">
              {TRUST_POINTS.map((point) => (
                <li key={point}>
                  <i
                    className="fa-solid fa-circle-check"
                    aria-hidden="true"
                  ></i>
                  {point}
                </li>
              ))}
            </ul>
          </section>
        )}

        <div ref={listRef} className="rv-list">
          {summary && summary.total > 0 && (
            <div className="rv-filters">
              <div className="rv-tabs" role="group" aria-label="Review source">
                {[
                  ['', 'All reviews', summary.total],
                  ['google', 'Google', summary.sources.google],
                  ['website', 'Website', summary.sources.website],
                ].map(([value, label, count]) => (
                  <Chip
                    key={label}
                    active={source === value}
                    onClick={() => update('source', String(value))}
                  >
                    {label} <span className="rv-chip__count">{count}</span>
                  </Chip>
                ))}
              </div>
              <div className="rv-chips" role="group" aria-label="Star rating">
                <Chip active={!rating} onClick={() => update('rating', '')}>
                  All ratings
                </Chip>
                {STAR_KEYS.map((star) => (
                  <Chip
                    key={star}
                    active={rating === star}
                    onClick={() => update('rating', star)}
                  >
                    {star} star{star === '1' ? '' : 's'}
                  </Chip>
                ))}
              </div>
              {data && data.trips.length > 0 && (
                <div className="rv-chips" role="group" aria-label="Trip">
                  <Chip active={!trip} onClick={() => update('trip', '')}>
                    All trips
                  </Chip>
                  {data.trips.map((name) => (
                    <Chip
                      key={name}
                      active={trip.toLowerCase() === name.toLowerCase()}
                      onClick={() => update('trip', name)}
                    >
                      {name}
                    </Chip>
                  ))}
                </div>
              )}
            </div>
          )}

          {failed ? (
            <div className="rv-empty" role="alert">
              We could not load the reviews.
              <button
                type="button"
                className="it-btn it-btn--outline it-btn--sm"
                onClick={() => setAttempt(attempt + 1)}
              >
                Try again
              </button>
              {(filtered || page > 1) && (
                <button
                  type="button"
                  className="it-btn it-btn--ghost it-btn--sm"
                  onClick={() => setParams({})}
                >
                  Show all reviews
                </button>
              )}
            </div>
          ) : !data ? (
            <div className="rv-empty" role="status">
              Loading reviews...
            </div>
          ) : data.results.length === 0 ? (
            <div className="rv-empty">
              {filtered ? (
                <>
                  No reviews match these filters yet.
                  <button
                    type="button"
                    className="it-btn it-btn--outline it-btn--sm"
                    onClick={() => setParams({})}
                  >
                    Clear filters
                  </button>
                </>
              ) : (
                'No reviews yet. Be the first to share your trip.'
              )}
            </div>
          ) : (
            <div
              className={`rv-grid rv-grid--page${loading ? ' is-loading' : ''}`}
              aria-busy={loading}
            >
              {data.results.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          )}

          {data && !failed && (
            <Pagination
              page={data.page}
              totalPages={data.total_pages}
              onChange={goToPage}
            />
          )}
        </div>

        <section id="write" className="rv-form-wrap">
          <h2 className="it-section-title">
            Travelled with us? Share your experience
          </h2>
          <p className="it-section-sub">
            Your review helps other travellers plan better. It appears here
            after our team checks it.
          </p>
          <ReviewForm trips={data?.trips ?? []} />
        </section>
      </Container>
    </div>
  );
};

export default ReviewsPage;
