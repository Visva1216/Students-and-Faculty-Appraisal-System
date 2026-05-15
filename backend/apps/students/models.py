"""
Student module models.
Covers: Profile, Certifications (NPTEL/Cisco/Infosys/Other),
        Internships, Events, Projects.
"""

from django.db import models
from django.conf import settings
from apps.faculty.models import DEPT_CHOICES, STATUS_CHOICES


class StudentProfile(models.Model):
    """Student personal and academic profile."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='student_profile'
    )
    name = models.CharField(max_length=200)
    roll_number = models.CharField(max_length=50, unique=True)
    department = models.CharField(max_length=10, choices=DEPT_CHOICES)
    phone = models.CharField(max_length=15)
    year_of_study = models.PositiveIntegerField(default=1)
    profile_picture = models.ImageField(upload_to='students/profiles/', blank=True, null=True)
    bio = models.TextField(blank=True)
    github_url = models.URLField(blank=True)
    linkedin_url = models.URLField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'student_profile'

    def __str__(self):
        return f'{self.name} ({self.roll_number})'


class StudentCertification(models.Model):
    """
    Certifications earned by students.
    cert_type is used to filter by NPTEL / Cisco / Infosys etc.
    """

    CERT_TYPE = [
        ('nptel', 'NPTEL'),
        ('cisco', 'Cisco'),
        ('infosys', 'Infosys Springboard'),
        ('other', 'Other'),
    ]

    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name='certifications')
    cert_type = models.CharField(max_length=15, choices=CERT_TYPE)
    title = models.CharField(max_length=300)
    description = models.TextField(blank=True)
    date = models.DateField()
    score = models.CharField(max_length=20, blank=True)  # e.g. "Elite + Gold"
    document = models.FileField(upload_to='students/certifications/', blank=True, null=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    admin_remark = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'student_certification'
        ordering = ['-date']

    def __str__(self):
        return f'{self.title} ({self.cert_type})'


class Internship(models.Model):
    """Industry internships completed by students."""

    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name='internships')
    company = models.CharField(max_length=200)
    role = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    start_date = models.DateField()
    end_date = models.DateField()
    document = models.FileField(upload_to='students/internships/', blank=True, null=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    admin_remark = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'student_internship'
        ordering = ['-start_date']

    def __str__(self):
        return f'{self.company} — {self.role}'

    @property
    def duration_weeks(self):
        return (self.end_date - self.start_date).days // 7


class Event(models.Model):
    """
    College events: symposiums, hackathons, technical fests, etc.
    Achievement field captures rank/award won at the event.
    """

    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name='events')
    event_name = models.CharField(max_length=300)
    organizer = models.CharField(max_length=200)
    date = models.DateField()
    achievement = models.CharField(max_length=200, blank=True)  # e.g. "1st Place"
    description = models.TextField(blank=True)
    document = models.FileField(upload_to='students/events/', blank=True, null=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    admin_remark = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'student_event'
        ordering = ['-date']

    def __str__(self):
        return self.event_name


class Project(models.Model):
    """Projects built by students (individual or team)."""

    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name='projects')
    title = models.CharField(max_length=300)
    description = models.TextField()
    tech_stack = models.CharField(max_length=300)
    github_url = models.URLField(blank=True)
    start_date = models.DateField(blank=True, null=True)
    end_date = models.DateField(blank=True, null=True)
    document = models.FileField(upload_to='students/projects/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'student_project'

    def __str__(self):
        return self.title
