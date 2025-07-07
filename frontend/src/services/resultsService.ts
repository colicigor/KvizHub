import axios from 'axios';
import type { MyResults, ResultDetail } from '../models/Results';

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

export const resultsService = {
  async getMyResults(): Promise<MyResults[]> {
    const api = createApiInstance();
    const response = await api.get('/api/me/results');
    return response.data;
  },

  async getResultDetail(attemptId: number): Promise<ResultDetail> {
    const api = createApiInstance();
    const response = await api.get(`/api/me/results/${attemptId}`);
    return response.data;
  }
};
