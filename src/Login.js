import React, { useState } from 'react';
import { login } from './api';
import { useNavigate, Link } from 'react-router-dom';

export default function Login({ onLogin }) {
  const [creds, setCreds] = useState({ email: '', password: '' });
  const nav = useNavigate();

  const handle = async e => {
    e.preventDefault();
    const { data } = await login(creds);
    localStorage.setItem('token', data.token);
    onLogin(data);
    nav('/');
  };

  return (
    <form onSubmit={handle}>
      <h2>Login</h2>
      <input
        type="email"
        placeholder="Email"
        value={creds.email}
        onChange={e => setCreds(c => ({ ...c, email: e.target.value }))}
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={creds.password}
        onChange={e => setCreds(c => ({ ...c, password: e.target.value }))}
        required
      />
      <button type="submit">Login</button>
      <p>
        No account? <Link to="/signup">Sign up</Link>
      </p>
    </form>
  );
}
