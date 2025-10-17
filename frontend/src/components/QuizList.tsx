import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { quizService } from '../services/quizService';
import type { Quiz } from '../models/Quiz';

export const QuizList: React.FC = () => {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    difficulty: '',
    search: ''
  });
  const [searchInput, setSearchInput] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // Debounced search effect
  useEffect(() => {
    if (searchInput !== filters.search) {
      setIsSearching(true);
    }
    
    const timeoutId = setTimeout(() => {
      setFilters(prev => ({ ...prev, search: searchInput }));
      setIsSearching(false);
    }, 300); // Wait 300ms after user stops typing

    return () => clearTimeout(timeoutId);
  }, [searchInput, filters.search]);

  // Load quizzes when filters change (but not for search input)
  useEffect(() => {
    loadQuizzes();
  }, [filters.category, filters.difficulty, filters.search]);

  const loadQuizzes = async () => {
    try {
      setLoading(true);
      const data = await quizService.getQuizzes(filters.category, filters.difficulty, filters.search);
      setQuizzes(data);
    } catch (error: any) {
      setError(error.response?.data || 'Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  };

  const handleQuizClick = (quizId: number) => {
    navigate(`/quiz/${quizId}`);
  };

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <div style={{ fontSize: '1.5rem', color: '#64748b' }}>🔄 Učitavam kvizove...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <div style={{ color: '#ef4444', marginBottom: '1rem' }}>❌ {error}</div>
        <button onClick={loadQuizzes} className="btn btn-primary">🔄 Pokušaj ponovo</button>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ marginBottom: '0.5rem', fontSize: '2.5rem', fontWeight: '800', color: '#1e293b', fontFamily: "'Space Grotesk', 'Inter', sans-serif", letterSpacing: '-0.025em' }}>
          🧠 Dostupni Kvizovi
        </h1>
        <p style={{ color: '#64748b', fontSize: '1.125rem', margin: 0 }}>
          Odaberite kviz i testirajte svoje znanje!
        </p>
      </div>
      
      {/* Filters */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', color: '#1e293b' }}>🔍 Filtriraj Kvizove</h3>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '1rem' 
        }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
              Pretraži:
            </label>
            <input
              type="text"
              placeholder={isSearching ? "Pretražujem..." : "Pretraži kvizove..."}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="form-input"
              style={{ backgroundColor: isSearching ? '#f0f0f0' : 'white' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
              Kategorija:
            </label>
            <select
              value={filters.category}
              onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
              className="form-select"
            >
              <option value="">Sve kategorije</option>
              <option value="Programiranje">💻 Programiranje</option>
              <option value="Istorija">📚 Istorija</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
              Težina:
            </label>
            <select
              value={filters.difficulty}
              onChange={(e) => setFilters(prev => ({ ...prev, difficulty: e.target.value }))}
              className="form-select"
            >
              <option value="">Sve razine</option>
              <option value="Easy">🟢 Lako</option>
              <option value="Medium">🟡 Srednje</option>
              <option value="Hard">🔴 Teško</option>
            </select>
          </div>
        </div>
      </div>

      {/* Quiz List */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
        {quizzes.map(quiz => (
          <div
            key={quiz.id}
            onClick={() => handleQuizClick(quiz.id)}
            className="card"
            style={{
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              border: '1px solid #e2e8f0'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)';
            }}
          >
            <div style={{ marginBottom: '1rem' }}>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.25rem', fontWeight: '600', color: '#1e293b' }}>
                {quiz.title}
              </h3>
              <p style={{ margin: '0 0 1rem 0', color: '#64748b', fontSize: '0.875rem', lineHeight: '1.5' }}>
                {quiz.description}
              </p>
            </div>
            
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(2, 1fr)', 
              gap: '0.5rem', 
              fontSize: '0.875rem', 
              color: '#64748b' 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span>📂</span>
                <span>{quiz.categoryName}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span>⚡</span>
                <span>{quiz.difficulty}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span>❓</span>
                <span>{quiz.questionCount} pitanja</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <span>⏱️</span>
                <span>{Math.floor(quiz.timeLimitSeconds / 60)}m {quiz.timeLimitSeconds % 60}s</span>
              </div>
            </div>
            
            <div style={{ 
              marginTop: '1rem', 
              padding: '0.75rem', 
              backgroundColor: '#f8fafc', 
              borderRadius: '0.5rem',
              textAlign: 'center',
              fontWeight: '500',
              color: '#3b82f6'
            }}>
              🚀 Pokreni Kviz
            </div>
          </div>
        ))}
      </div>

      {quizzes.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
          <h3 style={{ marginBottom: '0.5rem', color: '#1e293b' }}>Nema pronađenih kvizova</h3>
          <p style={{ color: '#64748b', margin: 0 }}>Pokušajte da prilagodite filtere da biste pronašli više kvizova.</p>
        </div>
      )}
    </div>
  );
};
// UI bugs fixed
