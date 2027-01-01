import React, { useEffect, useState } from 'react';
import {
  Container,
  Nav,
  Navbar as BootstrapNavbar,
  NavDropdown,
  Button,
} from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { fetchPackages } from '../api/packageService';
import { PackageMin, PackageResponse } from '../types/packageTypes';
import { useAuth } from '../AuthContext';
import { fetchCountries } from '../api/countryService';
import type { CountrySummary } from '../types/countryTypes';
import '../styles/Navbar.css';

const Navbar: React.FC = () => {
  const [packages, setPackages] = useState<PackageMin[]>([]);
  const [summerPackages, setSummerPackages] = useState<PackageMin[]>([]);
  const [winterPackages, setWinterPackages] = useState<PackageMin[]>([]);
  const [countries, setCountries] = useState<CountrySummary[]>([]);
  const [isExpanded, setIsExpanded] = useState(false); // Track navbar expansion

  const { user } = useAuth(); // Get user from Auth context

  useEffect(() => {
    const getPackages = async () => {
      try {
        const data: PackageResponse = await fetchPackages();
        setPackages(data.all_packages);
        setSummerPackages(data.summer_packages);
        setWinterPackages(data.winter_packages);
      } catch (error) {
        console.error('Failed to fetch packages:', error);
      }
    };

    getPackages();
    fetchCountries()
      .then((all) => setCountries(all.filter((c) => !c.is_domestic)))
      .catch((error) => console.error('Failed to fetch countries:', error));
  }, []);

  const handleLogout = async () => {
    try {
      const [{ auth }, { signOut }] = await Promise.all([
        import('../firebaseConfig'),
        import('firebase/auth'),
      ]);
      await signOut(auth);
      console.log('User logged out');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Close navbar on link click (for mobile view)
  const handleNavItemClick = () => {
    setIsExpanded(false);
  };

  return (
    <BootstrapNavbar
      expand="lg"
      className="navbar-custom sticky-top"
      expanded={isExpanded}
      onToggle={setIsExpanded}
    >
      <Container>
        <BootstrapNavbar.Brand as={Link} to="/" onClick={handleNavItemClick}>
          <img
            src="https://indiantraveller-cms-staticfiles.s3.amazonaws.com/tourism/img/logo.9325bd60d9bf.png"
            alt=""
            height="36"
          />
          <span className="brand-text">Indian Travellers Team</span>
        </BootstrapNavbar.Brand>
        <a
          href="tel:+917531887472"
          className="nav-call-pill d-lg-none"
          aria-label="Call +91 7531887472"
        >
          <i className="fa-solid fa-phone" aria-hidden="true"></i>
        </a>
        <BootstrapNavbar.Toggle aria-controls="navbar-nav" />
        <BootstrapNavbar.Collapse id="navbar-nav">
          <Nav className="ms-auto align-items-lg-center">
            <Nav.Link as={Link} to="/" onClick={handleNavItemClick}>
              Home
            </Nav.Link>
            <Nav.Link as={Link} to="/about-us" onClick={handleNavItemClick}>
              About Us
            </Nav.Link>
            <Nav.Link as={Link} to="/blogs/" onClick={handleNavItemClick}>
              Articles
            </Nav.Link>
            <NavDropdown title="Packages" id="packagesDropdown">
              {packages.map((pkg) => (
                <NavDropdown.Item
                  key={pkg.id}
                  as={Link}
                  to={`/packages/${pkg.slug}`}
                  onClick={handleNavItemClick}
                >
                  {pkg.name}
                </NavDropdown.Item>
              ))}
            </NavDropdown>
            <NavDropdown title="Summer Trips" id="summerTripsDropdown">
              {summerPackages.map((pkg) => (
                <NavDropdown.Item
                  key={pkg.id}
                  as={Link}
                  to={`/packages/${pkg.slug}`}
                  onClick={handleNavItemClick}
                >
                  {pkg.name}
                </NavDropdown.Item>
              ))}
            </NavDropdown>
            <NavDropdown title="Winter Trips" id="winterTripsDropdown">
              {winterPackages.map((pkg) => (
                <NavDropdown.Item
                  key={pkg.id}
                  as={Link}
                  to={`/packages/${pkg.slug}`}
                  onClick={handleNavItemClick}
                >
                  {pkg.name}
                </NavDropdown.Item>
              ))}
            </NavDropdown>
            {countries.length > 0 && (
              <NavDropdown title="International" id="internationalDropdown">
                <NavDropdown.Item
                  as={Link}
                  to="/international"
                  onClick={handleNavItemClick}
                >
                  All international trips
                </NavDropdown.Item>
                <NavDropdown.Divider />
                {countries.map((c) => (
                  <NavDropdown.Item
                    key={c.slug}
                    as={Link}
                    to={`/international/${c.slug}`}
                    onClick={handleNavItemClick}
                  >
                    {c.name}
                  </NavDropdown.Item>
                ))}
              </NavDropdown>
            )}
            <a
              href="tel:+917531887472"
              className="it-btn it-btn--accent it-btn--sm nav-call-cta d-none d-lg-inline-flex"
            >
              <i className="fa-solid fa-phone" aria-hidden="true"></i>
              +91 75318 87472
            </a>
            {/* Logout button and user email display */}
            {user && (
              <div className="nav-user d-flex align-items-center">
                <span className="nav-user-email" title={user.email || ''}>
                  <i className="fa-solid fa-circle-user" aria-hidden="true"></i>
                  {user.email}
                </span>
                <Button
                  variant="outline-secondary"
                  size="sm"
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </div>
            )}
          </Nav>
        </BootstrapNavbar.Collapse>
      </Container>
    </BootstrapNavbar>
  );
};

export default Navbar;
