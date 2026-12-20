import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { App } from './app/App';

const pagesRoute = new URLSearchParams(window.location.search).get('p');
if (pagesRoute && import.meta.env.BASE_URL !== '/') {
  const routePath = pagesRoute.startsWith('/') ? pagesRoute.slice(1) : pagesRoute;
  window.history.replaceState(
    null,
    '',
    `${import.meta.env.BASE_URL}${routePath}`,
  );
}

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root element #root not found');
}

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
