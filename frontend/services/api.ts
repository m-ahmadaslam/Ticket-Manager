import axios from 'axios';

const api = axios.create({
    baseURL : 'http://localhost:3000/api',
    headers: {
        'Content-Type': 'application/json',
    }
});


// this will attch jwt token to every outgoing request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

export default api;