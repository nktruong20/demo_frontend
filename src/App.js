import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { profile } from './api';
import Login from './Login';
import Signup from './Signup';
import Dashboard from './Dashboard';

function App() {
  const [user, setUser] = useState(null);
  const nav = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      profile()
        .then(res => setUser(res.data))
        .catch(() => {
          localStorage.removeItem('token');
          nav('/login');
        });
    }
  }, [nav]);

  return (
    <Routes>
      <Route path="/login" element={<Login onLogin={u => setUser(u)} />} />
      <Route path="/signup" element={<Signup onSignup={u => setUser(u)} />} />
      <Route
        path="/"
        element={
          user ? <Dashboard user={user} /> : <Navigate to="/login" replace />
        }
      />
    </Routes>
  );
}

export default App;
