import React, { useState } from 'react';
import { submitErrors, submitReview } from '../../api/reviewService';
import type { NewReview, ReviewErrors } from '../../types/reviewTypes';

const EMPTY: NewReview = {
  name: '',
  email: '',
  mobile: '',
  trip: '',
  rating: 0,
  text: '',
  website: '',
};

const RATING_LABELS = ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
const MAX_TEXT = 1000;

// Mirrors the server rules so most mistakes are caught before sending.
const validate = (review: NewReview): ReviewErrors => {
  const errors: ReviewErrors = {};
  const mobile = review.mobile.replace(/[\s\-()]/g, '');
  if (!review.rating) errors.rating = 'Please choose a star rating.';
  if (review.name.trim().length < 2) errors.name = 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(review.email.trim()))
    errors.email = 'Please enter a valid email address.';
  if (mobile && !/^\+?\d{10,15}$/.test(mobile))
    errors.mobile = 'Enter a valid mobile number.';
  if (review.text.trim().length < 10)
    errors.text = 'Please write at least 10 characters.';
  return errors;
};

const FieldError: React.FC<{ id: string; message?: string }> = ({
  id,
  message,
}) =>
  message ? (
    <span id={id} className="rv-error" role="alert">
      {message}
    </span>
  ) : null;

const ReviewForm: React.FC<{ trips: string[] }> = ({ trips }) => {
  const [review, setReview] = useState<NewReview>(EMPTY);
  const [errors, setErrors] = useState<ReviewErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const set = (field: keyof NewReview, value: string | number) => {
    setReview((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({
      ...current,
      [field]: undefined,
      form: undefined,
    }));
  };

  const inputProps = (field: Exclude<keyof NewReview, 'rating'>) => ({
    id: `rv-${field}`,
    value: review[field],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      set(field, e.target.value),
    'aria-invalid': Boolean(errors[field]),
    'aria-describedby': errors[field] ? `rv-${field}-error` : undefined,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const found = validate(review);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setSubmitting(true);
    try {
      await submitReview(review);
      setReview(EMPTY);
      setSubmitted(true);
    } catch (error) {
      setErrors(submitErrors(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="rv-thanks" role="status">
        <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
        <div>
          Thank you! Your review has been received and will appear after our
          team checks it.{' '}
          <button
            type="button"
            className="rv-card__more"
            onClick={() => setSubmitted(false)}
          >
            Write another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="rv-form" onSubmit={handleSubmit} noValidate>
      <fieldset
        className="rv-rating-input rv-form__full"
        aria-describedby={errors.rating ? 'rv-rating-error' : undefined}
      >
        <legend>Your rating *</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            className={`rv-rating-input__star${n <= review.rating ? ' is-on' : ''}`}
            onClick={() => set('rating', n)}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            aria-pressed={n === review.rating}
          >
            <i className="fa-solid fa-star" aria-hidden="true"></i>
          </button>
        ))}
        <span className="rv-rating-input__label">
          {RATING_LABELS[review.rating - 1]}
        </span>
        <FieldError id="rv-rating-error" message={errors.rating} />
      </fieldset>

      <div className="rv-field">
        <label htmlFor="rv-name">Your name *</label>
        <input
          {...inputProps('name')}
          type="text"
          autoComplete="name"
          maxLength={80}
          required
        />
        <FieldError id="rv-name-error" message={errors.name} />
      </div>
      <div className="rv-field">
        <label htmlFor="rv-trip">Trip / destination</label>
        <input
          {...inputProps('trip')}
          type="text"
          list="rv-trip-options"
          placeholder="e.g. Manali"
          maxLength={80}
        />
        <datalist id="rv-trip-options">
          {trips.map((trip) => (
            <option key={trip} value={trip} />
          ))}
        </datalist>
        <FieldError id="rv-trip-error" message={errors.trip} />
      </div>
      <div className="rv-field">
        <label htmlFor="rv-email">Email *</label>
        <input
          {...inputProps('email')}
          type="email"
          autoComplete="email"
          maxLength={254}
          required
        />
        <FieldError id="rv-email-error" message={errors.email} />
      </div>
      <div className="rv-field">
        <label htmlFor="rv-mobile">Mobile number</label>
        <input
          {...inputProps('mobile')}
          type="tel"
          autoComplete="tel"
          maxLength={20}
        />
        <FieldError id="rv-mobile-error" message={errors.mobile} />
      </div>
      <div className="rv-field rv-form__full">
        <label htmlFor="rv-text">Your review *</label>
        <textarea
          {...inputProps('text')}
          rows={5}
          maxLength={MAX_TEXT}
          placeholder="How was your trip? What did you enjoy, and what could be better?"
          required
        />
        <span className="rv-hint">
          {review.text.length}/{MAX_TEXT}
        </span>
        <FieldError id="rv-text-error" message={errors.text} />
      </div>

      {/* Honeypot: hidden from people, tempting to bots. */}
      <input
        {...inputProps('website')}
        className="rv-hp"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      <div className="rv-form__full">
        <FieldError id="rv-form-error" message={errors.form} />
        <p className="rv-hint">
          Your email and mobile number are never shown publicly.
        </p>
        <button
          type="submit"
          className="it-btn it-btn--primary"
          disabled={submitting}
        >
          {submitting ? 'Submitting...' : 'Submit review'}
        </button>
      </div>
    </form>
  );
};

export default ReviewForm;
