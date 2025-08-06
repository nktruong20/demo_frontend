import React, { useState } from 'react';
import { signup } from './api';
import { useNavigate, Link } from 'react-router-dom';

export default function Signup({ onSignup }) {
  const [creds, setCreds] = useState({ fullname: '', email: '', password: '' });
  const nav = useNavigate();

  const handle = async e => {
    e.preventDefault();
    const { data } = await signup(creds);
    localStorage.setItem('token', data.token);
    onSignup(data);
    nav('/');
  };

  return (
    <form onSubmit={handle}>
      <h2>Sign up</h2>
      <input
        placeholder="Full name"
        value={creds.fullname}
        onChange={e => setCreds(c => ({ ...c, fullname: e.target.value }))}
        required
      />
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
      <button type="submit">Sign up</button>
      <p>
        Have account? <Link to="/login">Login</Link>
      </p>
    </form>
  );
}
