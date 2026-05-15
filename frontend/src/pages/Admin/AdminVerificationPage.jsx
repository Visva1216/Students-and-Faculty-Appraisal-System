import { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';

const CATEGORIES = [
  { key: 'publication',   label: 'Publications',    endpoint: '/faculty/publications/' },
  { key: 'patent',        label: 'Patents',          endpoint: '/faculty/patents/' },
  { key: 'workshop',      label: 'Workshops',        endpoint: '/faculty/workshops/' },
  { key: 'seminar',       label: 'Seminars',         endpoint: '/faculty/seminars/' },
  { key: 'certification', label: 'Certifications',   endpoint: '/student/certifications/' },
  { key: 'internship',    label: 'Internships',      endpoint: '/student/internships/' },
  { key: 'event',         label: 'Events',           endpoint: '/student/events/' },
];

export default function AdminVerificationPage() {
  const [items, setItems]   = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = () => {
    setLoading(true);
    // Fetch recent items instead of pending items
    Promise.all(
      CATEGORIES.map(cat =>
        api.get(cat.endpoint)
          .then(({ data }) => {
            const rows = Array.isArray(data) ? data : (data.results || []);
            // Just get all items since approval logic is removed
            return rows.map(r => ({ ...r, _type: cat.key, _label: cat.label }));
          })
          .catch(() => [])
      )
    ).then(results => {
      // Sort by some logic if dates are present, else just show flat
      let flat = results.flat();
      setItems(flat.reverse().slice(0, 100)); // Just keep latest 100
    }).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div className="fade-in" style={{ paddingBottom: '3rem' }}>
      
      {/* ── Gamified Header ── */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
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
        {/* Decorative backdrop */}
        <div style={{ position: 'absolute', top: '-20%', right: '-5%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(139,92,246,0.15) 0%, rgba(255,255,255,0) 70%)', borderRadius: '50%' }}></div>

        <div style={{ zIndex: 1, minWidth: '300px' }}>
           <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: '0 0 0.5rem 0', letterSpacing: '-1px', color: '#e2e8f0' }}>
            Activity Log 📡
          </h1>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', opacity: 0.9 }}>
            <span style={{ background: 'rgba(255,255,255,0.1)', padding: '0.4rem 1rem', borderRadius: '20px', fontWeight: 600, fontSize: '0.9rem', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.1)' }}>
              Live Feed
            </span>
            <span style={{ fontSize: '1.1rem', fontWeight: 500, color: '#94a3b8' }}>
              Monitoring recent portal submissions
            </span>
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="card" style={{ borderRadius: '24px' }}>
          <div className="empty-state" style={{ padding: '4rem 2rem' }}>
            <div className="empty-icon" style={{ fontSize: '3rem', opacity: 0.5 }}>📡</div>
            <h3 style={{ fontSize: '1.5rem', marginTop: '1rem' }}>No recent activity</h3>
            <p style={{ color: '#64748b' }}>Submissions across the portal will appear here.</p>
          </div>
        </div>
      ) : (
        <div className="card" style={{ borderRadius: '24px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
          <div className="table-wrapper">
            <table className="table" aria-label="Activity Log">
              <thead style={{ background: '#f8fafc' }}>
                <tr>
                  <th style={{ color: '#475569', fontWeight: 700 }}>Category</th>
                  <th style={{ color: '#475569', fontWeight: 700 }}>Title / Detail</th>
                  <th style={{ color: '#475569', fontWeight: 700 }}>Account Owner</th>
                  <th style={{ color: '#475569', fontWeight: 700 }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => {
                  const key = `${item.id}_${item._type}`;
                  const title = item.title || item.event_name || item.company || `ID ${item.id}`;
                  const owner = item.faculty?.name || item.student?.name || '—';
                  return (
                    <tr key={key} style={{ transition: 'background 0.2s' }}>
                      <td>
                        <span style={{ 
                          background: '#eef2ff', color: '#4f46e5', fontWeight: 600, 
                          padding: '0.3rem 0.8rem', borderRadius: '8px', fontSize: '0.8rem' 
                        }}>
                          {item._label}
                        </span>
                      </td>
                      <td style={{ maxWidth: '300px', fontWeight: 500, color: '#1e293b' }}>{title}</td>
                      <td style={{ color: '#64748b' }}>{owner}</td>
                      <td>
                         <span style={{ 
                          background: '#ecfdf5', color: '#10b981', fontWeight: 600, 
                          padding: '0.3rem 0.8rem', borderRadius: '8px', fontSize: '0.8rem',
                          display: 'inline-flex', alignItems: 'center', gap: '0.3rem'
                         }}>
                          <i>✓</i> Recorded
                         </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
