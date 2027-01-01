import React, { useState } from 'react';
import type { ItineraryDay } from '../../types/packageDetailTypes';

/**
 * Day-by-day itinerary as a timeline of expandable days: the first day is
 * open, the rest show their titles so the whole trip can be scanned at once.
 */
const DayByDay: React.FC<{ days: ItineraryDay[] }> = ({ days }) => {
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  const allOpen = open.size === days.length;

  const toggle = (index: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  return (
    <div className="pd-days mountain-card">
      <div className="pd-days__head">
        <h3 className="mountain-section-title">
          <span className="mountain-title-inner">Day-by-day itinerary</span>
        </h3>
        <button
          type="button"
          className="pd-days__toggle"
          onClick={() =>
            setOpen(allOpen ? new Set() : new Set(days.map((_, i) => i)))
          }
        >
          {allOpen ? 'Collapse all' : 'Expand all'}
        </button>
      </div>

      <ol className="pd-days__list">
        {days.map((day, index) => {
          const isOpen = open.has(index);
          const panelId = `pd-day-${index}`;
          return (
            <li
              key={`${day.day}-${index}`}
              className={`pd-day${isOpen ? ' is-open' : ''}`}
            >
              <button
                type="button"
                className="pd-day__summary"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(index)}
              >
                <span className="pd-day__badge">
                  <small>Day</small>
                  {day.day}
                </span>
                <span className="pd-day__title">
                  {day.title || `Day ${day.day}`}
                </span>
                <i className="fa-solid fa-chevron-down" aria-hidden="true"></i>
              </button>
              <div
                id={panelId}
                className="pd-day__body itinerary-content"
                hidden={!isOpen}
                dangerouslySetInnerHTML={{ __html: day.html }}
              />
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default DayByDay;
