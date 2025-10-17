import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './store/AuthContext';
import { AuthForm } from './components/AuthForm';
import { QuizList } from './components/QuizList';
import { PlayQuiz } from './components/PlayQuiz';
import { MyResults } from './components/MyResults';
import { Leaderboard } from './components/Leaderboard';
import { Admin } from './components/Admin';

const AppContent: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  if (!user) {
    return (
      <div style={{ padding: '20px' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '20px' }}>KvizHub</h1>
        <AuthForm mode={authMode} onToggleMode={() => setAuthMode(authMode === 'login' ? 'register' : 'login')} />
      </div>
    );
  }

  return (
    <div>
      <header style={{ 
        padding: '1rem 2rem', 
        borderBottom: '1px solid #e2e8f0', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        backgroundColor: '#ffffff',
        boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)'
      }}>
        <h1 style={{ 
          margin: 0, 
          fontSize: '1.875rem', 
          fontWeight: '800', 
          color: '#1e293b',
          fontFamily: "'Space Grotesk', 'Inter', sans-serif",
          background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          letterSpacing: '-0.025em'
        }}>
          KvizHub
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ color: '#64748b', fontSize: '0.875rem' }}>
            Dobrodošli, <strong style={{ color: '#1e293b' }}>{user.username}</strong>
          </span>
          <button 
            onClick={() => navigate('/my-results')} 
            className="btn btn-primary"
            style={{ fontSize: '0.875rem' }}
          >
            📊 Moji Rezultati
          </button>
          <button 
            onClick={() => navigate('/leaderboard')} 
            className="btn btn-success"
            style={{ fontSize: '0.875rem' }}
          >
            🏆 Rang Lista
          </button>
          {user.role === 'Admin' && (
            <button 
              onClick={() => navigate('/admin')} 
              className="btn btn-secondary"
              style={{ fontSize: '0.875rem', backgroundColor: '#8b5cf6', borderColor: '#8b5cf6', color: 'white' }}
            >
              ⚙️ Admin Panel
            </button>
          )}
          <button 
            onClick={logout} 
            className="btn btn-danger"
            style={{ fontSize: '0.875rem' }}
          >
            🚪 Odjavi se
          </button>
        </div>
      </header>
      
      <Routes>
        <Route path="/" element={<QuizList />} />
        <Route path="/quiz/:id" element={<PlayQuiz />} />
        <Route path="/my-results" element={<MyResults />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
};

export default function App() {
  return (
    <div style={{ fontFamily: 'Inter, system-ui, sans-serif', minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <Router>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </Router>
    </div>
  );
}// Last updated: Sat Oct 11 03:05:10 CEST 2025
/* Frontend-Backend integration optimized */
