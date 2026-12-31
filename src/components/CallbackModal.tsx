import React, { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import { sendCallbackRequest } from '../api/callbackService';
import type { PackageMin } from '../types/packageTypes';
import '../styles/QuoteModal.css';

type CallbackModalProps = {
  show: boolean;
  onHide: () => void;
} & (
  | { packageName: string; packageId: number; packages?: never }
  | { packages: PackageMin[]; packageName?: never; packageId?: never }
);

const CallbackModal: React.FC<CallbackModalProps> = (props) => {
  const { show, onHide } = props;
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [selectedPackageId, setSelectedPackageId] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [nameError, setNameError] = useState(false);
  const [mobileError, setMobileError] = useState(false);
  const [packageError, setPackageError] = useState(false);

  const selectedPackage = props.packages?.find(
    (pkg) => String(pkg.id) === selectedPackageId,
  );
  const packageId = props.packageId ?? selectedPackage?.id;
  const packageName = props.packageName ?? selectedPackage?.name;
  const message = packageName ? `Requesting a quote for ${packageName}` : '';

  useEffect(() => {
    if (show) {
      setSubmitted(false);
      setError('');
      setNameError(false);
      setMobileError(false);
      setPackageError(false);
      setSelectedPackageId('');
    }
  }, [show]);

  const handleSendRequest = async (event: React.FormEvent) => {
    event.preventDefault();
    if (sending) return;
    setError('');
    const trimmedName = name.trim();
    const trimmedMobile = mobileNumber.trim();
    setNameError(!trimmedName);
    setMobileError(!trimmedMobile);
    setPackageError(packageId === undefined);
    if (!trimmedName || !trimmedMobile || packageId === undefined) return;
    setSending(true);
    try {
      const requestData = {
        package: packageId,
        name: trimmedName,
        mobile: trimmedMobile,
        message,
      };
      await sendCallbackRequest(requestData);
      setName('');
      setMobileNumber('');
      setSubmitted(true);
    } catch (error) {
      console.error('Error sending quote request:', error);
      setError('Failed to send your quote request. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      backdrop={sending ? 'static' : true}
      keyboard={!sending}
      aria-labelledby="quote-modal-title"
    >
      <Modal.Header closeButton={!sending}>
        <Modal.Title id="quote-modal-title">
          {submitted ? 'Request sent' : 'Get Quote'}
        </Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSendRequest} noValidate>
        <Modal.Body>
          {submitted ? (
            <div role="status">
              <p>Thank you! We will contact you as soon as possible.</p>
              <p>
                To know more, call us on{' '}
                <a href="tel:+917531887472">+91 7531887472</a>.
              </p>
            </div>
          ) : (
            <>
              <Form.Group controlId="callbackName">
                <Form.Label>
                  Your Name: <span aria-hidden="true">*</span>
                </Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  required
                  isInvalid={nameError}
                  aria-invalid={nameError}
                  aria-describedby={nameError ? 'quote-name-error' : undefined}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (e.target.value.trim()) setNameError(false);
                  }}
                />
                <Form.Control.Feedback
                  type="invalid"
                  id="quote-name-error"
                  role={nameError ? 'alert' : undefined}
                >
                  Please enter your name.
                </Form.Control.Feedback>
              </Form.Group>
              <Form.Group controlId="callbackMobileNumber" className="mt-3">
                <Form.Label>
                  Mobile Number: <span aria-hidden="true">*</span>
                </Form.Label>
                <Form.Control
                  type="tel"
                  placeholder="Enter your mobile number"
                  value={mobileNumber}
                  required
                  isInvalid={mobileError}
                  aria-invalid={mobileError}
                  aria-describedby={
                    mobileError ? 'quote-mobile-error' : undefined
                  }
                  onChange={(e) => {
                    setMobileNumber(e.target.value);
                    if (e.target.value.trim()) setMobileError(false);
                  }}
                />
                <Form.Control.Feedback
                  type="invalid"
                  id="quote-mobile-error"
                  role={mobileError ? 'alert' : undefined}
                >
                  Please enter your mobile number.
                </Form.Control.Feedback>
              </Form.Group>
              {props.packages && (
                <Form.Group controlId="quotePackage" className="mt-3">
                  <Form.Label>
                    Package: <span aria-hidden="true">*</span>
                  </Form.Label>
                  <Form.Select
                    value={selectedPackageId}
                    required
                    isInvalid={packageError}
                    aria-invalid={packageError}
                    aria-describedby={
                      packageError ? 'quote-package-error' : undefined
                    }
                    onChange={(e) => {
                      setSelectedPackageId(e.target.value);
                      if (e.target.value) setPackageError(false);
                    }}
                  >
                    <option value="">Select a package</option>
                    {props.packages.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.name}
                      </option>
                    ))}
                  </Form.Select>
                  <Form.Control.Feedback
                    type="invalid"
                    id="quote-package-error"
                    role={packageError ? 'alert' : undefined}
                  >
                    Please select a package.
                  </Form.Control.Feedback>
                </Form.Group>
              )}
              <Form.Group controlId="callbackMessage" className="mt-3">
                <Form.Label>Message:</Form.Label>
                <Form.Control as="textarea" rows={3} value={message} readOnly />
              </Form.Group>
              {error && (
                <p className="quote-modal__error" role="alert">
                  {error}
                </p>
              )}
            </>
          )}
          <div className="quote-modal__highlights">
            <div>
              <i className="fa-solid fa-clock" aria-hidden="true"></i>
              <span>Response as soon as possible</span>
            </div>
            <div>
              <i className="fa-solid fa-mountain-sun" aria-hidden="true"></i>
              <span>Trips since 2018</span>
            </div>
            <div>
              <i className="fa-solid fa-users" aria-hidden="true"></i>
              <span>Thousands of travellers</span>
            </div>
          </div>
        </Modal.Body>
        <Modal.Footer>
          {submitted ? (
            <Button variant="primary" onClick={onHide}>
              Close
            </Button>
          ) : (
            <Button variant="primary" type="submit" disabled={sending}>
              {sending ? 'Sending...' : 'Send Request'}
            </Button>
          )}
        </Modal.Footer>
      </Form>
    </Modal>
  );
};

export default CallbackModal;
