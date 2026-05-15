/**
 * Navbar — top bar showing current page title + notification bell.
 */

import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../api/axiosInstance';
import { useAuth } from '../../context/AuthContext';

const PAGE_TITLES = {
  '/faculty/dashboard':      'Dashboard',
  '/faculty/profile':        'My Profile',
  '/faculty/publications':   'Publications',
  '/faculty/patents':        'Patents',
  '/faculty/workshops':      'Workshops & FDPs',
  '/faculty/seminars':       'Seminars',
  '/faculty/certifications': 'Certifications',
  '/faculty/teaching':       'Teaching Hours',
  '/faculty/awards':         'Awards',
  '/faculty/appraisal':      'Appraisal (FAI)',
  '/faculty/reports':        'Reports',
  '/student/dashboard':      'Dashboard',
  '/student/profile':        'My Profile',
  '/student/certifications': 'Certifications',
  '/student/internships':    'Internships',
  '/student/events':         'Events & Seminars',
  '/student/projects':       'Projects',
  '/student/achievements':   'Achievements (SAI)',
  '/student/portfolio':      'Portfolio',
  '/admin/dashboard':        'Admin Dashboard',
  '/admin/users':            'User Management',
  '/admin/verification':     'Verification Queue',
  '/admin/leaderboard':      'Leaderboard',
  '/admin/export':           'Export Data',
};

export default function Navbar() {
  const location   = useLocation();
  const [unread, setUnread] = useState(0);
  const title = PAGE_TITLES[location.pathname] || 'Portal';

  const { logout } = useAuth();

  useEffect(() => {
    api.get('/auth/notifications/')
      .then(({ data }) => setUnread(data.unread_count || 0))
      .catch(() => {});
  }, [location.pathname]);

  function handleLogout() {
    if (window.confirm('Are you sure you want to log out?')) {
      logout();
    }
  }

  return (
    <header className="navbar" role="banner">
      <h1 className="navbar-title">{title}</h1>
      <div className="navbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button
          className="navbar-badge-btn"
          title="Notifications"
          aria-label={`${unread} unread notifications`}
          onClick={() => {
            api.patch('/auth/notifications/').then(() => setUnread(0)).catch(() => {});
          }}
        >
          🔔
          {unread > 0 && <span className="notification-badge">{unread > 9 ? '9+' : unread}</span>}
        </button>
        <button
          onClick={handleLogout}
          style={{
            background: '#fee2e2', color: '#b91c1c', border: 'none',
            padding: '0.5rem 1rem', borderRadius: '8px',
            fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '0.4rem',
            transition: 'all 0.2s'
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#fecaca'}
          onMouseLeave={e => e.currentTarget.style.background = '#fee2e2'}
        >
          <span>🚪</span> Logout
        </button>
      </div>
    </header>
  );
}
