// src/app/App.tsx
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import RootLayout from './RootLayout';
import LoginPage from '../features/auth/pages/Login';
import HomePage from './screens/AppHome';
import ProfilePage from '../features/profile/pages/ProfilePage';
import RequireAuth from '../features/auth/components/RequireAuth';

const router = createBrowserRouter([
  {
    element: <RootLayout />, // AuthProvider fica aqui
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

export default function App() {
  return <RouterProvider router={router} />;
}
