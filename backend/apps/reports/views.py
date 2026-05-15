"""Views and URLs for report generation (PDF)."""

from django.http import HttpResponse
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.permissions import IsFacultyRole, IsStudentRole
from apps.faculty.fai_calculator import calculate_fai
from apps.faculty.models import FacultyProfile
from apps.students.models import StudentProfile
from apps.students.sai_calculator import calculate_sai
from .pdf_generator import generate_faculty_pdf, generate_student_pdf


@api_view(['GET'])
@permission_classes([IsFacultyRole])
def faculty_report_pdf(request):
    """GET /api/reports/faculty/pdf/ — Download faculty appraisal PDF."""
    try:
        faculty = FacultyProfile.objects.get(user=request.user)
    except FacultyProfile.DoesNotExist:
        return Response({'detail': 'Profile not found.'}, status=status.HTTP_404_NOT_FOUND)

    fai_result = calculate_fai(faculty)
    buffer = generate_faculty_pdf(faculty, fai_result)

    response = HttpResponse(buffer.read(), content_type='application/pdf')
    response['Content-Disposition'] = f'attachment; filename="FAI_Report_{faculty.staff_id}.pdf"'
    return response


@api_view(['GET'])
@permission_classes([IsStudentRole])
def student_portfolio_pdf(request):
    """GET /api/reports/student/portfolio/ — Download student portfolio PDF."""
    try:
        student = StudentProfile.objects.get(user=request.user)
    except StudentProfile.DoesNotExist:
        return Response({'detail': 'Profile not found.'}, status=status.HTTP_404_NOT_FOUND)

    sai_result = calculate_sai(student)
    buffer = generate_student_pdf(student, sai_result)

    response = HttpResponse(buffer.read(), content_type='application/pdf')
    response['Content-Disposition'] = f'attachment; filename="Portfolio_{student.roll_number}.pdf"'
    return response
