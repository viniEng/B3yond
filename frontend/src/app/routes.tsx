import { Routes, Route } from 'react-router-dom';
import { LoginPage } from '../features/auth';
import { DashboardPage } from '../features/dashboard';
import { NovaIniciativaPage } from '../features/iniciativas';
import { IniciativasPage } from '../features/iniciativas/pages/Iniciativas'; 
const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/" element={<DashboardPage />} />
    <Route path="/iniciativas" element={<IniciativasPage />} />
    <Route path="/iniciativas/nova" element={<NovaIniciativaPage />} />
  </Routes>
);

export default AppRoutes;
