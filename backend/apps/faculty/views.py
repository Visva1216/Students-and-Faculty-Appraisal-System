"""
Faculty module views.
All views require authentication + faculty role.
Faculty can only CRUD their own data (enforced via get_queryset).
"""

from rest_framework import viewsets, generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from apps.accounts.permissions import IsFacultyRole
from .models import (
    FacultyProfile, Publication, Patent, Workshop,
    Seminar, FacultyCertification, TeachingHours, Award
)
from .serializers import (
    FacultyProfileSerializer, PublicationSerializer, PatentSerializer,
    WorkshopSerializer, SeminarSerializer, FacultyCertificationSerializer,
    TeachingHoursSerializer, AwardSerializer
)
from .fai_calculator import calculate_fai


# ─── Mixin: scoped to authenticated faculty ────────────────────────────────────

class FacultyScopedMixin:
    """
    Ensures that list/detail operations are scoped to the
    currently authenticated faculty member's data only.
    """

    def get_faculty_profile(self):
        profile, _ = FacultyProfile.objects.get_or_create(
            user=self.request.user,
            defaults={
                'name':       self.request.user.username,
                'staff_id':   f'TEMP-{self.request.user.id}',
                'department': 'CSE',
                'phone':      '',
            }
        )
        return profile

    def get_queryset(self):
        faculty = self.get_faculty_profile()
        return super().get_queryset().filter(faculty=faculty)

    def perform_create(self, serializer):
        faculty = self.get_faculty_profile()
        serializer.save(faculty=faculty)


# ─── Profile ──────────────────────────────────────────────────────────────────

class FacultyProfileView(generics.RetrieveUpdateAPIView):
    """GET/PUT /api/faculty/profile/ — Own profile."""
    serializer_class = FacultyProfileSerializer
    permission_classes = [IsFacultyRole]

    def get_object(self):
        profile, _ = FacultyProfile.objects.get_or_create(user=self.request.user)
        return profile

    def perform_update(self, serializer):
        serializer.save(user=self.request.user)


# ─── Publications ─────────────────────────────────────────────────────────────

class PublicationViewSet(FacultyScopedMixin, viewsets.ModelViewSet):
    """CRUD for faculty publications."""
    queryset = Publication.objects.all()
    serializer_class = PublicationSerializer
    permission_classes = [IsFacultyRole]
    filterset_fields = ['pub_type', 'year', 'status']
    search_fields = ['title', 'journal_name']
    ordering_fields = ['year', 'created_at']


# ─── Patents ──────────────────────────────────────────────────────────────────

class PatentViewSet(FacultyScopedMixin, viewsets.ModelViewSet):
    """CRUD for faculty patents."""
    queryset = Patent.objects.all()
    serializer_class = PatentSerializer
    permission_classes = [IsFacultyRole]
    filterset_fields = ['patent_status', 'year', 'status']


# ─── Workshops / FDPs ─────────────────────────────────────────────────────────

class WorkshopViewSet(FacultyScopedMixin, viewsets.ModelViewSet):
    """CRUD for workshops and FDPs."""
    queryset = Workshop.objects.all()
    serializer_class = WorkshopSerializer
    permission_classes = [IsFacultyRole]
    filterset_fields = ['year', 'status']


# ─── Seminars ─────────────────────────────────────────────────────────────────

class SeminarViewSet(FacultyScopedMixin, viewsets.ModelViewSet):
    """CRUD for seminars at other institutions."""
    queryset = Seminar.objects.all()
    serializer_class = SeminarSerializer
    permission_classes = [IsFacultyRole]
    filterset_fields = ['status']


# ─── Certifications ───────────────────────────────────────────────────────────

class FacultyCertificationViewSet(FacultyScopedMixin, viewsets.ModelViewSet):
    """CRUD for faculty certifications."""
    queryset = FacultyCertification.objects.all()
    serializer_class = FacultyCertificationSerializer
    permission_classes = [IsFacultyRole]
    filterset_fields = ['year', 'status']


# ─── Teaching Hours ───────────────────────────────────────────────────────────

class TeachingHoursViewSet(FacultyScopedMixin, viewsets.ModelViewSet):
    """CRUD for teaching workload records."""
    queryset = TeachingHours.objects.all()
    serializer_class = TeachingHoursSerializer
    permission_classes = [IsFacultyRole]
    filterset_fields = ['academic_year', 'semester']


# ─── Awards ───────────────────────────────────────────────────────────────────

class AwardViewSet(FacultyScopedMixin, viewsets.ModelViewSet):
    """CRUD for awards and recognitions."""
    queryset = Award.objects.all()
    serializer_class = AwardSerializer
    permission_classes = [IsFacultyRole]
    filterset_fields = ['year', 'status']


# ─── FAI Score ────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsFacultyRole])
def fai_view(request):
    """
    GET /api/faculty/fai/
    Calculate and return the FAI score for the authenticated faculty.
    """
    try:
        faculty, _ = FacultyProfile.objects.get_or_create(
            user=request.user,
            defaults={
                'name':       request.user.username,
                'staff_id':   f'TEMP-{request.user.id}',
                'department': 'CSE',
                'phone':      '',
            }
        )
    except Exception as e:
        return Response({'detail': f'Profile error: {e}'},
                        status=status.HTTP_400_BAD_REQUEST)

    result = calculate_fai(faculty)
    return Response(result)
