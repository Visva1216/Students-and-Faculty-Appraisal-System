"""URL patterns for the students app."""

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'certifications', views.StudentCertificationViewSet, basename='student-certs')
router.register(r'internships',    views.InternshipViewSet,           basename='internships')
router.register(r'events',         views.EventViewSet,                basename='events')
router.register(r'projects',       views.ProjectViewSet,              basename='projects')

urlpatterns = [
    path('profile/', views.StudentProfileView.as_view(), name='student-profile'),
    path('sai/',     views.sai_view,                     name='sai'),
    path('',         include(router.urls)),
]
