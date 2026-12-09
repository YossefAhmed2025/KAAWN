import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
// Side-effect import: configures i18next and sets <html lang> and <html dir>
// before the first render, so Arabic never flashes left-to-right.
import './i18n';
import './styles/global.css';

const root = document.getElementById('root');
if (!root) throw new Error('Root element #root is missing from index.html');

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
