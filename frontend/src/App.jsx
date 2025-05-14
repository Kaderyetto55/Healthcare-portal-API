import { Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';

const menuItems = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
  { text: 'Patients', icon: <PeopleIcon />, path: '/patients' },
  { text: 'Appointments', icon: <EventIcon />, path: '/appointments' },
  { text: 'Prescriptions', icon: <LocalPharmacyIcon />, path: '/prescriptions' },
  { text: 'Medical History', icon: <HistoryIcon />, path: '/medical-history' },
];

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      {/* other routes */}
    </Routes>
  );
}

export default App; 