import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { applyPageMeta } from './meta';
import { applyUrlParams } from './urlParams';
import './styles.css';

applyUrlParams(window.location.search);
applyPageMeta(document);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
