import axios from 'axios';
import type { Quiz, QuizDetail, StartAttempt, SubmitAnswers, Result } from '../models/Quiz';

// Kreiraćemo axios instancu direktno ovde da izbegnemo circular dependency
const createApiInstance = () => {
  const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5211'
  });
  
  // Dodajemo token u header
  const token = localStorage.getItem('token');
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }
  
  return api;
};

export const quizService = {
  async getQuizzes(category?: string, difficulty?: string, search?: string): Promise<Quiz[]> {
    const api = createApiInstance();
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (difficulty) params.append('difficulty', difficulty);
    if (search) params.append('search', search);
    
    const response = await api.get<Quiz[]>(`/api/quizzes?${params.toString()}`);
    return response.data;
  },

  async getQuizDetail(id: number): Promise<QuizDetail> {
    const api = createApiInstance();
    const response = await api.get<QuizDetail>(`/api/quizzes/${id}`);
    return response.data;
  },

  async startAttempt(quizId: number): Promise<StartAttempt> {
    const api = createApiInstance();
    const response = await api.post<StartAttempt>(`/api/quizzes/${quizId}/attempts`, {});
    return response.data;
  },

  async submitAnswers(attemptId: number, answers: SubmitAnswers): Promise<Result> {
    const api = createApiInstance();
    const response = await api.post<Result>(`/api/attempts/${attemptId}/submit`, answers);
    return response.data;
  }
};