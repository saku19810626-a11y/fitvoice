import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

// Register PWA Service Worker for complete offline capabilities with immediate auto-update
const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    console.log('PWA: New version detected on Vercel/server, activating immediately...');
    updateSW(true);
  },
  onOfflineReady() {
    console.log('PWA: FITVOICE is ready for offline workouts!');
  },
  onRegisteredSW(_swUrl, registration) {
    if (registration) {
      // Check for updates on Vercel every 5 minutes and whenever user returns to the app
      setInterval(() => {
        registration.update();
      }, 5 * 60 * 1000);

      const checkUpdate = () => {
        if (!document.hidden) {
          registration.update();
        }
      };

      window.addEventListener('focus', checkUpdate);
      document.addEventListener('visibilitychange', checkUpdate);
    }
  },
});

// When a new Service Worker activates and takes control, reload to load new JS bundle immediately
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  let isRefreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!isRefreshing) {
      isRefreshing = true;
      window.location.reload();
    }
  });
}

createRoot(document.getElementById('root')!).render(<App />);
