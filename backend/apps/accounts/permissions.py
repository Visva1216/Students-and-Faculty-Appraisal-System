"""
Custom DRF permissions for role-based access control.
Used as permission_classes on viewsets to gate access by user role.
"""

from rest_framework.permissions import BasePermission


class IsAdminRole(BasePermission):
    """Allow access only to users with role='admin'."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'admin')


class IsFacultyRole(BasePermission):
    """Allow access only to users with role='faculty'."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'faculty')


class IsStudentRole(BasePermission):
    """Allow access only to users with role='student'."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'student')


class IsAdminOrReadOnly(BasePermission):
    """Admin has full access; others only GET."""

    def has_permission(self, request, view):
        if request.method in ('GET', 'HEAD', 'OPTIONS'):
            return request.user and request.user.is_authenticated
        return request.user and request.user.is_authenticated and request.user.role == 'admin'
