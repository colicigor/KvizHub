import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5211'
});

// Add token to headers
const token = localStorage.getItem('token');
if (token) {
  api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

export const adminService = {
  categories: {
    list: () => api.get('/api/admin/categories').then(r => r.data),
    create: (body: any) => api.post('/api/admin/categories', body).then(r => r.data),
    update: (id: number, body: any) => api.put(`/api/admin/categories/${id}`, body).then(r => r.data),
    remove: (id: number) => api.delete(`/api/admin/categories/${id}`).then(r => r.data),
  },
  quizzes: {
    list: () => api.get('/api/quizzes/admin').then(r => r.data),
    create: (body: any) => api.post('/api/quizzes/admin', body).then(r => r.data),
    update: (id: number, body: any) => api.put(`/api/quizzes/admin/${id}`, body).then(r => r.data),
    remove: (id: number) => api.delete(`/api/quizzes/admin/${id}`).then(r => r.data),
  },
  questions: {
    list: (quizId: number) => api.get(`/api/admin/quizzes/${quizId}/questions`).then(r => r.data),
    create: (quizId: number, body: any) => api.post(`/api/admin/quizzes/${quizId}/questions`, body).then(r => r.data),
    update: (quizId: number, qId: number, body: any) => api.put(`/api/admin/quizzes/${quizId}/questions/${qId}`, body).then(r => r.data),
    remove: (quizId: number, qId: number) => api.delete(`/api/admin/quizzes/${quizId}/questions/${qId}`).then(r => r.data),
  },
  options: {
    list: (questionId: number) => api.get(`/api/admin/questions/${questionId}/options`).then(r => r.data),
    create: (questionId: number, body: any) => api.post(`/api/admin/questions/${questionId}/options`, body).then(r => r.data),
    update: (questionId: number, optionId: number, body: any) => api.put(`/api/admin/questions/${questionId}/options/${optionId}`, body).then(r => r.data),
    remove: (questionId: number, optionId: number) => api.delete(`/api/admin/questions/${questionId}/options/${optionId}`).then(r => r.data),
  },
  results: {
    list: () => api.get('/api/admin/results').then(r => r.data),
    stats: () => api.get('/api/admin/results/stats').then(r => r.data),
  }
};
