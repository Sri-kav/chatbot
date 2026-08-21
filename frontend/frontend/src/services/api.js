import axios from 'axios';

// Use your actual backend URL
const API_BASE_URL = 'http://127.0.0.1:8000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000, // 60 seconds timeout for AI responses
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`[API Request] ${config.method.toUpperCase()} ${config.url}`);
    console.log('[API Request Data]', config.data);
    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`[API Response] ${response.status} ${response.config.url}`);
    console.log('[API Response Data]', response.data);
    return response;
  },
  (error) => {
    console.error('[API Response Error]', error.response?.data || error.message);
    
    // Handle specific error codes
    if (error.response) {
      switch (error.response.status) {
        case 400:
          alert('Bad Request: Please check your input');
          break;
        case 401:
          alert('Unauthorized: Please login again');
          break;
        case 404:
          alert('Resource not found');
          break;
        case 500:
          alert('Server error. Please try again later');
          break;
        default:
          alert(`Error: ${error.response.data?.error || 'Something went wrong'}`);
      }
    } else if (error.request) {
      alert('Network error. Please check your connection');
    }
    
    return Promise.reject(error);
  }
);

// Chat Service
export const chatService = {
  // Session Management
  getSessions: () => api.get('/chat/'),
  createSession: (data = { title: 'New Chat' }) => api.post('/chat/', data),
  getSession: (id) => api.get(`/chat/${id}/`),
  updateSession: (id, data) => api.put(`/chat/${id}/`, data),
  deleteSession: (id) => api.delete(`/chat/${id}/`),
  
  // Chat Operations
  sendMessage: (data) => api.post('/chat/chat/', data),
  regenerateResponse: (sessionId) => api.post(`/chat/${sessionId}/regenerate/`),
  
  // Model Management
  getModels: (provider) => api.get(`/chat/models/?provider=${provider}`),
};

// Health check
export const healthCheck = () => api.get('/health/');

export default api;