// ==========================================
// IMPORTS
// ==========================================

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import './index.css';
import App from './App.jsx';


// ==========================================
// RENDER REACT APPLICATION
// ==========================================

createRoot(document.getElementById('root')).render(

    <StrictMode>

        <App />

    </StrictMode>

);