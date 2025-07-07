import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { leaderboardService } from '../services/leaderboardService';
import { quizService } from '../services/quizService';
import { useAuth } from '../store/AuthContext';
import type { LeaderboardEntry } from '../models/Results';
import type { Quiz } from '../models/Quiz';

export const Leaderboard: React.FC = () => {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedQuiz, setSelectedQuiz] = useState<number | undefined>();
  const [selectedPeriod, setSelectedPeriod] = useState<string>('weekly');
  const navigate = useNavigate();

  useEffect(() => {
    loadQuizzes();
    loadLeaderboard();
  }, []);

  useEffect(() => {
    loadLeaderboard();
  }, [selectedQuiz, selectedPeriod]);

  const loadQuizzes = async () => {
    try {
      const data = await quizService.getQuizzes();
      setQuizzes(data);
    } catch (error: any) {
      console.error('Failed to load quizzes:', error);
    }
  };

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      const data = await leaderboardService.getLeaderboard(selectedQuiz, selectedPeriod);
      setLeaderboard(data);
    } catch (error: any) {
      setError(error.response?.data || 'Neuspješno učitavanje rang liste');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('sr-RS', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getMedalEmoji = (position: number) => {
    switch (position) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `${position}.`;
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <div style={{ fontSize: '1.5rem', color: '#64748b' }}>🔄 Učitavam rang listu...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <div style={{ color: '#ef4444', marginBottom: '1rem' }}>❌ {error}</div>
        <button onClick={() => navigate('/')} className="btn btn-primary">🔄 Nazad na kvizove</button>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ marginBottom: '0.5rem', fontSize: '2.5rem', fontWeight: '800', color: '#1e293b', fontFamily: "'Space Grotesk', 'Inter', sans-serif", letterSpacing: '-0.025em' }}>
          🏆 Rang Lista
        </h1>
        <p style={{ color: '#64748b', fontSize: '1.125rem', margin: 0 }}>
          Vidite najbolje rezultate i svoju poziciju!
        </p>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', color: '#1e293b' }}>🔍 Filtriraj Rezultate</h3>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '1rem' 
        }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Kviz:</label>
            <select 
              value={selectedQuiz || ''} 
              onChange={(e) => setSelectedQuiz(e.target.value ? parseInt(e.target.value) : undefined)}
              className="form-select"
            >
              <option value="">Svi kvizovi</option>
              {quizzes.map(quiz => (
                <option key={quiz.id} value={quiz.id}>{quiz.title}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>Period:</label>
            <select 
              value={selectedPeriod} 
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="form-select"
            >
              <option value="weekly">📅 Nedeljno</option>
              <option value="monthly">📆 Mjesečno</option>
              <option value="all">🏆 Oduvijek</option>
            </select>
          </div>
        </div>
      </div>

      {leaderboard.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏆</div>
          <h3 style={{ marginBottom: '0.5rem', color: '#1e293b' }}>Nema rezultata</h3>
          <p style={{ color: '#64748b', margin: 0 }}>Nema rezultata za odabrane kriterije.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {leaderboard.map((entry) => {
            const isCurrentUser = entry.isCurrentUser || entry.username === user?.username;
            return (
            <div key={`${entry.username}-${entry.submittedAt}`} className="card" style={{ 
              border: isCurrentUser ? '2px solid #3b82f6' : '1px solid #e2e8f0',
              backgroundColor: isCurrentUser ? 'rgba(59,130,246,.10)' : '#ffffff',
              position: 'relative'
            }}>
              {isCurrentUser && (
                <div style={{
                  position: 'absolute',
                  top: '0.5rem',
                  right: '0.5rem',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  padding: '0.25rem 0.5rem',
                  borderRadius: '0.25rem',
                  fontSize: '0.75rem',
                  fontWeight: '600'
                }}>
                  VI
                </div>
              )}
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ 
                  fontSize: '2rem', 
                  fontWeight: 'bold',
                  minWidth: '3rem',
                  textAlign: 'center'
                }}>
                  {getMedalEmoji(entry.position)}
                </div>
                
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.25rem', fontWeight: '600', color: '#1e293b' }}>
                        {entry.username}
                      </h3>
                      <p style={{ margin: '0', color: '#64748b', fontSize: '0.875rem' }}>
                        {formatDate(entry.submittedAt)}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ 
                        fontSize: '1.5rem', 
                        fontWeight: '700',
                        color: entry.scorePercent >= 80 ? '#10b981' : entry.scorePercent >= 60 ? '#f59e0b' : '#ef4444'
                      }}>
                        {entry.scorePercent.toFixed(1)}%
                      </div>
                      <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.875rem' }}>
                        {formatDuration(entry.durationSeconds)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
