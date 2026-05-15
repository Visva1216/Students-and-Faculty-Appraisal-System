"""
Faculty module models.
Covers: Profile, Publications, Patents, Workshops, Seminars,
        Teaching Hours, Certifications, Awards.
Each submission model has a status field for admin approval workflow.
"""

from django.db import models
from django.conf import settings

# ─── Shared helpers ───────────────────────────────────────────────────────────

DEPT_CHOICES = [
    ('CSE', 'Computer Science & Engineering'),
    ('ECE', 'Electronics & Communication'),
    ('EEE', 'Electrical & Electronics'),
    ('MECH', 'Mechanical Engineering'),
    ('CIVIL', 'Civil Engineering'),
    ('IT', 'Information Technology'),
    ('DS', 'Data Science'),
    ('AIDS', 'AI & Data Science'),
    ('OTHER', 'Other'),
]

STATUS_CHOICES = [
    ('pending', 'Pending'),
    ('approved', 'Approved'),
    ('rejected', 'Rejected'),
]


class FacultyProfile(models.Model):
    """Faculty personal and professional profile."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='faculty_profile'
    )
    name = models.CharField(max_length=200)
    department = models.CharField(max_length=10, choices=DEPT_CHOICES)
    staff_id = models.CharField(max_length=50, unique=True)
    phone = models.CharField(max_length=15)
    designation = models.CharField(max_length=100, blank=True)
    experience_years = models.PositiveIntegerField(default=0)
    profile_picture = models.ImageField(upload_to='faculty/profiles/', blank=True, null=True)
    bio = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'faculty_profile'

    def __str__(self):
        return f'{self.name} ({self.staff_id})'


class Publication(models.Model):
    """Research publications: journal, IEEE, or conference papers."""

    PUB_TYPE = [
        ('journal', 'Journal Paper'),
        ('ieee', 'IEEE Paper'),
        ('conference', 'Conference Paper'),
    ]

    faculty = models.ForeignKey(FacultyProfile, on_delete=models.CASCADE, related_name='publications')
    pub_type = models.CharField(max_length=15, choices=PUB_TYPE)
    title = models.CharField(max_length=500)
    journal_name = models.CharField(max_length=300, blank=True)
    authors = models.CharField(max_length=500, blank=True)
    year = models.PositiveIntegerField()
    doi = models.CharField(max_length=200, blank=True)
    document = models.FileField(upload_to='faculty/publications/', blank=True, null=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    admin_remark = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'faculty_publication'
        ordering = ['-year']

    def __str__(self):
        return f'{self.title} ({self.pub_type})'


class Patent(models.Model):
    """Patents filed, published or granted by faculty."""

    PATENT_STATUS = [
        ('filed', 'Filed'),
        ('published', 'Published'),
        ('granted', 'Granted'),
    ]

    faculty = models.ForeignKey(FacultyProfile, on_delete=models.CASCADE, related_name='patents')
    title = models.CharField(max_length=500)
    patent_status = models.CharField(max_length=15, choices=PATENT_STATUS)
    year = models.PositiveIntegerField()
    document = models.FileField(upload_to='faculty/patents/', blank=True, null=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    admin_remark = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'faculty_patent'

    def __str__(self):
        return self.title


class Workshop(models.Model):
    """FDPs, workshops, and short-term training programs attended."""

    faculty = models.ForeignKey(FacultyProfile, on_delete=models.CASCADE, related_name='workshops')
    title = models.CharField(max_length=300)
    organizer = models.CharField(max_length=300)
    duration_days = models.PositiveIntegerField()
    year = models.PositiveIntegerField()
    document = models.FileField(upload_to='faculty/workshops/', blank=True, null=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    admin_remark = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'faculty_workshop'

    def __str__(self):
        return self.title


class Seminar(models.Model):
    """Seminars delivered at other institutions."""

    faculty = models.ForeignKey(FacultyProfile, on_delete=models.CASCADE, related_name='seminars')
    title = models.CharField(max_length=300)
    institution = models.CharField(max_length=300)
    date = models.DateField()
    document = models.FileField(upload_to='faculty/seminars/', blank=True, null=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    admin_remark = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'faculty_seminar'

    def __str__(self):
        return self.title


class FacultyCertification(models.Model):
    """Professional certifications obtained by faculty."""

    faculty = models.ForeignKey(FacultyProfile, on_delete=models.CASCADE, related_name='certifications')
    title = models.CharField(max_length=300)
    issuing_body = models.CharField(max_length=200)
    year = models.PositiveIntegerField()
    document = models.FileField(upload_to='faculty/certifications/', blank=True, null=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    admin_remark = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'faculty_certification'

    def __str__(self):
        return self.title


class TeachingHours(models.Model):
    """Teaching workload per academic year."""

    faculty = models.ForeignKey(FacultyProfile, on_delete=models.CASCADE, related_name='teaching_hours')
    academic_year = models.CharField(max_length=20)   # e.g. "2023-24"
    course_name = models.CharField(max_length=200)
    hours_per_week = models.PositiveIntegerField()
    semester = models.CharField(max_length=20)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'faculty_teaching'

    def __str__(self):
        return f'{self.course_name} ({self.academic_year})'


class Award(models.Model):
    """Awards and recognitions received by faculty."""

    faculty = models.ForeignKey(FacultyProfile, on_delete=models.CASCADE, related_name='awards')
    title = models.CharField(max_length=300)
    awarded_by = models.CharField(max_length=200)
    year = models.PositiveIntegerField()
    document = models.FileField(upload_to='faculty/awards/', blank=True, null=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    admin_remark = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'faculty_award'

    def __str__(self):
        return self.title
