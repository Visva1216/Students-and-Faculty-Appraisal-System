from django.urls import path
from . import views

urlpatterns = [
    path('faculty/pdf/',       views.faculty_report_pdf,    name='faculty-pdf'),
    path('student/portfolio/', views.student_portfolio_pdf, name='student-portfolio'),
]
