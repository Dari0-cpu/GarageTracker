import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { applyUIPreferences, loadUIPreferences } from './utils/storage';
import './styles/variables.css';
import './styles/global.css';

// Applica tema e colori prima del primo paint
applyUIPreferences(loadUIPreferences());

// Registra il Service Worker locale per il funzionamento offline
registerSW({
  immediate: true,
  onOfflineReady() {
    window.dispatchEvent(new CustomEvent('pwa-offline-ready'));
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);