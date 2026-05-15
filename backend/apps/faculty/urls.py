"""URL patterns for the faculty app."""

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'publications',    views.PublicationViewSet,              basename='publications')
router.register(r'patents',         views.PatentViewSet,                   basename='patents')
router.register(r'workshops',       views.WorkshopViewSet,                 basename='workshops')
router.register(r'seminars',        views.SeminarViewSet,                  basename='seminars')
router.register(r'certifications',  views.FacultyCertificationViewSet,     basename='faculty-certs')
router.register(r'teaching',        views.TeachingHoursViewSet,            basename='teaching')
router.register(r'awards',          views.AwardViewSet,                    basename='awards')

urlpatterns = [
    # Profile
    path('profile/', views.FacultyProfileView.as_view(), name='faculty-profile'),

    # FAI calculation
    path('fai/', views.fai_view, name='fai'),

    # ModelViewSet routes
    path('', include(router.urls)),
]
