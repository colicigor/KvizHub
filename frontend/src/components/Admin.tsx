import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService } from '../services/adminService';

interface Category {
  id: number;
  name: string;
}

interface Quiz {
  id: number;
  title: string;
  description?: string;
  categoryId: number;
  categoryName: string;
  difficulty: string;
  timeLimitSeconds: number;
  createdByUserId: number;
  createdByUsername: string;
  createdAt: string;
  questions: Question[];
}

interface Question {
  id: number;
  quizId: number;
  type: string;
  text: string;
  options: Option[];
}

interface Option {
  id: number;
  questionId: number;
  text: string;
  isCorrect: boolean;
}

interface Result {
  id: number;
  userId: number;
  username: string;
  quizId: number;
  quizTitle: string;
  categoryName: string;
  startedAt: string;
  submittedAt?: string;
  durationSeconds?: number;
  scorePercent?: number;
  correctCount?: number;
  totalCount?: number;
}

interface Stats {
  totalUsers: number;
  totalQuizzes: number;
  totalAttempts: number;
  totalQuestions: number;
  averageScore: number;
}

export const Admin: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'categories' | 'quizzes' | 'questions' | 'results'>('categories');
  const [categories, setCategories] = useState<Category[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [showAddQuiz, setShowAddQuiz] = useState(false);
  const [showAddQuestion, setShowAddQuestion] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newQuiz, setNewQuiz] = useState({
    title: '',
    description: '',
    categoryId: 1,
    difficulty: 'Lako',
    timeLimitSeconds: 300
  });
  const [newQuestion, setNewQuestion] = useState({
    type: 'Single',
    text: '',
    options: [
      { text: '', isCorrect: false },
      { text: '', isCorrect: false }
    ]
  });
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      switch (activeTab) {
        case 'categories':
          const categories = await adminService.categories.list();
          setCategories(categories);
          break;
        case 'quizzes':
          const quizzes = await adminService.quizzes.list();
          setQuizzes(quizzes);
          break;
        case 'results':
          const [results, stats] = await Promise.all([
            adminService.results.list(),
            adminService.results.stats()
          ]);
          setResults(results);
          setStats(stats);
          break;
      }
    } catch (error: any) {
      setError(error.response?.data || 'Neuspješno učitavanje podataka');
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

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;
    
    try {
      setLoading(true);
      await adminService.categories.create({ name: newCategoryName });
      setNewCategoryName('');
      setShowAddCategory(false);
      await loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Neuspješno dodavanje kategorije');
    } finally {
      setLoading(false);
    }
  };

  const handleAddQuiz = async () => {
    if (!newQuiz.title.trim()) return;
    
    try {
      setLoading(true);
      await adminService.quizzes.create(newQuiz);
      setNewQuiz({
        title: '',
        description: '',
        categoryId: 1,
        difficulty: 'Lako',
        timeLimitSeconds: 300
      });
      setShowAddQuiz(false);
      await loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Neuspješno dodavanje kviza');
    } finally {
      setLoading(false);
    }
  };

  const handleAddQuestion = async () => {
    if (!newQuestion.text.trim() || !selectedQuiz) return;
    
    // Validate that at least one option is marked as correct
    const hasCorrectAnswer = newQuestion.options.some(option => option.isCorrect && option.text.trim());
    if (!hasCorrectAnswer) {
      setError('Molimo označite najmanje jednu opciju kao tačnu');
      return;
    }
    
    // Validate that all options have text
    const hasEmptyOptions = newQuestion.options.some(option => !option.text.trim());
    if (hasEmptyOptions) {
      setError('Molimo popunite sve tekstove opcija');
      return;
    }
    
    try {
      setLoading(true);
      setError(null); // Clear any previous errors
      const response = await adminService.questions.create(selectedQuiz.id, newQuestion);
      console.log('Question created:', response);
      
      setNewQuestion({
        type: 'Single',
        text: '',
        options: [
          { text: '', isCorrect: false },
          { text: '', isCorrect: false }
        ]
      });
      setShowAddQuestion(false);
      
      // Reload data to refresh the quiz with new questions
      await loadData();
      
      // Update the selectedQuiz with the new question count
      const updatedQuizzes = await adminService.quizzes.list();
      const updatedQuiz = updatedQuizzes.find((q: Quiz) => q.id === selectedQuiz.id);
      if (updatedQuiz) {
        setSelectedQuiz(updatedQuiz);
      }
    } catch (err: any) {
      console.error('Error creating question:', err);
      setError(err.response?.data?.message || 'Neuspješno dodavanje pitanja');
    } finally {
      setLoading(false);
    }
  };

  const handleManageQuestions = (quiz: Quiz) => {
    setSelectedQuiz(quiz);
    setActiveTab('questions');
  };

  const addOption = () => {
    setNewQuestion({
      ...newQuestion,
      options: [...newQuestion.options, { text: '', isCorrect: false }]
    });
  };

  const removeOption = (index: number) => {
    if (newQuestion.options.length > 2) {
      setNewQuestion({
        ...newQuestion,
        options: newQuestion.options.filter((_, i) => i !== index)
      });
    }
  };

  const updateOption = (index: number, field: 'text' | 'isCorrect', value: string | boolean) => {
    const newOptions = [...newQuestion.options];
    newOptions[index] = { ...newOptions[index], [field]: value };
    setNewQuestion({ ...newQuestion, options: newOptions });
  };

  if (loading) {
    return <div style={{ padding: '20px' }}>Loading admin panel...</div>;
  }

  if (error) {
    return (
      <div style={{ padding: '20px' }}>
        <div style={{ color: 'red' }}>{error}</div>
        <button onClick={() => navigate('/')} className="btn btn-secondary">🔄 Nazad na kvizove</button>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ fontFamily: "'Space Grotesk', 'Inter', sans-serif", fontWeight: '800', letterSpacing: '-0.025em' }}>Admin Panel</h1>
        <button onClick={() => navigate('/')} className="btn btn-secondary">
          🔄 Nazad na kvizove
        </button>
      </div>

      {/* Tabs */}
      <div style={{ 
        display: 'flex', 
        gap: '10px', 
        marginBottom: '20px',
        borderBottom: '1px solid #ccc',
        paddingBottom: '10px'
      }}>
        {(['categories', 'quizzes', 'questions', 'results'] as const).map(tab => {
          const tabLabels = {
            categories: '📂 Kategorije',
            quizzes: '🧠 Kvizovi', 
            questions: '❓ Pitanja',
            results: '📊 Rezultati'
          };
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={activeTab === tab ? 'btn btn-primary' : 'btn btn-secondary'}
              style={{ fontSize: '0.875rem' }}
            >
              {tabLabels[tab]}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {activeTab === 'categories' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2>Kategorije ({categories.length})</h2>
            <button 
              onClick={() => setShowAddCategory(true)}
              style={{ 
                padding: '8px 16px', 
                backgroundColor: '#007bff', 
                color: 'white', 
                border: 'none', 
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Dodaj Kategoriju
            </button>
          </div>

          {showAddCategory && (
            <div style={{ 
              border: '1px solid #ddd', 
              borderRadius: '8px', 
              padding: '20px', 
              marginBottom: '20px',
              backgroundColor: '#f9f9f9'
            }}>
                <h3 style={{ margin: '0 0 15px 0' }}>Dodaj Novu Kategoriju</h3>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Naziv kategorije"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  style={{ 
                    padding: '8px', 
                    border: '1px solid #ddd', 
                    borderRadius: '4px',
                    flex: 1
                  }}
                />
                <button 
                  onClick={handleAddCategory}
                  disabled={loading || !newCategoryName.trim()}
                  style={{ 
                    padding: '8px 16px', 
                    backgroundColor: '#28a745', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Dodaj
                </button>
                <button 
                  onClick={() => {
                    setShowAddCategory(false);
                    setNewCategoryName('');
                  }}
                  style={{ 
                    padding: '8px 16px', 
                    backgroundColor: '#6c757d', 
                    color: 'white', 
                    border: 'none', 
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Otkaži
                </button>
              </div>
            </div>
          )}

          <div style={{ display: 'grid', gap: '10px' }}>
            {categories.map(category => (
              <div key={category.id} style={{ 
                border: '1px solid #ddd', 
                borderRadius: '8px', 
                padding: '15px',
                backgroundColor: '#f9f9f9'
              }}>
                <h3 style={{ margin: '0 0 5px 0' }}>{category.name}</h3>
                <p style={{ margin: '0', color: '#666' }}>ID: {category.id}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'quizzes' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2>Kvizovi ({quizzes.length})</h2>
            <button 
              onClick={() => setShowAddQuiz(true)}
              style={{ 
                padding: '8px 16px', 
                backgroundColor: '#007bff', 
                color: 'white', 
                border: 'none', 
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Dodaj Kviz
            </button>
          </div>

          {showAddQuiz && (
            <div style={{ 
              border: '1px solid #ddd', 
              borderRadius: '8px', 
              padding: '20px', 
              marginBottom: '20px',
              backgroundColor: '#f9f9f9'
            }}>
              <h3 style={{ margin: '0 0 15px 0' }}>Dodaj Novi Kviz</h3>
              <div style={{ display: 'grid', gap: '15px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Naslov:</label>
                  <input
                    type="text"
                    placeholder="Naziv kviza"
                    value={newQuiz.title}
                    onChange={(e) => setNewQuiz({...newQuiz, title: e.target.value})}
                    style={{ 
                      padding: '8px', 
                      border: '1px solid #ddd', 
                      borderRadius: '4px',
                      width: '100%'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Opis:</label>
                  <textarea
                    placeholder="Opis kviza"
                    value={newQuiz.description}
                    onChange={(e) => setNewQuiz({...newQuiz, description: e.target.value})}
                    style={{ 
                      padding: '8px', 
                      border: '1px solid #ddd', 
                      borderRadius: '4px',
                      width: '100%',
                      minHeight: '80px'
                    }}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Kategorija:</label>
                    <select
                      value={newQuiz.categoryId}
                      onChange={(e) => setNewQuiz({...newQuiz, categoryId: parseInt(e.target.value)})}
                      style={{ 
                        padding: '8px', 
                        border: '1px solid #ddd', 
                        borderRadius: '4px',
                        width: '100%'
                      }}
                    >
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Težina:</label>
                    <select
                      value={newQuiz.difficulty}
                      onChange={(e) => setNewQuiz({...newQuiz, difficulty: e.target.value})}
                      style={{ 
                        padding: '8px', 
                        border: '1px solid #ddd', 
                        borderRadius: '4px',
                        width: '100%'
                      }}
                    >
                      <option value="Lako">🟢 Lako</option>
                      <option value="Srednje">🟡 Srednje</option>
                      <option value="Teško">🔴 Teško</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Vremensko ograničenje (sekunde):</label>
                    <input
                      type="number"
                      min="60"
                      max="3600"
                      value={newQuiz.timeLimitSeconds}
                      onChange={(e) => setNewQuiz({...newQuiz, timeLimitSeconds: parseInt(e.target.value)})}
                      style={{ 
                        padding: '8px', 
                        border: '1px solid #ddd', 
                        borderRadius: '4px',
                        width: '100%'
                      }}
                    />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    onClick={handleAddQuiz}
                    disabled={loading || !newQuiz.title.trim()}
                    style={{ 
                      padding: '8px 16px', 
                      backgroundColor: '#28a745', 
                      color: 'white', 
                      border: 'none', 
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Dodaj Kviz
                  </button>
                  <button 
                    onClick={() => {
                      setShowAddQuiz(false);
                      setNewQuiz({
                        title: '',
                        description: '',
                        categoryId: 1,
                        difficulty: 'Lako',
                        timeLimitSeconds: 300
                      });
                    }}
                    style={{ 
                      padding: '8px 16px', 
                      backgroundColor: '#6c757d', 
                      color: 'white', 
                      border: 'none', 
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Otkaži
                  </button>
                </div>
              </div>
            </div>
          )}

          <div style={{ display: 'grid', gap: '15px' }}>
            {quizzes.map(quiz => (
              <div key={quiz.id} style={{ 
                border: '1px solid #ddd', 
                borderRadius: '8px', 
                padding: '20px',
                backgroundColor: '#f9f9f9'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h3 style={{ margin: '0 0 10px 0' }}>{quiz.title}</h3>
                    <p style={{ margin: '0 0 5px 0', color: '#666' }}>{quiz.description}</p>
                    <p style={{ margin: '0 0 5px 0', color: '#666' }}>
                      Kategorija: {quiz.categoryName} | Težina: {quiz.difficulty}
                    </p>
                    <p style={{ margin: '0 0 5px 0', color: '#666' }}>
                      Vremensko ograničenje: {quiz.timeLimitSeconds}s | Pitanja: {quiz.questions.length}
                    </p>
                    <p style={{ margin: '0 0 5px 0', color: '#666' }}>
                      Kreiran od: {quiz.createdByUsername} dana {formatDate(quiz.createdAt)}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button 
                      onClick={() => handleManageQuestions(quiz)}
                      style={{ 
                        padding: '6px 12px', 
                        backgroundColor: '#17a2b8', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      Upravljaj pitanjima ({quiz.questions.length})
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'questions' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h2>Pitanja</h2>
              {selectedQuiz && (
                <p style={{ margin: '5px 0 0 0', color: '#666' }}>
                  Upravljanje pitanjima za: <strong>{selectedQuiz.title}</strong> ({selectedQuiz.questions.length} pitanja)
                </p>
              )}
            </div>
            {selectedQuiz && (
              <button 
                onClick={() => setShowAddQuestion(true)}
                style={{ 
                  padding: '8px 16px', 
                  backgroundColor: '#007bff', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                    Dodaj Pitanje
              </button>
            )}
          </div>

          {!selectedQuiz && (
            <div style={{ 
              border: '1px solid #ddd', 
              borderRadius: '8px', 
              padding: '40px', 
              textAlign: 'center',
              backgroundColor: '#f9f9f9'
            }}>
              <h3 style={{ margin: '0 0 15px 0' }}>Odaberite kviz za upravljanje pitanjima</h3>
              <p style={{ margin: '0 0 20px 0', color: '#666' }}>
                Idite na tab Kvizovi i kliknite "Upravljaj pitanjima" na bilo koji kviz da počnete dodavati pitanja.
              </p>
              <button 
                onClick={() => setActiveTab('quizzes')}
                style={{ 
                  padding: '8px 16px', 
                  backgroundColor: '#007bff', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Idi na Kvizove
              </button>
            </div>
          )}

          {showAddQuestion && selectedQuiz && (
            <div style={{ 
              border: '1px solid #ddd', 
              borderRadius: '8px', 
              padding: '20px', 
              marginBottom: '20px',
              backgroundColor: '#f9f9f9'
            }}>
              <h3 style={{ margin: '0 0 15px 0' }}>Dodaj Novo Pitanje za "{selectedQuiz.title}"</h3>
              
              {error && (
                <div style={{ 
                  backgroundColor: '#f8d7da', 
                  color: '#721c24', 
                  padding: '10px', 
                  borderRadius: '4px', 
                  marginBottom: '15px',
                  border: '1px solid #f5c6cb'
                }}>
                  {error}
                </div>
              )}
              
              <div style={{ display: 'grid', gap: '15px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Tip pitanja:</label>
                  <select
                    value={newQuestion.type}
                    onChange={(e) => setNewQuestion({...newQuestion, type: e.target.value})}
                    style={{ 
                      padding: '8px', 
                      border: '1px solid #ddd', 
                      borderRadius: '4px',
                      width: '100%'
                    }}
                  >
                    <option value="Single">Single Choice</option>
                    <option value="Multiple">Multiple Choice</option>
                    <option value="TrueFalse">True/False</option>
                    <option value="FillIn">Fill in the Blank</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Tekst pitanja:</label>
                  <textarea
                    placeholder="Unesite svoje pitanje ovdje..."
                    value={newQuestion.text}
                    onChange={(e) => setNewQuestion({...newQuestion, text: e.target.value})}
                    style={{ 
                      padding: '8px', 
                      border: '1px solid #ddd', 
                      borderRadius: '4px',
                      width: '100%',
                      minHeight: '80px'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Opcije:</label>
                  {newQuestion.options.map((option, index) => (
                    <div key={index} style={{ 
                      display: 'flex', 
                      gap: '10px', 
                      alignItems: 'center', 
                      marginBottom: '10px' 
                    }}>
                      <input
                        type="text"
                        placeholder={`Opcija ${index + 1}`}
                        value={option.text}
                        onChange={(e) => updateOption(index, 'text', e.target.value)}
                        style={{ 
                          padding: '8px', 
                          border: '1px solid #ddd', 
                          borderRadius: '4px',
                          flex: 1
                        }}
                      />
                      <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <input
                          type="checkbox"
                          checked={option.isCorrect}
                          onChange={(e) => updateOption(index, 'isCorrect', e.target.checked)}
                        />
                        Tačno
                      </label>
                      {newQuestion.options.length > 2 && (
                        <button 
                          onClick={() => removeOption(index)}
                          style={{ 
                            padding: '4px 8px', 
                            backgroundColor: '#dc3545', 
                            color: 'white', 
                            border: 'none', 
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                  <button 
                    onClick={addOption}
                    style={{ 
                      padding: '6px 12px', 
                      backgroundColor: '#28a745', 
                      color: 'white', 
                      border: 'none', 
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Dodaj Opciju
                  </button>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    onClick={handleAddQuestion}
                    disabled={loading || !newQuestion.text.trim()}
                    style={{ 
                      padding: '8px 16px', 
                      backgroundColor: loading ? '#6c757d' : '#28a745', 
                      color: 'white', 
                      border: 'none', 
                      borderRadius: '4px',
                      cursor: loading ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {loading ? 'Adding...' : 'Add Question'}
                  </button>
                  <button 
                    onClick={() => {
                      setShowAddQuestion(false);
                      setNewQuestion({
                        type: 'Single',
                        text: '',
                        options: [
                          { text: '', isCorrect: false },
                          { text: '', isCorrect: false }
                        ]
                      });
                      setError(null);
                    }}
                    disabled={loading}
                    style={{ 
                      padding: '8px 16px', 
                      backgroundColor: '#6c757d', 
                      color: 'white', 
                      border: 'none', 
                      borderRadius: '4px',
                      cursor: loading ? 'not-allowed' : 'pointer'
                    }}
                  >
                    Otkaži
                  </button>
                </div>
              </div>
            </div>
          )}

          {selectedQuiz && (
            <div style={{ display: 'grid', gap: '15px' }}>
              {selectedQuiz.questions.map((question, index) => (
                <div key={question.id} style={{ 
                  border: '1px solid #ddd', 
                  borderRadius: '8px', 
                  padding: '20px',
                  backgroundColor: '#f9f9f9'
                }}>
                  <h4 style={{ margin: '0 0 10px 0' }}>
                    Pitanje {index + 1}: {question.text}
                  </h4>
                  <p style={{ margin: '0 0 10px 0', color: '#666' }}>
                    Tip: {question.type} | Opcije: {question.options.length}
                  </p>
                  <div style={{ marginLeft: '20px' }}>
                    {question.options.map(option => (
                      <div key={option.id} style={{ 
                        marginBottom: '5px',
                        color: option.isCorrect ? '#28a745' : '#666',
                        fontWeight: option.isCorrect ? 'bold' : 'normal'
                      }}>
                        {option.isCorrect ? '✓' : '○'} {option.text}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {selectedQuiz.questions.length === 0 && (
                <div style={{ 
                  border: '1px solid #ddd', 
                  borderRadius: '8px', 
                  padding: '40px', 
                  textAlign: 'center',
                  backgroundColor: '#f9f9f9'
                }}>
                  <h3 style={{ margin: '0 0 15px 0' }}>Još nema pitanja</h3>
                  <p style={{ margin: '0 0 20px 0', color: '#666' }}>
                    Ovaj kviz još nema pitanja. Kliknite "Dodaj pitanje" da počnete.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'results' && (
        <div>
          <h2>Rezultati i Statistike</h2>
          
          {stats && (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
              gap: '15px', 
              marginBottom: '30px' 
            }}>
              <div style={{ 
                border: '1px solid #ddd', 
                borderRadius: '8px', 
                padding: '20px',
                backgroundColor: '#f9f9f9',
                textAlign: 'center'
              }}>
                <h3 style={{ margin: '0 0 10px 0', color: '#007bff' }}>{stats.totalUsers}</h3>
                <p style={{ margin: '0', color: '#666' }}>Ukupno Korisnika</p>
              </div>
              <div style={{ 
                border: '1px solid #ddd', 
                borderRadius: '8px', 
                padding: '20px',
                backgroundColor: '#f9f9f9',
                textAlign: 'center'
              }}>
                <h3 style={{ margin: '0 0 10px 0', color: '#28a745' }}>{stats.totalQuizzes}</h3>
                <p style={{ margin: '0', color: '#666' }}>Ukupno Kvizova</p>
              </div>
              <div style={{ 
                border: '1px solid #ddd', 
                borderRadius: '8px', 
                padding: '20px',
                backgroundColor: '#f9f9f9',
                textAlign: 'center'
              }}>
                <h3 style={{ margin: '0 0 10px 0', color: '#ffc107' }}>{stats.totalAttempts}</h3>
                <p style={{ margin: '0', color: '#666' }}>Ukupno Pokušaja</p>
              </div>
              <div style={{ 
                border: '1px solid #ddd', 
                borderRadius: '8px', 
                padding: '20px',
                backgroundColor: '#f9f9f9',
                textAlign: 'center'
              }}>
                <h3 style={{ margin: '0 0 10px 0', color: '#dc3545' }}>{stats.averageScore.toFixed(1)}%</h3>
                <p style={{ margin: '0', color: '#666' }}>Prosječan Rezultat</p>
              </div>
            </div>
          )}

          <h3>Nedavni Rezultati ({results.length})</h3>
          <div style={{ display: 'grid', gap: '10px' }}>
            {results.slice(0, 10).map(result => (
              <div key={result.id} style={{ 
                border: '1px solid #ddd', 
                borderRadius: '8px', 
                padding: '15px',
                backgroundColor: '#f9f9f9'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ margin: '0 0 5px 0' }}>{result.quizTitle}</h4>
                    <p style={{ margin: '0 0 5px 0', color: '#666' }}>
                      Korisnik: {result.username} | Kategorija: {result.categoryName}
                    </p>
                    <p style={{ margin: '0 0 5px 0', color: '#666' }}>
                      Završeno: {result.submittedAt ? formatDate(result.submittedAt) : 'Nije završeno'}
                    </p>
                    {result.durationSeconds && (
                      <p style={{ margin: '0 0 5px 0', color: '#666' }}>
                        Trajanje: {formatDuration(result.durationSeconds)}
                      </p>
                    )}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    {result.scorePercent !== undefined && (
                      <div style={{ 
                        fontSize: '20px', 
                        fontWeight: 'bold',
                        color: result.scorePercent >= 80 ? '#28a745' : result.scorePercent >= 60 ? '#ffc107' : '#dc3545'
                      }}>
                        {result.scorePercent.toFixed(1)}%
                      </div>
                    )}
                    {result.correctCount !== undefined && result.totalCount !== undefined && (
                      <p style={{ margin: '5px 0 0 0', color: '#666' }}>
                        {result.correctCount}/{result.totalCount} tačno
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
// Sat Oct 11 03:05:08 CEST 2025: Auto-generated comment
