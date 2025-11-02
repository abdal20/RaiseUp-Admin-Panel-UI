import axios from 'axios';

// Update this URL to match your backend
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests if available
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('adminToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Handle responses and errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('adminToken');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth APIs
export const authAPI = {
    login: (credentials) => api.post('/auth/login', credentials),
    register: (userData) => api.post('/auth/register', userData),
    getCurrentUser: () => api.get('/auth/me'),
    updateProfile: (userData) => api.put('/auth/profile', userData),
};

// Quotes APIs
export const quotesAPI = {
    getAll: (params) => api.get('/quotes', { params }),
    getOne: (id) => api.get(`/quotes/${id}`),
    create: (quoteData) => api.post('/quotes', quoteData),
    update: (id, quoteData) => api.put(`/quotes/${id}`, quoteData),
    delete: (id) => api.delete(`/quotes/${id}`),
    toggleFavorite: (id) => api.patch(`/quotes/${id}/favorite`),
    getFavorites: () => api.get('/quotes/favorites/all'),
};

// AI APIs
export const aiAPI = {
    generateQuote: (data) => api.post('/ai/generate-quote', data),
};

// Admin - Users APIs
export const usersAPI = {
    getAll: () => api.get('/auth/users'),
    getOne: (id) => api.get(`/auth/users/${id}`),
    update: (id, userData) => api.put(`/auth/users/${id}`, userData),
    delete: (id) => api.delete(`/auth/users/${id}`),
    makeAdmin: (id) => api.post(`/auth/make-admin/${id}`),
};

// Admin - Quotes Management APIs
export const adminQuotesAPI = {
    getAllQuotes: (params) => api.get('/auth/all-quotes', { params }),
    deleteQuote: (id) => api.delete(`/auth/quotes/${id}`),
};

// Admin - Statistics API
export const statsAPI = {
    getPlatformStats: () => api.get('/auth/stats'),
};

export default api;
