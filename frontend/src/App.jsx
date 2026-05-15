/**
 * App.jsx — Root router with role-based protected routes.
 * ProtectedRoute checks auth state and role before rendering children.
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Sidebar  from './components/Sidebar/Sidebar';
import Navbar   from './components/Navbar/Navbar';

// Auth
import LoginPage   from './pages/Auth/LoginPage';
import LandingPage from './pages/Auth/LandingPage';
import ProfilePage from './pages/common/ProfilePage';

// Faculty
import FacultyDashboard    from './pages/Faculty/FacultyDashboard';
import FacultyAppraisalPage from './pages/Faculty/FacultyAppraisalPage';
import {
  PublicationsPage, PatentsPage, WorkshopsPage,
  SeminarsPage, FacultyCertificationsPage,
  TeachingHoursPage, AwardsPage,
} from './pages/Faculty/FacultySubPages';

// Student
import StudentDashboard    from './pages/Student/StudentDashboard';
import StudentPortfolioPage from './pages/Student/StudentPortfolioPage';
import {
  StudentCertificationsPage, InternshipsPage, EventsPage, ProjectsPage,
} from './pages/Student/StudentSubPages';

// Admin
import AdminDashboard      from './pages/Admin/AdminDashboard';
import AdminVerificationPage from './pages/Admin/AdminVerificationPage';
import AdminLeaderboardPage from './pages/Admin/AdminLeaderboardPage';
import AdminExportPage     from './pages/Admin/AdminExportPage';

// ── Protected Route ────────────────────────────────────────────
function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!user)   return <Navigate to="/" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

// ── Shell Layout (sidebar + navbar) ───────────────────────────
function AppShell({ children }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-content">
        <Navbar />
        <main className="page-body">{children}</main>
      </div>
    </div>
  );
}

// ── Root redirect based on role ────────────────────────────────
function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!user)   return <Navigate to="/" replace />;
  const map = { faculty: '/faculty/dashboard', student: '/student/dashboard', admin: '/admin/dashboard' };
  return <Navigate to={map[user.role] || '/'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 3500, style: { borderRadius: '10px', fontFamily: 'Inter, sans-serif' } }} />
        <Routes>
          {/* Public */}
          <Route path="/"      element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* ── Faculty Routes ──────────────────────────────────── */}
          <Route path="/faculty/dashboard" element={
            <ProtectedRoute allowedRoles={['faculty']}>
              <AppShell><FacultyDashboard /></AppShell>
            </ProtectedRoute>} />
          <Route path="/faculty/profile" element={
            <ProtectedRoute allowedRoles={['faculty']}>
              <AppShell><ProfilePage /></AppShell>
            </ProtectedRoute>} />
          <Route path="/faculty/publications" element={
            <ProtectedRoute allowedRoles={['faculty']}>
              <AppShell><PublicationsPage /></AppShell>
            </ProtectedRoute>} />
          <Route path="/faculty/patents" element={
            <ProtectedRoute allowedRoles={['faculty']}>
              <AppShell><PatentsPage /></AppShell>
            </ProtectedRoute>} />
          <Route path="/faculty/workshops" element={
            <ProtectedRoute allowedRoles={['faculty']}>
              <AppShell><WorkshopsPage /></AppShell>
            </ProtectedRoute>} />
          <Route path="/faculty/seminars" element={
            <ProtectedRoute allowedRoles={['faculty']}>
              <AppShell><SeminarsPage /></AppShell>
            </ProtectedRoute>} />
          <Route path="/faculty/certifications" element={
            <ProtectedRoute allowedRoles={['faculty']}>
              <AppShell><FacultyCertificationsPage /></AppShell>
            </ProtectedRoute>} />
          <Route path="/faculty/teaching" element={
            <ProtectedRoute allowedRoles={['faculty']}>
              <AppShell><TeachingHoursPage /></AppShell>
            </ProtectedRoute>} />
          <Route path="/faculty/awards" element={
            <ProtectedRoute allowedRoles={['faculty']}>
              <AppShell><AwardsPage /></AppShell>
            </ProtectedRoute>} />
          <Route path="/faculty/appraisal" element={
            <ProtectedRoute allowedRoles={['faculty']}>
              <AppShell><FacultyAppraisalPage /></AppShell>
            </ProtectedRoute>} />
          <Route path="/faculty/reports" element={
            <ProtectedRoute allowedRoles={['faculty']}>
              <AppShell><FacultyAppraisalPage /></AppShell>
            </ProtectedRoute>} />

          {/* ── Student Routes ──────────────────────────────────── */}
          <Route path="/student/dashboard" element={
            <ProtectedRoute allowedRoles={['student']}>
              <AppShell><StudentDashboard /></AppShell>
            </ProtectedRoute>} />
          <Route path="/student/profile" element={
            <ProtectedRoute allowedRoles={['student']}>
              <AppShell><ProfilePage /></AppShell>
            </ProtectedRoute>} />
          <Route path="/student/certifications" element={
            <ProtectedRoute allowedRoles={['student']}>
              <AppShell><StudentCertificationsPage /></AppShell>
            </ProtectedRoute>} />
          <Route path="/student/internships" element={
            <ProtectedRoute allowedRoles={['student']}>
              <AppShell><InternshipsPage /></AppShell>
            </ProtectedRoute>} />
          <Route path="/student/events" element={
            <ProtectedRoute allowedRoles={['student']}>
              <AppShell><EventsPage /></AppShell>
            </ProtectedRoute>} />
          <Route path="/student/projects" element={
            <ProtectedRoute allowedRoles={['student']}>
              <AppShell><ProjectsPage /></AppShell>
            </ProtectedRoute>} />
          <Route path="/student/portfolio" element={
            <ProtectedRoute allowedRoles={['student']}>
              <AppShell><StudentPortfolioPage /></AppShell>
            </ProtectedRoute>} />
          <Route path="/student/achievements" element={
            <ProtectedRoute allowedRoles={['student']}>
              <AppShell><StudentPortfolioPage /></AppShell>
            </ProtectedRoute>} />

          {/* ── Admin Routes ────────────────────────────────────── */}
          <Route path="/admin/dashboard" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AppShell><AdminDashboard /></AppShell>
            </ProtectedRoute>} />
          <Route path="/admin/verification" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AppShell><AdminVerificationPage /></AppShell>
            </ProtectedRoute>} />
          <Route path="/admin/leaderboard" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AppShell><AdminLeaderboardPage /></AppShell>
            </ProtectedRoute>} />
          <Route path="/admin/export" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AppShell><AdminExportPage /></AppShell>
            </ProtectedRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
