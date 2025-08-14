import { Routes, Route } from 'react-router-dom';

import { LoginPage } from '../features/auth';
import { DashboardPage } from '../features/dashboard';
import { InitivativePage } from '../features/initiatives';

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<DashboardPage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/iniciativas" element={<InitivativePage />} />
  </Routes>
);

export default AppRoutes;
