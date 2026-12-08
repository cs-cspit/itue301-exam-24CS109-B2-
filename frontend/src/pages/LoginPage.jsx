import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
export default function LoginPage() {
  const [register, setRegister] = useState(false), [name, setName] = useState(''), [email, setEmail] = useState(''), [password, setPassword] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const { login } = useAuth(), navigate = useNavigate();
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      if (register) await api('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) });
      const data = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      login(data); navigate(data.customer.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <main className="login-layout"><section className="intro"><p className="eyebrow">A LITTLE CLOSER. EVERY DELIVERY.</p><h1>Your parcel.<br/>Our promise.</h1><p>From your doorstep to their city. Book a delivery, follow its journey, and leave the distance to us.</p><div className="route-art"><div>ANAND <span>● ─ ─ ─ ─ ─ ─ ↗</span></div><strong>Anywhere you need.</strong><small>STANDARD & EXPRESS SHIPPING</small></div></section><section className="form-panel"><p className="eyebrow">LET’S GET MOVING</p><h2>{register ? 'Create your account' : 'Welcome back'}</h2><p className="muted">{register ? 'Your next delivery starts here.' : 'Sign in to book and track your parcels.'}</p><form onSubmit={submit}>{register && <label>Full name<input required value={name} onChange={e => setName(e.target.value)} autoComplete="name" /></label>}<label>Email address<input type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" /></label><label>Password<input type="password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} autoComplete={register ? 'new-password' : 'current-password'} /></label>{error && <p role="alert" className="error">{error}</p>}<button className="primary" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account →' : 'Sign in →'}</button></form><button className="switch" onClick={() => { setRegister(!register); setError(''); }}>{register ? 'Already have an account? Sign in' : 'New to SwiftParcel? Create an account'}</button>{!register && <Link className="switch" style={{ display: 'block', textAlign: 'center', marginTop: 10 }} to="/forgot-password">Forgot password?</Link>}</section></main>;
}
