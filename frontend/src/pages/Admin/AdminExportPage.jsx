/**
 * Admin Export page — filter and download Excel data.
 */

import { useState } from 'react';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';

const DEPTS = ['CSE','ECE','EEE','MECH','CIVIL','IT','DS','AIDS','OTHER'];
const YEARS = Array.from({ length: 10 }, (_, i) => String(new Date().getFullYear() - i));

export default function AdminExportPage() {
  const [type, setType]   = useState('certifications');
  const [dept, setDept]   = useState('');
  const [year, setYear]   = useState('');
  const [loading, setLoading] = useState(false);

  async function handleExport() {
    setLoading(true);
    try {
      const params = { type };
      if (dept) params.dept = dept;
      if (year) params.year = year;
      const res = await api.get('/admin/export/excel/', { params, responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a   = document.createElement('a');
      a.href    = url;
      a.download = `${type}_report.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Excel file downloaded!');
    } catch {
      toast.error('Export failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <h1>📤 Export Data</h1>
          <p>Filter and download data as Excel spreadsheet</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: '540px' }}>
        <div className="card-header"><span className="card-title">Filter Options</span></div>
        <div className="card-body">
          <div className="form-group">
            <label className="form-label" htmlFor="export-type">Data Type</label>
            <select id="export-type" className="form-control" value={type} onChange={e => setType(e.target.value)}>
              <option value="certifications">Student Certifications</option>
              <option value="internships">Student Internships</option>
              <option value="publications">Faculty Publications</option>
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="export-dept">Department (optional)</label>
              <select id="export-dept" className="form-control" value={dept} onChange={e => setDept(e.target.value)}>
                <option value="">All Departments</option>
                {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="export-year">Year (optional)</label>
              <select id="export-year" className="form-control" value={year} onChange={e => setYear(e.target.value)}>
                <option value="">All Years</option>
                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
          <button id="export-submit-btn" className="btn btn-primary" onClick={handleExport} disabled={loading}
            style={{ marginTop: '0.5rem', width: '100%' }}>
            {loading ? '⏳ Generating…' : '📥 Download Excel (.xlsx)'}
          </button>
        </div>
      </div>
    </div>
  );
}
