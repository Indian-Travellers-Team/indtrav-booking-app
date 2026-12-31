import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/PrivacyPolicy.css';

// Keep in sync with public/privacy-policy.html (static copy for crawlers such
// as Meta's, which do not run JavaScript).
const LAST_UPDATED = '29 December 2026';
const EMAIL = 'booking.indiantravellersteam@gmail.com';
const PHONE = '+91 7531887472';

const PrivacyPolicy: React.FC = () => {
  return (
    <div className="privacy-container">
      <h1 className="privacy-title">Privacy Policy</h1>
      <p className="privacy-updated">Last updated: {LAST_UPDATED}</p>

      <p>
        Indian Travellers Team ("we", "us", "our") runs this website, our
        booking service and our business accounts on Facebook, Instagram and
        WhatsApp. This policy explains what personal information we collect, how
        we use it, who we share it with and the choices you have. By using our
        website or contacting us, you agree to this policy.
      </p>

      <h2>1. Information we collect</h2>
      <h3>Information you give us</h3>
      <ul>
        <li>
          <strong>Account details:</strong> your name, email address and mobile
          number when you sign in with Google or with a one-time password (OTP)
          sent to your phone.
        </li>
        <li>
          <strong>Booking details:</strong> the name, age, gender, email address
          and mobile number of each traveller, your room-sharing preference and
          the trip you book.
        </li>
        <li>
          <strong>Enquiries and quote requests:</strong> your name, mobile
          number and any message you send us through the quote form, phone,
          email, WhatsApp, Instagram or Facebook Messenger.
        </li>
        <li>
          <strong>Payment confirmation:</strong> payment screenshots, the
          transaction reference and the booking ID you send us. We do not
          collect or store your card, UPI PIN or bank login details. Payments
          are processed by your own payment app or bank.
        </li>
      </ul>
      <h3>Information collected automatically</h3>
      <ul>
        <li>
          Technical data such as your IP address, browser type, device type and
          the pages you visit, collected through server logs and our hosting and
          authentication providers.
        </li>
        <li>
          Data stored in your browser (local storage and cookies) to keep you
          signed in, remember your booking progress and whether you have seen
          the first-visit quote prompt.
        </li>
      </ul>

      <h2>2. How we use your information</h2>
      <ul>
        <li>To create and manage your account and bookings.</li>
        <li>To arrange your trip: transport, stays, permits and activities.</li>
        <li>
          To contact you about your booking, payment, trip updates, and changes
          to dates or itineraries.
        </li>
        <li>
          To reply to your enquiries on our website, phone, email, WhatsApp,
          Instagram and Facebook.
        </li>
        <li>
          To send you offers and new trip announcements, only if you have agreed
          to receive them. You can opt out at any time.
        </li>
        <li>
          To keep our services secure, prevent fraud and meet our legal
          obligations.
        </li>
      </ul>

      <h2>3. Information from Meta platforms</h2>
      <p>
        When you message us on WhatsApp, Instagram or Facebook Messenger, or
        respond to our ads or lead forms on these platforms, we receive the
        information you choose to share with us, such as your name, phone
        number, profile name and the content of your messages. We use this
        information only to reply to you, to share trip details you asked for
        and to manage your booking. We do not sell this information or use it
        for any purpose unrelated to your enquiry. Your use of these platforms
        is also covered by{' '}
        <a
          href="https://www.facebook.com/privacy/policy/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Meta's Privacy Policy
        </a>
        .
      </p>

      <h2>4. Who we share your information with</h2>
      <p>We do not sell or rent your personal information. We share it only:</p>
      <ul>
        <li>
          With travel partners who deliver your trip (hotels, homestays,
          transport operators, trek guides), and only what they need, such as
          your name, age, gender and contact number.
        </li>
        <li>
          With service providers who help us run our website and services:
          Google Firebase (sign-in), Amazon Web Services (hosting and storage)
          and Meta (WhatsApp, Instagram and Facebook messaging).
        </li>
        <li>
          With government authorities when the law requires it, for example for
          permits, police verification or a lawful request.
        </li>
      </ul>

      <h2>5. How long we keep your information</h2>
      <p>
        We keep your booking and account information for as long as your account
        is active and for as long as we need it to provide our services, resolve
        disputes and meet legal, tax and accounting requirements. After that we
        delete it or make it anonymous.
      </p>

      <h2>6. How we protect your information</h2>
      <p>
        We use reasonable security measures, including encrypted connections
        (HTTPS) and access controls, to protect your information. No method of
        sending or storing data over the internet is completely secure, so we
        cannot guarantee absolute security.
      </p>

      <h2>7. Your rights and choices</h2>
      <p>You can ask us at any time to:</p>
      <ul>
        <li>see a copy of the personal information we hold about you;</li>
        <li>correct information that is wrong or incomplete;</li>
        <li>delete your information;</li>
        <li>stop sending you promotional messages;</li>
        <li>withdraw any consent you have given us.</li>
      </ul>
      <p>
        To use any of these rights, contact us using the details below. We reply
        within 30 days.
      </p>

      <h2 id="data-deletion">8. How to delete your data</h2>
      <p>
        You can ask us to delete your account and all personal information we
        hold about you, including data we received through Facebook, Instagram
        or WhatsApp:
      </p>
      <ol>
        <li>
          Email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> with the subject "Data
          Deletion Request", or send the same message on WhatsApp to {PHONE}.
        </li>
        <li>
          Include the name, email address or phone number you used with us, so
          we can find your records.
        </li>
        <li>
          We confirm your request and delete your data within 30 days. We tell
          you when it is done.
        </li>
      </ol>
      <p>
        We may keep a small amount of information when the law requires it, for
        example invoices for tax purposes, or to settle an open booking or
        dispute.
      </p>

      <h2>9. Children</h2>
      <p>
        Our services are not meant for children under 18 booking on their own. A
        parent or guardian must make bookings for travellers under 18 and give
        their details with consent.
      </p>

      <h2>10. Links to other websites</h2>
      <p>
        Our website may link to other websites, such as payment apps or social
        media. We are not responsible for how they handle your information.
        Please read their privacy policies.
      </p>

      <h2>11. Changes to this policy</h2>
      <p>
        We may update this policy from time to time. We will post the new
        version on this page and change the "Last updated" date above.
      </p>

      <h2>12. Contact us</h2>
      <p>
        If you have questions or complaints about this policy or your data,
        contact us:
      </p>
      <address className="privacy-contact">
        <strong>Indian Travellers Team</strong>
        <br />
        C-1/7, Rohini Sector-16, Rohini, Delhi - 110085, India
        <br />
        Email: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <br />
        Phone / WhatsApp: <a href="tel:+917531887472">{PHONE}</a>
      </address>

      <p className="privacy-related">
        See also our <Link to="/terms">Terms &amp; Conditions</Link> and{' '}
        <Link to="/refund-policy">Refund Policy</Link>.
      </p>
    </div>
  );
};

export default PrivacyPolicy;
