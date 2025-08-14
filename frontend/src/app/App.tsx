import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import RootLayout from './RootLayout';
import LoginPage from '../features/auth/pages/Login';
import HomePage from './screens/AppHome';
import ProfilePage from '../features/profile/pages/ProfilePage';
import RequireAuth from '../features/auth/components/RequireAuth';
import ProfileGate from '../features/profile/components/ProfileGate';
import SignupPage from '../features/auth/pages/Signup';


// MUI
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';

const theme = createTheme({
  palette: { mode: 'light' },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: [
      'Inter',
      'Roboto',
      'Helvetica',
      'Arial',
      'sans-serif',
    ].join(','),
    fontWeightBold: 800,
  },
});

const router = createBrowserRouter([
  {
    element: <RootLayout />, // AuthProvider fica dentro do RootLayout
    children: [
      { path: '/', element: <Navigate to="/app" replace /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <SignupPage /> }, 
      {
        path: '/app',
        element: (
          <RequireAuth>
            <ProfileGate>
              <HomePage />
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
    ],
  },
]);

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}
