import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api';

export default function ForgotPassword() {
  const [params] = useSearchParams();
  const initialToken = params.get('token') || '';
  const [step, setStep] = useState(initialToken ? 'reset' : 'request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState(initialToken);
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [mailPreview, setMailPreview] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function requestReset(event) {
    event.preventDefault();
    setBusy(true); setError(''); setMessage(''); setMailPreview(null);
    try {
      const data = await api('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setMessage(data.message);
      if (data.mailPreview) {
        setMailPreview(data.mailPreview);
        setToken(data.mailPreview.token);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function submitReset(event) {
    event.preventDefault();
    setBusy(true); setError(''); setMessage('');
    try {
      const data = await api('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      });
      setMessage(data.message);
      setPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-layout">
      <section className="intro">
        <p className="eyebrow">ACCOUNT RECOVERY</p>
        <h1>Reset your<br />password.</h1>
        <p>Enter your registered email to receive a password reset notification, then choose a new password.</p>
      </section>
      <section className="form-panel">
        <p className="eyebrow">PASSWORD RESET</p>
        <h2>{step === 'request' ? 'Forgot password' : 'Set new password'}</h2>
        <p className="muted">
          {step === 'request'
            ? 'We will dispatch a reset notification to your email.'
            : 'Paste the token from your reset notification and enter a new password.'}
        </p>

        {step === 'request' ? (
          <form onSubmit={requestReset}>
            <label>
              Email address
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
              />
            </label>
            {error && <p role="alert" className="error">{error}</p>}
            {message && (
              <div className="success" role="status">
                {message}
                {mailPreview && (
                  <div style={{ marginTop: 10 }}>
                    <strong>Mailed Notification ({mailPreview.to}):</strong>
                    <br />
                    <small>Token: <code>{mailPreview.token}</code></small>
                    <br />
                    <button
                      type="button"
                      className="text-button"
                      style={{ padding: 0, marginTop: 6, textDecoration: 'underline' }}
                      onClick={() => { setToken(mailPreview.token); setStep('reset'); setMessage(''); }}
                    >
                      Open reset form with this token →
                    </button>
                  </div>
                )}
              </div>
            )}
            <button className="primary" disabled={busy}>
              {busy ? 'Sending…' : 'Send reset mail →'}
            </button>
          </form>
        ) : (
          <form onSubmit={submitReset}>
            <label>
              Reset token
              <input
                required
                value={token}
                onChange={e => setToken(e.target.value)}
                placeholder="Paste token from reset email"
              />
            </label>
            <label>
              New password
              <input
                type="password"
                minLength={8}
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="new-password"
              />
            </label>
            {error && <p role="alert" className="error">{error}</p>}
            {message && (
              <div className="success" role="status">
                {message} <Link to="/" style={{ textDecoration: 'underline' }}>Sign in →</Link>
              </div>
            )}
            <button className="primary" disabled={busy}>
              {busy ? 'Updating…' : 'Update password →'}
            </button>
          </form>
        )}

        <button
          type="button"
          className="switch"
          onClick={() => { setStep(step === 'request' ? 'reset' : 'request'); setError(''); setMessage(''); }}
        >
          {step === 'request' ? 'Already have a reset token? Enter it here' : 'Need a new reset email? Request again'}
        </button>
        <Link className="switch" style={{ display: 'block', textAlign: 'center', marginTop: 10 }} to="/">
          ← Back to sign in
        </Link>
      </section>
    </main>
  );
}
