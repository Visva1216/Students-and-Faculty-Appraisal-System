/**
 * All Faculty sub-pages — thin wrappers around CrudPage with field config.
 */

import CrudPage from '../../components/common/CrudPage';

const YEARS = Array.from({ length: 15 }, (_, i) => {
  const y = new Date().getFullYear() - i;
  return { value: String(y), label: String(y) };
});

/* ── Publications ─────────────────────────────────────────────── */
export function PublicationsPage() {
  return (
    <CrudPage
      title="Publications"
      endpoint="faculty/publications"
      icon="📄"
      columns={[
        { key: 'pub_type', label: 'Type' },
        { key: 'title',    label: 'Title' },
        { key: 'journal_name', label: 'Journal' },
        { key: 'year',     label: 'Year' },
      ]}
      fields={[
        { name: 'pub_type', label: 'Type', type: 'select', options: [
          { value: 'journal', label: 'Journal Paper' },
          { value: 'ieee',    label: 'IEEE Paper' },
          { value: 'conference', label: 'Conference Paper' },
        ], required: true },
        { name: 'year',         label: 'Year',         type: 'select', options: YEARS, required: true },
        { name: 'title',        label: 'Title',        required: true, fullWidth: true },
        { name: 'journal_name', label: 'Journal Name', fullWidth: true },
        { name: 'authors',      label: 'Authors',      fullWidth: true },
        { name: 'doi',          label: 'DOI' },
        { name: 'document',     label: 'Upload Document', type: 'file', fullWidth: true },
      ]}
    />
  );
}

/* ── Patents ──────────────────────────────────────────────────── */
export function PatentsPage() {
  return (
    <CrudPage
      title="Patents"
      endpoint="faculty/patents"
      icon="🔬"
      columns={[
        { key: 'title',          label: 'Title' },
        { key: 'patent_status',  label: 'Patent Status' },
        { key: 'year',           label: 'Year' },
      ]}
      fields={[
        { name: 'title',         label: 'Title',         required: true, fullWidth: true },
        { name: 'patent_status', label: 'Status',        type: 'select', options: [
          { value: 'filed',     label: 'Filed' },
          { value: 'published', label: 'Published' },
          { value: 'granted',   label: 'Granted' },
        ], required: true },
        { name: 'year',          label: 'Year',          type: 'select', options: YEARS, required: true },
        { name: 'document',      label: 'Upload Document', type: 'file', fullWidth: true },
      ]}
    />
  );
}

/* ── Workshops ────────────────────────────────────────────────── */
export function WorkshopsPage() {
  return (
    <CrudPage
      title="Workshops & FDPs"
      endpoint="faculty/workshops"
      icon="🛠️"
      columns={[
        { key: 'title',         label: 'Title' },
        { key: 'organizer',     label: 'Organizer' },
        { key: 'duration_days', label: 'Days' },
        { key: 'year',          label: 'Year' },
      ]}
      fields={[
        { name: 'title',         label: 'Title',          required: true, fullWidth: true },
        { name: 'organizer',     label: 'Organizer',      required: true },
        { name: 'duration_days', label: 'Duration (days)', type: 'number', required: true },
        { name: 'year',          label: 'Year',           type: 'select', options: YEARS, required: true },
        { name: 'document',      label: 'Upload Document', type: 'file', fullWidth: true },
      ]}
    />
  );
}

/* ── Seminars ─────────────────────────────────────────────────── */
export function SeminarsPage() {
  return (
    <CrudPage
      title="Seminars"
      endpoint="faculty/seminars"
      icon="🎤"
      columns={[
        { key: 'title',       label: 'Title' },
        { key: 'institution', label: 'Institution' },
        { key: 'date',        label: 'Date' },
      ]}
      fields={[
        { name: 'title',       label: 'Seminar Title', required: true, fullWidth: true },
        { name: 'institution', label: 'Institution',   required: true },
        { name: 'date',        label: 'Date',          type: 'date',  required: true },
        { name: 'document',    label: 'Upload Document', type: 'file', fullWidth: true },
      ]}
    />
  );
}

/* ── Certifications ───────────────────────────────────────────── */
export function FacultyCertificationsPage() {
  return (
    <CrudPage
      title="Certifications"
      endpoint="faculty/certifications"
      icon="🏆"
      columns={[
        { key: 'title',        label: 'Certification' },
        { key: 'issuing_body', label: 'Issuing Body' },
        { key: 'year',         label: 'Year' },
      ]}
      fields={[
        { name: 'title',        label: 'Certification Title', required: true, fullWidth: true },
        { name: 'issuing_body', label: 'Issuing Body',        required: true },
        { name: 'year',         label: 'Year',                type: 'select', options: YEARS, required: true },
        { name: 'document',     label: 'Upload Document',     type: 'file', fullWidth: true },
      ]}
    />
  );
}

/* ── Teaching Hours ───────────────────────────────────────────── */
export function TeachingHoursPage() {
  return (
    <CrudPage
      title="Teaching Hours"
      endpoint="faculty/teaching"
      icon="📚"
      columns={[
        { key: 'academic_year',   label: 'Academic Year' },
        { key: 'course_name',     label: 'Course' },
        { key: 'hours_per_week',  label: 'Hrs/Week' },
        { key: 'semester',        label: 'Semester' },
      ]}
      fields={[
        { name: 'academic_year',  label: 'Academic Year (e.g. 2023-24)', required: true },
        { name: 'semester',       label: 'Semester (e.g. ODD/EVEN)',     required: true },
        { name: 'course_name',    label: 'Course Name',                  required: true, fullWidth: true },
        { name: 'hours_per_week', label: 'Hours per Week',               type: 'number', required: true },
      ]}
    />
  );
}

/* ── Awards ───────────────────────────────────────────────────── */
export function AwardsPage() {
  return (
    <CrudPage
      title="Awards & Recognitions"
      endpoint="faculty/awards"
      icon="🥇"
      columns={[
        { key: 'title',      label: 'Award' },
        { key: 'awarded_by', label: 'Awarded By' },
        { key: 'year',       label: 'Year' },
      ]}
      fields={[
        { name: 'title',      label: 'Award Title',  required: true, fullWidth: true },
        { name: 'awarded_by', label: 'Awarded By',   required: true },
        { name: 'year',       label: 'Year',         type: 'select', options: YEARS, required: true },
        { name: 'document',   label: 'Upload Document', type: 'file', fullWidth: true },
      ]}
    />
  );
}
