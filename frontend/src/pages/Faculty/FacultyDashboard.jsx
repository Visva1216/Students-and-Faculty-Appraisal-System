import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axiosInstance';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip
} from 'recharts';

const COLORS = ['#4f46e5', '#7c3aed', '#10b981', '#f59e0b', '#ef4444'];
const ICONS = ['📄', '🔬', '🏆', '🛠️', '🎤'];

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [fai, setFai]         = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/faculty/fai/').catch(() => ({ data: null })),
      api.get('/faculty/profile/').catch(() => ({ data: null })),
    ]).then(([faiRes, profileRes]) => {
      setFai(faiRes.data);
      setProfile(profileRes.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  const breakdown = fai ? [
    { name: 'Publications',    score: fai.pub_score || 0,   fullMark: 100 },
    { name: 'Research',        score: fai.res_score || 0,   fullMark: 100 },
    { name: 'Teaching',        score: fai.teach_score || 0, fullMark: 100 },
    { name: 'Certifications',  score: fai.cert_score || 0,  fullMark: 100 },
    { name: 'Activities',      score: fai.act_score || 0,   fullMark: 100 },
  ] : [];

  const counts = fai?.breakdown || {};
  const countData = [
    { name: 'Publications', count: counts.publications || 0 },
    { name: 'Patents',       count: counts.patents || 0 },
    { name: 'Certifications',count: counts.certifications || 0 },
    { name: 'Workshops',     count: counts.workshops || 0 },
    { name: 'Seminars',      count: counts.seminars || 0 },
  ];

  return (
    <div className="fade-in" style={{ paddingBottom: '3rem' }}>
      
      {/* ── Innovative Digital ID Card ── */}
      <div style={{
        background: 'linear-gradient(135deg, #1e1b4b 0%, #4338ca 100%)',
        borderRadius: '24px',
        padding: '2.5rem',
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 20px 40px rgba(67, 56, 202, 0.3)',
        marginBottom: '2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '2rem'
      }}>
        {/* Decorative backdrop circles */}
        <div style={{ position: 'absolute', top: '-50%', left: '-5%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }}></div>
        <div style={{ position: 'absolute', bottom: '-20%', right: '10%', width: '250px', height: '250px', background: 'radial-gradient(circle, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }}></div>

        <div style={{ zIndex: 1, minWidth: '300px' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: '0 0 0.5rem 0', letterSpacing: '-1px' }}>
            {profile?.name || user?.username}
          </h1>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', opacity: 0.9 }}>
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '0.4rem 1rem', borderRadius: '20px', fontWeight: 600, fontSize: '0.9rem', backdropFilter: 'blur(4px)' }}>
              {profile?.designation || 'Faculty Member'}
            </span>
            <span style={{ fontSize: '1.1rem', fontWeight: 500 }}>
              {profile?.department || 'Department not set'}
            </span>
          </div>
        </div>

        {fai && (
          <div style={{
            background: 'rgba(255,255,255,0.1)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.2)',
            padding: '1.5rem 3rem',
            borderRadius: '20px',
            textAlign: 'center',
            zIndex: 1,
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
          }}>
            <div style={{ fontSize: '3.5rem', fontWeight: 900, lineHeight: 1, textShadow: '0 4px 12px rgba(0,0,0,0.3)' }}>
              {fai.fai}
            </div>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', marginTop: '0.5rem', opacity: 0.9 }}>
              Overall FAI
            </div>
          </div>
        )}
      </div>

      {/* ── Stats Grid ── */}
      <div className="stats-grid" style={{ marginBottom: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem' }}>
        {countData.map((item, i) => (
          <div className="stat-card hover-lift" key={item.name} style={{ transition: 'transform 0.3s, box-shadow 0.3s' }}>
            <div className="stat-icon" style={{ background: '#f8fafc', border: `2px solid ${COLORS[i]}`, color: COLORS[i], fontSize: '1.5rem', padding: '0.8rem', borderRadius: '16px' }}>
              {ICONS[i]}
            </div>
            <div className="stat-content">
              <div className="stat-value" style={{ fontSize: '2rem', color: '#1e293b' }}>{item.count}</div>
              <div className="stat-label" style={{ fontWeight: 600 }}>{item.name}</div>
            </div>
          </div>
        ))}
      </div>

      {fai ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
          
          {/* ── Innovative Radar Chart: Skill Polygon ── */}
          <div className="card" style={{ borderRadius: '24px', overflow: 'hidden' }}>
            <div className="card-header" style={{ padding: '1.5rem 2rem', background: '#fafafa', borderBottom: '1px solid #f1f5f9' }}>
              <h3 className="card-title" style={{ fontSize: '1.1rem', margin: 0 }}>🕸️ Faculty Expertise Radar</h3>
            </div>
            <div className="card-body" style={{ height: '360px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={breakdown}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 13, fontWeight: 600 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar name="Score" dataKey="score" stroke="#4338ca" strokeWidth={3} fill="#4338ca" fillOpacity={0.4} />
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
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {breakdown.map((item, idx) => (
                  <div key={item.name} style={{ width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                      <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1e293b' }}>{item.name}</span>
                      <span style={{ fontSize: '1.05rem', color: COLORS[idx], fontWeight: 800 }}>{item.score}%</span>
                    </div>
                    <div style={{ height: '10px', background: '#f1f5f9', borderRadius: '8px', overflow: 'hidden', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)' }}>
                      <div 
                        style={{ 
                          width: `${item.score}%`, 
                          height: '100%', 
                          background: `linear-gradient(90deg, ${COLORS[idx]} 0%, ${COLORS[idx]}dd 100%)`,
                          borderRadius: '8px',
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
      ) : (
        <div className="card" style={{ borderRadius: '24px' }}>
          <div className="empty-state" style={{ padding: '4rem 2rem' }}>
            <div className="empty-icon" style={{ fontSize: '4rem', filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.1))' }}>📊</div>
            <h3 style={{ fontSize: '1.5rem', marginTop: '1rem' }}>No Data Available</h3>
            <p style={{ fontSize: '1.1rem', color: '#64748b' }}>Start adding your achievements to generate your Appraisal Profile.</p>
          </div>
        </div>
      )}

      <style>{`
        .hover-lift {
          cursor: pointer;
        }
        .hover-lift:hover {
          transform: translateY(-6px);
          box-shadow: 0 20px 40px rgba(0,0,0,0.08) !important;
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
