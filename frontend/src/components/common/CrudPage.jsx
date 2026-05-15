/**
 * CrudPage — Generic CRUD page for all submission sections.
 * Props: title, endpoint, columns[], fields[], icon
 */

import { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';


/* ── Modal Form ───────────────────────────────────────────── */
function EntryModal({ title, fields, initial, onClose, onSave, saving }) {
  const [form, setForm] = useState({ ...(initial || {}) });

  function handleSubmit(e) {
    e.preventDefault();
    onSave(form);
  }

  function update(name, val) {
    setForm(prev => ({ ...prev, [name]: val }));
  }

  return (
    /* full-screen overlay — flexbox centers the modal */
    <div
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15,23,42,0.72)',
        backdropFilter: 'blur(8px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      {/* modal card — never taller than 88vh, body scrolls internally */}
      <div
        style={{
          background: '#ffffff',
          borderRadius: '20px',
          width: '100%',
          maxWidth: '660px',
          maxHeight: '94vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          animation: 'modalIn 0.3s cubic-bezier(0.16,1,0.3,1)',
        }}
      >

        {/* ── header ── */}
        <div style={{
          display: 'flex', alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1.5rem 2rem',
          borderBottom: '1px solid #e2e8f0',
          flexShrink: 0,
        }}>
          <h2 style={{ fontSize: '1.4rem', fontFamily: 'Outfit,sans-serif', margin: 0 }}>
            {title}
          </h2>
          <button
            onClick={onClose}
            style={{
              background: '#f1f5f9', border: 'none', cursor: 'pointer',
              width: '36px', height: '36px', borderRadius: '50%',
              fontSize: '1.1rem', display: 'flex', alignItems: 'center',
              justifyContent: 'center', color: '#64748b',
              transition: 'background 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#e2e8f0'}
            onMouseLeave={e => e.currentTarget.style.background = '#f1f5f9'}
            title="Close"
          >✕</button>
        </div>

        {/* ── scrollable body ── */}
        <div style={{ padding: '1.25rem 1.5rem', overflowY: 'auto', flex: 1, minHeight: 0 }}>
          <form onSubmit={handleSubmit} id="entry-form">
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1rem',
            }}>
              {fields.map(field => (
                <div
                  key={field.name}
                  style={{
                    gridColumn: field.fullWidth ? '1 / -1' : 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.4rem',
                  }}
                >
                  <label style={{
                    fontSize: '0.82rem', fontWeight: 700,
                    color: '#475569', textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}>
                    {field.label}{field.required && <span style={{ color: '#ef4444' }}> *</span>}
                  </label>

                  {field.type === 'select' && (
                    <select
                      className="form-control"
                      value={form[field.name] || ''}
                      onChange={e => update(field.name, e.target.value)}
                      required={field.required}
                    >
                      <option value="">— Choose —</option>
                      {field.options.map(o => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                  )}

                  {field.type === 'textarea' && (
                    <textarea
                      className="form-control"
                      rows={3}
                      placeholder={field.placeholder || ''}
                      value={form[field.name] || ''}
                      onChange={e => update(field.name, e.target.value)}
                    />
                  )}

                  {field.type === 'file' && (
                    <div
                      onClick={() => document.getElementById(`fu-${field.name}`).click()}
                      style={{
                        border: '2px dashed #c7d2fe',
                        borderRadius: '12px',
                        padding: '1.25rem',
                        textAlign: 'center',
                        cursor: 'pointer',
                        background: '#eef2ff',
                        transition: 'all 0.2s',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = '#e0e7ff'; e.currentTarget.style.borderColor = '#6366f1'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = '#eef2ff'; e.currentTarget.style.borderColor = '#c7d2fe'; }}
                    >
                      <div style={{ fontSize: '1.6rem', marginBottom: '0.4rem' }}>📂</div>
                      <p style={{ fontWeight: 600, color: '#4338ca', fontSize: '0.85rem', margin: 0 }}>
                        {form[`_file_${field.name}`]?.name || 'Click to upload file'}
                      </p>
                      <p style={{ fontSize: '0.75rem', color: '#818cf8', marginTop: '0.25rem' }}>
                        PDF, JPG, or PNG — max 10 MB
                      </p>
                      <input
                        id={`fu-${field.name}`}
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        hidden
                        onChange={e => {
                          const file = e.target.files[0];
                          if (file) update(`_file_${field.name}`, file);
                        }}
                      />
                    </div>
                  )}

                  {!['select','textarea','file'].includes(field.type) && (
                    <input
                      type={field.type || 'text'}
                      className="form-control"
                      placeholder={field.placeholder || ''}
                      required={field.required}
                      value={form[field.name] || ''}
                      onChange={e => update(field.name, e.target.value)}
                    />
                  )}
                </div>
              ))}
            </div>
          </form>
        </div>

        {/* ── footer ── */}
        <div style={{
          padding: '1rem 1.5rem',
          borderTop: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '0.75rem',
          flexShrink: 0,
          background: '#fafafa',
        }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '0.7rem 1.5rem', borderRadius: '10px',
              border: '1.5px solid #e2e8f0', background: 'white',
              fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem', color: '#475569',
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="entry-form"
            disabled={saving}
            style={{
              padding: '0.7rem 2rem', borderRadius: '10px',
              background: 'linear-gradient(135deg,#6366f1,#a855f7)',
              color: 'white', fontWeight: 700, border: 'none',
              cursor: saving ? 'not-allowed' : 'pointer',
              fontSize: '0.9rem',
              boxShadow: '0 8px 20px rgba(99,102,241,0.4)',
              opacity: saving ? 0.7 : 1,
              transition: 'all 0.2s',
            }}
          >
            {saving ? '⏳ Saving…' : '💾 Save Entry'}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes modalIn {
          from { opacity:0; transform:translateY(30px) scale(0.96); }
          to   { opacity:1; transform:translateY(0)    scale(1);    }
        }
      `}</style>
    </div>
  );
}

/* ── Main CRUD Page ───────────────────────────────────────── */
export default function CrudPage({ title, endpoint, columns, fields, icon = '📋' }) {
  const [items,    setItems]    = useState([]);
  const [saving,   setSaving]   = useState(false);
  const [fetching, setFetching] = useState(true);
  const [modal,    setModal]    = useState(null);  // null | 'add' | itemObject
  const [search,   setSearch]   = useState('');

  const fetchData = () => {
    setFetching(true);
    api.get(`/${endpoint}/`)
      .then(({ data }) => setItems(Array.isArray(data) ? data : data.results || []))
      .catch(() => toast.error('Failed to load data.'))
      .finally(() => setFetching(false));
  };

  useEffect(() => { fetchData(); }, [endpoint]);

  async function handleSave(form) {
    setSaving(true);
    try {
      const fd = new FormData();
      for (const [k, v] of Object.entries(form)) {
        if (k.startsWith('_file_')) {
          const realKey = k.replace('_file_', '');
          if (v) fd.append(realKey, v);
        } else {
          fd.append(k, v);
        }
      }
      const cfg = { headers: { 'Content-Type': 'multipart/form-data' } };
      if (modal === 'add') {
        await api.post(`/${endpoint}/`, fd, cfg);
        toast.success('Entry added successfully!');
      } else {
        await api.put(`/${endpoint}/${modal.id}/`, fd, cfg);
        toast.success('Entry updated successfully!');
      }
      fetchData();
      setModal(null);
    } catch (err) {
      const errs = err.response?.data;
      const msg  = errs ? Object.values(errs).flat().join(' ') : 'Save failed.';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this entry?')) return;
    try {
      await api.delete(`/${endpoint}/${id}/`);
      toast.success('Entry deleted.');
      fetchData();
    } catch {
      toast.error('Delete failed.');
    }
  }

  const filtered = items.filter(item =>
    columns.some(col => String(item[col.key] || '').toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="fade-in">

      {/* ── Page Header ── */}
      <div className="page-header">
        <div>
          <h1>{icon} {title}</h1>
          <p>Manage and track your {title.toLowerCase()} records</p>
        </div>
        <button
          id="add-entry-btn"
          onClick={() => setModal('add')}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            background: 'white', color: '#4f46e5',
            padding: '0.85rem 1.75rem', borderRadius: '12px', border: 'none',
            fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer',
            boxShadow: '0 8px 20px rgba(0,0,0,0.12)',
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ fontSize: '1.1rem' }}>＋</span> Add New Entry
        </button>
      </div>

      {/* ── Table Card ── */}
      <div className="card">
        {/* toolbar */}
        <div style={{
          display: 'flex', alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1.25rem 1.75rem',
          borderBottom: '1px solid #e2e8f0',
        }}>
          <span style={{ fontWeight: 700, color: '#1e293b' }}>
            All Entries
            <span style={{
              marginLeft: '0.5rem', background: '#eef2ff', color: '#4338ca',
              padding: '0.2rem 0.65rem', borderRadius: '100px', fontSize: '0.8rem',
            }}>
              {filtered.length}
            </span>
          </span>
          <input
            type="text"
            placeholder="🔍  Search entries…"
            className="form-control"
            style={{ maxWidth: '260px' }}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* content */}
        <div className="table-wrapper">
          {fetching ? (
            <div style={{ padding: '4rem', textAlign: 'center' }}>
              <div className="spinner" style={{ margin: '0 auto' }} />
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: '5rem 2rem', textAlign: 'center' }}>
              <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>{icon}</div>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>No {title} added yet</h3>
              <p style={{ color: '#64748b', marginBottom: '2rem' }}>
                Click the button below to add your first entry.
              </p>
              <button
                onClick={() => setModal('add')}
                style={{
                  background: 'linear-gradient(135deg,#6366f1,#a855f7)',
                  color: 'white', border: 'none', padding: '0.85rem 2rem',
                  borderRadius: '12px', fontWeight: 700, cursor: 'pointer',
                  fontSize: '1rem', boxShadow: '0 8px 20px rgba(99,102,241,0.3)',
                }}
              >
                ＋ Add Your First {title}
              </button>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  {columns.map(col => <th key={col.key}>{col.label}</th>)}
                  <th style={{ width: '160px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id}>
                    {columns.map(col => (
                      <td key={col.key}>
                        {col.render ? col.render(item[col.key]) : item[col.key] || '—'}
                      </td>
                    ))}
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <button
                          onClick={() => setModal(item)}
                          title="Edit entry"
                          style={{
                            background: '#eef2ff', color: '#4338ca', border: 'none',
                            padding: '0.4rem 0.9rem', borderRadius: '8px',
                            fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer',
                          }}
                        >✏️ Edit</button>
                        {item.document && (
                          <a
                            href={item.document}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="View uploaded file"
                            style={{
                              background: '#f0fdf4', color: '#15803d', border: 'none',
                              padding: '0.4rem 0.9rem', borderRadius: '8px',
                              fontWeight: 600, fontSize: '0.82rem', textDecoration: 'none',
                            }}
                          >📄 View</a>
                        )}
                        <button
                          onClick={() => handleDelete(item.id)}
                          title="Delete entry"
                          style={{
                            background: '#fef2f2', color: '#b91c1c', border: 'none',
                            padding: '0.4rem 0.7rem', borderRadius: '8px',
                            fontSize: '0.85rem', cursor: 'pointer',
                          }}
                        >🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ── Modal ── */}
      {modal && (
        <EntryModal
          title={modal === 'add' ? `Add ${title}` : `Edit ${title}`}
          fields={fields}
          initial={modal !== 'add' ? modal : {}}
          onClose={() => setModal(null)}
          onSave={handleSave}
          saving={saving}
        />
      )}
    </div>
  );
}
