import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles/App.css';
import App from './app.css';

// Get the root element
const container = document.getElementById('root');

// Create a root
const root = createRoot(container);

// Render the App component
root.render(<App />);