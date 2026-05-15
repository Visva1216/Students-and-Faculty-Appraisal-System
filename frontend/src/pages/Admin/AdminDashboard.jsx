import { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
} from 'recharts';

const COLORS = ['#6366f1', '#a855f7', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#f97316'];

export default function AdminDashboard() {
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats/')
      .then(({ data }) => setStats(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!stats)  return <div className="empty-state"><div className="empty-icon">⚠️</div><h3>Could not load stats</h3></div>;

  const totalEntries = (stats.pending_publications || 0) + 
                       (stats.pending_certifications || 0) + 
                       (stats.pending_internships || 0) + 
                       (stats.pending_events || 0);

  const entryData = [
    { name: 'Publications',    count: stats.pending_publications || 0  },
    { name: 'Certifications',  count: stats.pending_certifications || 0 },
    { name: 'Internships',     count: stats.pending_internships || 0    },
    { name: 'Events',          count: stats.pending_events || 0         },
  ];

  return (
    <div className="fade-in" style={{ paddingBottom: '3rem' }}>
      
      {/* ── Gamified Admin Control Header ── */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #334155 100%)',
        borderRadius: '24px',
        padding: '2.5rem',
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 20px 40px rgba(15, 23, 42, 0.4)',
        marginBottom: '2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '2rem'
      }}>
        {/* Decorative backdrop map/circles */}
        <div style={{ position: 'absolute', top: '-20%', right: '-5%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }}></div>
        <div style={{ position: 'absolute', bottom: '-20%', right: '15%', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(16,185,129,0.1) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }}></div>

        <div style={{ zIndex: 1, minWidth: '300px' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: '0 0 0.5rem 0', letterSpacing: '-1px' }}>
            System Overview ⚡
          </h1>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', opacity: 0.9 }}>
            <span style={{ background: 'rgba(255,255,255,0.1)', padding: '0.4rem 1rem', borderRadius: '20px', fontWeight: 600, fontSize: '0.9rem', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.1)' }}>
              Live Data
            </span>
            <span style={{ fontSize: '1.1rem', fontWeight: 500, color: '#94a3b8' }}>
              Real-time analytics and user metrics
            </span>
          </div>
        </div>

        <div style={{
          background: 'rgba(255,255,255,0.05)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.1)',
          padding: '1.5rem 2.5rem',
          borderRadius: '20px',
          textAlign: 'center',
          zIndex: 1,
          boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
        }}>
          <div style={{ fontSize: '3.5rem', fontWeight: 900, lineHeight: 1, textShadow: '0 4px 12px rgba(0,0,0,0.5)', color: '#38bdf8' }}>
            {stats.total_users}
          </div>
          <div style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', marginTop: '0.5rem', color: '#94a3b8' }}>
            Active Users
          </div>
        </div>
      </div>

      {/* ── Top Stats Grid ── */}
      <div className="stats-grid" style={{ marginBottom: '2.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem' }}>
        <div className="stat-card hover-lift" style={{ transition: 'transform 0.3s, box-shadow 0.3s' }}>
          <div className="stat-icon" style={{ background: '#f8fafc', border: `2px solid #8b5cf6`, color: '#8b5cf6', fontSize: '1.5rem', padding: '0.8rem', borderRadius: '16px' }}>👨‍🏫</div>
          <div className="stat-content">
            <div className="stat-value" style={{ fontSize: '2rem', color: '#1e293b' }}>{stats.total_faculty}</div>
            <div className="stat-label" style={{ fontWeight: 600 }}>Faculty</div>
          </div>
        </div>
        <div className="stat-card hover-lift" style={{ transition: 'transform 0.3s, box-shadow 0.3s' }}>
          <div className="stat-icon" style={{ background: '#f8fafc', border: `2px solid #10b981`, color: '#10b981', fontSize: '1.5rem', padding: '0.8rem', borderRadius: '16px' }}>🎓</div>
          <div className="stat-content">
            <div className="stat-value" style={{ fontSize: '2rem', color: '#1e293b' }}>{stats.total_students}</div>
            <div className="stat-label" style={{ fontWeight: 600 }}>Students</div>
          </div>
        </div>
        <div className="stat-card hover-lift" style={{ transition: 'transform 0.3s, box-shadow 0.3s' }}>
          <div className="stat-icon" style={{ background: '#f8fafc', border: `2px solid #6366f1`, color: '#6366f1', fontSize: '1.5rem', padding: '0.8rem', borderRadius: '16px' }}>👥</div>
          <div className="stat-content">
            <div className="stat-value" style={{ fontSize: '2rem', color: '#1e293b' }}>{stats.total_users}</div>
            <div className="stat-label" style={{ fontWeight: 600 }}>Total Accounts</div>
          </div>
        </div>
        <div className="stat-card hover-lift" style={{ transition: 'transform 0.3s, box-shadow 0.3s' }}>
          <div className="stat-icon" style={{ background: '#f8fafc', border: `2px solid #f59e0b`, color: '#f59e0b', fontSize: '1.5rem', padding: '0.8rem', borderRadius: '16px' }}>📊</div>
          <div className="stat-content">
            <div className="stat-value" style={{ fontSize: '2rem', color: '#1e293b' }}>{totalEntries}</div>
            <div className="stat-label" style={{ fontWeight: 600 }}>Recent Activity</div>
          </div>
        </div>
      </div>

      {/* ── Charts Grid ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
        
        {/* Animated Bar Chart */}
        <div className="card" style={{ borderRadius: '24px', overflow: 'hidden' }}>
          <div className="card-header" style={{ padding: '1.5rem 2rem', background: '#fafafa', borderBottom: '1px solid #f1f5f9' }}>
            <h3 className="card-title" style={{ fontSize: '1.1rem', margin: 0 }}>📈 Platform Engagement</h3>
          </div>
          <div className="card-body" style={{ height: '320px', padding: '1rem' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={entryData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 600, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip 
                   contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                   cursor={{ fill: 'rgba(99,102,241,0.05)' }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={45}>
                  {entryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gamified Pie Chart Tracker */}
        {stats.dept_breakdown?.length > 0 ? (
          <div className="card" style={{ borderRadius: '24px', overflow: 'hidden' }}>
            <div className="card-header" style={{ padding: '1.5rem 2rem', background: '#fafafa', borderBottom: '1px solid #f1f5f9' }}>
              <h3 className="card-title" style={{ fontSize: '1.1rem', margin: 0 }}>🏫 Institutional Distribution</h3>
            </div>
            <div className="card-body" style={{ height: '320px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie 
                    data={stats.dept_breakdown} 
                    dataKey="count" 
                    nameKey="department" 
                    cx="50%" cy="45%" 
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={6}
                    stroke="none"
                  >
                    {stats.dept_breakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                  />
                  <Legend verticalAlign="bottom" height={40} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="card" style={{ borderRadius: '24px' }}>
            <div className="empty-state" style={{ padding: '4rem 2rem' }}>
              <div className="empty-icon" style={{ fontSize: '3rem', opacity: 0.5 }}>🚫</div>
              <p style={{ marginTop: '1rem', color: '#64748b' }}>No departmental tracking data available</p>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .hover-lift {
          cursor: pointer;
        }
        .hover-lift:hover {
          transform: translateY(-6px);
          box-shadow: 0 20px 40px rgba(0,0,0,0.08) !important;
        }
      `}</style>
    </div>
  );
}
