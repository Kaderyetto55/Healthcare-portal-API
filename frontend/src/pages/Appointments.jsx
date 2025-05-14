import React, { useEffect, useState } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  TextField,
  Box,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Alert,
  CircularProgress,
  MenuItem,
} from '@mui/material';
import { Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { getAppointments, addAppointment, updateAppointment, deleteAppointment } from '../services/appointments';
import { getPatients } from '../services/patients';
import { getDoctors } from '../services/doctors';
import ResourceLayout from '../components/ResourceLayout';

const initialForm = {
  patient: '',
  doctor: '',
  date: '',
  time: '',
  status: 'scheduled',
  notes: '',
};

const statusColors = {
  scheduled: { bg: 'rgba(78, 205, 196, 0.1)', color: 'secondary.main' },
  completed: { bg: 'rgba(46, 204, 113, 0.1)', color: 'success.main' },
  cancelled: { bg: 'rgba(255, 107, 107, 0.1)', color: 'error.main' },
};

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedAppointment] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [appointmentsData, patientsData, doctorsData] = await Promise.all([
        getAppointments(),
        getPatients(),
        getDoctors(),
      ]);
      setAppointments(appointmentsData.results || appointmentsData);
      setPatients(patientsData.results || patientsData);
      setDoctors(doctorsData.results || doctorsData);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch data. Please try again later.');
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleAdd = () => {
    setForm(initialForm);
    setEditingId(null);
    setOpenDialog(true);
  };

  const handleEdit = (appointment) => {
    setEditingId(appointment.id);
    setForm({
      patient: appointment.patient.id,
      doctor: appointment.doctor.id,
      date: appointment.date,
      time: appointment.time,
      status: appointment.status,
      notes: appointment.notes,
    });
    setOpenDialog(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateAppointment(editingId, form);
      } else {
        await addAppointment(form);
      }
      fetchData();
      setOpenDialog(false);
    } catch (err) {
      setError('Failed to save appointment. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAppointment(id);
      fetchData();
    } catch {
      setError('Failed to delete appointment. Please try again.');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <ResourceLayout
      title="Appointments"
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
      selectedItem={selectedAppointment}
    >
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {appointments.map((appointment) => {
          const patient = patients.find(p => p.id === appointment.patient);
          const doctor = doctors.find(d => d.id === appointment.doctor);
          
          return (
            <Grid item xs={12} sm={6} md={4} key={appointment.id}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
                  },
                }}
              >
                <CardContent>
                  <Box sx={{ mb: 2 }}>
                    <Chip
                      label={appointment.status.toUpperCase()}
                      size="small"
                      sx={{
                        backgroundColor: statusColors[appointment.status].bg,
                        color: statusColors[appointment.status].color,
                        mb: 1,
                      }}
                    />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {patient?.user.first_name} {patient?.user.last_name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      with Dr. {doctor?.user.first_name} {doctor?.user.last_name}
                    </Typography>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Date: {new Date(appointment.date).toLocaleDateString()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Time: {appointment.time}
                    </Typography>
                    {appointment.notes && (
                      <Typography variant="body2" color="text.secondary">
                        Notes: {appointment.notes}
                      </Typography>
                    )}
                  </Box>

                  <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                    <IconButton
                      size="small"
                      onClick={() => handleEdit(appointment)}
                      sx={{ color: 'primary.main' }}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDelete(appointment.id)}
                      sx={{ color: 'error.main' }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingId ? 'Edit Appointment' : 'Add New Appointment'}
        </DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Patient"
                  name="patient"
                  value={form.patient}
                  onChange={handleChange}
                  required
                >
                  {patients.map((patient) => (
                    <MenuItem key={patient.id} value={patient.id}>
                      {patient.user.first_name} {patient.user.last_name}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Doctor"
                  name="doctor"
                  value={form.doctor}
                  onChange={handleChange}
                  required
                >
                  {doctors.map((doctor) => (
                    <MenuItem key={doctor.id} value={doctor.id}>
                      Dr. {doctor.user.first_name} {doctor.user.last_name}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Date"
                  name="date"
                  type="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Time"
                  name="time"
                  type="time"
                  value={form.time}
                  onChange={handleChange}
                  required
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Status"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  required
                >
                  <MenuItem value="scheduled">Scheduled</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                  <MenuItem value="cancelled">Cancelled</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  name="notes"
                  multiline
                  rows={3}
                  value={form.notes}
                  onChange={handleChange}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            sx={{
              background: 'linear-gradient(45deg, #FF6B6B 30%, #FF8E8E 90%)',
              '&:hover': {
                background: 'linear-gradient(45deg, #E64A4A 30%, #FF6B6B 90%)',
              },
            }}
          >
            {editingId ? 'Update' : 'Add'} Appointment
          </Button>
        </DialogActions>
      </Dialog>
    </ResourceLayout>
  );
};

export default Appointments; 