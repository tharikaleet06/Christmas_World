import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import './styles/animations.css';
import './styles/sections.css';
import './styles/fairytale.css';
import './styles/wonderland.css';
import './styles/movie.css';
import App from './App';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
