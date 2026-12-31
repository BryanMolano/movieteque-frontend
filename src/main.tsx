import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { Analytics } from '@vercel/analytics/react';

import './i18n/Config.ts';
import './design/movieteque.css';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { isForbidden } from './api/MovietequeApi';

const queryClient = new QueryClient({
  // Si no hay permiso, insistir no sirve: se responde de una vez
  defaultOptions: { queries: { retry: (failures, error) => !isForbidden(error) && failures < 3 } },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
      <Analytics />
    </QueryClientProvider>
  </StrictMode>,
); 
