"""
Admin Panel views — restricted to users with role='admin'.
Provides:
  - User management
  - Verify (approve/reject) any submission
  - Dashboard statistics
  - Leaderboard
  - Excel export with filters
"""

from django.contrib.auth import get_user_model
from django.http import HttpResponse
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from apps.accounts.models import Notification
from apps.accounts.permissions import IsAdminRole
from apps.accounts.serializers import UserSerializer
from apps.faculty.models import FacultyProfile, Publication, Patent, Workshop, Seminar
from apps.students.models import StudentProfile, StudentCertification, Internship, Event

import pandas as pd
from io import BytesIO

User = get_user_model()

# ─── Model registry for dynamic approval routing ─────────────────────────────
SUBMISSION_REGISTRY = {
    'publication':   Publication,
    'patent':        Patent,
    'workshop':      Workshop,
    'seminar':       Seminar,
    'certification': StudentCertification,
    'internship':    Internship,
    'event':         Event,
}


@api_view(['GET'])
@permission_classes([IsAdminRole])
def user_list_view(request):
    """GET /api/admin/users/ — List all users with optional role filter."""
    role = request.query_params.get('role')
    users = User.objects.all()
    if role:
        users = users.filter(role=role)
    serializer = UserSerializer(users, many=True)
    return Response(serializer.data)


@api_view(['PATCH'])
@permission_classes([IsAdminRole])
def verify_submission_view(request, submission_type, submission_id):
    """
    PATCH /api/admin/verify/<submission_type>/<id>/
    Body: { "status": "approved"|"rejected", "admin_remark": "..." }

    Sends an in-app notification to the submission owner on status change.
    """
    Model = SUBMISSION_REGISTRY.get(submission_type)
    if not Model:
        return Response({'detail': 'Invalid submission type.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        obj = Model.objects.get(pk=submission_id)
    except Model.DoesNotExist:
        return Response({'detail': 'Submission not found.'}, status=status.HTTP_404_NOT_FOUND)

    new_status = request.data.get('status')
    if new_status not in ('approved', 'rejected'):
        return Response({'detail': 'Status must be "approved" or "rejected".'}, status=400)

    obj.status = new_status
    obj.admin_remark = request.data.get('admin_remark', '')
    obj.save()

    # Send notification to the submission owner
    if hasattr(obj, 'faculty'):
        owner_user = obj.faculty.user
    elif hasattr(obj, 'student'):
        owner_user = obj.student.user
    else:
        owner_user = None

    if owner_user:
        Notification.objects.create(
            user=owner_user,
            message=f'Your {submission_type} "{getattr(obj, "title", obj.pk)}" '
                    f'has been {new_status}.'
        )

    return Response({'detail': f'Submission {new_status} successfully.'})


@api_view(['GET'])
@permission_classes([IsAdminRole])
def dashboard_stats_view(request):
    """GET /api/admin/stats/ — System-wide statistics for admin dashboard."""
    stats = {
        'total_users': User.objects.count(),
        'total_faculty': FacultyProfile.objects.count(),
        'total_students': StudentProfile.objects.count(),
        'pending_publications': Publication.objects.filter(status='pending').count(),
        'pending_certifications': StudentCertification.objects.filter(status='pending').count(),
        'pending_internships': Internship.objects.filter(status='pending').count(),
        'pending_events': Event.objects.filter(status='pending').count(),
        'approved_publications': Publication.objects.filter(status='approved').count(),
        'approved_internships': Internship.objects.filter(status='approved').count(),
        'dept_breakdown': list(
            StudentProfile.objects.values('department').annotate(
                count=__import__('django.db.models', fromlist=['Count']).Count('id')
            )
        ),
    }
    return Response(stats)


@api_view(['GET'])
@permission_classes([IsAdminRole])
def leaderboard_view(request):
    """
    GET /api/admin/leaderboard/
    Returns top faculty by FAI and top students by SAI.
    """
    from apps.faculty.fai_calculator import calculate_fai
    from apps.students.sai_calculator import calculate_sai

    # Faculty leaderboard (top 10)
    faculty_scores = []
    for fp in FacultyProfile.objects.select_related('user').all():
        result = calculate_fai(fp)
        faculty_scores.append({
            'id': fp.id,
            'name': fp.name,
            'department': fp.department,
            'staff_id': fp.staff_id,
            'fai': result['fai'],
        })
    faculty_scores.sort(key=lambda x: x['fai'], reverse=True)

    # Student leaderboard (top 10)
    student_scores = []
    for sp in StudentProfile.objects.select_related('user').all():
        result = calculate_sai(sp)
        student_scores.append({
            'id': sp.id,
            'name': sp.name,
            'department': sp.department,
            'roll_number': sp.roll_number,
            'sai': result['sai'],
        })
    student_scores.sort(key=lambda x: x['sai'], reverse=True)

    return Response({
        'top_faculty': faculty_scores[:10],
        'top_students': student_scores[:10],
    })


@api_view(['GET'])
@permission_classes([IsAdminRole])
def export_excel_view(request):
    """
    GET /api/admin/export/excel/?type=certifications&dept=CSE&year=2024
    Returns an Excel file with filtered data using pandas + openpyxl.
    """
    export_type = request.query_params.get('type', 'certifications')
    dept = request.query_params.get('dept')
    year = request.query_params.get('year')

    # ── Build queryset ────────────────────────────────────────────────────────
    if export_type == 'certifications':
        qs = StudentCertification.objects.select_related('student').all()
        if dept:
            qs = qs.filter(student__department=dept)
        rows = list(qs.values(
            'student__name', 'student__roll_number', 'student__department',
            'cert_type', 'title', 'date', 'status'
        ))
        df = pd.DataFrame(rows)
        df.rename(columns={
            'student__name': 'Student Name',
            'student__roll_number': 'Roll Number',
            'student__department': 'Department',
            'cert_type': 'Cert Type',
            'title': 'Title',
            'date': 'Date',
            'status': 'Status',
        }, inplace=True)

    elif export_type == 'internships':
        qs = Internship.objects.select_related('student').all()
        if dept:
            qs = qs.filter(student__department=dept)
        rows = list(qs.values(
            'student__name', 'student__roll_number', 'student__department',
            'company', 'role', 'start_date', 'end_date', 'status'
        ))
        df = pd.DataFrame(rows)
        df.rename(columns={
            'student__name': 'Student Name',
            'student__roll_number': 'Roll Number',
            'student__department': 'Department',
            'company': 'Company',
            'role': 'Role',
            'start_date': 'Start Date',
            'end_date': 'End Date',
            'status': 'Status',
        }, inplace=True)

    elif export_type == 'publications':
        qs = Publication.objects.select_related('faculty').all()
        if year:
            qs = qs.filter(year=year)
        if dept:
            qs = qs.filter(faculty__department=dept)
        rows = list(qs.values(
            'faculty__name', 'faculty__staff_id', 'faculty__department',
            'pub_type', 'title', 'journal_name', 'year', 'status'
        ))
        df = pd.DataFrame(rows)
        df.rename(columns={
            'faculty__name': 'Faculty Name',
            'faculty__staff_id': 'Staff ID',
            'faculty__department': 'Department',
            'pub_type': 'Type',
            'title': 'Title',
            'journal_name': 'Journal',
            'year': 'Year',
            'status': 'Status',
        }, inplace=True)

    else:
        return Response({'detail': 'Invalid export type.'}, status=400)

    # ── Generate Excel file in memory ─────────────────────────────────────────
    output = BytesIO()
    with pd.ExcelWriter(output, engine='openpyxl') as writer:
        df.to_excel(writer, index=False, sheet_name=export_type.capitalize())

    output.seek(0)
    response = HttpResponse(
        output.read(),
        content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    )
    response['Content-Disposition'] = f'attachment; filename="{export_type}_report.xlsx"'
    return response
