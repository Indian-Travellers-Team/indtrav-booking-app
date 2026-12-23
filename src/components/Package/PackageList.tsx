import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchFeaturedPackages } from '../../api/packageTypeService';
import type { Package } from '../../types/packageTypes';
import { Container, Row, Col } from 'react-bootstrap';
import FeaturedPackages from './FeaturedPackages';
import PackageCard from './PackageCard';
import CallbackModal from '../CallbackModal'; // Import the CallbackModal component
import './styles/PackageList.css';

const PackageList: React.FC = () => {
  const { typeSlug } = useParams<{ typeSlug: string }>();
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<{
    name: string;
    id: number;
  } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await fetchFeaturedPackages(typeSlug);
        setPackages(data);
      } catch (error) {
        console.error('Error fetching packages:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [typeSlug]);

  const handleOpenModal = (pkg: Package) => {
    setSelectedPackage({ name: pkg.name, id: pkg.id });
    setShowModal(true);
  };

  if (loading) {
    return (
      <div className="mountain-theme-wrapper">
        <div className="mountain-loading">
          <div className="mountain-shape"></div>
          <div className="loading-text">Loading your adventures...</div>
        </div>
      </div>
    );
  }

  const title = typeSlug
    ? `${typeSlug.charAt(0).toUpperCase()}${typeSlug.slice(1)} Packages`
    : 'Packages';

  return (
    <div className="mountain-theme-wrapper pl-page">
      <Container className="package-list-container">
        <nav className="pd-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <i className="fa-solid fa-chevron-right" aria-hidden="true"></i>
          <span aria-current="page">{title}</span>
        </nav>

        <Row className="g-4">
          {/* Package List Section */}
          <Col lg={8} className="package-list-section">
            <div className="it-section-head">
              <div>
                <span className="it-eyebrow">
                  {packages.length} {packages.length === 1 ? 'trip' : 'trips'}
                </span>
                <h1 className="it-section-title">{title}</h1>
              </div>
            </div>

            {packages.length > 0 ? (
              <div className="it-grid pl-grid">
                {packages.map((pkg) => (
                  <PackageCard
                    key={pkg.id}
                    pkg={pkg}
                    to={`/packages/${pkg.slug}`}
                    onRequestCallback={handleOpenModal}
                  />
                ))}
              </div>
            ) : (
              <div className="pl-empty">
                No packages here yet. Call us on{' '}
                <a href="tel:+917531887472">+91 7531887472</a> and we will help
                you plan a trip.
              </div>
            )}
          </Col>

          {/* Featured Packages Section */}
          <Col lg={4} className="featured-packages-section">
            <div className="pl-aside">
              <FeaturedPackages />
            </div>
          </Col>
        </Row>

        {/* Callback Modal */}
        {selectedPackage && (
          <CallbackModal
            show={showModal}
            onHide={() => setShowModal(false)}
            packageName={selectedPackage.name}
            packageId={selectedPackage.id}
          />
        )}
      </Container>
    </div>
  );
};

export default PackageList;
