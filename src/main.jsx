import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App.jsx';
import RedirectPage from './components/RedirectPage.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        {/* Rota pública: redireciona o link curto sem autenticação */}
        <Route path="/r/:shortCode" element={<RedirectPage />} />
        {/* Rota principal: gerencia estado de auth (login ou dashboard) */}
        <Route path="/*" element={<App />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
