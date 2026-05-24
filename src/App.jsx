import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Cadastro from './pages/Cadastro';
import Feed from './pages/Feed';
import Perfil from './pages/Perfil';
import Amigos from './pages/Amigos';
import EditarPerfil from './pages/EditarPerfil';

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
}

function LoadingSplash() {
  return (
    <div className="loading-splash">
      <div className="loading-logo">∞</div>
      <span className="loading-text">Carregando...</span>
    </div>
  );
}

function App() {
  const [splashing, setSplashing] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setSplashing(false), 1400);
    return () => clearTimeout(t);
  }, []);

  if (splashing) return <LoadingSplash />;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/feed" element={<PrivateRoute><Feed /></PrivateRoute>} />
        <Route path="/perfil/:id" element={<PrivateRoute><Perfil /></PrivateRoute>} />
        <Route path="/amigos" element={<PrivateRoute><Amigos /></PrivateRoute>} />
        <Route path="/editar-perfil" element={<PrivateRoute><EditarPerfil /></PrivateRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
