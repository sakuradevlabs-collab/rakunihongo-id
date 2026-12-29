import { createRoot } from 'react-dom/client';
import { HashRouter, MemoryRouter } from 'react-router';
import { App } from './app/App.jsx';
import { ProgressProvider } from './app/ProgressProvider.jsx';
import { ThemeProvider } from './app/ThemeProvider.jsx';
import { startApp } from './services/install.js';
import { progressRepository } from './services/progress/index.js';
import './styles/tokens.css';
import './styles/site.css';

// HashRouter: alamat seperti #/pola/3 tetap terbuka di GitHub Pages tanpa pengaturan server.
// Pratinjau di claude.ai berjalan dalam bingkai yang membatasi alamat halaman, jadi memakai MemoryRouter.
const Router = import.meta.env.VITE_PREVIEW ? MemoryRouter : HashRouter;

startApp();
createRoot(document.getElementById('root')).render(
  <ThemeProvider>
    <ProgressProvider repository={progressRepository}>
      <Router><App /></Router>
    </ProgressProvider>
  </ThemeProvider>,
);
