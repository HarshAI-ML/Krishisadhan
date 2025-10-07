const API_BASE_URL = 'http://localhost:8000/api';

// Helper function to make authenticated API calls
export const apiCall = async (endpoint, options = {}) => {
  const token = localStorage.getItem('access_token');
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    if (response.status === 401) {
      // Token expired, try to refresh
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        const refreshResponse = await fetch(`${API_BASE_URL}/auth/refresh/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh: refreshToken }),
        });
        
        if (refreshResponse.ok) {
          const refreshData = await refreshResponse.json();
          localStorage.setItem('access_token', refreshData.access);
          
          // Retry original request with new token
          config.headers['Authorization'] = `Bearer ${refreshData.access}`;
          return await fetch(`${API_BASE_URL}${endpoint}`, config);
        } else {
          // Refresh failed, redirect to login
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          window.location.href = '/login';
          return null;
        }
      }
    }
    
    return response;
  } catch (error) {
    console.error('API call error:', error);
    throw error;
  }
};

// Auth API functions
export const authAPI = {
  signup: (userData) => apiCall('/auth/signup/', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),
  
  login: (credentials) => apiCall('/auth/login/', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  
  getMe: () => apiCall('/auth/me/'),
  
  refresh: (refreshToken) => apiCall('/auth/refresh/', {
    method: 'POST',
    body: JSON.stringify({ refresh: refreshToken }),
  }),
};

// Rentals API functions
export const rentalsAPI = {
  listEquipment: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    const qs = q ? `?${q}` : '';
    return apiCall(`/rentals/equipment/${qs}`);
  },
  createEquipment: (equipmentData) =>
    apiCall('/rentals/equipment/', {
      method: 'POST',
      body: JSON.stringify(equipmentData),
    }),
  availability: (equipmentId, startDate, endDate) =>
    apiCall(`/rentals/equipment/${equipmentId}/availability/?start_date=${startDate}&end_date=${endDate}`),
  createBooking: (payload) =>
    apiCall('/rentals/bookings/', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  checkout: (items) =>
    apiCall('/rentals/bookings/checkout/', {
      method: 'POST',
      body: JSON.stringify({ items }),
    }),
  myBookings: () => apiCall('/rentals/bookings/'),
};