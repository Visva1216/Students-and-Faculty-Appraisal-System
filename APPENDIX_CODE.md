# Appendix A: Source Code

This appendix contains the core modules of the Faculty and Student Appraisals System, demonstrating the implementation of custom authentication, the dynamic appraisal logic (FAI/SAI Calculators), and the gamified React frontend dashboards. 

Note: Due to space constraints, only the most critical subsystems and their architectural representations are included.

## 1. Backend: Core User & Authentication Models (`accounts/models.py`)
This file defines the custom user model that authenticates Faculty, Students, and Administrators through a unified interface.

```python
from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    ROLE_CHOICES = (
        ('admin', 'Admin'),
        ('faculty', 'Faculty'),
        ('student', 'Student'),
    )
    role = models.CharField(max_length=10, choices=ROLE_CHOICES)
    
    # Optional fields for profile completeness logic
    is_profile_complete = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.username} ({self.role})"
```

## 2. Backend: Faculty Appraisal Logic (`faculty/fai_calculator.py`)
The appraisal index calculator aggregates various academic achievements. This algorithm weights different components to produce an institutional performance metric.

```python
"""
FAI (Faculty Appraisal Index) Calculator
Formula: FAI = 0.3*Pub + 0.2*Res + 0.2*Teach + 0.15*Cert + 0.15*Act
"""
from apps.faculty.models import (
    FacultyProfile, Publication, Patent, Workshop, Seminar, FacultyCertification, TeachingHours
)

PUB_POINTS = {'journal': 10, 'ieee': 8, 'conference': 6}
PATENT_POINTS = {'filed': 5, 'published': 10, 'granted': 20}

def _cap(value, maximum=100.0):
    """Clamp a component score to a maximum of 100."""
    return min(float(value), maximum)

def calculate_fai(faculty: FacultyProfile) -> dict:
    # ── Publications score (Pub) ──
    all_pubs = faculty.publications.all()
    raw_pub = sum(PUB_POINTS.get(p.pub_type, 0) for p in all_pubs)
    pub_score = _cap(raw_pub)

    # ── Research/Patent score (Res) ──
    all_patents = faculty.patents.all()
    raw_res = sum(PATENT_POINTS.get(p.patent_status, 0) for p in all_patents)
    res_score = _cap(raw_res)

    # ── Teaching score (Teach) ──
    teaching_qs = faculty.teaching_hours.all()
    if teaching_qs.exists():
        avg_hours = sum(t.hours_per_week for t in teaching_qs) / teaching_qs.count()
        teach_score = _cap((avg_hours / 20) * 100) # 20 hrs mapped to 100 pts
    else:
        teach_score = 0.0

    # ── Certifications score (Cert) ──
    cert_count = faculty.certifications.all().count()
    cert_score = _cap(cert_count * 5)

    # ── Activities score (Act) ──
    workshop_count = faculty.workshops.all().count()
    seminar_count = faculty.seminars.all().count()
    raw_act = (workshop_count * 3) + (seminar_count * 5)
    act_score = _cap(raw_act)

    # ── Final FAI Formula ──
    fai = (
        0.30 * pub_score +
        0.20 * res_score +
        0.20 * teach_score +
        0.15 * cert_score +
        0.15 * act_score
    )

    return {
        'fai': round(fai, 2),
        'breakdown': {
            'publications': all_pubs.count(),
            'patents': all_patents.count(),
            'certifications': cert_count
        }
    }
```

## 3. Backend: Dynamic API Viewset (`students/views.py`)
Provides REST API endpoints using mixins to dynamically verify user bounds and auto-instantiate records, preventing data crashes on new accounts.

```python
from rest_framework import viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .models import StudentProfile, Certification
from .serializers import CertificationSerializer

class StudentScopedMixin:
    """Ensures queries and mutations are scoped to the authenticated student."""
    def get_queryset(self):
        return self.queryset.filter(student__user=self.request.user)

    def perform_create(self, serializer):
        profile, _ = StudentProfile.objects.get_or_create(user=self.request.user)
        serializer.save(student=profile)

class CertificationViewSet(StudentScopedMixin, viewsets.ModelViewSet):
    serializer_class = CertificationSerializer
    queryset = Certification.objects.all()

@api_view(['GET'])
def sai_view(request):
    try:
        profile, _ = StudentProfile.objects.get_or_create(user=request.user)
        from .sai_calculator import calculate_sai
        return Response(calculate_sai(profile))
    except Exception as e:
        return Response({'detail': str(e)}, status=400)
```

## 4. Frontend: Gamified Dashboard Component (`StudentDashboard.jsx`)
React component responsible for rendering the immersive Dashboard, utilizing `Recharts` for "Radar" data visualization and glassmorphism styling.

```javascript
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axiosInstance';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [sai, setSai] = useState(null);
  
  useEffect(() => {
    api.get('/student/sai/').then(({ data }) => setSai(data)).catch(() => {});
  }, []);

  const breakdown = sai ? [
    { name: 'Certifications', score: sai.cert_score || 0, fullMark: 100 },
    { name: 'Internships',    score: sai.internship_score || 0, fullMark: 100 },
    { name: 'Events',         score: sai.event_score || 0, fullMark: 100 },
    { name: 'Overall SAI',    score: sai.sai || 0, fullMark: 100 },
  ] : [];

  return (
    <div className="fade-in">
      {/* Digital ID Card */}
      <div style={{
        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
        borderRadius: '24px', padding: '2.5rem', color: 'white',
        boxShadow: '0 20px 40px rgba(79, 70, 229, 0.3)',
        display: 'flex', justifyContent: 'space-between'
      }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800 }}>{user?.username}</h1>
          <span className="badge">Active Student</span>
        </div>
        <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.1)', padding: '1rem', borderRadius: '20px' }}>
          <div style={{ fontSize: '3.5rem', fontWeight: 900 }}>{sai?.sai || 0}</div>
          <div style={{ textTransform: 'uppercase', letterSpacing: '2px' }}>Appraisal Index</div>
        </div>
      </div>

      {/* Recharts Expertise Polygon */}
      <div className="card" style={{ marginTop: '2rem', height: '360px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={breakdown}>
            <PolarGrid stroke="#e2e8f0" />
            <PolarAngleAxis dataKey="name" />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
            <Radar name="Score" dataKey="score" stroke="#8b5cf6" strokeWidth={3} fill="#8b5cf6" fillOpacity={0.4} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
```

## 5. Frontend: Universal CRUD Interface Component (`CrudPage.jsx`)
Shared component utilizing dynamically mapped configuration objects to generate form-driven tabular pages. Contains abstract data hooks and dynamically bound internal scroll boundaries.

```javascript
import { useState, useEffect } from 'react';
import api from '../../api/axiosInstance';
import toast from 'react-hot-toast';

export default function CrudPage({ title, endpoint, columns, fields }) {
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(null);

  const fetchData = () => {
    api.get(`/${endpoint}/`).then(({ data }) => setItems(data))
  };

  useEffect(() => { fetchData() }, [endpoint]);

  const handleDelete = (id) => {
    if(window.confirm('Delete entry?')) {
      api.delete(`/${endpoint}/${id}/`).then(fetchData);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>{title}</h1>
        <button className="btn btn-primary" onClick={() => setModal('add')}>+ Add Entry</button>
      </div>

      <table className="table">
        <thead>
          <tr>
            {columns.map(c => <th key={c.key}>{c.label}</th>)}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id}>
              {columns.map(c => <td key={c.key}>{item[c.key]}</td>)}
              <td>
                <button className="btn-sm" onClick={() => setModal(item)}>Edit</button>
                <button className="btn-sm btn-danger" onClick={() => handleDelete(item.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal is injected here if state is active */}
    </div>
  );
}
```
