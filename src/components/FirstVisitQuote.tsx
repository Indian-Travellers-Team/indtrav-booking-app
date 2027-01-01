import React, { useEffect, useRef, useState } from 'react';
import { Alert, Button, Modal } from 'react-bootstrap';
import { fetchPackages } from '../api/packageService';
import type { PackageMin } from '../types/packageTypes';
import CallbackModal from './CallbackModal';

const STORAGE_KEY = 'first-visit-quote-shown';

const FirstVisitQuote: React.FC = () => {
  const [show, setShow] = useState(false);
  const [packages, setPackages] = useState<PackageMin[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    try {
      if (localStorage.getItem(STORAGE_KEY)) return;
      localStorage.setItem(STORAGE_KEY, '1');
    } catch (error) {
      console.error('Unable to remember first visit:', error);
    }
    setShow(true);
  }, []);

  useEffect(() => {
    if (!show) return;
    let active = true;
    setLoadError(false);
    fetchPackages()
      .then((data) => {
        if (active)
          setPackages([
            ...data.all_packages,
            ...(data.international_packages ?? []),
          ]);
      })
      .catch((error) => {
        console.error('Unable to load quote packages:', error);
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, [show, attempt]);

  if (!show) return null;

  if (packages && packages.length > 0) {
    return (
      <CallbackModal show onHide={() => setShow(false)} packages={packages} />
    );
  }

  return (
    <Modal
      show
      onHide={() => setShow(false)}
      centered
      aria-labelledby="first-visit-title"
    >
      <Modal.Header closeButton>
        <Modal.Title id="first-visit-title">Get Quote</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {loadError ? (
          <Alert variant="danger" role="alert">
            Unable to load packages. Please try again or call{' '}
            <a href="tel:+917531887472">+91 7531887472</a>.
          </Alert>
        ) : packages ? (
          <p>
            No packages are available right now. Call{' '}
            <a href="tel:+917531887472">+91 7531887472</a> to plan your trip.
          </p>
        ) : (
          <p role="status">Loading packages...</p>
        )}
      </Modal.Body>
      {loadError && (
        <Modal.Footer>
          <Button onClick={() => setAttempt((value) => value + 1)}>
            Try again
          </Button>
        </Modal.Footer>
      )}
    </Modal>
  );
};

export default FirstVisitQuote;
