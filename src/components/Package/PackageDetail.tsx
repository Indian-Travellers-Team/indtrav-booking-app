import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  fetchPackageDetail,
  fetchRelatedPackages,
} from '../../api/packageDetailService';
import { fetchUpcomingTrips } from '../../api/upcomingTripsService';
import CostingComponent from './CostingComponent';
import ItineraryComponent from './ItineraryComponent';
import UpcomingTripsWithPagination from './UpcomingTripsWithPagination';
import DayByDay from './DayByDay';
import PackageCard, { formatINR } from './PackageCard';
import CallbackModal from '../CallbackModal';
import type { PackageDetail } from '../../types/packageDetailTypes';
import type { UpcomingTrip } from '../../types/upcomingTripTypes';
import type { Package } from '../../types/packageTypes';
import { Container } from 'react-bootstrap';
import { placeLabel } from '../../utils/place';
import { hue } from '../../utils/hue';
import './styles/PackageDetail.css';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'itinerary', label: 'Itinerary' },
  { id: 'inclusions', label: 'Inclusions' },
  { id: 'exclusions', label: 'Exclusions' },
  { id: 'dates', label: 'Dates & Prices' },
];

const WHATSAPP_URL =
  'https://api.whatsapp.com/send?phone=7531887472&text=Hello team, I am contacting you regarding a trip.';

const PackageDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [packageDetail, setPackageDetail] = useState<PackageDetail | null>(
    null,
  );
  const [upcomingTrips, setUpcomingTrips] = useState<UpcomingTrip[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(TABS[0].id);
  const [related, setRelated] = useState<Package[]>([]);
  const [quoteFor, setQuoteFor] = useState<{ id: number; name: string } | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setUpcomingTrips([]);
    setRelated([]);

    const fetchData = async () => {
      if (!slug) {
        setLoading(false);
        return;
      }
      try {
        const data = await fetchPackageDetail(slug);
        if (cancelled) return;
        setPackageDetail(data);
        setLoading(false); // show the page now; trips fill in when ready

        // Optional extra; the page is complete without it.
        fetchRelatedPackages(slug)
          .then((items) => !cancelled && setRelated(items))
          .catch(() => undefined);

        if (data.id) {
          const trips = await fetchUpcomingTrips(data.id);
          if (!cancelled) setUpcomingTrips(trips);
        }
      } catch (error) {
        console.error(
          'Error fetching package details or upcoming trips:',
          error,
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchData();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  // Reserve space for the mobile sticky booking bar (moves floating buttons up)
  useEffect(() => {
    if (!packageDetail) return;
    document.body.classList.add('has-mobile-bar');
    return () => document.body.classList.remove('has-mobile-bar');
  }, [packageDetail]);

  // Highlight the in-page tab for the section currently in view
  useEffect(() => {
    if (!packageDetail || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveTab(visible[0].target.id);
      },
      { rootMargin: '-140px 0px -55% 0px' },
    );
    TABS.forEach((t) => {
      const el = document.getElementById(t.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [packageDetail]);

  if (loading) {
    return (
      <div className="mountain-theme-wrapper">
        <div className="mountain-loading">
          <div className="mountain-shape"></div>
          <div className="loading-text">Loading your adventure...</div>
        </div>
      </div>
    );
  }

  if (!packageDetail) {
    return (
      <div className="mountain-theme-wrapper">
        <div className="not-found-message">
          Package not found. Try exploring another trail.
        </div>
      </div>
    );
  }

  const { costings } = packageDetail;
  const abroad = (packageDetail.countries ?? []).filter((c) => !c.is_domestic);
  const country = abroad[0];
  const days = packageDetail.day_plan ?? [];
  const highlights = packageDetail.highlights ?? [];
  const hasOverview = !!packageDetail.overview || highlights.length > 0;
  const hasDates = upcomingTrips.length > 0;
  const tabs = TABS.filter((t) => t.id !== 'overview' || hasOverview).map(
    (t) =>
      t.id === 'dates' && !hasDates
        ? { ...t, label: costings ? 'Prices' : 'Get a quote' }
        : t,
  );
  const prices = [
    costings?.quad_sharing_cost,
    costings?.triple_sharing_cost,
    costings?.double_sharing_cost,
  ].filter((p): p is number => typeof p === 'number' && p > 0);
  const fromPrice = prices.length ? Math.min(...prices) : null;

  return (
    <div className="mountain-theme-wrapper pd-page">
      <Container className="package-detail-container">
        {/* Breadcrumb */}
        <nav className="pd-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <i className="fa-solid fa-chevron-right" aria-hidden="true"></i>
          {country && (
            <>
              <Link to="/international">International</Link>
              <i className="fa-solid fa-chevron-right" aria-hidden="true"></i>
              <Link to={`/international/${country.slug}`}>{country.name}</Link>
              <i className="fa-solid fa-chevron-right" aria-hidden="true"></i>
            </>
          )}
          <span aria-current="page">{packageDetail.name}</span>
        </nav>

        {/* Hero */}
        <header
          className={`pd-hero${packageDetail.image ? '' : ' pd-hero--art'}`}
          style={
            {
              '--dest-hue': hue(placeLabel(packageDetail)),
            } as React.CSSProperties
          }
        >
          {packageDetail.image ? (
            <img
              src={packageDetail.image}
              alt={packageDetail.name}
              className="pd-hero__img"
              fetchPriority="high"
            />
          ) : (
            // No photo yet: a destination-coloured backdrop, not a grey box.
            <i
              className="fa-solid fa-earth-asia pd-hero__art"
              aria-hidden="true"
            ></i>
          )}
          <div className="pd-hero__shade" />
          <div className="pd-hero__content">
            <div className="pd-hero__chips">
              <span className="it-chip">
                <i className="fa-solid fa-clock" aria-hidden="true"></i>
                {packageDetail.days}D/{packageDetail.nights}N
              </span>
              {placeLabel(packageDetail) && (
                <span className="it-chip">
                  <i
                    className="fa-solid fa-location-dot"
                    aria-hidden="true"
                  ></i>
                  {placeLabel(packageDetail)}
                </span>
              )}
            </div>
            <h1 className="pd-hero__title">{packageDetail.name}</h1>
            {!!abroad.length && (
              <div className="pd-hero__countries">
                {abroad.map((c) => (
                  <Link key={c.slug} to={`/international/${c.slug}`}>
                    <i className="fa-solid fa-flag" aria-hidden="true"></i>
                    {c.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* Quick facts */}
        <div className="pd-facts">
          <div className="pd-fact">
            <span className="pd-fact__icon">
              <i className="fa-solid fa-calendar-days" aria-hidden="true"></i>
            </span>
            <div>
              <div className="pd-fact__label">Duration</div>
              <div className="pd-fact__value">
                {packageDetail.days} Days / {packageDetail.nights} Nights
              </div>
            </div>
          </div>
          <div className="pd-fact">
            <span className="pd-fact__icon">
              <i className="fa-solid fa-location-dot" aria-hidden="true"></i>
            </span>
            <div>
              <div className="pd-fact__label">Location</div>
              <div className="pd-fact__value">{placeLabel(packageDetail)}</div>
            </div>
          </div>
          <div className="pd-fact">
            <span className="pd-fact__icon">
              <i className="fa-solid fa-van-shuttle" aria-hidden="true"></i>
            </span>
            <div>
              <div className="pd-fact__label">Departures</div>
              <div className="pd-fact__value">
                {upcomingTrips.length
                  ? `${upcomingTrips.length} upcoming ${
                      upcomingTrips.length === 1 ? 'date' : 'dates'
                    }`
                  : 'Flexible, your dates'}
              </div>
            </div>
          </div>
          <div className="pd-fact">
            <span className="pd-fact__icon pd-fact__icon--accent">
              <i
                className="fa-solid fa-indian-rupee-sign"
                aria-hidden="true"
              ></i>
            </span>
            <div>
              <div className="pd-fact__label">Starting from</div>
              <div className="pd-fact__value">
                {fromPrice ? (
                  <>
                    {formatINR(fromPrice)}
                    <small> / person</small>
                  </>
                ) : (
                  'Contact for Pricing'
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sticky in-page tabs */}
        <nav className="pd-tabs" aria-label="Package sections">
          {tabs.map((t) => (
            <a
              key={t.id}
              href={`#${t.id}`}
              className={`pd-tab ${activeTab === t.id ? 'is-active' : ''}`}
              aria-current={activeTab === t.id ? 'true' : undefined}
            >
              {t.label}
            </a>
          ))}
        </nav>

        <div className="pd-layout">
          {/* Main column */}
          <div className="pd-main">
            {hasOverview && (
              <section
                id="overview"
                className="pd-anchor pd-overview mountain-card"
                aria-labelledby="pd-overview-title"
              >
                <h3 id="pd-overview-title" className="mountain-section-title">
                  <span className="mountain-title-inner">Trip overview</span>
                </h3>
                {packageDetail.overview && (
                  <div
                    className="pd-overview__text itinerary-content"
                    dangerouslySetInnerHTML={{
                      __html: packageDetail.overview,
                    }}
                  />
                )}
                {!!highlights.length && (
                  <>
                    <h4 className="pd-overview__subtitle">Trip highlights</h4>
                    <ul className="pd-highlights">
                      {highlights.map((h) => (
                        <li key={h.title} className="pd-highlight">
                          <i
                            className="fa-solid fa-star pd-highlight__icon"
                            aria-hidden="true"
                          ></i>
                          <div>
                            <div className="pd-highlight__title">{h.title}</div>
                            {h.text && (
                              <div className="pd-highlight__text">{h.text}</div>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </section>
            )}

            <section id="itinerary" className="pd-anchor itinerary-section">
              {days.length ? (
                <DayByDay days={days} />
              ) : (
                <ItineraryComponent itinerary={packageDetail.itinerary} />
              )}
              {days.length > 0 &&
                (packageDetail.sections ?? []).map((extra) => (
                  <div
                    key={extra.title}
                    className="pd-extra mountain-card itinerary-content"
                  >
                    <h4>{extra.title}</h4>
                    <div dangerouslySetInnerHTML={{ __html: extra.html }} />
                  </div>
                ))}
            </section>

            <div className="pd-incl-excl">
              <section
                id="inclusions"
                className="pd-anchor package-section inclusion-section mountain-card"
              >
                <div className="section-header">
                  <h3 className="mountain-section-title">
                    <span className="mountain-title-inner">
                      <i
                        className="fa-solid fa-circle-check pd-incl-icon"
                        aria-hidden="true"
                      ></i>
                      Inclusions
                    </span>
                  </h3>
                </div>
                <div
                  className="inclusion-content"
                  dangerouslySetInnerHTML={{ __html: packageDetail.inclusion }}
                />
              </section>

              <section
                id="exclusions"
                className="pd-anchor package-section exclusion-section mountain-card"
              >
                <div className="section-header">
                  <h3 className="mountain-section-title">
                    <span className="mountain-title-inner">
                      <i
                        className="fa-solid fa-circle-xmark pd-excl-icon"
                        aria-hidden="true"
                      ></i>
                      Exclusions
                    </span>
                  </h3>
                </div>
                <div
                  className="exclusion-content"
                  dangerouslySetInnerHTML={{ __html: packageDetail.exclusion }}
                />
              </section>
            </div>
          </div>

          {/* Booking sidebar */}
          <aside id="dates" className="pd-anchor pd-aside" aria-label="Book">
            <div className="pd-aside__sticky">
              <div className="package-side-card pd-price-card">
                <CostingComponent costings={packageDetail.costings} />
              </div>

              {hasDates ? (
                <UpcomingTripsWithPagination trips={upcomingTrips} />
              ) : (
                <div className="pd-quote">
                  <div className="pd-quote__title">
                    <i
                      className="fa-solid fa-calendar-check"
                      aria-hidden="true"
                    ></i>
                    Travel on your dates
                  </div>
                  <ul className="pd-quote__points">
                    <li>Pick any dates that suit your group</li>
                    <li>Hotels and sightseeing can be changed</li>
                    <li>Final price confirmed before you pay</li>
                  </ul>
                  <button
                    type="button"
                    className="it-btn it-btn--accent it-btn--block"
                    onClick={() => setQuoteFor(packageDetail)}
                  >
                    <i className="fa-solid fa-headset" aria-hidden="true"></i>
                    Get a free quote
                  </button>
                </div>
              )}

              <div className="pd-help">
                <div className="pd-help__title">Need help choosing?</div>
                <p className="pd-help__text">
                  Talk to our trip team about dates, group size or a custom
                  plan.
                </p>
                <div className="pd-help__actions">
                  <a
                    href="tel:+917531887472"
                    className="it-btn it-btn--outline it-btn--sm"
                  >
                    <i className="fa-solid fa-phone" aria-hidden="true"></i>
                    Call
                  </a>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="it-btn it-btn--whatsapp it-btn--sm"
                  >
                    <i className="fa-brands fa-whatsapp" aria-hidden="true"></i>
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
        {!!related.length && (
          <section
            className="it-section pd-related"
            aria-labelledby="pd-related"
          >
            <div className="it-section-head">
              <div>
                <span className="it-eyebrow">You may also like</span>
                <h2 id="pd-related" className="it-section-title">
                  {country ? `More trips to ${country.name}` : 'Similar trips'}
                </h2>
              </div>
              {country && (
                <Link
                  to={`/international/${country.slug}`}
                  className="it-btn it-btn--ghost"
                >
                  View all
                  <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                </Link>
              )}
            </div>
            <div className="it-grid pd-related__grid">
              {related.map((pkg) => (
                <PackageCard
                  key={pkg.id}
                  pkg={pkg}
                  to={`/packages/${pkg.slug}`}
                  onRequestCallback={setQuoteFor}
                />
              ))}
            </div>
          </section>
        )}
      </Container>

      {quoteFor && (
        <CallbackModal
          show
          onHide={() => setQuoteFor(null)}
          packageName={quoteFor.name}
          packageId={quoteFor.id}
        />
      )}

      {/* Mobile sticky booking bar */}
      <div className="pd-mobile-bar" role="region" aria-label="Book this trip">
        <div className="pd-mobile-bar__price">
          {fromPrice ? (
            <>
              <span className="pd-mobile-bar__label">From</span>
              <span className="pd-mobile-bar__value">
                {formatINR(fromPrice)}
                <small> / person</small>
              </span>
            </>
          ) : (
            <span className="pd-mobile-bar__value">Contact for Pricing</span>
          )}
        </div>
        {hasDates ? (
          <a href="#dates" className="it-btn it-btn--accent">
            Check dates
          </a>
        ) : (
          <button
            type="button"
            className="it-btn it-btn--accent"
            onClick={() => setQuoteFor(packageDetail)}
          >
            Get quote
          </button>
        )}
      </div>
    </div>
  );
};

export default PackageDetailPage;
