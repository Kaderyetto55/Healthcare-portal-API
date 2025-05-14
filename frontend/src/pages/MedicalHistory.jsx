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
import { getMedicalHistory, addMedicalHistory, updateMedicalHistory, deleteMedicalHistory } from '../services/medicalHistory';
import { getPatients } from '../services/patients';
import { getDoctors } from '../services/doctors';
import ResourceLayout from '../components/ResourceLayout';

const initialForm = {
  patient: '',
  doctor: '',
  condition: '',
  diagnosis_date: '',
  treatment: '',
  status: 'active',
  notes: '',
};

const statusColors = {
  active: { bg: 'rgba(255, 107, 107, 0.1)', color: 'error.main' },
  resolved: { bg: 'rgba(46, 204, 113, 0.1)', color: 'success.main' },
  chronic: { bg: 'rgba(78, 205, 196, 0.1)', color: 'secondary.main' },
};

const MedicalHistory = () => {
  const [medicalHistory, setMedicalHistory] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedRecord] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [historyData, patientsData, doctorsData] = await Promise.all([
        getMedicalHistory(),
        getPatients(),
        getDoctors(),
      ]);
      setMedicalHistory(historyData.results || historyData);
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

  const handleEdit = (record) => {
    setEditingId(record.id);
    setForm({
      patient: record.patient.id,
      doctor: record.doctor.id,
      condition: record.condition,
      diagnosis_date: record.diagnosis_date,
      treatment: record.treatment,
      status: record.status,
      notes: record.notes,
    });
    setOpenDialog(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateMedicalHistory(editingId, form);
      } else {
        await addMedicalHistory(form);
      }
      fetchData();
      setOpenDialog(false);
    } catch (err) {
      setError('Failed to save medical record. Please try again.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteMedicalHistory(id);
      fetchData();
    } catch {
      setError('Failed to delete medical record. Please try again.');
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
      title="Medical History"
      onAdd={handleAdd}
      onEdit={handleEdit}
      onDelete={handleDelete}
      selectedItem={selectedRecord}
    >
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {medicalHistory.map((record) => {
          const patient = patients.find(p => p.id === record.patient);
          const doctor = doctors.find(d => d.id === record.doctor);
          
          return (
            <Grid item xs={12} sm={6} md={4} key={record.id}>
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
                      label={record.status.toUpperCase()}
                      size="small"
                      sx={{
                        backgroundColor: statusColors[record.status].bg,
                        color: statusColors[record.status].color,
                        mb: 1,
                      }}
                    />
                    <Typography variant="h6" sx={{ fontWeight: 600, color: 'primary.main' }}>
                      {record.condition}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Diagnosed on {new Date(record.diagnosis_date).toLocaleDateString()}
                    </Typography>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Patient: {patient?.user.first_name} {patient?.user.last_name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Diagnosed by: Dr. {doctor?.user.first_name} {doctor?.user.last_name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      Treatment: {record.treatment}
                    </Typography>
                    {record.notes && (
                      <Typography variant="body2" color="text.secondary">
                        Notes: {record.notes}
                      </Typography>
                    )}
                  </Box>

                  <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                    <IconButton
                      size="small"
                      onClick={() => handleEdit(record)}
                      sx={{ color: 'primary.main' }}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDelete(record.id)}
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
          {editingId ? 'Edit Medical Record' : 'Add New Medical Record'}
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
                  label="Condition"
                  name="condition"
                  value={form.condition}
                  onChange={handleChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Diagnosis Date"
                  name="diagnosis_date"
                  type="date"
                  value={form.diagnosis_date}
                  onChange={handleChange}
                  required
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label="Status"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  required
                >
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="resolved">Resolved</MenuItem>
                  <MenuItem value="chronic">Chronic</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Treatment"
                  name="treatment"
                  value={form.treatment}
                  onChange={handleChange}
                  required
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
            {editingId ? 'Update' : 'Add'} Medical Record
          </Button>
        </DialogActions>
      </Dialog>
    </ResourceLayout>
  );
};

export default MedicalHistory; 