import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api', timeout: 10000, headers: { 'Content-Type': 'application/json' } });
api.interceptors.response.use(response => response, error => {
  const message = error.response?.data?.message || (error.code === 'ECONNABORTED' ? 'The request timed out. Try again.' : 'Could not connect to CloudOps Desk. Check that the API is running.');
  return Promise.reject(Object.assign(error, { userMessage: message }));
});

export const incidentApi = {
  list: params => api.get('/incidents', { params }).then(r => r.data),
  get: id => api.get(`/incidents/${id}`).then(r => r.data.data),
  create: data => api.post('/incidents', data).then(r => r.data.data),
  update: (id, data) => api.put(`/incidents/${id}`, data).then(r => r.data.data),
  updateStatus: (id, status) => api.patch(`/incidents/${id}/status`, { status }).then(r => r.data.data),
  remove: id => api.delete(`/incidents/${id}`).then(r => r.data)
};
export const dashboardApi = { stats: () => api.get('/dashboard/stats').then(r => r.data.data) };
export default api;
