import axios from 'axios';
import type { LoginRequest, RegisterRequest, AuthResponse, User } from '../models/User';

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

export const authService = {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const api = createApiInstance();
    const response = await api.post<AuthResponse>('/api/auth/login', credentials);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },

  async register(userData: RegisterRequest): Promise<User> {
    const api = createApiInstance();
    const response = await api.post<User>('/api/auth/register', userData);
    return response.data;
  },

  logout(): void {
    localStorage.removeItem('token');
  },

  getToken(): string | null {
    return localStorage.getItem('token');
  },

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }
};    
