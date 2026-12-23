// src/index.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import 'bootstrap/dist/css/bootstrap.min.css';
// Only the FontAwesome styles actually used (solid + brands), not all.min.css
import '@fortawesome/fontawesome-free/css/fontawesome.min.css';
import '@fortawesome/fontawesome-free/css/solid.min.css';
import '@fortawesome/fontawesome-free/css/brands.min.css';
// Design-system layer: must load after Bootstrap so tokens/overrides win.
import './styles/theme.css';
import { fetchPackages } from './api/packageService';
import { fetchHomeData } from './api/homeService';

// Start critical API calls immediately, before React renders. The components
// that need this data share the same in-flight request via the cache.
fetchPackages().catch(() => {});
if (window.location.pathname === '/') {
  fetchHomeData().catch(() => {});
}

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement,
);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

reportWebVitals();
