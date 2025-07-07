import axios from 'axios';
import type { LeaderboardEntry } from '../models/Results';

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

export const leaderboardService = {
  async getLeaderboard(quizId?: number, period?: string): Promise<LeaderboardEntry[]> {
    const api = createApiInstance();
    const params = new URLSearchParams();
    if (quizId) params.append('quizId', quizId.toString());
    if (period) params.append('period', period);
    
    const response = await api.get(`/api/leaderboard?${params.toString()}`);
    return response.data;
  }
};
