import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Shield, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login({ notify }) {
  const { login, quickDemoLogin, isFirebaseConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const loggedIn = await login(email, password);
      notify(`Welcome back, ${loggedIn.name}!`);
      navigate(loggedIn.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setBusy(false);
    }
  }

  async function handleQuickDemo(demoEmail) {
    setError('');
    try {
      const u = await quickDemoLogin(demoEmail);
      notify(`Signed in as ${u.name} (${u.role})`);
      navigate(u.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 460 }}>
      <div className="card">
        <h1 className="page-title" style={{ fontSize: '1.5rem', marginBottom: 6 }}>
          Sign In to EcoLoop
        </h1>
        <p className="page-subtitle" style={{ marginBottom: 20 }}>
          Access your eco dashboard, exchange requests, and recycling pickups.
        </p>

        {error && (
          <div
            style={{
              background: '#fef2f2',
              color: '#991b1b',
              padding: '10px 12px',
              borderRadius: 8,
              marginBottom: 16,
              fontSize: '0.88rem',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="harini@ecoloop.org"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={busy}>
            <LogIn size={16} /> {busy ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {!isFirebaseConfigured && (
          <div
            style={{
              marginTop: 20,
              paddingTop: 16,
              borderTop: '1px solid var(--border)',
            }}
          >
            <p className="product-meta" style={{ marginBottom: 10, fontWeight: 600 }}>
              Quick Demo Access (Local Mode):
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ flex: 1 }}
                onClick={() => handleQuickDemo('harini@ecoloop.org')}
              >
                <User size={14} /> Demo User (Harini)
              </button>
            </div>
          </div>
        )}

        <p className="product-meta" style={{ marginTop: 18, textAlign: 'center' }}>
          New to EcoLoop?{' '}
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
