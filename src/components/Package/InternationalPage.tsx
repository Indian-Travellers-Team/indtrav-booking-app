import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import { fetchCountries, fetchCountryPackages } from '../../api/countryService';
import { fetchFeaturedPackages } from '../../api/packageTypeService';
import type { CountrySummary } from '../../types/countryTypes';
import type { Package } from '../../types/packageTypes';
import PackageCard from './PackageCard';
import CallbackModal from '../CallbackModal';
import './styles/PackageList.css';

/** International trips, all of them or narrowed to one country. */
const InternationalPage: React.FC = () => {
  const { countrySlug } = useParams<{ countrySlug: string }>();
  const [countries, setCountries] = useState<CountrySummary[]>([]);
  const [packages, setPackages] = useState<Package[] | null>(null);
  const [selected, setSelected] = useState<Package | null>(null);

  useEffect(() => {
    fetchCountries()
      .then((all) => setCountries(all.filter((c) => !c.is_domestic)))
      .catch(() => setCountries([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setPackages(null);
    const request: Promise<Package[]> = countrySlug
      ? fetchCountryPackages(countrySlug)
      : fetchFeaturedPackages('international');
    request
      .then((data) => !cancelled && setPackages(data))
      .catch((error) => {
        console.error('Error fetching international packages:', error);
        if (!cancelled) setPackages([]);
      });
    return () => {
      cancelled = true;
    };
  }, [countrySlug]);

  const country = countries.find((c) => c.slug === countrySlug);
  const title = country ? `${country.name} Packages` : 'International Trips';

  return (
    <div className="mountain-theme-wrapper pl-page">
      <Container className="package-list-container">
        <nav className="pd-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <i className="fa-solid fa-chevron-right" aria-hidden="true"></i>
          <span aria-current="page">{title}</span>
        </nav>

        <div className="it-section-head">
          <div>
            {packages && (
              <span className="it-eyebrow">
                {packages.length} {packages.length === 1 ? 'trip' : 'trips'}
              </span>
            )}
            <h1 className="it-section-title">{title}</h1>
          </div>
        </div>

        <nav className="home-jump intl-countries" aria-label="Countries">
          <Link
            to="/international"
            className="home-jump__chip"
            aria-current={countrySlug ? undefined : 'page'}
          >
            All countries
          </Link>
          {countries.map((c) => (
            <Link
              key={c.slug}
              to={`/international/${c.slug}`}
              className="home-jump__chip"
              aria-current={c.slug === countrySlug ? 'page' : undefined}
            >
              {c.name} ({c.package_count})
            </Link>
          ))}
        </nav>

        {!packages ? (
          <div className="mountain-loading">
            <div className="mountain-shape"></div>
            <div className="loading-text">Loading your adventures...</div>
          </div>
        ) : packages.length ? (
          <div className="it-grid pl-grid">
            {packages.map((pkg) => (
              <PackageCard
                key={pkg.id}
                pkg={pkg}
                to={`/packages/${pkg.slug}`}
                onRequestCallback={setSelected}
              />
            ))}
          </div>
        ) : (
          <div className="pl-empty">
            No packages here yet. Call us on{' '}
            <a href="tel:+917531887472">+91 7531887472</a> and we will help you
            plan a trip.
          </div>
        )}

        {selected && (
          <CallbackModal
            show
            onHide={() => setSelected(null)}
            packageName={selected.name}
            packageId={selected.id}
          />
        )}
      </Container>
    </div>
  );
};

export default InternationalPage;
