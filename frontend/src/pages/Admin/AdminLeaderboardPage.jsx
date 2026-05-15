/**
 * Admin Leaderboard — Top 10 faculty by FAI and top 10 students by SAI.
 */

import { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';

function LeaderRow({ rank, name, id, dept, score, scoreLabel }) {
  const medals = ['🥇', '🥈', '🥉'];
  
  // Highlighting top 3 spots with subtle gradients
  const rankStyle = rank === 1 ? { background: 'linear-gradient(135deg, rgba(251,191,36,0.1), rgba(245,158,11,0.2))', borderLeft: '4px solid #f59e0b' }
                  : rank === 2 ? { background: 'linear-gradient(135deg, rgba(148,163,184,0.1), rgba(100,116,139,0.2))', borderLeft: '4px solid #94a3b8' }
                  : rank === 3 ? { background: 'linear-gradient(135deg, rgba(180,83,9,0.1), rgba(217,119,6,0.2))', borderLeft: '4px solid #d97706' }
                  : {};

  return (
    <tr style={{ transition: 'all 0.2s', ...rankStyle }}>
      <td style={{ fontWeight: 800, fontSize: '1.2rem', color: rank <= 3 ? 'transparent' : '#64748b', textShadow: rank <= 3 ? '0 2px 4px rgba(0,0,0,0.1)' : 'none' }}>
        {rank <= 3 ? medals[rank - 1] : `#${rank}`}
      </td>
      <td style={{ fontWeight: 600, color: '#1e293b' }}>{name}</td>
      <td style={{ color: '#94a3b8', fontSize: '0.85rem' }}>{id}</td>
      <td>
        <span style={{ 
          background: '#f8fafc', border: '1px solid #e2e8f0', color: '#475569', 
          padding: '0.3rem 0.8rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600
        }}>
          {dept}
        </span>
      </td>
      <td>
        <span style={{ fontFamily: 'Outfit', fontWeight: 900, color: '#4338ca', fontSize: '1.25rem' }}>
          {score}
        </span>
        <span style={{ fontSize: '0.8rem', color: '#818cf8', marginLeft: '6px', fontWeight: 700 }}>
          {scoreLabel}
        </span>
      </td>
    </tr>
  );
}

export default function AdminLeaderboardPage() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/leaderboard/')
      .then(({ data }) => setData(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div className="fade-in" style={{ paddingBottom: '3rem' }}>
      
      {/* ── Gamified Header ── */}
      <div style={{
        background: 'linear-gradient(135deg, #1e3a8a 0%, #1e1b4b 100%)',
        borderRadius: '24px',
        padding: '2.5rem',
        color: 'white',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 20px 40px rgba(30, 58, 138, 0.4)',
        marginBottom: '2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '2rem'
      }}>
        <div style={{ position: 'absolute', top: '-20%', right: '-5%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(234,179,8,0.15) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }}></div>

        <div style={{ zIndex: 1, minWidth: '300px' }}>
           <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: '0 0 0.5rem 0', letterSpacing: '-1px', color: '#fef08a' }}>
            Top Performers 🏆
          </h1>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', opacity: 0.9 }}>
            <span style={{ background: 'rgba(255,255,255,0.1)', padding: '0.4rem 1rem', borderRadius: '20px', fontWeight: 600, fontSize: '0.9rem', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.1)' }}>
              Live Rankings
            </span>
            <span style={{ fontSize: '1.1rem', fontWeight: 500, color: '#94a3b8' }}>
              Highest Appraisal Scores in the Institution
            </span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
        
        {/* Faculty Leaderboard */}
        <div className="card" style={{ borderRadius: '24px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
          <div className="card-header" style={{ padding: '1.5rem 2rem', background: '#fafafa', borderBottom: '1px solid #f1f5f9' }}>
            <span className="card-title" style={{ fontSize: '1.1rem', margin: 0 }}>👨‍🏫 Top Faculty (FAI)</span>
          </div>
          <div className="table-wrapper">
            <table className="table" aria-label="Faculty Leaderboard">
              <thead style={{ background: '#f8fafc' }}>
                <tr>
                  <th style={{ color: '#64748b' }}>Rank</th>
                  <th style={{ color: '#64748b' }}>Name</th>
                  <th style={{ color: '#64748b' }}>Staff ID</th>
                  <th style={{ color: '#64748b' }}>Department</th>
                  <th style={{ color: '#64748b' }}>Score</th>
                </tr>
              </thead>
              <tbody>
                {(data?.top_faculty || []).map((f, i) => (
                  <LeaderRow key={f.id} rank={i + 1} name={f.name} id={f.staff_id}
                    dept={f.department} score={f.fai} scoreLabel="FAI" />
                ))}
                {!data?.top_faculty?.length && (
                  <tr><td colSpan={5} style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem' }}>No data available</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Student Leaderboard */}
        <div className="card" style={{ borderRadius: '24px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
          <div className="card-header" style={{ padding: '1.5rem 2rem', background: '#fafafa', borderBottom: '1px solid #f1f5f9' }}>
            <span className="card-title" style={{ fontSize: '1.1rem', margin: 0 }}>🎓 Top Students (SAI)</span>
          </div>
          <div className="table-wrapper">
            <table className="table" aria-label="Student Leaderboard">
              <thead style={{ background: '#f8fafc' }}>
                <tr>
                  <th style={{ color: '#64748b' }}>Rank</th>
                  <th style={{ color: '#64748b' }}>Name</th>
                  <th style={{ color: '#64748b' }}>Roll No</th>
                  <th style={{ color: '#64748b' }}>Department</th>
                  <th style={{ color: '#64748b' }}>Score</th>
                </tr>
              </thead>
              <tbody>
                {(data?.top_students || []).map((s, i) => (
                  <LeaderRow key={s.id} rank={i + 1} name={s.name} id={s.roll_number}
                    dept={s.department} score={s.sai} scoreLabel="SAI" />
                ))}
                {!data?.top_students?.length && (
                  <tr><td colSpan={5} style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem' }}>No data available</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
