/**
 * Faculty Appraisal page — shows detailed FAI score with download button.
 */

import { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts';

export default function FacultyAppraisalPage() {
  const [fai, setFai] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    api.get('/faculty/fai/')
      .then(({ data }) => setFai(data))
      .catch(() => toast.error('Could not load FAI data.'))
      .finally(() => setLoading(false));
  }, []);

  async function downloadPDF() {
    setDownloading(true);
    try {
      const res = await api.get('/reports/faculty/pdf/', { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a   = document.createElement('a');
      a.href    = url;
      a.download = 'FAI_Report.pdf';
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Report downloaded!');
    } catch {
      toast.error('Download failed. Ensure your profile is complete.');
    } finally {
      setDownloading(false);
    }
  }

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  const radarData = fai ? [
    { subject: 'Publications', score: fai.pub_score },
    { subject: 'Research',     score: fai.res_score },
    { subject: 'Teaching',     score: fai.teach_score },
    { subject: 'Certifications', score: fai.cert_score },
    { subject: 'Activities',   score: fai.act_score },
  ] : [];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1>📊 Faculty Appraisal Index (FAI)</h1>
          <p>Formula: FAI = 0.3×Pub + 0.2×Res + 0.2×Teach + 0.15×Cert + 0.15×Act</p>
        </div>
        <button id="download-fai-pdf" className="btn" style={{ background: 'white', color: 'var(--brand-600)', fontWeight: 700 }}
          onClick={downloadPDF} disabled={downloading}>
          {downloading ? '⏳ Generating…' : '📥 Download PDF Report'}
        </button>
      </div>

      {fai ? (
        <>
          {/* Big Score */}
          <div className="card" style={{ marginBottom: '1.25rem', textAlign: 'center', padding: '2rem' }}>
            <div style={{ fontSize: '4rem', fontFamily: 'Outfit', fontWeight: 800, color: 'var(--brand-600)' }}>
              {fai.fai}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginTop: '0.25rem' }}>
              Overall FAI Score (out of 100)
            </div>
          </div>

          {/* Score grid */}
          <div className="score-breakdown-grid" style={{ marginBottom: '1.25rem' }}>
            {[
              { label: 'Publications (30%)',  value: fai.pub_score },
              { label: 'Research (20%)',      value: fai.res_score },
              { label: 'Teaching (20%)',      value: fai.teach_score },
              { label: 'Certifications (15%)', value: fai.cert_score },
              { label: 'Activities (15%)',    value: fai.act_score },
            ].map(item => (
              <div key={item.label} className="score-component-card">
                <div className="comp-value">{item.value}</div>
                <div className="comp-label">{item.label}</div>
              </div>
            ))}
          </div>

          {/* Radar Chart */}
          <div className="card">
            <div className="card-header"><span className="card-title">🕸️ Performance Radar</span></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={280}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
                  <Radar dataKey="score" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.3} strokeWidth={2} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      ) : (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">📊</div>
            <h3>No FAI data yet</h3>
            <p>Add and get your publications, workshops, and certifications approved to see your FAI.</p>
          </div>
        </div>
      )}
    </div>
  );
}
