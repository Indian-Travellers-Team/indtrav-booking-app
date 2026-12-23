import React from 'react';

const STEPS = ['Booking type', 'Traveller details', 'Payment'];

/** Progress indicator for the existing 3-screen booking flow. */
const BookingSteps: React.FC<{ current: 1 | 2 | 3 }> = ({ current }) => (
  <ol className="booking-steps" aria-label="Booking progress">
    {STEPS.map((label, i) => {
      const n = i + 1;
      const state =
        n < current ? 'is-done' : n === current ? 'is-current' : 'is-todo';
      return (
        <li
          key={label}
          className={`booking-steps__item ${state}`}
          aria-current={n === current ? 'step' : undefined}
        >
          <span className="booking-steps__dot">
            {n < current ? (
              <i className="fa-solid fa-check" aria-hidden="true"></i>
            ) : (
              n
            )}
          </span>
          <span className="booking-steps__label">{label}</span>
        </li>
      );
    })}
  </ol>
);

export default BookingSteps;
