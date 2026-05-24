const API_BASE_URL = 'http://localhost:8080';

const API = {
    async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        
        // Setup base headers
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        // Inject JWT Authorization token if present
        const token = localStorage.getItem('token');
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            ...options,
            headers
        };

        try {
            const response = await fetch(url, config);

            // Handle session expirations/unauthorized
            if (response.status === 401) {
                // Clear session tokens
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                
                // Avoid infinite redirect loop
                if (!window.location.pathname.endsWith('login.html')) {
                    window.location.href = 'login.html';
                }
                throw new Error('Session expired. Please log in again.');
            }

            // If response is successful but empty
            if (response.status === 204 || response.headers.get('content-length') === '0') {
                return null;
            }

            const data = await response.json();

            if (!response.ok) {
                // Map validation error messages from backend's GlobalExceptionHandler
                const errorMsg = data.message || data.error || 'Something went wrong';
                const errors = data.errors || null;
                const err = new Error(errorMsg);
                err.errors = errors;
                throw err;
            }

            return data;
        } catch (error) {
            console.error('API Request Error:', error);
            throw error;
        }
    },

    get(endpoint, headers = {}) {
        return this.request(endpoint, { method: 'GET', headers });
    },

    post(endpoint, body, headers = {}) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(body),
            headers
        });
    },

    put(endpoint, body, headers = {}) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(body),
            headers
        });
    },

    delete(endpoint, headers = {}) {
        return this.request(endpoint, { method: 'DELETE', headers });
    }
};

window.API = API;
