// API Gateway URL
const API_URL = 'http://localhost:3000/api';

// Authentication token management
const getToken = () => localStorage.getItem('token');
const setToken = (token) => localStorage.setItem('token', token);
const removeToken = () => localStorage.removeItem('token');

// API request helper
const apiRequest = async (endpoint, options = {}) => {
    const token = getToken();
    
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
    };

    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...defaultOptions,
            ...options,
            headers: {
                ...defaultOptions.headers,
                ...options.headers
            }
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Something went wrong');
        }

        return await response.json();
    } catch (error) {
        console.error('API Request Error:', error);
        throw error;
    }
};

// Authentication functions
const auth = {
    async login(email, password) {
        const response = await apiRequest('/members/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        setToken(response.access_token);
        return response;
    },

    async register(userData) {
        const response = await apiRequest('/members/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
        setToken(response.access_token);
        return response;
    },

    async logout() {
        await apiRequest('/members/logout', { method: 'POST' });
        removeToken();
    },

    async getCurrentUser() {
        return await apiRequest('/members/profile');
    }
};

// Format currency helper
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN'
    }).format(amount);
};

// Format date helper
const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-NG', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
};

// Event handling utility
const addEventListeners = (selector, event, handler) => {
    document.querySelectorAll(selector).forEach(element => {
        element.addEventListener(event, handler);
    });
};

// Mobile menu toggle
const initMobileMenu = () => {
    const button = document.querySelector('.mobile-menu-button');
    const menu = document.querySelector('.mobile-menu');

    if (button && menu) {
        button.addEventListener('click', () => {
            menu.classList.toggle('hidden');
        });
    }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    
    // Check authentication status
    const token = getToken();
    if (!token && !window.location.pathname.includes('login.html')) {
        window.location.href = '/login.html';
    }
    
    // Setup global error handling
    window.addEventListener('unhandledrejection', function(event) {
        console.error('Unhandled promise rejection:', event.reason);
        // Show error notification to user
        showNotification('An error occurred. Please try again.', 'error');
    });
});

// Notification system
const showNotification = (message, type = 'info') => {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 px-6 py-4 rounded-lg shadow-lg ${
        type === 'error' ? 'bg-red-500' : 
        type === 'success' ? 'bg-green-500' : 
        'bg-blue-500'
    } text-white animate-fade-in`;
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 5000);
};