"""Student module views — scoped to the authenticated student."""

from rest_framework import viewsets, generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from apps.accounts.permissions import IsStudentRole
from .models import StudentProfile, StudentCertification, Internship, Event, Project
from .serializers import (
    StudentProfileSerializer, StudentCertificationSerializer,
    InternshipSerializer, EventSerializer, ProjectSerializer
)
from .sai_calculator import calculate_sai


class StudentScopedMixin:
    """Scopes all data access to the request user's student profile.
    Auto-creates a bare profile if one doesn't exist yet so that
    students can submit data before completing their profile page.
    """

    def get_student_profile(self):
        profile, _ = StudentProfile.objects.get_or_create(
            user=self.request.user,
            defaults={
                'name':        self.request.user.username,
                'roll_number': f'TEMP-{self.request.user.id}',
                'department':  'CSE',
                'phone':       '',
            }
        )
        return profile

    def get_queryset(self):
        student = self.get_student_profile()
        return super().get_queryset().filter(student=student)

    def perform_create(self, serializer):
        student = self.get_student_profile()
        serializer.save(student=student)


# ─── Profile ──────────────────────────────────────────────────────────────────

class StudentProfileView(generics.RetrieveUpdateAPIView):
    """GET/PUT /api/student/profile/"""
    serializer_class = StudentProfileSerializer
    permission_classes = [IsStudentRole]

    def get_object(self):
        profile, _ = StudentProfile.objects.get_or_create(user=self.request.user)
        return profile

    def perform_update(self, serializer):
        serializer.save(user=self.request.user)


# ─── Certifications ───────────────────────────────────────────────────────────

class StudentCertificationViewSet(StudentScopedMixin, viewsets.ModelViewSet):
    """CRUD for student certifications."""
    queryset = StudentCertification.objects.all()
    serializer_class = StudentCertificationSerializer
    permission_classes = [IsStudentRole]
    filterset_fields = ['cert_type', 'status']
    search_fields = ['title']
    ordering_fields = ['date', 'created_at']


# ─── Internships ──────────────────────────────────────────────────────────────

class InternshipViewSet(StudentScopedMixin, viewsets.ModelViewSet):
    """CRUD for internships."""
    queryset = Internship.objects.all()
    serializer_class = InternshipSerializer
    permission_classes = [IsStudentRole]
    filterset_fields = ['status']
    search_fields = ['company', 'role']


# ─── Events ───────────────────────────────────────────────────────────────────

class EventViewSet(StudentScopedMixin, viewsets.ModelViewSet):
    """CRUD for college events and achievements."""
    queryset = Event.objects.all()
    serializer_class = EventSerializer
    permission_classes = [IsStudentRole]
    filterset_fields = ['status']
    search_fields = ['event_name']
    ordering_fields = ['date']


# ─── Projects ─────────────────────────────────────────────────────────────────

class ProjectViewSet(StudentScopedMixin, viewsets.ModelViewSet):
    """CRUD for student projects."""
    queryset = Project.objects.all()
    serializer_class = ProjectSerializer
    permission_classes = [IsStudentRole]
    search_fields = ['title', 'tech_stack']


# ─── SAI Score ────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsStudentRole])
def sai_view(request):
    """
    GET /api/student/sai/
    Calculate and return the SAI score for the authenticated student.
    """
    try:
        student, _ = StudentProfile.objects.get_or_create(
            user=request.user,
            defaults={
                'name':        request.user.username,
                'roll_number': f'TEMP-{request.user.id}',
                'department':  'CSE',
                'phone':       '',
            }
        )
    except Exception as e:
        return Response({'detail': f'Profile error: {e}'},
                        status=status.HTTP_400_BAD_REQUEST)

    result = calculate_sai(student)
    return Response(result)
