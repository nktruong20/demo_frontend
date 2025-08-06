// src/index.js

import React from 'react';
import { createRoot } from 'react-dom/client';      // <-- đổi import
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

// Lấy thẻ root trên index.html
const container = document.getElementById('root');
// Khởi tạo root
const root = createRoot(container);
// Render App
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
