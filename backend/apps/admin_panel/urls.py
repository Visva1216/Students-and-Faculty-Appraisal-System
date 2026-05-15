"""URL patterns for the admin panel app."""

from django.urls import path
from . import views

urlpatterns = [
    # User management
    path('users/',                               views.user_list_view,          name='admin-users'),

    # Submission verification
    path('verify/<str:submission_type>/<int:submission_id>/',
                                                 views.verify_submission_view,  name='admin-verify'),

    # Dashboard statistics
    path('stats/',                               views.dashboard_stats_view,    name='admin-stats'),

    # Leaderboard
    path('leaderboard/',                         views.leaderboard_view,        name='admin-leaderboard'),

    # Excel export
    path('export/excel/',                        views.export_excel_view,       name='admin-export-excel'),
]
