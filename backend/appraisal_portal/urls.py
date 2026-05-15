"""
Root URL configuration for Appraisal Portal.
All app-level URLs are namespaced under /api/
"""

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('django-admin/', admin.site.urls),

    # Authentication
    path('api/auth/', include('apps.accounts.urls')),

    # Faculty module
    path('api/faculty/', include('apps.faculty.urls')),

    # Student module
    path('api/student/', include('apps.students.urls')),

    # Admin panel
    path('api/admin/', include('apps.admin_panel.urls')),

    # Reports
    path('api/reports/', include('apps.reports.urls')),
]

# Serve media locally during development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
