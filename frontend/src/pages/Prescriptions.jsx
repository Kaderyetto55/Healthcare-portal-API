import React, { useEffect, useState } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  TextField,
  Box,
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
import { getPrescriptions, addPrescription, updatePrescription, deletePrescription } from '../services/prescriptions';
import { getPatients } from '../services/patients';
import { getDoctors } from '../services/doctors';
import ResourceLayout from '../components/ResourceLayout';

const initialForm = {
  patient: '',
  doctor: '',
  medication: '',
  dosage: '',
  frequency: '',
  start_date: '',
  end_date: '',
  notes: '',
};

const frequencyOptions = [
  'Once daily',
  'Twice daily',
  'Three times daily',
  'Four times daily',
  'Every 6 hours',
  'Every 8 hours',
  'Every 12 hours',
  'As needed',
];

const Prescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedPrescription] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prescriptionsData, patientsData, doctorsData] = await Promise.all([
        getPrescriptions(),
        getPatients(),
        getDoctors(),
      ]);
      setPrescriptions(prescriptionsData.results || prescriptionsData);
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

  const handleEdit = (prescription) => {
    setEditingId(prescription.id);
    setForm({
      patient: prescription.patient.id,
      doctor: prescription.doctor.id,
      medication: prescription.medication,
      dosage: prescription.dosage,
      frequency: prescription.frequency,
      start_date: prescription.start_date,
      end_date: prescription.end_date,
      notes: prescription.notes,
    });
    setOpenDialog(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updatePrescription(editingId, form);
      } else {
        await addPrescription(form);
      }
      fetchData();
      setOpenDialog(false);
    } catch (err) {
      setError('Failed to save prescription. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deletePrescription(id);
      fetchData();
    } catch {
      setError('Failed to delete prescription. Please try again.');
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
      title="Prescriptions"
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
      selectedItem={selectedPrescription}
    >
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {prescriptions.map((prescription) => {
          const patient = patients.find(p => p.id === prescription.patient);
          const doctor = doctors.find(d => d.id === prescription.doctor);
          
          return (
            <Grid item xs={12} sm={6} md={4} key={prescription.id}>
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
                    <Typography variant="h6" sx={{ fontWeight: 600, color: 'primary.main' }}>
                      {prescription.medication}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {prescription.dosage} - {prescription.frequency}
                    </Typography>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Patient: {patient?.user.first_name} {patient?.user.last_name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Prescribed by: Dr. {doctor?.user.first_name} {doctor?.user.last_name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Start Date: {new Date(prescription.start_date).toLocaleDateString()}
                    </Typography>
                    {prescription.end_date && (
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        End Date: {new Date(prescription.end_date).toLocaleDateString()}
                      </Typography>
                    )}
                    {prescription.notes && (
                      <Typography variant="body2" color="text.secondary">
                        Notes: {prescription.notes}
                      </Typography>
                    )}
                  </Box>

                  <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                    <IconButton
                      size="small"
                      onClick={() => handleEdit(prescription)}
                      sx={{ color: 'primary.main' }}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDelete(prescription.id)}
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
          {editingId ? 'Edit Prescription' : 'Add New Prescription'}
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
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Medication"
                  name="medication"
                  value={form.medication}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Dosage"
                  name="dosage"
                  value={form.dosage}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label="Frequency"
                  name="frequency"
                  value={form.frequency}
                  onChange={handleChange}
                  required
                >
                  {frequencyOptions.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Start Date"
                  name="start_date"
                  type="date"
                  value={form.start_date}
                  onChange={handleChange}
                  required
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="End Date"
                  name="end_date"
                  type="date"
                  value={form.end_date}
                  onChange={handleChange}
                  InputLabelProps={{ shrink: true }}
                />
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
            {editingId ? 'Update' : 'Add'} Prescription
          </Button>
        </DialogActions>
      </Dialog>
    </ResourceLayout>
  );
};

export default Prescriptions; 