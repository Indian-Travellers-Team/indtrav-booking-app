import React, { useEffect, useState } from 'react';
import { fetchFeaturedPackages } from '../../api/packageTypeService';
import type { PackageType } from '../../types/packageTypeTypes';
import { Link } from 'react-router-dom';
import { formatINR } from './PackageCard';
import './styles/FeaturedPackages.css';
import placeholder from '../../assets/package-placeholder.svg';

const FeaturedPackages: React.FC = () => {
  const [featuredPackages, setFeaturedPackages] = useState<PackageType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await fetchFeaturedPackages();
        setFeaturedPackages(data);
      } catch (error) {
        console.error('Error fetching featured packages:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="fp-box">
        <div className="fp-title">Featured Packages</div>
        <div className="fp-loading">Loading Featured Packages...</div>
      </div>
    );
  }

  if (featuredPackages.length === 0) {
    return (
      <div className="fp-box">
        <p className="fp-loading">
          No featured packages available at the moment.
        </p>
      </div>
    );
  }

  return (
    <div className="fp-box">
      <h2 className="fp-title">Featured Packages</h2>
      <ul className="fp-list">
        {featuredPackages.map((pkg) => (
          <li key={pkg.id}>
            <Link to={`/packages/${pkg.slug}`} className="fp-item">
              <img
                src={pkg.image || placeholder}
                alt={pkg.name}
                className="fp-thumb"
                loading="lazy"
                decoding="async"
              />
              <div className="fp-body">
                <div className="fp-name">{pkg.name}</div>
                <div className="fp-meta">
                  <i className="fa-solid fa-clock" aria-hidden="true"></i>{' '}
                  {pkg.days}D/{pkg.nights}N
                  {pkg.location && (
                    <>
                      {' · '}
                      <i
                        className="fa-solid fa-location-dot"
                        aria-hidden="true"
                      ></i>{' '}
                      {pkg.location}
                    </>
                  )}
                </div>
                <div className="fp-price">
                  {pkg.starting_price ? (
                    <>
                      <span>Starting from</span> {formatINR(pkg.starting_price)}
                    </>
                  ) : (
                    'Contact for Pricing'
                  )}
                </div>
                <span className="fp-cta">
                  Check Now
                  <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default FeaturedPackages;
