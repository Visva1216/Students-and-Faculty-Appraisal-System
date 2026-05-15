"""
PDF Report Generator using ReportLab.
Generates:
  - Faculty Appraisal Report (with FAI breakdown)
  - Student Portfolio PDF (with SAI breakdown)
"""

from io import BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT

BRAND_COLOR = colors.HexColor('#4F46E5')   # Indigo
ACCENT_COLOR = colors.HexColor('#7C3AED')  # Purple
LIGHT_BG = colors.HexColor('#EEF2FF')      # Light indigo


def _get_styles():
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'CustomTitle', parent=styles['Title'],
        fontSize=22, textColor=BRAND_COLOR, spaceAfter=6, alignment=TA_CENTER
    )
    heading_style = ParagraphStyle(
        'CustomHeading', parent=styles['Heading2'],
        fontSize=13, textColor=BRAND_COLOR, spaceBefore=12, spaceAfter=4
    )
    body_style = ParagraphStyle(
        'CustomBody', parent=styles['Normal'],
        fontSize=10, leading=14
    )
    return title_style, heading_style, body_style


def _score_table(scores: dict) -> Table:
    """Render a colored score breakdown table."""
    data = [['Component', 'Score']] + [[k, f'{v:.2f}'] for k, v in scores.items()]
    t = Table(data, colWidths=[10 * cm, 5 * cm])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), BRAND_COLOR),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [LIGHT_BG, colors.white]),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
        ('ALIGN', (1, 0), (1, -1), 'CENTER'),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
    ]))
    return t


def generate_faculty_pdf(faculty_profile, fai_result: dict) -> BytesIO:
    """
    Build a Faculty Appraisal Report PDF.
    Returns a BytesIO buffer ready to stream as HTTP response.
    """
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, leftMargin=2 * cm, rightMargin=2 * cm,
                            topMargin=2 * cm, bottomMargin=2 * cm)
    title_style, heading_style, body_style = _get_styles()
    story = []

    # Header
    story.append(Paragraph('Faculty Appraisal Report', title_style))
    story.append(Paragraph('Centralized Appraisal Portal', body_style))
    story.append(HRFlowable(width='100%', thickness=2, color=BRAND_COLOR))
    story.append(Spacer(1, 0.4 * cm))

    # Profile Info
    story.append(Paragraph('Faculty Information', heading_style))
    info_data = [
        ['Name', faculty_profile.name],
        ['Staff ID', faculty_profile.staff_id],
        ['Department', faculty_profile.department],
        ['Designation', faculty_profile.designation],
        ['Experience', f'{faculty_profile.experience_years} years'],
        ['Email', faculty_profile.user.email],
    ]
    info_table = Table(info_data, colWidths=[5 * cm, 11 * cm])
    info_table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('BACKGROUND', (0, 0), (0, -1), LIGHT_BG),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.lightgrey),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
    ]))
    story.append(info_table)
    story.append(Spacer(1, 0.5 * cm))

    # FAI Scores
    story.append(Paragraph('FAI Score Breakdown', heading_style))
    scores = {
        'Publications Score (30%)':  fai_result['pub_score'],
        'Research Score (20%)':      fai_result['res_score'],
        'Teaching Score (20%)':      fai_result['teach_score'],
        'Certifications Score (15%)': fai_result['cert_score'],
        'Activities Score (15%)':    fai_result['act_score'],
        '★ Final FAI':               fai_result['fai'],
    }
    story.append(_score_table(scores))
    story.append(Spacer(1, 0.5 * cm))

    # Activity counts
    story.append(Paragraph('Activity Summary', heading_style))
    b = fai_result['breakdown']
    summary_data = [
        ['Publications', str(b.get('publications', 0))],
        ['Patents', str(b.get('patents', 0))],
        ['Certifications', str(b.get('certifications', 0))],
        ['Workshops / FDPs', str(b.get('workshops', 0))],
        ['Seminars', str(b.get('seminars', 0))],
    ]
    s_table = Table(summary_data, colWidths=[10 * cm, 5 * cm])
    s_table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.lightgrey),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
    ]))
    story.append(s_table)

    doc.build(story)
    buffer.seek(0)
    return buffer


def generate_student_pdf(student_profile, sai_result: dict) -> BytesIO:
    """
    Build a Student Portfolio PDF.
    Returns a BytesIO buffer ready to stream.
    """
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, leftMargin=2 * cm, rightMargin=2 * cm,
                            topMargin=2 * cm, bottomMargin=2 * cm)
    title_style, heading_style, body_style = _get_styles()
    story = []

    # Header
    story.append(Paragraph('Student Achievement Portfolio', title_style))
    story.append(Paragraph('Centralized Appraisal Portal', body_style))
    story.append(HRFlowable(width='100%', thickness=2, color=BRAND_COLOR))
    story.append(Spacer(1, 0.4 * cm))

    # Profile Info
    story.append(Paragraph('Student Information', heading_style))
    info_data = [
        ['Name', student_profile.name],
        ['Roll Number', student_profile.roll_number],
        ['Department', student_profile.department],
        ['Year of Study', str(student_profile.year_of_study)],
        ['Email', student_profile.user.email],
    ]
    info_table = Table(info_data, colWidths=[5 * cm, 11 * cm])
    info_table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('BACKGROUND', (0, 0), (0, -1), LIGHT_BG),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.lightgrey),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
    ]))
    story.append(info_table)
    story.append(Spacer(1, 0.5 * cm))

    # SAI Scores
    story.append(Paragraph('SAI Score Breakdown', heading_style))
    scores = {
        'Certifications Score (50%)': sai_result['cert_score'],
        'Internship Score (30%)':     sai_result['internship_score'],
        'Events Score (20%)':         sai_result['event_score'],
        '★ Final SAI':                sai_result['sai'],
    }
    story.append(_score_table(scores))
    story.append(Spacer(1, 0.5 * cm))

    # Activity counts
    story.append(Paragraph('Achievement Summary', heading_style))
    b = sai_result['breakdown']
    summary_data = [
        ['Certifications (approved)', str(b.get('certifications', 0))],
        ['Internships (approved)', str(b.get('internships', 0))],
        ['Events (approved)', str(b.get('events', 0))],
    ]
    s_table = Table(summary_data, colWidths=[10 * cm, 5 * cm])
    s_table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.lightgrey),
        ('FONTSIZE', (0, 0), (-1, -1), 10),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
    ]))
    story.append(s_table)

    doc.build(story)
    buffer.seek(0)
    return buffer
