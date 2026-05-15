"""
FAI (Faculty Appraisal Index) Calculator
Formula: FAI = 0.3*Pub + 0.2*Res + 0.2*Teach + 0.15*Cert + 0.15*Act

Component scoring:
  Pub   = Publications (journal=10, ieee=8, conference=6 pts each, max 100)
  Res   = Patents (filed=5, published=10, granted=20 pts each, max 100)
  Teach = Teaching hours per week (avg mapped 0-100)
  Cert  = Certifications (5 pts each, max 100)
  Act   = Workshops + Seminars (workshop=3 pts, seminar=5 pts, max 100)
"""

from apps.faculty.models import (
    FacultyProfile, Publication, Patent,
    Workshop, Seminar, FacultyCertification, TeachingHours
)


PUB_POINTS = {'journal': 10, 'ieee': 8, 'conference': 6}
PATENT_POINTS = {'filed': 5, 'published': 10, 'granted': 20}


def _cap(value, maximum=100.0):
    """Clamp a score to [0, maximum]."""
    return min(float(value), maximum)


def calculate_fai(faculty: FacultyProfile) -> dict:
    """
    Calculate the FAI score for a given FacultyProfile instance.
    All submitted entries are counted (no admin approval required).
    Returns a dict with component scores and final FAI.
    """

    # ── Publications score (Pub) ──────────────────────────────────────────────
    all_pubs = faculty.publications.all()
    raw_pub = sum(PUB_POINTS.get(p.pub_type, 0) for p in all_pubs)
    pub_score = _cap(raw_pub)

    # ── Research/Patent score (Res) ───────────────────────────────────────────
    all_patents = faculty.patents.all()
    raw_res = sum(PATENT_POINTS.get(p.patent_status, 0) for p in all_patents)
    res_score = _cap(raw_res)

    # ── Teaching score (Teach) ────────────────────────────────────────────────
    teaching_qs = faculty.teaching_hours.all()
    if teaching_qs.exists():
        avg_hours = sum(t.hours_per_week for t in teaching_qs) / teaching_qs.count()
        # 20 hours/week → 100 pts (linear mapping)
        teach_score = _cap((avg_hours / 20) * 100)
    else:
        teach_score = 0.0

    # ── Certifications score (Cert) ───────────────────────────────────────────
    cert_count = faculty.certifications.all().count()
    cert_score = _cap(cert_count * 5)

    # ── Activities score (Act) ────────────────────────────────────────────────
    workshop_count = faculty.workshops.all().count()
    seminar_count = faculty.seminars.all().count()
    raw_act = (workshop_count * 3) + (seminar_count * 5)
    act_score = _cap(raw_act)

    # ── Final FAI ─────────────────────────────────────────────────────────────
    fai = (
        0.30 * pub_score
        + 0.20 * res_score
        + 0.20 * teach_score
        + 0.15 * cert_score
        + 0.15 * act_score
    )

    return {
        'pub_score': round(pub_score, 2),
        'res_score': round(res_score, 2),
        'teach_score': round(teach_score, 2),
        'cert_score': round(cert_score, 2),
        'act_score': round(act_score, 2),
        'fai': round(fai, 2),
        'breakdown': {
            'publications': all_pubs.count(),
            'patents': all_patents.count(),
            'certifications': cert_count,
            'workshops': workshop_count,
            'seminars': seminar_count,
        }
    }
