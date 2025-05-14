import api from './api';

export async function getAppointments() {
  const response = await api.get('/appointments/');
  return response.data;
}

export async function addAppointment(data) {
  const response = await api.post('/appointments/', data);
  return response.data;
}

export async function updateAppointment(id, data) {
  const response = await api.put(`/appointments/${id}/`, data);
  return response.data;
}

export async function deleteAppointment(id) {
  await api.delete(`/appointments/${id}/`);
} 