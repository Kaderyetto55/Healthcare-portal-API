import api from './api';

export async function getPatients() {
  const response = await api.get('/patients/');
  return response.data;
}

export async function addPatient(data) {
  const response = await api.post('/patients/', data);
  return response.data;
}

export async function updatePatient(id, data) {
  const response = await api.put(`/patients/${id}/`, data);
  return response.data;
}

export async function deletePatient(id) {
  await api.delete(`/patients/${id}/`);
} 