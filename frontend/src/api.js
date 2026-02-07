import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor to add Token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// Interceptor for 401 (Auto-logout optional, but good for safety)
api.interceptors.response.use((response) => response, (error) => {
    if (error.response && error.response.status === 401) {
        // Optionally redirect or clear storage
        if (window.location.pathname !== '/') {
            // window.location.href = '/'; 
            // Better to let Context handle it or just fail gracefully 
        }
    }
    return Promise.reject(error);
});

export default api;
