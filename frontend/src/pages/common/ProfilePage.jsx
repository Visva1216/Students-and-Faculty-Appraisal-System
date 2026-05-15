/**
 * ProfilePage — A unified personal profile editor for Students and Faculty.
 */

import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);

  const isStudent = user?.role === 'student';
  const profileUrl = isStudent ? '/student/profile/' : '/faculty/profile/';

  useEffect(() => {
    api.get(profileUrl)
      .then(res => setProfile(res.data))
      .catch(() => toast.error('Failed to load profile.'))
      .finally(() => setLoading(false));
  }, [profileUrl]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    
    // Use FormData for potential image upload (if we add it, for now just text)
    try {
      await api.patch(profileUrl, profile);
      toast.success('Profile updated successfully!');
    } catch {
      toast.error('Update failed. Check your details.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div className="fade-in" style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1>👤 My Profile</h1>
          <p>Manage your personal and academic information</p>
        </div>
        <div className="user-avatar" style={{ width: '64px', height: '64px', fontSize: '1.5rem', border: '3px solid white', boxShadow: 'var(--shadow-md)' }}>
          {user.username?.slice(0, 2).toUpperCase()}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Basic Information</h3>
        </div>
        <div className="card-body">
          <form onSubmit={handleSave}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input type="text" className="form-control" required
                  value={profile?.name || ''} 
                  onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">{isStudent ? 'Roll Number' : 'Staff ID'}</label>
                <input type="text" className="form-control" readOnly
                  value={isStudent ? (profile?.roll_number || '') : (profile?.staff_id || '')} 
                  style={{ background: '#f1f5f9', cursor: 'not-allowed' }} />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input type="text" className="form-control" readOnly value={user?.email || ''} style={{ background: '#f1f5f9', cursor: 'not-allowed' }} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input type="text" className="form-control"
                  value={profile?.phone || ''} 
                  onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Department</label>
                <select className="form-control" value={profile?.department || ''}
                  onChange={e => setProfile(p => ({ ...p, department: e.target.value }))}>
                  <option value="CSE">Computer Science & Engineering</option>
                  <option value="ECE">Electronics & Communication</option>
                  <option value="EEE">Electrical & Electronics</option>
                  <option value="MECH">Mechanical Engineering</option>
                  <option value="CIVIL">Civil Engineering</option>
                  <option value="IT">Information Technology</option>
                  <option value="DS">Data Science</option>
                  <option value="AIDS">AI & Data Science</option>
                </select>
              </div>
              {isStudent ? (
                <div className="form-group">
                  <label className="form-label">Year of Study</label>
                  <select className="form-control" value={profile?.year_of_study || 1}
                    onChange={e => setProfile(p => ({ ...p, year_of_study: parseInt(e.target.value) }))}>
                    <option value={1}>1st Year</option>
                    <option value={2}>2nd Year</option>
                    <option value={3}>3rd Year</option>
                    <option value={4}>4th Year</option>
                  </select>
                </div>
              ) : (
                <div className="form-group">
                  <label className="form-label">Designation</label>
                  <input type="text" className="form-control"
                    value={profile?.designation || ''} 
                    onChange={e => setProfile(p => ({ ...p, designation: e.target.value }))} />
                </div>
              )}
            </div>

            {isStudent && (
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">GitHub URL</label>
                  <input type="url" className="form-control" placeholder="https://github.com/..."
                    value={profile?.github_url || ''} 
                    onChange={e => setProfile(p => ({ ...p, github_url: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">LinkedIn URL</label>
                  <input type="url" className="form-control" placeholder="https://linkedin.com/in/..."
                    value={profile?.linkedin_url || ''} 
                    onChange={e => setProfile(p => ({ ...p, linkedin_url: e.target.value }))} />
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Short Bio</label>
              <textarea className="form-control" rows={4} placeholder="Tell us about yourself..."
                value={profile?.bio || ''} 
                onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? '⏳ Saving Changes...' : '💾 Save Profile'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
