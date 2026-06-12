import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Interceptor to attach JWT token dynamically
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor to handle unauthenticated errors globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token and reload or logout if token expired
      localStorage.removeItem('token');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default API;

// --- API Service Methods ---

// 1. Auth & Notifications
export const authAPI = {
  login: (email, password) => API.post('/auth/login', { email, password }),
  register: (data) => API.post('/auth/register', data),
  getProfile: () => API.get('/auth/profile'),
  updateProfile: (formData) => API.put('/auth/profile', formData),
  getNotifications: () => API.get('/auth/notifications'),
  markNotificationsRead: () => API.put('/auth/notifications/read'),
};

// 2. Members Management (Admin)
export const memberAPI = {
  getAll: () => API.get('/members'),
  getHistory: (id) => API.get(`/members/${id}/history`),
  create: (data) => API.post('/members', data),
  update: (id, data) => API.put(`/members/${id}`, data),
  delete: (id) => API.delete(`/members/${id}`),
};

// 3. Trainers
export const trainerAPI = {
  getAll: () => API.get('/trainers'),
  getAssignedMembers: () => API.get('/trainers/members'),
  updateByAdmin: (id, data) => API.put(`/trainers/${id}`, data),
};

// 4. Memberships
export const membershipAPI = {
  create: (data) => API.post('/memberships', data),
  getAll: () => API.get('/memberships'),
  getMy: () => API.get('/memberships/my'),
  update: (id, data) => API.put(`/memberships/${id}`, data),
};

// 5. Attendance
export const attendanceAPI = {
  scan: (memberId) => API.post('/attendance/scan', { memberId }),
  getAll: () => API.get('/attendance'),
  getMy: () => API.get('/attendance/my'),
};

// 6. Workouts
export const workoutAPI = {
  create: (data) => API.post('/workouts', data),
  getMemberPlans: (memberId) => API.get(`/workouts/member/${memberId}`),
  getMyPlans: () => API.get('/workouts/my'),
  delete: (id) => API.delete(`/workouts/${id}`),
};

// 7. Diets
export const dietAPI = {
  create: (data) => API.post('/diets', data),
  getMemberPlans: (memberId) => API.get(`/diets/member/${memberId}`),
  getMyPlans: () => API.get('/diets/my'),
  delete: (id) => API.delete(`/diets/${id}`),
};

// 8. Progress
export const progressAPI = {
  add: (formData) => API.post('/progress', formData),
  getMemberLogs: (memberId) => API.get(`/progress/member/${memberId}`),
  getMyLogs: () => API.get('/progress/my'),
};

// 9. Payments
export const paymentAPI = {
  submit: (data) => API.post('/payments', data),
  verify: (id, status) => API.put(`/payments/${id}/status`, { status }),
  getAll: () => API.get('/payments'),
  getMy: () => API.get('/payments/my'),
  getRevenueReport: () => API.get('/payments/reports/revenue'),
};

// 10. Bookings
export const bookingAPI = {
  create: (data) => API.post('/bookings', data),
  getAll: () => API.get('/bookings'),
  getMy: () => API.get('/bookings/my'),
  updateStatus: (id, status) => API.put(`/bookings/${id}/status`, { status }),
};

// 11. Equipment (Admin)
export const equipmentAPI = {
  getAll: () => API.get('/equipment'),
  create: (data) => API.post('/equipment', data),
  update: (id, data) => API.put(`/equipment/${id}`, data),
  delete: (id) => API.delete(`/equipment/${id}`),
};

// 12. AI Recommendations
export const aiAPI = {
  getWorkout: (memberId = '') => API.get(memberId ? `/ai/workout/${memberId}` : '/ai/workout'),
  getDiet: (memberId = '') => API.get(memberId ? `/ai/diet/${memberId}` : '/ai/diet'),
};
