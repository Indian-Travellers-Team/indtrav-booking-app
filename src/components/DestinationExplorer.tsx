import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchDestinations } from '../api/countryService';
import type { Destination } from '../types/countryTypes';
import { formatINR } from './Package/PackageCard';
import '../styles/DestinationExplorer.css';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'international', label: 'International' },
  { id: 'domestic', label: 'India' },
] as const;

type Filter = (typeof FILTERS)[number]['id'];

// A stable colour per destination for tiles that have no photo yet.
const hue = (name: string) =>
  Array.from(name).reduce((sum, ch) => sum * 31 + ch.charCodeAt(0), 7) % 360;

const DestinationExplorer: React.FC = () => {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const rail = useRef<HTMLUListElement>(null);

  useEffect(() => {
    fetchDestinations()
      .then(setDestinations)
      // The section is optional; the rest of the page works without it.
      .catch((error) => console.error('Error fetching destinations:', error));
  }, []);

  if (!destinations.length) return null;

  const shown = destinations.filter(
    (d) => filter === 'all' || d.is_domestic === (filter === 'domestic'),
  );

  const choose = (next: Filter) => {
    setFilter(next);
    rail.current?.scrollTo?.({ left: 0 });
  };

  const scroll = (direction: 1 | -1) =>
    rail.current?.scrollBy({
      left: direction * rail.current.clientWidth * 0.8,
      behavior: 'smooth',
    });

  return (
    <section className="it-section dest" aria-labelledby="dest-title">
      <div className="dest__head">
        <div>
          <span className="it-eyebrow">Where do you want to go?</span>
          <h2 id="dest-title" className="it-section-title">
            Explore destinations
          </h2>
        </div>
        <div className="dest__filters" role="group" aria-label="Filter">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className="dest__filter"
              aria-pressed={filter === f.id}
              onClick={() => choose(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="dest__arrows">
          <button
            type="button"
            className="dest__arrow"
            aria-label="Previous destinations"
            onClick={() => scroll(-1)}
          >
            <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
          </button>
          <button
            type="button"
            className="dest__arrow"
            aria-label="Next destinations"
            onClick={() => scroll(1)}
          >
            <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </button>
        </div>
      </div>

      <ul className="dest__rail" ref={rail}>
        {shown.map((d) => (
          <li key={`${d.is_domestic}-${d.slug}`}>
            <Link
              to={
                d.is_domestic
                  ? `/packages/type/${d.slug}`
                  : `/international/${d.slug}`
              }
              className="dest__tile"
              style={
                {
                  '--dest-hue': hue(d.name),
                } as React.CSSProperties
              }
            >
              {d.image && <img src={d.image} alt="" loading="lazy" />}
              <span className="dest__info">
                <span className="dest__name">{d.name}</span>
                <span className="dest__meta">
                  {d.package_count} {d.package_count === 1 ? 'trip' : 'trips'}
                  {d.starting_price
                    ? ` · from ${formatINR(Number(d.starting_price))}`
                    : ''}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default DestinationExplorer;
