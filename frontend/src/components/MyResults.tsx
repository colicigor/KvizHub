import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { resultsService } from '../services/resultsService';
import type { MyResults } from '../models/Results';

export const MyResults: React.FC = () => {
  const [results, setResults] = useState<MyResults[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadResults();
  }, []);

  const loadResults = async () => {
    try {
      setLoading(true);
      const data = await resultsService.getMyResults();
      setResults(data);
    } catch (error: any) {
      setError(error.response?.data || 'Neuspješno učitavanje rezultata');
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

  // Group results by quiz for progress visualization
  const groupedResults = results.reduce((acc, result) => {
    const quizId = result.quizId;
    if (!acc[quizId]) {
      acc[quizId] = {
        quizTitle: result.quizTitle,
        categoryName: result.categoryName,
        attempts: []
      };
    }
    acc[quizId].attempts.push(result);
    return acc;
  }, {} as Record<number, { quizTitle: string; categoryName: string; attempts: MyResults[] }>);

  const ProgressBar = ({ attempts }: { attempts: MyResults[] }) => (
    <div style={{ 
      display: 'flex', 
      alignItems: 'flex-end', 
      gap: '4px', 
      height: '60px',
      marginTop: '10px'
    }}>
      {attempts.map((attempt, i) => (
        <div 
          key={i} 
          style={{ 
            width: '10px', 
            height: `${Math.max(attempt.scorePercent || 0, 5)}%`, 
            backgroundColor: attempt.scorePercent >= 80 ? '#28a745' : attempt.scorePercent >= 60 ? '#ffc107' : '#dc3545',
            borderRadius: '2px',
            minHeight: '4px'
          }} 
          title={`Attempt ${i + 1}: ${attempt.scorePercent?.toFixed(1)}%`}
        />
      ))}
    </div>
  );

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <div style={{ fontSize: '1.5rem', color: '#64748b' }}>🔄 Učitavam rezultate...</div>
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
          📊 Moji Rezultati
        </h1>
        <p style={{ color: '#64748b', fontSize: '1.125rem', margin: 0 }}>
          Pregledajte svoje kviz pokušaje i napredak!
        </p>
      </div>

      {results.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📊</div>
          <h3 style={{ marginBottom: '0.5rem', color: '#1e293b' }}>Nema pokušaja kvizova</h3>
          <p style={{ color: '#64748b', margin: '0 0 1rem 0' }}>Još niste pokušali nijedan kviz.</p>
          <button onClick={() => navigate('/')} className="btn btn-primary">🚀 Pokreni kviz</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {Object.entries(groupedResults).map(([quizId, group]) => (
            <div key={quizId} className="card">
              <div style={{ marginBottom: '1rem' }}>
                <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.5rem', fontWeight: '600', color: '#1e293b' }}>
                  {group.quizTitle}
                </h3>
                <p style={{ margin: '0 0 0.5rem 0', color: '#64748b' }}>Kategorija: {group.categoryName}</p>
                <p style={{ margin: '0', color: '#64748b', fontSize: '0.875rem' }}>
                  {group.attempts.length} pokušaj{group.attempts.length !== 1 ? 'a' : ''}
                </p>
              </div>
              
              <ProgressBar attempts={group.attempts} />
              
              <div style={{ marginTop: '1rem', display: 'grid', gap: '0.75rem' }}>
                {group.attempts.map((attempt) => (
                  <div key={attempt.attemptId} style={{ 
                    border: '1px solid #e2e8f0', 
                    borderRadius: '0.5rem', 
                    padding: '1rem',
                    backgroundColor: '#f8fafc',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <p style={{ margin: '0 0 0.25rem 0', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>
                        {formatDate(attempt.submittedAt || attempt.startedAt)}
                      </p>
                      <p style={{ margin: '0', fontSize: '0.75rem', color: '#64748b' }}>
                        Trajanje: {formatDuration(attempt.durationSeconds || 0)}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ 
                        fontSize: '1.25rem', 
                        fontWeight: '700',
                        color: attempt.scorePercent >= 80 ? '#10b981' : attempt.scorePercent >= 60 ? '#f59e0b' : '#ef4444'
                      }}>
                        {attempt.scorePercent?.toFixed(1)}%
                      </div>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.75rem', color: '#64748b' }}>
                        {attempt.correctCount}/{attempt.totalCount} tačno
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
