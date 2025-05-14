import api from './api';

export async function getMedicalHistory() {
  const response = await api.get('/medical-history/');
  return response.data;
}

export async function addMedicalHistory(data) {
  const response = await api.post('/medical-history/', data);
  return response.data;
}

export async function updateMedicalHistory(id, data) {
  const response = await api.put(`/medical-history/${id}/`, data);
  return response.data;
}

export async function deleteMedicalHistory(id) {
  await api.delete(`/medical-history/${id}/`);
} 