
import { useNavigate } from 'react-router-dom';
import './LandingPage.css';

export default function LandingPage() {
  const navigate = useNavigate();

  const modules = [
    {
      id: 'student',
      title: 'Student Module',
      description: 'Access your portfolio, track achievements, and generate your academic resume.',
      icon: '👨‍🎓',
      color: '#4F46E5'
    },
    {
      id: 'faculty',
      title: 'Faculty Module',
      description: 'Manage appraisals, publications, patents, and track your institutional contributions.',
      icon: '👨‍🏫',
      color: '#10B981'
    },
    {
      id: 'admin',
      title: 'Admin Module',
      description: 'Monitor overall performance, verify achievements, and generate institutional reports.',
      icon: '🛡️',
      color: '#F59E0B'
    }
  ];

  return (
    <div className="landing-container">
      <div className="landing-content">
        <header className="landing-header fade-in">
          <div className="landing-logo">🎓</div>
          <h1>Welcome to Appraisal Portal</h1>
          <p>The comprehensive system for Faculty Appraisals and Student Achievements</p>
        </header>

        <div className="modules-grid">
          {modules.map((mod, idx) => (
            <div 
              key={mod.id} 
              className="module-card fade-in" 
              style={{ '--delay': `${idx * 0.1}s`, '--accent': mod.color }}
              onClick={() => navigate(`/login?role=${mod.id}`)}
              id={`module-${mod.id}`}
            >
              <div className="module-icon">{mod.icon}</div>
              <h3>{mod.title}</h3>
              <p>{mod.description}</p>
              <button className="module-btn">Go to Login</button>
            </div>
          ))}
        </div>

        <footer className="landing-footer fade-in" style={{ '--delay': '0.4s' }}>
          <p>© 2024 Appraisal Portal. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}
