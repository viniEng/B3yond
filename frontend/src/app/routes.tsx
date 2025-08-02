import { Routes, Route } from 'react-router-dom';
import { LoginPage } from '../features/auth';
import { DashboardPage } from '../features/dashboard';

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/" element={<DashboardPage />} />
  </Routes>
);

export default AppRoutes;
