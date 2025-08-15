import { Outlet } from 'react-router-dom';
import { AuthProvider } from '../features/auth/hooks/useAuth';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}
