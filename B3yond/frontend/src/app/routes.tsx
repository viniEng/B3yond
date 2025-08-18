// src/app/routes.tsx
import { createBrowserRouter, Navigate } from 'react-router-dom';
import LoginPage from '../features/auth/pages/Login';
import DashboardPage from '../features/dashboard/pages/Dashboard'
import ProfilePage from '../features/profile/pages/ProfilePage';
import RequireAuth from '../features/auth/components/RequireAuth';
import ProfileGate from '../features/profile/components/ProfileGate';

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/app" replace /> },
  { path: '/login', element: <LoginPage /> },

  {
    path: '/app',
    element: (
      <RequireAuth>
        <ProfileGate>
          <DashboardPage />
        </ProfileGate>
      </RequireAuth>
    ),
  },

  {
    path: '/profile',
    element: (
      <RequireAuth>
        <ProfilePage />
      </RequireAuth>
    ),
  },
]);
