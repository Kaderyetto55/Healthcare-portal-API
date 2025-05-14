import api from './api';
 
export async function getDoctors() {
  const response = await api.get('/doctors/');
  return response.data;
} 