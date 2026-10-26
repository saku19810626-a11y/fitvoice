import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

// Register PWA Service Worker for complete offline capabilities with immediate auto-update
const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    console.log('PWA: New version detected, updating immediately...');
    updateSW(true);
  },
  onOfflineReady() {
    console.log('PWA: FITVOICE is ready for offline workouts!');
  },
  onRegisteredSW(_swUrl, registration) {
    if (registration) {
      // Periodically check for updates every 10 minutes or when user returns to app
      setInterval(() => {
        registration.update();
      }, 10 * 60 * 1000);
      window.addEventListener('focus', () => {
        registration.update();
      });
    }
  },
});

createRoot(document.getElementById('root')!).render(<App />);
