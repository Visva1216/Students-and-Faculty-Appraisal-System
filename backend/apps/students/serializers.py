"""Student module serializers with shared file validation."""

from rest_framework import serializers
from apps.faculty.serializers import validate_document
from .models import StudentProfile, StudentCertification, Internship, Event, Project


class StudentProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentProfile
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'updated_at']


class StudentCertificationSerializer(serializers.ModelSerializer):
    document = serializers.FileField(required=False, validators=[validate_document])

    class Meta:
        model = StudentCertification
        fields = '__all__'
        read_only_fields = ['student', 'status', 'admin_remark', 'created_at']


class InternshipSerializer(serializers.ModelSerializer):
    document = serializers.FileField(required=False, validators=[validate_document])
    duration_weeks = serializers.ReadOnlyField()

    class Meta:
        model = Internship
        fields = '__all__'
        read_only_fields = ['student', 'status', 'admin_remark', 'created_at']

    def validate(self, attrs):
        if attrs.get('end_date') and attrs.get('start_date'):
            if attrs['end_date'] < attrs['start_date']:
                raise serializers.ValidationError({'end_date': 'End date must be after start date.'})
        return attrs


class EventSerializer(serializers.ModelSerializer):
    document = serializers.FileField(required=False, validators=[validate_document])

    class Meta:
        model = Event
        fields = '__all__'
        read_only_fields = ['student', 'status', 'admin_remark', 'created_at']


class ProjectSerializer(serializers.ModelSerializer):
    document = serializers.FileField(required=False, validators=[validate_document])

    class Meta:
        model = Project
        fields = '__all__'
        read_only_fields = ['student', 'created_at']
