import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

// Register PWA Service Worker for complete offline capabilities
registerSW({
  immediate: true,
  onNeedRefresh() {
    console.log('PWA: New version detected, updating...');
  },
  onOfflineReady() {
    console.log('PWA: FITVOICE is ready for offline workouts!');
  },
});

createRoot(document.getElementById('root')!).render(<App />);
