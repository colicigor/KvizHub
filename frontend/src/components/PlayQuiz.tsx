import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { QuizDetail, StartAttempt, SubmitAnswers, Answer, Result } from '../models/Quiz';
import { quizService } from '../services/quizService';

export const PlayQuiz: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<QuizDetail | null>(null);
  const [attempt, setAttempt] = useState<StartAttempt | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (id) {
      loadQuiz(parseInt(id));
    }
  }, [id]);

  useEffect(() => {
    if (attempt) {
      const interval = setInterval(() => {
        const deadline = new Date(attempt.deadline).getTime();
        const now = Date.now();
        const remaining = Math.max(0, Math.floor((deadline - now) / 1000));
        setTimeLeft(remaining);
        
        if (remaining === 0) {
          handleSubmit();
        }
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [attempt]);

  const loadQuiz = async (quizId: number) => {
    try {
      setLoading(true);
      const quizData = await quizService.getQuizDetail(quizId);
      setQuiz(quizData);
      
      // Initialize answers
      const initialAnswers: Answer[] = quizData.questions.map(q => ({
        questionId: q.id,
        selectedOptionIds: [],
        textAnswer: ''
      }));
      setAnswers(initialAnswers);
      
      // Start attempt
      const attemptData = await quizService.startAttempt(quizId);
      setAttempt(attemptData);
      setTimeLeft(attemptData.timeLimitSeconds);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to load quiz');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId: number, value: any, type: string) => {
    setAnswers(prev => prev.map(answer => {
      if (answer.questionId === questionId) {
        if (type === 'single' || type === 'multiple' || type === 'truefalse') {
          return { ...answer, selectedOptionIds: Array.isArray(value) ? value : [value] };
        } else {
          return { ...answer, textAnswer: value };
        }
      }
      return answer;
    }));
  };

  const handleSubmit = async () => {
    if (!attempt) return;
    
    try {
      const submitData: SubmitAnswers = { answers };
      const resultData = await quizService.submitAnswers(attempt.attemptId, submitData);
      setResult(resultData);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to submit answers');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return <div>Loading quiz...</div>;
  }

  if (error) {
    return (
      <div style={{ padding: '20px' }}>
        <div style={{ color: 'red' }}>{error}</div>
        <button 
          onClick={() => navigate('/')}
          className="btn btn-secondary"
          style={{ marginTop: '1rem' }}
        >
          🔄 Nazad na kvizove
        </button>
      </div>
    );
  }

  if (result) {
    return (
      <div style={{ padding: '20px' }}>
        <h1>Rezultati Kviza</h1>
        <div style={{ marginBottom: '20px' }}>
          <h2>Rezultat: {result.scorePercent.toFixed(1)}%</h2>
          <p>Tačno: {result.correctCount}/{result.totalQuestions}</p>
          <p>Trajanje: {result.durationSeconds}s</p>
        </div>
        
        <div>
          <h3>Rezultati Pitanja:</h3>
          {result.questionResults.map((qr, index) => (
            <div key={qr.questionId} style={{ marginBottom: '15px', padding: '10px', border: '1px solid #ccc' }}>
              <h4>Pitanje {index + 1}: {qr.questionText}</h4>
              <p style={{ color: qr.isCorrect ? 'green' : 'red' }}>
                {qr.isCorrect ? '✓ Tačno' : '✗ Netačno'}
              </p>
              {qr.questionType === 'FillIn' && (
                <div>
                  <p>Vaš odgovor: {qr.selectedTextAnswer}</p>
                  <p>Tačan odgovor: {qr.correctTextAnswer}</p>
                </div>
              )}
              {qr.questionType !== 'FillIn' && (
                <div>
                  <p>Odabrano: {qr.selectedOptionIds?.join(', ')}</p>
                  <p>Tačno: {qr.correctOptionIds?.join(', ')}</p>
                </div>
              )}
            </div>
          ))}
        </div>
        
        <button 
          onClick={() => navigate('/')}
          className="btn btn-secondary"
          style={{ marginTop: '1rem' }}
        >
          🔄 Nazad na kvizove
        </button>
      </div>
    );
  }

  if (!quiz || !attempt) {
    return <div>Loading...</div>;
  }

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>{quiz.title}</h1>
        <div style={{ fontSize: '24px', fontWeight: 'bold', color: timeLeft < 60 ? 'red' : 'black' }}>
          {formatTime(timeLeft)}
        </div>
      </div>
      
      <div style={{ marginBottom: '20px' }}>
        <p>{quiz.description}</p>
        <p>Vremensko ograničenje: {quiz.timeLimitSeconds}s</p>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
        {quiz.questions.map((question, index) => (
          <div key={question.id} style={{ marginBottom: '30px', padding: '15px', border: '1px solid #ddd' }}>
            <h3>Pitanje {index + 1}: {question.text}</h3>
            
            {question.type === 'Single' && (
              <div>
                {question.options.map(option => (
                  <label key={option.id} style={{ display: 'block', marginBottom: '5px' }}>
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value={option.id}
                      onChange={(e) => handleAnswerChange(question.id, parseInt(e.target.value), 'single')}
                    />
                    {option.text}
                  </label>
                ))}
              </div>
            )}
            
            {question.type === 'Multiple' && (
              <div>
                {question.options.map(option => (
                  <label key={option.id} style={{ display: 'block', marginBottom: '5px' }}>
                    <input
                      type="checkbox"
                      value={option.id}
                      onChange={(e) => {
                        const currentAnswer = answers.find(a => a.questionId === question.id);
                        const selectedIds = currentAnswer?.selectedOptionIds || [];
                        const newIds = e.target.checked
                          ? [...selectedIds, option.id]
                          : selectedIds.filter(id => id !== option.id);
                        handleAnswerChange(question.id, newIds, 'multiple');
                      }}
                    />
                    {option.text}
                  </label>
                ))}
              </div>
            )}
            
            {question.type === 'TrueFalse' && (
              <div>
                {question.options.map(option => (
                  <label key={option.id} style={{ display: 'block', marginBottom: '5px' }}>
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value={option.id}
                      onChange={(e) => handleAnswerChange(question.id, parseInt(e.target.value), 'truefalse')}
                    />
                    {option.text}
                  </label>
                ))}
              </div>
            )}
            
            {question.type === 'FillIn' && (
              <div>
                <input
                  type="text"
                  placeholder="Enter your answer..."
                  onChange={(e) => handleAnswerChange(question.id, e.target.value, 'fillin')}
                  style={{ width: '100%', padding: '5px' }}
                />
              </div>
            )}
          </div>
        ))}
        
        <button
          type="submit"
          style={{ padding: '10px 20px', fontSize: '16px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '3px' }}
        >
          Završi Kviz
        </button>
      </form>
    </div>
  );
};// Final loading and error states added
