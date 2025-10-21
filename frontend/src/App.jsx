import React, { useState, useEffect } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';

function App(){
  const [page, setPage] = useState(localStorage.getItem('token') ? 'dashboard' : 'login');
  const [token, setToken] = useState(localStorage.getItem('token') || null);

  function onLogin(token) {
    localStorage.setItem('token', token);
    setToken(token);
    setPage('dashboard');
  }

  function onLogout(){
    localStorage.removeItem('token');
    setToken(null);
    setPage('login');
  }

  return (
    <div className="container">
      {page === 'login' && <Login onRegisterClick={()=>setPage('register')} onLogin={onLogin} />}
      {page === 'register' && <Register onLoginClick={()=>setPage('login')} onRegister={onLogin} />}
      {page === 'dashboard' && <Dashboard token={token} onLogout={onLogout} />}
    </div>
  );
}

export default App;
