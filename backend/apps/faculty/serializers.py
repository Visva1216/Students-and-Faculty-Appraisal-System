"""
Faculty module serializers.
Each submission serializer validates file type/size before saving.
"""

from rest_framework import serializers
from .models import (
    FacultyProfile, Publication, Patent, Workshop,
    Seminar, FacultyCertification, TeachingHours, Award
)

ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png']
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


def validate_document(value):
    """Shared validator: accept only PDF/image under 10 MB."""
    import os
    if value:
        ext = os.path.splitext(value.name)[1].lower()
        if ext not in ALLOWED_EXTENSIONS:
            raise serializers.ValidationError(
                f'Only {", ".join(ALLOWED_EXTENSIONS)} files are allowed.'
            )
        if value.size > MAX_FILE_SIZE:
            raise serializers.ValidationError('File size must not exceed 10 MB.')
    return value


class FacultyProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = FacultyProfile
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'updated_at']


class PublicationSerializer(serializers.ModelSerializer):
    document = serializers.FileField(required=False, validators=[validate_document])

    class Meta:
        model = Publication
        fields = '__all__'
        read_only_fields = ['faculty', 'status', 'admin_remark', 'created_at']


class PatentSerializer(serializers.ModelSerializer):
    document = serializers.FileField(required=False, validators=[validate_document])

    class Meta:
        model = Patent
        fields = '__all__'
        read_only_fields = ['faculty', 'status', 'admin_remark', 'created_at']


class WorkshopSerializer(serializers.ModelSerializer):
    document = serializers.FileField(required=False, validators=[validate_document])

    class Meta:
        model = Workshop
        fields = '__all__'
        read_only_fields = ['faculty', 'status', 'admin_remark', 'created_at']


class SeminarSerializer(serializers.ModelSerializer):
    document = serializers.FileField(required=False, validators=[validate_document])

    class Meta:
        model = Seminar
        fields = '__all__'
        read_only_fields = ['faculty', 'status', 'admin_remark', 'created_at']


class FacultyCertificationSerializer(serializers.ModelSerializer):
    document = serializers.FileField(required=False, validators=[validate_document])

    class Meta:
        model = FacultyCertification
        fields = '__all__'
        read_only_fields = ['faculty', 'status', 'admin_remark', 'created_at']


class TeachingHoursSerializer(serializers.ModelSerializer):
    class Meta:
        model = TeachingHours
        fields = '__all__'
        read_only_fields = ['faculty', 'created_at']


class AwardSerializer(serializers.ModelSerializer):
    document = serializers.FileField(required=False, validators=[validate_document])

    class Meta:
        model = Award
        fields = '__all__'
        read_only_fields = ['faculty', 'status', 'admin_remark', 'created_at']
