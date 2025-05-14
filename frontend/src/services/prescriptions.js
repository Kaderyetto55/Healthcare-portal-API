import api from './api';

export async function getPrescriptions() {
  const response = await api.get('/prescriptions/');
  return response.data;
}

export async function addPrescription(data) {
  const response = await api.post('/prescriptions/', data);
  return response.data;
}

export async function updatePrescription(id, data) {
  const response = await api.put(`/prescriptions/${id}/`, data);
  return response.data;
}

export async function deletePrescription(id) {
  await api.delete(`/prescriptions/${id}/`);
} 