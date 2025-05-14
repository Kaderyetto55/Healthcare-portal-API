import React, { useEffect, useState } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Avatar,
  Button,
  Tooltip,
  Skeleton,
} from '@mui/material';
import {
  People as PeopleIcon,
  Event as EventIcon,
  LocalPharmacy as PrescriptionIcon,
  History as HistoryIcon,
  Add as AddIcon,
  BarChart as BarChartIcon,
  PieChart as PieChartIcon,
  Timeline as TimelineIcon,
} from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, Tooltip as ReTooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, BarChart, Bar } from 'recharts';
import { getPatients } from '../services/patients';
import { getDoctors } from '../services/doctors';
import { getAppointments } from '../services/appointments';
import { getPrescriptions } from '../services/prescriptions';
import { getMedicalHistory } from '../services/medicalHistory';
import { useNavigate } from 'react-router-dom';

const COLORS = ['#FF6B6B', '#4ECDC4', '#FFD93D', '#45B7D1', '#96CEB4'];

const StatCard = ({ title, value, icon, color, tooltip }) => (
  <Tooltip title={tooltip || title} arrow>
    <Card sx={{ height: '100%', transition: 'transform 0.2s, box-shadow 0.2s', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' } }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Box
            sx={{
              background: `linear-gradient(135deg, ${color}33 0%, #fff 100%)`,
              borderRadius: '50%',
              p: 1.5,
              mr: 2,
            }}
          >
            {React.cloneElement(icon, { sx: { color, fontSize: 32 } })}
          </Box>
          <Typography variant="h6" component="div">
            {title}
          </Typography>
        </Box>
        <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
          {value}
        </Typography>
      </CardContent>
    </Card>
  </Tooltip>
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    patients: 0,
    doctors: 0,
    appointments: 0,
    prescriptions: 0,
    activeConditions: 0,
  });
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [patientGrowth, setPatientGrowth] = useState([]);
  const [appointmentStatus, setAppointmentStatus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activity, setActivity] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [patients, doctors, appointments, prescriptions, medicalHistory] = await Promise.all([
        getPatients(),
        getDoctors(),
        getAppointments(),
        getPrescriptions(),
        getMedicalHistory(),
      ]);

      setStats({
        patients: patients.results?.length || patients.length,
        doctors: doctors.results?.length || doctors.length,
        appointments: appointments.results?.length || appointments.length,
        prescriptions: prescriptions.results?.length || prescriptions.length,
        activeConditions: (medicalHistory.results || medicalHistory).filter(
          record => record.status === 'active'
        ).length,
      });

      // Patient growth by month (last 6 months)
      const patientList = patients.results || patients;
      const growth = {};
      patientList.forEach((p) => {
        const date = new Date(p.created_at);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        growth[key] = (growth[key] || 0) + 1;
      });
      const sortedGrowth = Object.entries(growth)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-6)
        .map(([month, count]) => ({ month, count }));
      setPatientGrowth(sortedGrowth);

      // Appointments by status
      const appts = appointments.results || appointments;
      const statusCount = appts.reduce((acc, a) => {
        acc[a.status] = (acc[a.status] || 0) + 1;
        return acc;
      }, {});
      setAppointmentStatus(Object.entries(statusCount).map(([status, value], i) => ({ name: status, value, color: COLORS[i % COLORS.length] })));

      // Get recent appointments (last 5)
      const recent = appts
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);
      setRecentAppointments(recent);

      // Recent activity timeline (last 5 events)
      const activityTimeline = [
        ...recent.map(a => ({
          type: 'appointment',
          label: `Appointment with Dr. ${a.doctor?.user?.last_name || ''}`,
          date: a.date,
          time: a.time,
          status: a.status,
        })),
      ];
      setActivity(activityTimeline.slice(0, 5));

      setLoading(false);
    } catch (err) {
      setError('Failed to fetch dashboard data. Please try again later.');
      setLoading(false);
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
    <Box sx={{ p: { xs: 1, md: 3 } }}>
      {/* Gradient Header */}
      <Box sx={{
        background: 'linear-gradient(90deg, #FF6B6B 0%, #FF8E8E 100%)',
        borderRadius: 3,
        p: 4,
        mb: 4,
        display: 'flex',
        alignItems: 'center',
        gap: 3,
        color: 'white',
        boxShadow: '0 4px 24px rgba(255,107,107,0.08)',
        flexWrap: 'wrap',
      }}>
        <Avatar sx={{ bgcolor: 'white', color: 'primary.main', width: 72, height: 72, fontSize: 40, boxShadow: 2 }}>A</Avatar>
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1, color: 'white' }}>
            Welcome, Admin
          </Typography>
          <Typography sx={{ color: 'white', opacity: 0.9 }}>Here's an overview of your healthcare system today.</Typography>
        </Box>
      </Box>

      {/* Stat Cards */}
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={4} lg={2.4}>
          {loading ? <Skeleton variant="rectangular" height={120} /> : (
            <StatCard
              title="Total Patients"
              value={stats.patients}
              icon={<PeopleIcon />}
              color="#FF6B6B"
              tooltip="Total number of registered patients"
            />
          )}
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2.4}>
          {loading ? <Skeleton variant="rectangular" height={120} /> : (
            <StatCard
              title="Doctors"
              value={stats.doctors}
              icon={<PeopleIcon />}
              color="#4ECDC4"
              tooltip="Total number of doctors"
            />
          )}
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2.4}>
          {loading ? <Skeleton variant="rectangular" height={120} /> : (
            <StatCard
              title="Appointments"
              value={stats.appointments}
              icon={<EventIcon />}
              color="#45B7D1"
              tooltip="Total number of appointments"
            />
          )}
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2.4}>
          {loading ? <Skeleton variant="rectangular" height={120} /> : (
            <StatCard
              title="Prescriptions"
              value={stats.prescriptions}
              icon={<PrescriptionIcon />}
              color="#96CEB4"
              tooltip="Total number of prescriptions"
            />
          )}
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2.4}>
          {loading ? <Skeleton variant="rectangular" height={120} /> : (
            <StatCard
              title="Active Conditions"
              value={stats.activeConditions}
              icon={<HistoryIcon />}
              color="#FF9F1C"
              tooltip="Number of active medical conditions"
            />
          )}
        </Grid>
      </Grid>

      {/* Analytics Section */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 340 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <BarChartIcon sx={{ color: '#45B7D1', mr: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                Patient Growth (Last 6 Months)
              </Typography>
            </Box>
            {loading ? <Skeleton variant="rectangular" height={250} /> : (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={patientGrowth} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <XAxis dataKey="month" />
                  <YAxis allowDecimals={false} />
                  <ReTooltip />
                  <Line type="monotone" dataKey="count" stroke="#FF6B6B" strokeWidth={3} dot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2, height: 340 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <PieChartIcon sx={{ color: '#FFD93D', mr: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                Appointments by Status
              </Typography>
            </Box>
            {loading ? <Skeleton variant="rectangular" height={250} /> : (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={appointmentStatus}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {appointmentStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Legend />
                  <ReTooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Recent Activity & Quick Actions */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <TimelineIcon sx={{ color: '#FF6B6B', mr: 1 }} />
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                Recent Activity
              </Typography>
            </Box>
            {loading ? <Skeleton variant="rectangular" height={180} /> : (
              <List>
                {activity.length === 0 && <Typography color="text.secondary">No recent activity.</Typography>}
                {activity.map((item, idx) => (
                  <React.Fragment key={idx}>
                    <ListItem>
                      <ListItemIcon>
                        <EventIcon color="primary" />
                      </ListItemIcon>
                      <ListItemText
                        primary={item.label}
                        secondary={`${item.date} - ${item.time} (${item.status})`}
                      />
                    </ListItem>
                    {idx < activity.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold', color: 'primary.main' }}>
              Quick Actions
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Card sx={{ bgcolor: '#FF6B6B15', cursor: 'pointer', transition: '0.2s', '&:hover': { boxShadow: 6, transform: 'scale(1.03)' } }} onClick={() => navigate('/patients')}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <AddIcon sx={{ color: '#FF6B6B', mr: 1 }} />
                      <Typography>Add New Patient</Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Card sx={{ bgcolor: '#4ECDC415', cursor: 'pointer', transition: '0.2s', '&:hover': { boxShadow: 6, transform: 'scale(1.03)' } }} onClick={() => navigate('/appointments')}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <AddIcon sx={{ color: '#4ECDC4', mr: 1 }} />
                      <Typography>Schedule Appointment</Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Card sx={{ bgcolor: '#96CEB415', cursor: 'pointer', transition: '0.2s', '&:hover': { boxShadow: 6, transform: 'scale(1.03)' } }} onClick={() => navigate('/prescriptions')}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <AddIcon sx={{ color: '#96CEB4', mr: 1 }} />
                      <Typography>New Prescription</Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Card sx={{ bgcolor: '#FF9F1C15', cursor: 'pointer', transition: '0.2s', '&:hover': { boxShadow: 6, transform: 'scale(1.03)' } }} onClick={() => navigate('/medical-history')}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <AddIcon sx={{ color: '#FF9F1C', mr: 1 }} />
                      <Typography>Add Medical Record</Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard; 