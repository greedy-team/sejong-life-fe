import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import AppErrorBoundary from './components/share/AppErrorBoundary';
import { AppProviders } from './provider/Provider.tsx';
import App from './App.tsx';
import './index.css';

async function enableMocking() {
  //   if (!import.meta.env.DEV) return;
  //   const { worker } = await import('./mock/browser');
  //   return worker.start({ onUnhandledRequest: 'bypass' });
}

enableMocking().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <AppErrorBoundary>
        <AppProviders>
          <App />
        </AppProviders>
      </AppErrorBoundary>
    </StrictMode>,
  );
});
