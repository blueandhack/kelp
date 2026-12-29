import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.tsx';
import { restoreSession } from './session.ts';
import './index.css';

// Kelp 0.x kept long-lived tokens in this database
indexedDB.deleteDatabase('kelp');

void restoreSession();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
