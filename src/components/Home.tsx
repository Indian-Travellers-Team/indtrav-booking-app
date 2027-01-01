import React, { useEffect, useState, useRef } from 'react';
import { Container, Carousel } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { fetchHomeData } from '../api/homeService';
import { HomeResponse, Section, Package } from '../types/packageTypes';
import CallbackModal from './CallbackModal';
import PackageSearch from './PackageSearch';
import DestinationExplorer from './DestinationExplorer';
import PackageCard from './Package/PackageCard';
import ReviewsSection from './Reviews/ReviewsSection';
import '../styles/Home.css';

const sectionId = (title: string, index: number) =>
  `section-${index}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

const TRUST_POINTS = [
  {
    icon: 'fa-mountain-sun',
    title: 'Since 2018',
    text: 'Trips run by our own team',
  },
  {
    icon: 'fa-users',
    title: 'Thousands of travellers',
    text: 'Have travelled with us across India',
  },
  {
    icon: 'fa-route',
    title: 'Customised itineraries',
    text: 'Plans built around your group',
  },
  {
    icon: 'fa-headset',
    title: 'Talk to a real person',
    text: 'Call or WhatsApp +91 75318 87472',
  },
];

const Home: React.FC = () => {
  const [homeData, setHomeData] = useState<HomeResponse | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedPackageName, setSelectedPackageName] = useState<string | null>(
    null,
  );
  const [selectedPackageId, setSelectedPackageId] = useState<number | null>(
    null,
  );
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await fetchHomeData();
        setHomeData(data);
      } catch (error) {
        console.error('Error fetching home data:', error);
      }
    };
    fetchData();
  }, []);

  const handleOpenModal = (pkg: Package) => {
    setSelectedPackageName(pkg.name);
    setSelectedPackageId(pkg.id);
    setShowModal(true);
  };

  if (!homeData) {
    return (
      <div className="loading-container">
        <div className="mountain-loading">
          <div className="mountain-shape"></div>
          <div className="loading-text">
            Loading your mountain adventures...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mountain-theme-wrapper home-page">
      {/* Hero: headline + CTAs beside the promo banner carousel. Banners are
          designed creatives with their own text, so they are shown whole
          (contain) rather than cropped or covered by copy. */}
      <section id="bannerIndicators" className="home-hero">
        <Container>
          <div className="home-hero__grid">
            <div className="home-hero__copy">
              <span className="home-hero__eyebrow">
                <i className="fa-solid fa-mountain" aria-hidden="true"></i>
                Indian Travellers Team
              </span>
              <h1 className="home-hero__title">Discover Mountain Wonders</h1>
              <p className="home-hero__sub">
                Experience the thrill of adventure with Indian Travellers Team
              </p>
              <div className="home-hero__ctas">
                <a href="#trips" className="it-btn it-btn--accent">
                  Explore trips
                  <i className="fa-solid fa-arrow-down" aria-hidden="true"></i>
                </a>
                <a
                  href="tel:+917531887472"
                  className="it-btn it-btn--outline home-hero__call"
                >
                  <i className="fa-solid fa-phone" aria-hidden="true"></i>
                  Talk to a trip expert
                </a>
              </div>
            </div>

            <div className="home-hero__media">
              <Carousel
                indicators={homeData.banner_list.length > 1}
                controls={homeData.banner_list.length > 1}
                className="home-hero__carousel"
                interval={6000}
              >
                {homeData.banner_list.map((banner, index) => {
                  const img = (
                    <>
                      <img
                        className="home-hero__backdrop"
                        src={`${banner.image_url}`}
                        alt=""
                        aria-hidden="true"
                        loading={index === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                      />
                      <img
                        className="home-hero__img"
                        src={`${banner.image_url}`}
                        alt={`Slide ${index + 1}`}
                        loading={index === 0 ? 'eager' : 'lazy'}
                        fetchPriority={index === 0 ? 'high' : 'low'}
                        decoding="async"
                      />
                    </>
                  );
                  return (
                    <Carousel.Item key={index}>
                      {banner.direct_to ? (
                        <a
                          href={banner.direct_to}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="home-hero__slide"
                        >
                          {img}
                        </a>
                      ) : (
                        <div className="home-hero__slide">{img}</div>
                      )}
                    </Carousel.Item>
                  );
                })}
              </Carousel>
            </div>
          </div>
          <div className="home-hero__search">
            <PackageSearch />
          </div>
        </Container>
      </section>

      <Container>
        {/* Trust strip, overlapping the hero edge */}
        <div className="home-trust">
          <div className="it-trust">
            {TRUST_POINTS.map((t) => (
              <div className="it-trust__item" key={t.title}>
                <span className="it-trust__icon">
                  <i className={`fa-solid ${t.icon}`} aria-hidden="true"></i>
                </span>
                <div>
                  <div className="it-trust__title">{t.title}</div>
                  <div className="it-trust__text">{t.text}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <DestinationExplorer />

        {/* Quick-jump category chips */}
        {homeData.sections.length > 1 && (
          <nav id="trips" className="home-jump" aria-label="Trip categories">
            {homeData.sections.map((section, index) => (
              <a
                key={index}
                href={`#${sectionId(section.title, index)}`}
                className="home-jump__chip"
              >
                {section.title}
              </a>
            ))}
          </nav>
        )}
        {homeData.sections.length <= 1 && <div id="trips" />}

        {/* Package sections */}
        {homeData.sections.map((section: Section, index: number) => (
          <section
            key={index}
            id={sectionId(section.title, index)}
            className="it-section package-section"
          >
            <div className="it-section-head">
              <div>
                <h2 className="it-section-title">{section.title}</h2>
              </div>
              <Link
                to={
                  section.forward_to === 'international'
                    ? '/international'
                    : `/packages/type/${section.forward_to}`
                }
                className="it-btn it-btn--ghost view-all-link"
              >
                View all
                <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
              </Link>
            </div>

            {section.packages.length > 0 ? (
              <div
                className={`it-grid${section.packages.length > 1 ? ' home-package-grid' : ''}`}
              >
                {section.packages.map((pkg: Package) => (
                  <PackageCard
                    key={pkg.id}
                    pkg={pkg}
                    to={`/packages/${pkg.slug}/`}
                    onRequestCallback={handleOpenModal}
                  />
                ))}
              </div>
            ) : (
              <div className="home-empty">
                <i className="fa-solid fa-calendar-plus" aria-hidden="true"></i>
                <span>
                  New departures are being added. Call{' '}
                  <a href="tel:+917531887472">+91 7531887472</a> to hear about
                  them first.
                </span>
              </div>
            )}
          </section>
        ))}

        <ReviewsSection />

        {/* Testimonial */}
        <section className="it-section home-testimonial">
          <div className="home-testimonial__inner">
            <div className="home-testimonial__copy">
              <span className="it-eyebrow">Traveller stories</span>
              <h2 className="it-section-title">What Clients Say About Us?</h2>
              <p className="it-section-sub">
                Hear it straight from people who have travelled with us. Have a
                question before you book? Our team is a call away.
              </p>
              <div className="home-testimonial__ctas">
                <a href="tel:+917531887472" className="it-btn it-btn--primary">
                  <i className="fa-solid fa-phone" aria-hidden="true"></i>
                  Call us
                </a>
                <a
                  href="https://api.whatsapp.com/send?phone=7531887472&text=Hello team, I am contacting you regarding a trip."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="it-btn it-btn--whatsapp"
                >
                  <i className="fa-brands fa-whatsapp" aria-hidden="true"></i>
                  WhatsApp
                </a>
              </div>
            </div>
            <div className="home-testimonial__video">
              <video
                ref={videoRef}
                width="100%"
                height="auto"
                controls
                preload="none"
                poster="https://indiantravellersteam.s3.ap-south-1.amazonaws.com/Screenshot+2025-02-07+at+2.14.10%E2%80%AFPM.png"
                className="video-player"
              >
                <source
                  src="https://indiantravellersteam.s3.ap-south-1.amazonaws.com/client-testimonial1.mp4"
                  type="video/mp4"
                />
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
        </section>
      </Container>

      {/* Callback Modal */}
      <CallbackModal
        show={showModal}
        onHide={() => setShowModal(false)}
        packageName={selectedPackageName || ''}
        packageId={selectedPackageId || 0}
      />
    </div>
  );
};

export default Home;
