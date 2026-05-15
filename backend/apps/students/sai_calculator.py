"""
SAI (Student Achievement Index) Calculator
Formula: SAI = 0.5*C + 0.3*I + 0.2*E

Component scoring:
  C = Certifications  (nptel=10, cisco=8, infosys=6, other=4 pts, max 100)
  I = Internships     (2+ weeks=10, 4+ weeks=20 pts each, max 100)
  E = Events          (1st=15, 2nd=10, 3rd=7, participation=3 pts, max 100)
"""

from apps.students.models import StudentProfile

CERT_POINTS = {'nptel': 10, 'cisco': 8, 'infosys': 6, 'other': 4}


def _cap(value, maximum=100.0):
    return min(float(value), maximum)


def _event_points(achievement: str) -> int:
    """Map achievement text to points."""
    text = (achievement or '').lower()
    if '1st' in text or 'first' in text or 'winner' in text:
        return 15
    if '2nd' in text or 'second' in text or 'runner' in text:
        return 10
    if '3rd' in text or 'third' in text:
        return 7
    return 3  # participation


def calculate_sai(student: StudentProfile) -> dict:
    """
    Calculate the SAI score for a given StudentProfile.
    All submitted entries are counted (no admin approval required).
    """

    # Certifications (C)
    all_certs = student.certifications.all()
    raw_c = sum(CERT_POINTS.get(c.cert_type, 4) for c in all_certs)
    c_score = _cap(raw_c)

    # Internships (I)
    all_internships = student.internships.all()
    raw_i = 0
    for intern in all_internships:
        weeks = intern.duration_weeks
        if weeks >= 4:
            raw_i += 20
        elif weeks >= 2:
            raw_i += 10
        else:
            raw_i += 5
    i_score = _cap(raw_i)

    # Events (E)
    all_events = student.events.all()
    raw_e = sum(_event_points(e.achievement) for e in all_events)
    e_score = _cap(raw_e)

    # Final SAI
    sai = 0.5 * c_score + 0.3 * i_score + 0.2 * e_score

    return {
        'cert_score': round(c_score, 2),
        'internship_score': round(i_score, 2),
        'event_score': round(e_score, 2),
        'sai': round(sai, 2),
        'breakdown': {
            'certifications': all_certs.count(),
            'internships': all_internships.count(),
            'events': all_events.count(),
        }
    }
