/**
 * Sidebar component — renders role-specific navigation.
 * Active route is highlighted; collapsible on mobile.
 */

import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// ── Navigation config per role ────────────────────────────────
const NAV = {
  faculty: [
    { to: '/faculty/dashboard',    icon: '🏠', label: 'Dashboard' },
    { to: '/faculty/profile',      icon: '👤', label: 'Profile' },
    { to: '/faculty/publications', icon: '📄', label: 'Publications' },
    { to: '/faculty/patents',      icon: '🔬', label: 'Patents' },
    { to: '/faculty/workshops',    icon: '🛠️', label: 'Workshops / FDPs' },
    { to: '/faculty/seminars',     icon: '🎤', label: 'Seminars' },
    { to: '/faculty/certifications',icon: '🏆', label: 'Certifications' },
    { to: '/faculty/teaching',     icon: '📚', label: 'Teaching Hours' },
    { to: '/faculty/awards',       icon: '🥇', label: 'Awards' },
    { to: '/faculty/appraisal',    icon: '📊', label: 'Appraisal (FAI)' },
    { to: '/faculty/reports',      icon: '📥', label: 'Reports' },
  ],
  student: [
    { to: '/student/dashboard',      icon: '🏠', label: 'Dashboard' },
    { to: '/student/profile',        icon: '👤', label: 'Profile' },
    { to: '/student/certifications', icon: '🎓', label: 'Certifications' },
    { to: '/student/internships',    icon: '💼', label: 'Internships' },
    { to: '/student/events',         icon: '🎉', label: 'Events & Seminars' },
    { to: '/student/projects',       icon: '💡', label: 'Projects' },
    { to: '/student/achievements',   icon: '📊', label: 'Achievements (SAI)' },
    { to: '/student/portfolio',      icon: '📥', label: 'Portfolio' },
  ],
  admin: [
    { to: '/admin/dashboard',    icon: '🏠', label: 'Dashboard' },
    { to: '/admin/users',        icon: '👥', label: 'User Management' },
    { to: '/admin/verification', icon: '✅', label: 'Verification' },
    { to: '/admin/leaderboard',  icon: '🏆', label: 'Leaderboard' },
    { to: '/admin/export',       icon: '📤', label: 'Export Data' },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;
  const items = NAV[user.role] || [];
  const initials = user.username?.slice(0, 2).toUpperCase() || '??';

  function handleLogout() {
    if (window.confirm('Are you sure you want to log out?')) logout();
  }

  return (
    <aside className="sidebar" aria-label="Main navigation">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-circle">🎓</div>
        <div className="logo-title">Appraisal Portal</div>
        <div className="logo-sub">EduTrack System</div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav" aria-label="Sidebar navigation">
        <div className="sidebar-section-label">
          {user.role === 'faculty' ? '👨🏫 Faculty' : user.role === 'student' ? '🎓 Student' : '🛠️ Admin'} Menu
        </div>

        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `sidebar-item${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer: user info + logout */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <div className="user-name">{user.username}</div>
            <div className="user-role">{user.role}</div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="sidebar-item logout-btn"
          style={{ width: '100%', marginTop: '0.8rem' }}
        >
          <span className="nav-icon">🚪</span> Logout
        </button>
      </div>
    </aside>
  );
}
