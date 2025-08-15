import { createBrowserRouter, Navigate } from 'react-router-dom';
import RootLayout from './RootLayout';
import LoginPage from '../features/auth/pages/Login';
import HomePage from './screens/AppHome';
import ProfilePage from '../features/profile/pages/ProfilePage';
import RequireAuth from '../features/auth/components/RequireAuth';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <Navigate to="/app" replace /> },
      { path: '/login', element: <LoginPage /> },
      {
        path: '/app',
        element: (
          <RequireAuth>
            <HomePage />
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
    ],
  },
]);
