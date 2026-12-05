import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

try {
  const savedStyle = localStorage.getItem('dashboard_ui_style');
  const uiStyle = savedStyle === 'classic' ? 'classic' : 'glassy';
  document.documentElement.setAttribute('data-ui-style', uiStyle);
  document.body.setAttribute('data-ui-style', uiStyle);
  if (uiStyle === 'glassy') {
    document.documentElement.classList.add('ui-glassy-v2');
    document.body.classList.add('ui-glassy-v2');
  }

  const savedTheme = localStorage.getItem('revenue_app_theme_mode');
  if (savedTheme === 'light') {
    document.documentElement.classList.add('theme-light');
    document.body.classList.add('theme-light');
  } else {
    document.documentElement.classList.add('theme-dark', 'dark');
    document.body.classList.add('theme-dark', 'dark');
  }
} catch {}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
