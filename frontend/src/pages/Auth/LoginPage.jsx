/**
 * Login / Register page.
 * Toggle between login and register with role selection.
 */

import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ROLE_REDIRECT = { faculty: '/faculty/dashboard', student: '/student/dashboard', admin: '/admin/dashboard' };

export default function LoginPage() {
  const [tab, setTab]     = useState('login');   // 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') || 'student';

  // ── Login form state ────────────────────────────────────────
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(loginForm.email, loginForm.password);
      toast.success(`Welcome back, ${user.username}!`);
      navigate(ROLE_REDIRECT[user.role] || '/');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  // ── Register form state ─────────────────────────────────────
  const [regForm, setRegForm] = useState({
    username: '', email: '', password: '', password2: '', role: initialRole === 'admin' ? 'student' : initialRole,
  });

  useEffect(() => {
    if (initialRole && initialRole !== 'admin') {
      setRegForm(p => ({ ...p, role: initialRole }));
    }
  }, [initialRole]);

  async function handleRegister(e) {
    e.preventDefault();
    if (regForm.password !== regForm.password2) {
      toast.error('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const user = await register(regForm);
      toast.success('Account created successfully!');
      navigate(ROLE_REDIRECT[user.role] || '/');
    } catch (err) {
      const errs = err.response?.data;
      const msg = errs ? Object.values(errs).flat().join(' ') : 'Registration failed.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card fade-in">
        {/* Logo */}
        <div className="auth-logo">
          <div className="logo-circle">🎓</div>
          <h1>{initialRole.charAt(0).toUpperCase() + initialRole.slice(1)} Portal</h1>
          <p>Sign in to your {initialRole} account</p>
        </div>

        {/* Tabs */}
        <div className="auth-tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'login'}    className={`auth-tab ${tab === 'login'    ? 'active' : ''}`} onClick={() => setTab('login')}>Sign In</button>
          <button role="tab" aria-selected={tab === 'register'} className={`auth-tab ${tab === 'register' ? 'active' : ''}`} onClick={() => setTab('register')}>Register</button>
        </div>

        {/* ── Login Form ─────────────────────────────────────── */}
        {tab === 'login' && (
          <form onSubmit={handleLogin} id="login-form">
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <input id="login-email" type="email" className="form-control" placeholder="you@example.com" required
                value={loginForm.email} onChange={e => setLoginForm(p => ({ ...p, email: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password</label>
              <input id="login-password" type="password" className="form-control" placeholder="••••••••" required
                value={loginForm.password} onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))} />
            </div>
            <button id="login-submit" type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={loading}>
              {loading ? 'Signing in…' : '🔐 Sign In'}
            </button>
          </form>
        )}

        {/* ── Register Form ──────────────────────────────────── */}
        {tab === 'register' && (
          <form onSubmit={handleRegister} id="register-form">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-username">Username</label>
                <input id="reg-username" type="text" className="form-control" placeholder="john_doe" required
                  value={regForm.username} onChange={e => setRegForm(p => ({ ...p, username: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="reg-role">Role</label>
                <select id="reg-role" className="form-control"
                  value={regForm.role} onChange={e => setRegForm(p => ({ ...p, role: e.target.value }))}>
                  <option value="student">Student</option>
                  <option value="faculty">Faculty</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email Address</label>
              <input id="reg-email" type="email" className="form-control" placeholder="you@college.edu" required
                value={regForm.email} onChange={e => setRegForm(p => ({ ...p, email: e.target.value }))} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="reg-password">Password</label>
                <input id="reg-password" type="password" className="form-control" placeholder="Min 8 chars" required
                  value={regForm.password} onChange={e => setRegForm(p => ({ ...p, password: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="reg-password2">Confirm Password</label>
                <input id="reg-password2" type="password" className="form-control" placeholder="Repeat password" required
                  value={regForm.password2} onChange={e => setRegForm(p => ({ ...p, password2: e.target.value }))} />
              </div>
            </div>
            <button id="register-submit" type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={loading}>
              {loading ? 'Creating account…' : '✨ Create Account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
