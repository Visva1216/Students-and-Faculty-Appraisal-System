/**
 * All Student sub-pages — thin CrudPage wrappers with proper field config.
 */

import CrudPage from '../../components/common/CrudPage';

/* ── Certifications ──────────────────────────────────────────── */
export function StudentCertificationsPage() {
  return (
    <CrudPage
      title="Certifications"
      endpoint="student/certifications"
      icon="🎓"
      columns={[
        { key: 'cert_type', label: 'Type' },
        { key: 'title',     label: 'Title' },
        { key: 'date',      label: 'Date' },
        { key: 'score',     label: 'Score' },
      ]}
      fields={[
        { name: 'cert_type', label: 'Certification Type', type: 'select', required: true, options: [
          { value: 'nptel',    label: 'NPTEL' },
          { value: 'cisco',    label: 'Cisco' },
          { value: 'infosys',  label: 'Infosys Springboard' },
          { value: 'other',    label: 'Other' },
        ]},
        { name: 'date',        label: 'Date',          type: 'date',  required: true },
        { name: 'title',       label: 'Title',         required: true, fullWidth: true },
        { name: 'description', label: 'Description',   type: 'textarea', fullWidth: true },
        { name: 'score',       label: 'Score / Grade' },
        { name: 'document',    label: 'Upload Certificate', type: 'file', fullWidth: true },
      ]}
    />
  );
}

/* ── Internships ─────────────────────────────────────────────── */
export function InternshipsPage() {
  return (
    <CrudPage
      title="Internships"
      endpoint="student/internships"
      icon="💼"
      columns={[
        { key: 'company',    label: 'Company' },
        { key: 'role',       label: 'Role' },
        { key: 'start_date', label: 'Start' },
        { key: 'end_date',   label: 'End' },
      ]}
      fields={[
        { name: 'company',     label: 'Company',           required: true },
        { name: 'role',        label: 'Role / Position',   required: true },
        { name: 'start_date',  label: 'Start Date',        type: 'date', required: true },
        { name: 'end_date',    label: 'End Date',          type: 'date', required: true },
        { name: 'description', label: 'Description / Work Done', type: 'textarea', fullWidth: true },
        { name: 'document',    label: 'Upload Offer/Completion Letter', type: 'file', fullWidth: true },
      ]}
    />
  );
}

/* ── Events ──────────────────────────────────────────────────── */
export function EventsPage() {
  return (
    <CrudPage
      title="Events & Seminars"
      endpoint="student/events"
      icon="🎉"
      columns={[
        { key: 'event_name',  label: 'Event' },
        { key: 'organizer',   label: 'Organizer' },
        { key: 'date',        label: 'Date' },
        { key: 'achievement', label: 'Achievement' },
      ]}
      fields={[
        { name: 'event_name',  label: 'Event Name',     required: true, fullWidth: true },
        { name: 'organizer',   label: 'Organizer',      required: true },
        { name: 'date',        label: 'Date',           type: 'date', required: true },
        { name: 'achievement', label: 'Achievement (e.g. 1st Place, Participation)' },
        { name: 'description', label: 'Description',    type: 'textarea', fullWidth: true },
        { name: 'document',    label: 'Upload Certificate', type: 'file', fullWidth: true },
      ]}
    />
  );
}

/* ── Projects ────────────────────────────────────────────────── */
export function ProjectsPage() {
  return (
    <CrudPage
      title="Projects"
      endpoint="student/projects"
      icon="💡"
      columns={[
        { key: 'title',      label: 'Title' },
        { key: 'tech_stack', label: 'Tech Stack' },
        { key: 'start_date', label: 'Start' },
        { key: 'end_date',   label: 'End' },
      ]}
      fields={[
        { name: 'title',       label: 'Project Title',  required: true, fullWidth: true },
        { name: 'tech_stack',  label: 'Tech Stack',     required: true, fullWidth: true },
        { name: 'description', label: 'Description',    type: 'textarea', fullWidth: true },
        { name: 'github_url',  label: 'GitHub URL',     type: 'url' },
        { name: 'start_date',  label: 'Start Date',     type: 'date' },
        { name: 'end_date',    label: 'End Date',       type: 'date' },
        { name: 'document',    label: 'Upload Document', type: 'file', fullWidth: true },
      ]}
    />
  );
}
