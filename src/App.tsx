import React, { Suspense, lazy } from 'react';
import './styles/appStyles';
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
  useLocation,
} from 'react-router-dom';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import store, { persistor } from './store';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Snowfall from './components/Snowfall';
import Home from './components/Home';
import FirstVisitQuote from './components/FirstVisitQuote';
import { AuthProvider, useAuth } from './AuthContext';

// Route-level code splitting: only the landing page ships in the main bundle.
const PackageDetailPage = lazy(
  () => import('./components/Package/PackageDetail'),
);
const PackageList = lazy(() => import('./components/Package/PackageList'));
const InternationalPage = lazy(
  () => import('./components/Package/InternationalPage'),
);
const BlogList = lazy(() => import('./components/Blog/BlogList'));
const BlogDetailPage = lazy(() => import('./components/Blog/BlogDetail'));
const BookingHome = lazy(() => import('./components/BookingHome'));
const BookingForm = lazy(() => import('./components/Booking/BookingForm'));
const BookingSuccess = lazy(
  () => import('./components/Booking/BookingSuccess'),
);
const Auth = lazy(() => import('./components/Auth/Auth'));
const NotFound = lazy(() => import('./components/NotFound'));
const AboutUs = lazy(() => import('./components/AboutUs'));
const RefundPolicy = lazy(() => import('./components/RefundPolicy'));
const Terms = lazy(() => import('./components/Terms'));
const PrivacyPolicy = lazy(() => import('./components/PrivacyPolicy'));
const ReviewsPage = lazy(() => import('./components/Reviews/ReviewsPage'));

// Warm the most likely next-page chunks once the browser is idle, so clicking
// a package card doesn't wait on a chunk download.
if (typeof window !== 'undefined') {
  const warm = () => {
    import('./components/Package/PackageDetail');
    import('./components/Package/PackageList');
  };
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void) => number;
  };
  if (w.requestIdleCallback) w.requestIdleCallback(warm);
  else setTimeout(warm, 2000);
}

const RouteFallback = () => (
  <div className="mountain-theme-wrapper" style={{ minHeight: '60vh' }} />
);

const ProtectedRoute: React.FC<{ element: React.JSX.Element }> = ({
  element,
}) => {
  const { user, loading } = useAuth();
  const tripId = new URLSearchParams(window.location.search).get('trip_id'); // Get trip_id from URL

  if (loading) return <div>Loading...</div>; // Show loading state

  return user ? element : <Navigate to={`/login?trip_id=${tripId || ''}`} />; // Redirect with trip_id
};

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <PersistGate loading={<div>Loading...</div>} persistor={persistor}>
        <AuthProvider>
          <Router>
            <Navbar />
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about-us" element={<AboutUs />} />
                <Route path="/reviews" element={<ReviewsPage />} />
                <Route path="/refund-policy" element={<RefundPolicy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route
                  path="/privacy"
                  element={<Navigate to="/privacy-policy" replace />}
                />
                <Route path="/blogs" element={<BlogList />} />
                <Route path="/blogs/:slug" element={<BlogDetailPage />} />
                <Route path="/packages/:slug" element={<PackageDetailPage />} />
                <Route
                  path="/packages/type/:typeSlug"
                  element={<PackageList />}
                />
                <Route path="/international" element={<InternationalPage />} />
                <Route
                  path="/international/:countrySlug"
                  element={<InternationalPage />}
                />
                <Route path="/login" element={<AuthWrapper />} />{' '}
                {/* Updated */}
                <Route
                  path="/booking"
                  element={<ProtectedRoute element={<BookingHome />} />}
                />
                <Route
                  path="/booking/:type"
                  element={<ProtectedRoute element={<BookingForm />} />}
                />
                {/* Add BookingSuccess route */}
                <Route path="/booking/success" element={<BookingSuccess />} />
                {/* More protected routes */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
            <Footer />
            <Snowfall />
            <FirstVisitQuote />
          </Router>
        </AuthProvider>
      </PersistGate>
    </Provider>
  );
};

// Wrapper to handle redirect logic for authenticated users
const AuthWrapper: React.FC = () => {
  const { user } = useAuth();
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const tripId = params.get('trip_id');

  // If already logged in, send back to booking with trip_id or home
  if (user) {
    const target = tripId ? `/booking?trip_id=${tripId}` : '/';
    return <Navigate to={target} replace />;
  }

  // Otherwise show login / signup UI
  return <Auth />;
};

export default App;
