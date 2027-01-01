import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import {
  fetchCountries,
  fetchCountryDetail,
  fetchDestinations,
} from '../../api/countryService';
import type {
  CountryDetail,
  CountrySummary,
  Destination,
} from '../../types/countryTypes';
import type {
  DurationId,
  Package,
  PackageMin,
  SortId,
} from '../../types/packageTypes';
import { usePagedPackages } from '../../hooks/usePagedPackages';
import PackageCard, { formatINR } from './PackageCard';
import CallbackModal from '../CallbackModal';
import { hue } from '../../utils/hue';
import './styles/PackageList.css';
import '../../styles/CountryPage.css';

const PHONE = '+917531887472';
const WHATSAPP_URL =
  'https://api.whatsapp.com/send?phone=7531887472&text=Hello team, I am contacting you regarding an international trip.';

const DURATIONS = [
  { id: 'all', label: 'Any length', test: () => true },
  { id: 'short', label: 'Up to 5 days', test: (d: number) => d <= 5 },
  { id: 'mid', label: '6–8 days', test: (d: number) => d >= 6 && d <= 8 },
  { id: 'long', label: '9+ days', test: (d: number) => d >= 9 },
] as const;

const SORTS = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'price', label: 'Price: low to high' },
  { id: 'days-asc', label: 'Duration: shortest first' },
  { id: 'days-desc', label: 'Duration: longest first' },
] as const;

const STEPS = [
  {
    icon: 'fa-comments',
    title: 'Tell us your plan',
    text: 'Dates, group size, budget and the pace you like.',
  },
  {
    icon: 'fa-route',
    title: 'Get a tailored itinerary',
    text: 'Hotels, transfers and sightseeing, priced for your group.',
  },
  {
    icon: 'fa-plane-departure',
    title: 'Travel with support',
    text: 'Our team stays a call or WhatsApp away throughout the trip.',
  },
];

const dayRange = (lo?: number | null, hi?: number | null) => {
  if (!lo || !hi) return null;
  return lo === hi ? `${lo} days` : `${lo}–${hi} days`;
};

const sortPackages = (packages: Package[], sort: SortId) => {
  const list = [...packages];
  // Priced trips first when sorting by price; "on request" ones go last.
  const price = (p: Package) => Number(p.starting_price) || Infinity;
  if (sort === 'price') list.sort((a, b) => price(a) - price(b));
  if (sort === 'days-asc') list.sort((a, b) => a.days - b.days);
  if (sort === 'days-desc') list.sort((a, b) => b.days - a.days);
  return list;
};

interface Fact {
  icon: string;
  label: string;
  value: React.ReactNode;
  accent?: boolean;
}

/** International trips: a landing page per country, or all of them. */
const InternationalPage: React.FC = () => {
  const { countrySlug } = useParams<{ countrySlug: string }>();
  const [countries, setCountries] = useState<CountrySummary[]>([]);
  const [tiles, setTiles] = useState<Destination[]>([]);
  const [country, setCountry] = useState<CountryDetail | null>(null);
  // Country pages only: a country's trips arrive together with its details.
  const [countryPackages, setPackages] = useState<Package[] | null>(null);
  const [missing, setMissing] = useState(false);
  const [duration, setDuration] = useState<DurationId>('all');
  const [sort, setSort] = useState<SortId>('recommended');
  const [quote, setQuote] = useState<PackageMin[] | null>(null);
  const [shownSlug, setShownSlug] = useState(countrySlug);

  // Reset during render, so the overview is never requested with old filters.
  if (shownSlug !== countrySlug) {
    setShownSlug(countrySlug);
    setDuration('all');
    setSort('recommended');
  }

  // The overview of all trips abroad is loaded a page at a time.
  const overview = usePagedPackages(
    'international',
    duration,
    sort,
    !countrySlug,
  );

  useEffect(() => {
    fetchCountries()
      .then((all) => setCountries(all.filter((c) => !c.is_domestic)))
      .catch(() => setCountries([]));
  }, []);

  useEffect(() => {
    if (countrySlug) return;
    fetchDestinations()
      .then((all) => setTiles(all.filter((d) => !d.is_domestic)))
      .catch(() => setTiles([]));
  }, [countrySlug]);

  useEffect(() => {
    let cancelled = false;
    setPackages(null);
    setCountry(null);
    setMissing(false);
    if (!countrySlug) return;

    fetchCountryDetail(countrySlug)
      .then((detail) => {
        if (cancelled) return;
        setCountry(detail);
        setPackages(detail.packages);
      })
      .catch((error) => {
        if (cancelled) return;
        if (error?.response?.status === 404) setMissing(true);
        else console.error('Error fetching international packages:', error);
        setPackages([]);
      });
    return () => {
      cancelled = true;
    };
  }, [countrySlug]);

  const name =
    country?.name ?? countries.find((c) => c.slug === countrySlug)?.name;
  const title = countrySlug
    ? `${name ?? 'International'} Tour Packages`
    : 'International Trips';

  useEffect(() => {
    document.title = `${title} | Indian Travellers Team`;
  }, [title]);

  const countryShown = useMemo(() => {
    const test = DURATIONS.find((d) => d.id === duration)!.test;
    return sortPackages(
      (countryPackages ?? []).filter((p) => test(p.days)),
      sort,
    );
  }, [countryPackages, duration, sort]);

  if (missing) {
    return (
      <div className="mountain-theme-wrapper pl-page">
        <Container className="package-list-container">
          <div className="pl-empty">
            We don't have trips for this destination yet.{' '}
            <Link to="/international">See all international trips</Link> or call{' '}
            <a href={`tel:${PHONE}`}>+91 7531887472</a> and we will plan one for
            you.
          </div>
        </Container>
      </div>
    );
  }

  const { summary } = overview;
  const list = countryPackages ?? [];
  // Whether the facts about the whole listing are known yet.
  const ready = countrySlug ? !!countryPackages : !!summary;
  // Whether the grid is still waiting for its first cards.
  const loading = countrySlug ? !countryPackages : overview.loading;
  const shown = countrySlug ? countryShown : overview.items;
  const total = countrySlug ? list.length : (summary?.total ?? 0);
  const matching = countrySlug ? countryShown.length : overview.count;
  const quoteOptions: PackageMin[] = countrySlug
    ? list
    : (summary?.options ?? []);
  const buckets = DURATIONS.filter(
    (d) =>
      d.id === 'all' ||
      (countrySlug
        ? list.some((p) => d.test(p.days))
        : summary?.durations.includes(d.id)),
  );
  const fromPrice = countrySlug
    ? country?.starting_price
    : summary?.starting_price;
  const lengths = countrySlug
    ? country && dayRange(country.min_days, country.max_days)
    : dayRange(summary?.min_days, summary?.max_days);
  const facts: Fact[] = [
    {
      icon: 'fa-suitcase-rolling',
      label: countrySlug ? 'Trips' : 'Destinations',
      value: countrySlug
        ? `${list.length} ${list.length === 1 ? 'itinerary' : 'itineraries'}`
        : `${countries.length} countries`,
    },
    ...(lengths
      ? [{ icon: 'fa-calendar-days', label: 'Trip length', value: lengths }]
      : []),
    {
      icon: 'fa-indian-rupee-sign',
      label: 'Starting from',
      accent: true,
      value: fromPrice ? (
        <>
          {formatINR(Number(fromPrice))}
          <small> / person</small>
        </>
      ) : (
        'Price on request'
      ),
    },
    ...(country?.best_time_to_visit
      ? [
          {
            icon: 'fa-sun',
            label: 'Best time to visit',
            value: country.best_time_to_visit,
          },
        ]
      : []),
    ...(country?.visa_info
      ? [{ icon: 'fa-passport', label: 'Visa', value: country.visa_info }]
      : []),
    ...(country?.currency
      ? [
          {
            icon: 'fa-money-bill-wave',
            label: 'Currency',
            value: country.currency,
          },
        ]
      : []),
  ];

  const tagline =
    country?.tagline ||
    (countrySlug
      ? `Handpicked ${name ?? ''} itineraries with hotels, transfers and sightseeing planned end to end, customised for your dates and group.`
      : 'Handpicked trips abroad, planned end to end by our team and customised for your dates and group.');

  return (
    <div className="mountain-theme-wrapper pl-page cp-page">
      <Container className="package-list-container">
        {/* Hero */}
        <header
          className="cp-hero"
          style={{ '--dest-hue': hue(name ?? 'World') } as React.CSSProperties}
        >
          {country?.image && (
            <img className="cp-hero__img" src={country.image} alt="" />
          )}
          <i
            className="fa-solid fa-earth-asia cp-hero__art"
            aria-hidden="true"
          ></i>
          <div className="cp-hero__content">
            <nav className="cp-crumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <i className="fa-solid fa-chevron-right" aria-hidden="true"></i>
              {countrySlug ? (
                <>
                  <Link to="/international">International</Link>
                  <i
                    className="fa-solid fa-chevron-right"
                    aria-hidden="true"
                  ></i>
                  <span aria-current="page">{name ?? '…'}</span>
                </>
              ) : (
                <span aria-current="page">International</span>
              )}
            </nav>
            <span className="cp-hero__eyebrow">
              <i className="fa-solid fa-plane" aria-hidden="true"></i>
              International holidays
            </span>
            <h1 className="cp-hero__title">{title}</h1>
            <p className="cp-hero__sub">{tagline}</p>
            <div className="cp-hero__ctas">
              <button
                type="button"
                className="it-btn it-btn--accent"
                disabled={!quoteOptions.length}
                onClick={() => setQuote(quoteOptions)}
              >
                <i className="fa-solid fa-headset" aria-hidden="true"></i>
                Get a free quote
              </button>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="it-btn it-btn--whatsapp"
              >
                <i className="fa-brands fa-whatsapp" aria-hidden="true"></i>
                WhatsApp us
              </a>
            </div>
          </div>
        </header>

        {/* Key facts */}
        <dl className="cp-facts">
          {facts.map((f) => (
            <div className="cp-fact" key={f.label}>
              <span
                className={`cp-fact__icon${f.accent ? ' cp-fact__icon--accent' : ''}`}
              >
                <i className={`fa-solid ${f.icon}`} aria-hidden="true"></i>
              </span>
              <div>
                <dt>{f.label}</dt>
                <dd>{ready ? f.value : '…'}</dd>
              </div>
            </div>
          ))}
        </dl>

        {(country?.about || !!country?.also_visits.length) && (
          <section className="cp-about" aria-label={`About ${name}`}>
            {country?.about && (
              <p className="cp-about__text">{country.about}</p>
            )}
            {!!country?.also_visits.length && (
              <div className="cp-combo">
                <span className="cp-combo__label">Often combined with</span>
                {country.also_visits.map((c) => (
                  <Link
                    key={c.slug}
                    to={`/international/${c.slug}`}
                    className="cp-combo__chip"
                  >
                    {c.name}
                    <i
                      className="fa-solid fa-arrow-right"
                      aria-hidden="true"
                    ></i>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Browse countries: tiles on the overview, a compact rail per country */}
        {countrySlug
          ? countries.length > 1 && (
              <nav className="cp-rail" aria-label="Other countries">
                <span className="cp-rail__label">Explore</span>
                <div className="cp-rail__track">
                  <Link to="/international" className="cp-rail__chip">
                    All countries
                  </Link>
                  {countries.map((c) => (
                    <Link
                      key={c.slug}
                      to={`/international/${c.slug}`}
                      className="cp-rail__chip"
                      aria-current={c.slug === countrySlug ? 'page' : undefined}
                    >
                      {c.name}
                      <span className="cp-rail__count">{c.package_count}</span>
                    </Link>
                  ))}
                </div>
              </nav>
            )
          : !!tiles.length && (
              <section className="it-section cp-countries">
                <div className="it-section-head">
                  <div>
                    <span className="it-eyebrow">Pick a destination</span>
                    <h2 className="it-section-title">Countries we travel to</h2>
                  </div>
                </div>
                <ul className="cp-tiles">
                  {tiles.map((d) => (
                    <li key={d.slug}>
                      <Link
                        to={`/international/${d.slug}`}
                        className="cp-tile"
                        style={
                          { '--dest-hue': hue(d.name) } as React.CSSProperties
                        }
                      >
                        {d.image && <img src={d.image} alt="" loading="lazy" />}
                        <span className="cp-tile__name">{d.name}</span>
                        <span className="cp-tile__meta">
                          {d.package_count}{' '}
                          {d.package_count === 1 ? 'trip' : 'trips'}
                          {d.starting_price
                            ? ` · from ${formatINR(Number(d.starting_price))}`
                            : ''}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

        {/* Packages */}
        <section className="it-section cp-trips" aria-labelledby="cp-trips">
          <div className="cp-toolbar">
            <div>
              <h2 id="cp-trips" className="it-section-title">
                {countrySlug ? `${name ?? ''} itineraries` : 'All trips abroad'}
              </h2>
              {!loading && ready && (
                <span className="cp-toolbar__count">
                  {matching === total
                    ? `${total} ${total === 1 ? 'trip' : 'trips'}`
                    : `${matching} of ${total} trips`}
                </span>
              )}
            </div>
            {total > 1 && (
              <div className="cp-toolbar__controls">
                {buckets.length > 2 && (
                  <div className="cp-seg" role="group" aria-label="Trip length">
                    {buckets.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        className="cp-seg__btn"
                        aria-pressed={duration === b.id}
                        onClick={() => setDuration(b.id)}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                )}
                <label className="cp-sort">
                  <span className="visually-hidden">Sort by</span>
                  <i
                    className="fa-solid fa-arrow-down-wide-short"
                    aria-hidden="true"
                  ></i>
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortId)}
                  >
                    {SORTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </div>

          {loading ? (
            <div className="mountain-loading">
              <div className="mountain-shape"></div>
              <div className="loading-text">Loading your adventures...</div>
            </div>
          ) : shown.length ? (
            <>
              <div className="it-grid pl-grid cp-grid">
                {shown.map((pkg) => (
                  <PackageCard
                    key={pkg.id}
                    pkg={pkg}
                    to={`/packages/${pkg.slug}`}
                    onRequestCallback={(p) => setQuote([p])}
                  />
                ))}
              </div>
              {!countrySlug && overview.hasMore && (
                <div className="cp-more">
                  {overview.failed && (
                    <p role="alert">Could not load more trips.</p>
                  )}
                  <button
                    type="button"
                    className="it-btn it-btn--primary"
                    disabled={overview.loadingMore}
                    onClick={overview.loadMore}
                  >
                    {overview.loadingMore ? 'Loading…' : 'Load more trips'}
                  </button>
                  <span className="cp-toolbar__count" aria-live="polite">
                    Showing {shown.length} of {matching}
                  </span>
                </div>
              )}
            </>
          ) : !countrySlug && overview.failed && summary ? (
            <div className="pl-empty">
              Could not load these trips.{' '}
              <button
                type="button"
                className="cp-link"
                onClick={overview.retry}
              >
                Try again
              </button>
            </div>
          ) : total ? (
            <div className="pl-empty">
              No trips of that length.{' '}
              <button
                type="button"
                className="cp-link"
                onClick={() => setDuration('all')}
              >
                Show all {total} trips
              </button>
            </div>
          ) : (
            <div className="pl-empty">
              No packages here yet. Call us on{' '}
              <a href={`tel:${PHONE}`}>+91 7531887472</a> and we will help you
              plan a trip.
            </div>
          )}
        </section>

        {/* How it works + custom trip CTA */}
        <section className="it-section cp-plan" aria-labelledby="cp-plan">
          <div className="cp-plan__head">
            <span className="it-eyebrow">Custom trips</span>
            <h2 id="cp-plan" className="it-section-title">
              Don't see the exact trip you want?
            </h2>
            <p className="it-section-sub">
              Every itinerary here can be changed: add a city, swap hotels or
              shift the dates. Here is how we plan it with you.
            </p>
          </div>
          <ol className="cp-steps">
            {STEPS.map((step, i) => (
              <li className="cp-step" key={step.title}>
                <span className="cp-step__icon">
                  <i className={`fa-solid ${step.icon}`} aria-hidden="true"></i>
                </span>
                <span className="cp-step__num">Step {i + 1}</span>
                <h3 className="cp-step__title">{step.title}</h3>
                <p className="cp-step__text">{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="cp-plan__ctas">
            <a href={`tel:${PHONE}`} className="it-btn it-btn--primary">
              <i className="fa-solid fa-phone" aria-hidden="true"></i>
              Call +91 75318 87472
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="it-btn it-btn--whatsapp"
            >
              <i className="fa-brands fa-whatsapp" aria-hidden="true"></i>
              WhatsApp
            </a>
          </div>
        </section>

        {quote &&
          (quote.length === 1 ? (
            <CallbackModal
              show
              onHide={() => setQuote(null)}
              packageName={quote[0].name}
              packageId={quote[0].id}
            />
          ) : (
            <CallbackModal
              show
              onHide={() => setQuote(null)}
              packages={quote.map(({ id, slug, name }) => ({ id, slug, name }))}
            />
          ))}
      </Container>
    </div>
  );
};

export default InternationalPage;
