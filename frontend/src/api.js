import axios from 'axios';
import { useNavigate } from 'react-router-dom';

// Detect if we're running in development or production
const isDevelopment = import.meta.env.DEV;

// Get the current hostname
const currentHost = window.location.hostname;

// Determine the API URL based on the environment
let API_BASE = import.meta.env.VITE_API_BASE;

if (!API_BASE) {
  if (currentHost === 'localhost' || currentHost === '127.0.0.1') {
    API_BASE = 'http://localhost:4000';
  } else if (currentHost.includes('ngrok.io')) {
    // If using ngrok, the backend should be on the same domain with port 4000
    API_BASE = `${window.location.protocol}//${currentHost}/api`;
  } else {
    // For production, use relative URL
    API_BASE = '/api';
  }
}

console.log('Using API base URL:', API_BASE);

// Create a base axios instance
const instance = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
  timeout: 10000, // 10 second timeout
});

// Request interceptor to add auth token
instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('jwt');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized
    if (error.response?.status === 401) {
      // Clear auth data and redirect to login
      localStorage.removeItem('jwt');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export const apiClient = () => instance;

export const setAuthToken = (token) => {
  if (token) {
    instance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem('jwt', token);
  } else {
    delete instance.defaults.headers.common['Authorization'];
    localStorage.removeItem('jwt');
  }
};

export const getAnonId = () => {
  let id = localStorage.getItem('anonId');
  if (!id) {
    id = 'anon-' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('anonId', id);
  }
  return id;
};

// Helper function to handle API errors
const handleApiError = (error) => {
  console.error('API Error:', error);
  if (error.response) {
    // Server responded with a status code outside 2xx
    const { status, data } = error.response;
    const message = data?.message || 'An error occurred';
    return { error: { status, message } };
  } else if (error.request) {
    // Request was made but no response received
    return { error: { status: 0, message: 'Network error. Please check your connection.' } };
  } else {
    // Something happened in setting up the request
    return { error: { status: -1, message: error.message || 'Request error' } };
  }
};

// Enhanced API methods
export const api = {
  get: async (url, config = {}) => {
    try {
      const response = await instance.get(url, config);
      return { data: response.data };
    } catch (error) {
      return handleApiError(error);
    }
  },
  
  post: async (url, data = {}, config = {}) => {
    try {
      const response = await instance.post(url, data, config);
      return { data: response.data };
    } catch (error) {
      return handleApiError(error);
    }
  },
  
  put: async (url, data = {}, config = {}) => {
    try {
      const response = await instance.put(url, data, config);
      return { data: response.data };
    } catch (error) {
      return handleApiError(error);
    }
  },
  
  delete: async (url, config = {}) => {
    try {
      const response = await instance.delete(url, config);
      return { data: response.data };
    } catch (error) {
      return handleApiError(error);
    }
  },
};

export default api;
