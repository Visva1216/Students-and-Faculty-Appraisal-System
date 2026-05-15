import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axiosInstance';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip
} from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899'];

export default function StudentDashboard() {
  const { user } = useAuth();
  const [sai, setSai]         = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/student/sai/').catch(() => ({ data: null })),
      api.get('/student/profile/').catch(() => ({ data: null })),
    ]).then(([saiRes, profileRes]) => {
      setSai(saiRes.data);
      setProfile(profileRes.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  const breakdown = sai ? [
    { name: 'Certifications', score: sai.cert_score || 0,       fullMark: 100 },
    { name: 'Internships',    score: sai.internship_score || 0, fullMark: 100 },
    { name: 'Events',         score: sai.event_score || 0,      fullMark: 100 },
    { name: 'Overall SAI',    score: sai.sai || 0,              fullMark: 100 },
  ] : [];

  const counts  = sai?.breakdown || {};

  return (
    <div className="fade-in" style={{ paddingBottom: '3rem' }}>
      
      {/* ── Innovative Digital ID Card ── */}
      <div style={{
        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
        borderRadius: '24px',
        padding: '2.5rem',
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 20px 40px rgba(79, 70, 229, 0.3)',
        marginBottom: '2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '2rem'
      }}>
        {/* Decorative backdrop circles */}
        <div style={{ position: 'absolute', top: '-50%', right: '-5%', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }}></div>
        <div style={{ position: 'absolute', bottom: '-20%', right: '15%', width: '200px', height: '200px', background: 'radial-gradient(circle, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }}></div>

        <div style={{ zIndex: 1, minWidth: '300px' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: '0 0 0.5rem 0', letterSpacing: '-1px' }}>
            {profile?.name || user?.username}
          </h1>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', opacity: 0.9 }}>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '0.4rem 1rem', borderRadius: '20px', fontWeight: 600, fontSize: '0.9rem', backdropFilter: 'blur(4px)' }}>
              {profile?.roll_number || 'No Roll No'}
            </span>
            <span style={{ fontSize: '1.1rem', fontWeight: 500 }}>
              {profile?.department || 'Department not set'}
            </span>
          </div>
        </div>

        {sai && (
          <div style={{
            background: 'rgba(255,255,255,0.1)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.2)',
            padding: '1.5rem 3rem',
            borderRadius: '20px',
            textAlign: 'center',
            zIndex: 1,
            boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
          }}>
            <div style={{ fontSize: '3.5rem', fontWeight: 900, lineHeight: 1, textShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
              {sai.sai}
            </div>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', marginTop: '0.5rem', opacity: 0.9 }}>
              Appraisal Index
            </div>
          </div>
        )}
      </div>

      {/* ── Stats Grid ── */}
      <div className="stats-grid" style={{ marginBottom: '2rem' }}>
        <div className="stat-card hover-lift">
          <div className="stat-icon" style={{ background: '#eef2ff', color: '#6366f1', fontSize: '1.8rem', padding: '1rem', borderRadius: '16px' }}>🎓</div>
          <div className="stat-content">
            <div className="stat-value" style={{ fontSize: '2rem' }}>{counts.certifications || 0}</div>
            <div className="stat-label" style={{ fontWeight: 600 }}>Certifications</div>
          </div>
        </div>
        <div className="stat-card hover-lift">
          <div className="stat-icon" style={{ background: '#ecfdf5', color: '#10b981', fontSize: '1.8rem', padding: '1rem', borderRadius: '16px' }}>💼</div>
          <div className="stat-content">
            <div className="stat-value" style={{ fontSize: '2rem' }}>{counts.internships || 0}</div>
            <div className="stat-label" style={{ fontWeight: 600 }}>Internships</div>
          </div>
        </div>
        <div className="stat-card hover-lift">
          <div className="stat-icon" style={{ background: '#fffbeb', color: '#f59e0b', fontSize: '1.8rem', padding: '1rem', borderRadius: '16px' }}>🎉</div>
          <div className="stat-content">
            <div className="stat-value" style={{ fontSize: '2rem' }}>{counts.events || 0}</div>
            <div className="stat-label" style={{ fontWeight: 600 }}>Events Attended</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
        
        {/* ── Innovative Radar Chart: Skill Polygon ── */}
        <div className="card" style={{ borderRadius: '24px', overflow: 'hidden' }}>
          <div className="card-header" style={{ padding: '1.5rem 2rem', background: '#fafafa', borderBottom: '1px solid #f1f5f9' }}>
            <h3 className="card-title" style={{ fontSize: '1.1rem', margin: 0 }}>🕸️ Achievement Radar</h3>
          </div>
          <div className="card-body" style={{ height: '360px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={breakdown}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 13, fontWeight: 600 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Score" dataKey="score" stroke="#8b5cf6" strokeWidth={3} fill="#8b5cf6" fillOpacity={0.4} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── Composition Trackers ── */}
        <div className="card" style={{ borderRadius: '24px' }}>
          <div className="card-header" style={{ padding: '1.5rem 2rem', background: '#fafafa', borderBottom: '1px solid #f1f5f9' }}>
            <h3 className="card-title" style={{ fontSize: '1.1rem', margin: 0 }}>📊 Performance Tracks</h3>
          </div>
          <div className="card-body" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {breakdown.filter(i => i.name !== 'Overall SAI').map((item, idx) => (
                <div key={item.name} style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
                    <span style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b' }}>{item.name}</span>
                    <span style={{ fontSize: '1.1rem', color: COLORS[idx], fontWeight: 800 }}>{item.score}%</span>
                  </div>
                  <div style={{ height: '12px', background: '#f1f5f9', borderRadius: '10px', overflow: 'hidden', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)' }}>
                    <div 
                      style={{ 
                        width: `${item.score}%`, 
                        height: '100%', 
                        background: `linear-gradient(90deg, ${COLORS[idx]} 0%, ${COLORS[idx]}dd 100%)`,
                        borderRadius: '10px',
                        transition: 'width 1.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
                        position: 'relative'
                      }} 
                    >
                      <div className="shimmer-effect" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .hover-lift {
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s;
          cursor: pointer;
        }
        .hover-lift:hover {
          transform: translateY(-6px);
          box-shadow: 0 20px 40px rgba(0,0,0,0.08);
        }
        .shimmer-effect {
          position: absolute;
          top: 0; right: 0; bottom: 0; left: 0;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4) 50%, transparent);
          background-size: 200% 100%;
          animation: shimmer 2s infinite linear;
        }
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}
