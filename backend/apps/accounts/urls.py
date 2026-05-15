"""URL patterns for the accounts app."""

from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from . import views

urlpatterns = [
    # Registration
    path('register/', views.RegisterView.as_view(), name='register'),

    # JWT Login & Refresh
    path('login/',          TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/',  TokenRefreshView.as_view(),    name='token_refresh'),

    # Current user
    path('me/', views.me_view, name='me'),

    # Notifications
    path('notifications/', views.notifications_view, name='notifications'),
]
