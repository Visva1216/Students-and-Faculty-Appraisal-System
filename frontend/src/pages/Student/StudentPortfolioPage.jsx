/**
 * Student Portfolio page — shows SAI score details + PDF download.
 */

import { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';

export default function StudentPortfolioPage() {
  const [sai, setSai] = useState(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    api.get('/student/sai/').then(({ data }) => setSai(data)).catch(() => {});
  }, []);

  async function downloadPortfolio() {
    setDownloading(true);
    try {
      const res = await api.get('/reports/student/portfolio/', { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a   = document.createElement('a');
      a.href    = url;
      a.download = 'Student_Portfolio.pdf';
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Portfolio downloaded!');
    } catch {
      toast.error('Download failed. Ensure your profile is complete.');
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1>📥 Student Portfolio</h1>
          <p>Generate and download your achievement portfolio PDF</p>
        </div>
        <button id="download-portfolio-btn" className="btn btn-primary btn-lg"
          onClick={downloadPortfolio} disabled={downloading}>
          {downloading ? '⏳ Generating…' : '📥 Download Portfolio'}
        </button>
      </div>

      {sai && (
        <div className="card">
          <div className="card-header"><span className="card-title">📊 Your SAI Summary</span></div>
          <div className="card-body">
            <div className="score-breakdown-grid">
              <div className="score-component-card">
                <div className="comp-value" style={{ fontSize: '2.5rem' }}>{sai.sai}</div>
                <div className="comp-label">Overall SAI</div>
              </div>
              <div className="score-component-card">
                <div className="comp-value">{sai.cert_score}</div>
                <div className="comp-label">Certifications (50%)</div>
              </div>
              <div className="score-component-card">
                <div className="comp-value">{sai.internship_score}</div>
                <div className="comp-label">Internships (30%)</div>
              </div>
              <div className="score-component-card">
                <div className="comp-value">{sai.event_score}</div>
                <div className="comp-label">Events (20%)</div>
              </div>
            </div>
            <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--brand-50)', borderRadius: 'var(--radius-md)', color: 'var(--brand-700)', fontSize: '0.88rem' }}>
              <strong>📌 Note:</strong> Only <em>approved</em> submissions are included in your SAI score and portfolio.
              Pending entries are awaiting admin review.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
