import React from 'react';
import { Link } from 'react-router-dom';
import type { Package } from '../../types/packageTypes';
import { placeLabel } from '../../utils/place';
import placeholder from '../../assets/package-placeholder.svg';

export const formatINR = (value: number) =>
  `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

interface PackageCardProps {
  pkg: Package;
  /** Route for the "Explore" action (kept per-page to preserve existing URLs). */
  to: string;
  onRequestCallback: (pkg: Package) => void;
  imageLoading?: 'lazy' | 'eager';
}

/**
 * Package card used on Home and listing pages. Same three actions as before
 * (Explore / Call Now / Get Quote); layout follows the common
 * travel-marketplace pattern: photo first, location chip, duration, then a
 * clear "starting from" price right above the actions.
 */
const PackageCard: React.FC<PackageCardProps> = ({
  pkg,
  to,
  onRequestCallback,
  imageLoading = 'lazy',
}) => (
  <article className="it-card">
    <Link to={to} className="it-card__media" aria-label={pkg.name}>
      <img
        src={pkg.image || placeholder}
        alt={pkg.name}
        loading={imageLoading}
        decoding="async"
      />
      {placeLabel(pkg) && (
        <span className="it-chip">
          <i className="fa-solid fa-location-dot" aria-hidden="true"></i>
          {placeLabel(pkg)}
        </span>
      )}
    </Link>

    <div className="it-card__body">
      <div className="it-card__meta">
        <i className="fa-solid fa-clock" aria-hidden="true"></i>
        {pkg.days} Days / {pkg.nights} Nights
      </div>
      <h3 className="it-card__title">
        <Link to={to}>{pkg.name}</Link>
      </h3>

      <div className="it-price">
        {pkg.starting_price ? (
          <>
            <span className="it-price__label">Starting from</span>
            <span className="it-price__value">
              {formatINR(pkg.starting_price)}
              <span className="it-price__unit">/ person</span>
            </span>
          </>
        ) : (
          <>
            <span className="it-price__label">Price on request</span>
            <span className="it-price__value it-price__value--ask">
              Contact for Pricing
            </span>
          </>
        )}
      </div>

      <div className="it-card__actions">
        <button
          type="button"
          className="it-btn it-btn--accent"
          aria-label={`Get a quote for ${pkg.name}`}
          onClick={() => onRequestCallback(pkg)}
        >
          <i className="fa-solid fa-headset" aria-hidden="true"></i>
          Get Quote
        </button>
        <Link to={to} className="it-btn it-btn--outline it-btn--sm">
          Explore
        </Link>
        <a
          href="tel:+917531887472"
          className="it-btn it-btn--outline it-btn--sm"
        >
          <i className="fa-solid fa-phone" aria-hidden="true"></i>
          Call Now
        </a>
      </div>
    </div>
  </article>
);

export default PackageCard;
