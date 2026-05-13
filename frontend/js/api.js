// API Base URL
const API_BASE_URL = 'http://localhost:3000';
// Expose for other scripts (non-module scripts can still read const, but be explicit)
window.API_BASE_URL = API_BASE_URL;

// Axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if it exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors (redirect to login)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      window.location.href = 'login-signup.html';
    }
    return Promise.reject(error);
  }
);

// ============= AUTH APIs =============
const authAPI = {
  // Register new user
  register: async (name, email, password) => {
    const response = await api.post('/auth/register', { name, email, password });
    return response.data;
  },

  // Login user
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
      if (response.data.access_token) {
        localStorage.setItem('access_token', response.data.access_token);
        // Get user profile and store
        const profile = await authAPI.getProfile();
        localStorage.setItem('user', JSON.stringify(profile));
      }
    return response.data;
  },

  // Get current user profile
  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  // Logout
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
  },

  // Check if user is logged in
  isAuthenticated: () => {
    return !!localStorage.getItem('access_token');
  },

  // Get current user from localStorage
   getCurrentUser: async () => {
     try {
       const profile = await authAPI.getProfile();
       localStorage.setItem('user', JSON.stringify(profile));
       return profile;
     } catch (error) {
       const userStr = localStorage.getItem('user');
       return userStr ? JSON.parse(userStr) : null;
     }
  },
};

// ============= ACTIVITIES APIs =============
const activitiesAPI = {
  // Get all activities (with optional filters)
  getAll: async (category = null, isActive = null) => {
    const params = {};
    if (category) params.category = category;
    if (isActive !== null) params.isActive = isActive;
    
    const response = await api.get('/activities', { params });
    return response.data;
  },

  // Get single activity by ID
  getById: async (id) => {
    const response = await api.get(`/activities/${id}`);
    return response.data;
  },

  // Create new activity (admin only)
  create: async (activityData) => {
    const response = await api.post('/activities', activityData);
    return response.data;
  },

  // Update activity (admin only)
  update: async (id, activityData) => {
    const response = await api.patch(`/activities/${id}`, activityData);
    return response.data;
  },

  // Delete activity (admin only)
  delete: async (id) => {
    const response = await api.delete(`/activities/${id}`);
    return response.data;
  },
};

// ============= BOOKINGS APIs =============
const bookingsAPI = {
  // Get all bookings (admin sees all, users see their own)
  getAll: async () => {
    const response = await api.get('/bookings');
    return response.data;
  },

  // Get single booking by ID
  getById: async (id) => {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  },

  // Create new booking
  create: async (bookingData) => {
    const response = await api.post('/bookings', bookingData);
    return response.data;
  },

  // Update booking
  update: async (id, bookingData) => {
    const response = await api.patch(`/bookings/${id}`, bookingData);
    return response.data;
  },

  // Delete booking
  delete: async (id) => {
    const response = await api.delete(`/bookings/${id}`);
    return response.data;
  },
};

// ============= TESTIMONIALS APIs =============
const testimonialsAPI = {
  // Get all testimonials (with optional approval filter)
  getAll: async (isApproved = true) => {
    const params = {};
    if (isApproved !== null) params.isApproved = isApproved;
    
    const response = await api.get('/testimonials', { params });
    return response.data;
  },

  // Get testimonials for specific activity
  getByActivity: async (activityId) => {
    const response = await api.get(`/testimonials/activity/${activityId}`);
    return response.data;
  },

  // Get single testimonial by ID
  getById: async (id) => {
    const response = await api.get(`/testimonials/${id}`);
    return response.data;
  },

  // Create new testimonial (requires completed booking)
  create: async (testimonialData) => {
    const response = await api.post('/testimonials', testimonialData);
    return response.data;
  },

  // Approve testimonial (admin only)
  approve: async (id) => {
    const response = await api.patch(`/testimonials/${id}/approve`);
    return response.data;
  },

  // Delete testimonial
  delete: async (id) => {
    const response = await api.delete(`/testimonials/${id}`);
    return response.data;
  },
};

// ============= ADVENTURE STYLES API =============
const adventureStylesAPI = {
  // Get all adventure styles
  getAll: async (isActive = true) => {
    const params = {};
    if (isActive !== null) params.isActive = isActive;
    
    const response = await api.get('/adventure-styles', { params });
    return response.data;
  },

  // Get single adventure style by ID
  getById: async (id) => {
    const response = await api.get(`/adventure-styles/${id}`);
    return response.data;
  },

  // Create new adventure style (admin only)
  create: async (styleData) => {
    const response = await api.post('/adventure-styles', styleData);
    return response.data;
  },

  // Update adventure style (admin only)
  update: async (id, styleData) => {
    const response = await api.patch(`/adventure-styles/${id}`, styleData);
    return response.data;
  },

  // Delete adventure style (admin only)
  delete: async (id) => {
    const response = await api.delete(`/adventure-styles/${id}`);
    return response.data;
  },
};

// ============= DESTINATION CATEGORIES API =============
const destinationCategoriesAPI = {
  // Get all destination categories
  getAll: async (type = null, isActive = null) => {
    const params = {};
    if (type) params.type = type;
    if (isActive !== null) params.isActive = isActive;
    
    const response = await api.get('/destination-categories', { params });
    return response.data;
  },

  // Get single destination category by ID
  getById: async (id) => {
    const response = await api.get(`/destination-categories/${id}`);
    return response.data;
  },

  // Create new destination category (admin only)
  create: async (data) => {
    const response = await api.post('/destination-categories', data);
    return response.data;
  },

  // Update destination category (admin only)
  update: async (id, data) => {
    const response = await api.patch(`/destination-categories/${id}`, data);
    return response.data;
  },

  // Delete destination category (admin only)
  delete: async (id) => {
    const response = await api.delete(`/destination-categories/${id}`);
    return response.data;
  },
};

const regionsAPI = {
  getAll: (params = {}) => api.get('/regions', { params }).then(r => r.data),
  getById: (id) => api.get(`/regions/${id}`).then(r => r.data),
  create: (payload) => api.post('/regions', payload).then(r => r.data),
  update: (id, payload) => api.patch(`/regions/${id}`, payload).then(r => r.data),
  delete: (id) => api.delete(`/regions/${id}`).then(r => r.data),
};
// ============= UI HELPER FUNCTIONS =============
const uiHelpers = {
  // Show success message
  showSuccess: (message) => {
    alert(message); // You can replace with toast/modal later
  },

  // Show error message
  showError: (error) => {
    const message = error.response?.data?.message || error.message || 'An error occurred';
    alert('Error: ' + message);
  },

  // Format price
  formatPrice: (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(price);
  },

  // Format date
  formatDate: (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  },

  // Update auth UI (show/hide login/logout buttons)
   updateAuthUI: async () => {
    const isLoggedIn = authAPI.isAuthenticated();
    
      const signupBtn = document.getElementById('signup-btn');
      const loginBtn = document.getElementById('login-btn');
      const dashboardBtn = document.getElementById('dashboard-btn');
      const logoutBtn = document.getElementById('logout-btn');
    
      if (isLoggedIn) {
        const user = await authAPI.getCurrentUser();
      
        if (signupBtn) signupBtn.style.display = 'none';
        if (loginBtn) loginBtn.style.display = 'none';
        if (dashboardBtn) dashboardBtn.style.display = 'block';
        if (logoutBtn) logoutBtn.style.display = 'block';
      
        // Store user role for dashboard navigation
        window.userRole = user?.role;
      } else {
        if (signupBtn) signupBtn.style.display = 'block';
        if (loginBtn) loginBtn.style.display = 'block';
        if (dashboardBtn) dashboardBtn.style.display = 'none';
        if (logoutBtn) logoutBtn.style.display = 'none';
    }
  },
};

  // Helper functions for navbar
  function gotoDashboard() {
    const role = window.userRole || 'CUSTOMER';
    if (role === 'ADMIN') {
      window.location.href = 'admin-dashboard.html';
    } else {
      window.location.href = 'user-dashboard.html';
    }
  }

  function handleLogout() {
    authAPI.logout();
  }

// Initialize auth UI on page load
document.addEventListener('DOMContentLoaded', () => {
  uiHelpers.updateAuthUI();
});

// Make APIs globally available (required for admin dashboard and other pages)
window.authAPI = authAPI;
window.activitiesAPI = activitiesAPI;
window.bookingsAPI = bookingsAPI;
window.testimonialsAPI = testimonialsAPI;
window.adventureStylesAPI = adventureStylesAPI;
window.destinationCategoriesAPI = destinationCategoriesAPI;
window.regionsAPI = regionsAPI;
window.uiHelpers = uiHelpers;
// URL helpers for assets
const urlHelpers = {
  image: (pathOrUrl) => {
    if (!pathOrUrl) return '';
    // If already absolute (http/https), return as is
    if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
    // Normalize leading slash
    const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
    return `${API_BASE_URL}${normalized}`;
  },
};
window.urlHelpers = urlHelpers;
