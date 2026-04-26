import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

export const getDashboardSummary = async (location, crop) => {
  const response = await api.get('/dashboard_summary', { params: { location, crop }});
  return response.data;
};

export const getSchemes = async () => {
  const response = await api.get('/schemes');
  return response.data;
};

export const predictPrice = async (data) => {
  const response = await api.post('/predict_price', data);
  return response.data;
};

export const detectDisease = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await api.post('/detect_disease', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return response.data;
};

export default api;
