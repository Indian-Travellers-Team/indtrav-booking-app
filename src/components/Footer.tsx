import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Footer.css';

const Footer: React.FC = () => {
  return (
    <footer className="footer-bg">
      <div className="container">
        {/* Contact CTA band */}
        <div className="footer-cta">
          <div>
            <div className="footer-cta__title">Planning your next trip?</div>
            <div className="footer-cta__text">
              Our team will help you pick dates, plan the route and book.
            </div>
          </div>
          <div className="footer-cta__actions">
            <a href="tel:+917531887472" className="it-btn it-btn--accent">
              <i className="fa-solid fa-phone" aria-hidden="true"></i>
              +91 7531887472
            </a>
            <a
              href="mailto:booking.indiantravellersteam@gmail.com"
              className="it-btn footer-cta__ghost"
            >
              <i className="fa-solid fa-envelope" aria-hidden="true"></i>
              Email us
            </a>
          </div>
        </div>

        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <img
                src="https://indiantraveller-cms-staticfiles.s3.amazonaws.com/tourism/img/indian-travellers-team-logo.27f95d45db0e.png"
                alt="Indian Travellers Team Logo"
                loading="lazy"
              />
            </Link>
            <p className="footer-about">
              Turning dream destinations into real journeys since 2018.
            </p>
            <a
              href="https://www.instagram.com/indian.travellers.trips/"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social"
            >
              <i className="fa-brands fa-instagram"></i> Follow Us on Instagram
            </a>
          </div>

          <nav className="footer-column" aria-label="Company">
            <div className="footer-title">Company</div>
            <Link to="/about-us" className="footer-item">
              About Us
            </Link>
            <Link to="/blogs/" className="footer-item">
              Travel Articles
            </Link>
            <Link to="/technology" className="footer-item">
              Technology & Developer
            </Link>
          </nav>

          <nav className="footer-column" aria-label="Policies">
            <div className="footer-title">Policies</div>
            <Link to="/terms" className="footer-item">
              Terms & Conditions
            </Link>
            <Link to="/refund-policy" className="footer-item">
              Refund Policy
            </Link>
            <Link to="/privacy-policy" className="footer-item">
              Privacy Policy
            </Link>
          </nav>

          <div className="footer-column">
            <div className="footer-title">Contact</div>
            <a
              href="mailto:booking.indiantravellersteam@gmail.com"
              className="footer-item footer-contact"
            >
              <i className="fa-solid fa-envelope" aria-hidden="true"></i>
              <span>Email: booking.indiantravellersteam@gmail.com</span>
            </a>
            <a href="tel:+917531887472" className="footer-item footer-contact">
              <i className="fa-solid fa-phone" aria-hidden="true"></i>
              <span>Phone: +91 7531887472</span>
            </a>
            <div className="footer-item footer-contact address">
              <i className="fa-solid fa-location-dot" aria-hidden="true"></i>
              <span>
                C-1/7, Rohini Sector-16, Rohini, Delhi - 110085 <br />
                (Near District Park)
              </span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="copyright-text">
            © 2024 Indian Travellers Team All rights reserved.
          </div>
          <div className="caption">
            Content on this site is copyright protected with respective
            copyrights. Unauthorized use is prohibited.
          </div>
          <div className="made-with-love">
            Made with <span className="heart">♥</span> by Indian Travellers Team
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
