import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#12122a',
            color: '#e2e8f0',
            border: '1px solid rgba(99,102,241,0.3)',
            fontFamily: 'Rajdhani, sans-serif',
            fontSize: '15px',
          },
          success: {
            iconTheme: { primary: '#6366f1', secondary: '#050508' },
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
