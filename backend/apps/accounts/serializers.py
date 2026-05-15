"""
Serializers for authentication and user management.
Handles registration, login token return, and profile serialization.
"""

from django.contrib.auth import get_user_model
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    """
    Handles new user registration.
    Returns JWT tokens immediately after registration so the user
    is automatically logged in.
    """
    password = serializers.CharField(write_only=True, min_length=8)
    password2 = serializers.CharField(write_only=True, label='Confirm Password')

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password2', 'role']

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({'password': 'Passwords do not match.'})
        if attrs.get('role') == 'admin':
            raise serializers.ValidationError({'role': 'Cannot self-register as admin.'})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create_user(**validated_data)
        return user


class UserSerializer(serializers.ModelSerializer):
    """Read-only representation of the authenticated user."""

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role', 'date_joined', 'email_notifications']
        read_only_fields = ['id', 'role', 'date_joined']


class NotificationSerializer(serializers.ModelSerializer):
    from apps.accounts.models import Notification

    class Meta:
        model = None  # set dynamically below
        fields = ['id', 'message', 'is_read', 'created_at']

    def __init__(self, *args, **kwargs):
        from apps.accounts.models import Notification
        self.Meta.model = Notification
        super().__init__(*args, **kwargs)
